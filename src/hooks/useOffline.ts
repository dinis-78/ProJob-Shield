import { useState, useEffect, useCallback } from 'react';
import { OfflineQueueItem } from '@/types';

const DB_NAME = 'ProJobOfflineDB';
const DB_VERSION = 1;
const STORE_NAME = 'offlineQueue';

// Check if IndexedDB is available
const isIndexedDBAvailable = (): boolean => {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
};

// Open IndexedDB with error handling
const openDB = (): Promise<IDBDatabase | null> => {
  return new Promise((resolve) => {
    if (!isIndexedDBAvailable()) {
      console.warn('IndexedDB is not available');
      resolve(null);
      return;
    }

    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      
      request.onerror = () => {
        console.warn('Error opening IndexedDB:', request.error);
        resolve(null);
      };
      
      request.onupgradeneeded = (event) => {
        try {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
          }
        } catch (e) {
          console.warn('Error creating object store:', e);
        }
      };
      
      request.onsuccess = () => resolve(request.result);
    } catch (e) {
      console.warn('Error initializing IndexedDB:', e);
      resolve(null);
    }
  });
};

export const useOffline = () => {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Update online status
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      // Trigger sync when coming back online
      syncQueue();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load queue on mount
  useEffect(() => {
    loadQueue();
  }, []);

  // Listen for service worker messages
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PROOF_QUEUED' || event.data?.type === 'PROOF_SYNCED') {
        loadQueue();
      }
    };

    try {
      navigator.serviceWorker.addEventListener('message', handleMessage);
      
      return () => {
        navigator.serviceWorker.removeEventListener('message', handleMessage);
      };
    } catch (e) {
      console.warn('Error setting up service worker listener:', e);
    }
  }, []);

  // Load queue from IndexedDB
  const loadQueue = useCallback(async () => {
    try {
      const db = await openDB();
      if (!db) {
        setOfflineQueue([]);
        return;
      }

      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      
      request.onsuccess = () => {
        setOfflineQueue(request.result || []);
      };
      
      request.onerror = () => {
        console.warn('Error loading offline queue:', request.error);
        setOfflineQueue([]);
      };
    } catch (error) {
      console.warn('Error loading offline queue:', error);
      setOfflineQueue([]);
    }
  }, []);

  // Add item to queue
  const addToQueue = useCallback(async (item: Omit<OfflineQueueItem, 'id'>) => {
    try {
      const db = await openDB();
      if (!db) return;

      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      const queueItem: OfflineQueueItem = {
        ...item,
        status: 'pending',
        retryCount: 0
      };
      
      store.add(queueItem);
      
      transaction.oncomplete = () => {
        loadQueue();
      };
    } catch (error) {
      console.warn('Error adding to offline queue:', error);
    }
  }, [loadQueue]);

  // Remove item from queue
  const removeFromQueue = useCallback(async (id: number) => {
    try {
      const db = await openDB();
      if (!db) return;

      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.delete(id);
      
      transaction.oncomplete = () => {
        loadQueue();
      };
    } catch (error) {
      console.warn('Error removing from offline queue:', error);
    }
  }, [loadQueue]);

  // Update item status
  const updateQueueItem = useCallback(async (id: number, updates: Partial<OfflineQueueItem>) => {
    try {
      const db = await openDB();
      if (!db) return;

      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      const getRequest = store.get(id);
      getRequest.onsuccess = () => {
        const item = getRequest.result;
        if (item) {
          store.put({ ...item, ...updates });
        }
      };
      
      transaction.oncomplete = () => {
        loadQueue();
      };
    } catch (error) {
      console.warn('Error updating queue item:', error);
    }
  }, [loadQueue]);


  // Sync queue with server
  const syncQueue = useCallback(async () => {
    if (!isOnline || isSyncing) return;
    
    setIsSyncing(true);
    
    try {
      // Try using Background Sync API if available
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
        const registration = await navigator.serviceWorker.ready;
        await (registration as any).sync.register('sync-proof-uploads');
      } else {
        // Fallback: Manual sync
        const db = await openDB();
        if (!db) {
          setIsSyncing(false);
          return;
        }
        
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();
        
        request.onsuccess = async () => {
          const items = request.result as OfflineQueueItem[];
          
          for (const item of items) {
            if (item.status === 'pending' && item.id) {
              await updateQueueItem(item.id, { status: 'syncing' });
              
              try {
                const response = await fetch(item.url, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json'
                  },
                  body: JSON.stringify(item.data)
                });
                
                if (response.ok) {
                  await removeFromQueue(item.id);
                } else {
                  await updateQueueItem(item.id, { 
                    status: 'failed',
                    retryCount: (item.retryCount || 0) + 1
                  });
                }
              } catch (error) {
                await updateQueueItem(item.id, { 
                  status: 'pending',
                  retryCount: (item.retryCount || 0) + 1
                });
              }
            }
          }
        };
      }
    } catch (error) {
      console.warn('Error syncing queue:', error);
    } finally {
      setIsSyncing(false);
      loadQueue();
    }
  }, [isOnline, isSyncing, loadQueue, removeFromQueue, updateQueueItem]);

  // Clear entire queue
  const clearQueue = useCallback(async () => {
    try {
      const db = await openDB();
      if (!db) return;
      
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.clear();
      
      transaction.oncomplete = () => {
        setOfflineQueue([]);
      };
    } catch (error) {
      console.warn('Error clearing offline queue:', error);
    }
  }, []);


  return {
    isOnline,
    offlineQueue,
    isSyncing,
    pendingCount: offlineQueue.filter(item => item.status === 'pending').length,
    addToQueue,
    removeFromQueue,
    updateQueueItem,
    syncQueue,
    clearQueue,
    loadQueue
  };
};

export default useOffline;

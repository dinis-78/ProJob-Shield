/**
 * ProJob Shield Service Worker
 * Version: 2.0.0
 * 
 * Features:
 * - Offline support with intelligent caching
 * - Background sync for proof uploads
 * - Push notifications
 * - Periodic sync
 */

const CACHE_VERSION = 'v2';
const STATIC_CACHE = `projob-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `projob-dynamic-${CACHE_VERSION}`;
const IMAGE_CACHE = `projob-images-${CACHE_VERSION}`;
const OFFLINE_QUEUE_DB = 'ProJobOfflineDB';
const DB_VERSION = 2;

// Production logging utility
const logger = {
  log: (...args) => {
    if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
      console.log('[SW]', ...args);
    }
  },
  warn: (...args) => {
    if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
      console.warn('[SW]', ...args);
    }
  },
  error: (...args) => {
    console.error('[SW]', ...args);
  }
};

// Static assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/placeholder.svg',
  '/offline.html'
];

// API routes that should use network-first strategy
const API_PATTERNS = [
  /\/api\//,
  /supabase\.co/,
  /databasepad\.com/,
  /functions\/v1/,
  /\.supabase\.co\/rest/,
  /\.supabase\.co\/auth/,
  /\.supabase\.co\/storage/
];

// Image patterns for image cache
const IMAGE_PATTERNS = [
  /\.(png|jpg|jpeg|gif|webp|svg|ico)$/i,
  /\/storage\/v1\/object/
];

// ============================================
// INSTALL EVENT
// ============================================

self.addEventListener('install', (event) => {
  logger.log('Installing service worker...');
  
  event.waitUntil(
    Promise.all([
      // Cache static assets
      caches.open(STATIC_CACHE).then((cache) => {
        logger.log('Caching static assets');
        return cache.addAll(STATIC_ASSETS.filter(url => !url.includes('offline.html')));
      }),
      // Initialize IndexedDB
      initializeDB()
    ])
    .then(() => self.skipWaiting())
    .catch((error) => {
      logger.error('Install failed:', error);
    })
  );
});

// ============================================
// ACTIVATE EVENT
// ============================================

self.addEventListener('activate', (event) => {
  logger.log('Activating service worker...');
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => {
              return name.startsWith('projob-') && 
                     name !== STATIC_CACHE && 
                     name !== DYNAMIC_CACHE && 
                     name !== IMAGE_CACHE;
            })
            .map((name) => {
              logger.log('Deleting old cache:', name);
              return caches.delete(name);
            })
        );
      }),
      // Claim all clients
      self.clients.claim()
    ])
  );
});

// ============================================
// FETCH EVENT
// ============================================

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip chrome-extension and other non-http requests
  if (!request.url.startsWith('http')) {
    return;
  }

  // Handle POST requests for offline queue
  if (request.method === 'POST') {
    if (isProofUpload(request)) {
      event.respondWith(handleOfflineProofUpload(request));
      return;
    }
    // Let other POST requests pass through
    return;
  }

  // Only handle GET requests for caching
  if (request.method !== 'GET') {
    return;
  }

  // Determine caching strategy based on request type
  if (isApiRequest(request)) {
    event.respondWith(networkFirst(request));
  } else if (isImageRequest(request)) {
    event.respondWith(cacheFirstWithRefresh(request, IMAGE_CACHE));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});

// ============================================
// CACHING STRATEGIES
// ============================================

/**
 * Network First - Try network, fall back to cache
 * Best for: API requests, dynamic data
 */
async function networkFirst(request) {
  try {
    const networkResponse = await fetchWithTimeout(request, 10000);
    
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    logger.warn('Network request failed, trying cache:', request.url);
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline response for API requests
    return new Response(
      JSON.stringify({ 
        error: 'offline', 
        message: 'You are currently offline',
        cached: false 
      }),
      { 
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

/**
 * Cache First with Background Refresh
 * Best for: Images, static assets that change occasionally
 */
async function cacheFirstWithRefresh(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cachedResponse = await cache.match(request);
  
  // Start network fetch in background
  const networkPromise = fetch(request).then((response) => {
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null);
  
  // Return cached response immediately if available
  if (cachedResponse) {
    return cachedResponse;
  }
  
  // Wait for network if no cache
  const networkResponse = await networkPromise;
  if (networkResponse) {
    return networkResponse;
  }
  
  // Return placeholder for images
  return caches.match('/placeholder.svg');
}

/**
 * Stale While Revalidate
 * Best for: HTML pages, CSS, JS
 */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cachedResponse = await cache.match(request);
  
  const networkPromise = fetch(request).then((response) => {
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null);
  
  return cachedResponse || networkPromise || caches.match('/');
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function isApiRequest(request) {
  return API_PATTERNS.some(pattern => pattern.test(request.url));
}

function isImageRequest(request) {
  return IMAGE_PATTERNS.some(pattern => pattern.test(request.url));
}

function isProofUpload(request) {
  const url = request.url;
  return url.includes('proof_entries') || 
         url.includes('proof-files') || 
         url.includes('/storage/v1/object');
}

async function fetchWithTimeout(request, timeout) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(request, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// ============================================
// OFFLINE PROOF UPLOAD HANDLING
// ============================================

async function handleOfflineProofUpload(request) {
  try {
    // Try to send immediately
    const response = await fetch(request.clone());
    return response;
  } catch (error) {
    logger.log('Queueing proof upload for later sync');
    
    // Clone and read the request body
    const clonedRequest = request.clone();
    let body;
    
    try {
      const contentType = request.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        body = await clonedRequest.json();
      } else if (contentType.includes('multipart/form-data')) {
        body = await clonedRequest.formData();
        // Convert FormData to serializable object
        const formDataObj = {};
        for (const [key, value] of body.entries()) {
          if (value instanceof File) {
            formDataObj[key] = {
              name: value.name,
              type: value.type,
              size: value.size,
              data: await fileToBase64(value)
            };
          } else {
            formDataObj[key] = value;
          }
        }
        body = formDataObj;
      } else {
        body = await clonedRequest.text();
      }
    } catch (e) {
      body = null;
    }
    
    // Add to offline queue
    await addToOfflineQueue({
      type: 'proof_upload',
      url: request.url,
      method: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      body: body,
      timestamp: Date.now()
    });
    
    // Notify clients
    notifyClients({
      type: 'PROOF_QUEUED',
      data: { url: request.url, timestamp: Date.now() }
    });
    
    // Return success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        offline: true, 
        message: 'Proof saved offline and will sync when connected',
        queuedAt: Date.now()
      }),
      { 
        status: 202,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ============================================
// INDEXEDDB OPERATIONS
// ============================================

function initializeDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(OFFLINE_QUEUE_DB, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Offline queue store
      if (!db.objectStoreNames.contains('offlineQueue')) {
        const store = db.createObjectStore('offlineQueue', { keyPath: 'id', autoIncrement: true });
        store.createIndex('timestamp', 'timestamp', { unique: false });
        store.createIndex('type', 'type', { unique: false });
      }
      
      // Offline proofs store
      if (!db.objectStoreNames.contains('offlineProofs')) {
        const proofStore = db.createObjectStore('offlineProofs', { keyPath: 'id', autoIncrement: true });
        proofStore.createIndex('jobId', 'jobId', { unique: false });
        proofStore.createIndex('timestamp', 'timestamp', { unique: false });
      }
      
      // Cached data store
      if (!db.objectStoreNames.contains('cachedData')) {
        const cacheStore = db.createObjectStore('cachedData', { keyPath: 'key' });
        cacheStore.createIndex('expiry', 'expiry', { unique: false });
      }
    };
    
    request.onsuccess = () => resolve(request.result);
  });
}

async function addToOfflineQueue(item) {
  const db = await initializeDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['offlineQueue'], 'readwrite');
    const store = transaction.objectStore('offlineQueue');
    store.add(item);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

async function getOfflineQueue() {
  const db = await initializeDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['offlineQueue'], 'readonly');
    const store = transaction.objectStore('offlineQueue');
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function removeFromOfflineQueue(id) {
  const db = await initializeDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['offlineQueue'], 'readwrite');
    const store = transaction.objectStore('offlineQueue');
    store.delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

// ============================================
// BACKGROUND SYNC
// ============================================

self.addEventListener('sync', (event) => {
  logger.log('Sync event triggered:', event.tag);
  
  if (event.tag === 'sync-proof-uploads' || event.tag === 'sync-all') {
    event.waitUntil(syncOfflineData());
  }
});

async function syncOfflineData() {
  logger.log('Starting offline data sync...');
  
  try {
    const queue = await getOfflineQueue();
    logger.log('Found', queue.length, 'items in offline queue');
    
    let syncedCount = 0;
    let failedCount = 0;
    
    for (const item of queue) {
      try {
        let body = item.body;
        
        // Reconstruct FormData if needed
        if (item.headers['content-type']?.includes('multipart/form-data')) {
          const formData = new FormData();
          for (const [key, value] of Object.entries(body)) {
            if (value && typeof value === 'object' && value.data) {
              // Reconstruct file from base64
              const response = await fetch(value.data);
              const blob = await response.blob();
              formData.append(key, blob, value.name);
            } else {
              formData.append(key, value);
            }
          }
          body = formData;
        } else if (typeof body === 'object') {
          body = JSON.stringify(body);
        }
        
        const response = await fetch(item.url, {
          method: item.method,
          headers: item.headers['content-type']?.includes('multipart/form-data') 
            ? {} // Let browser set content-type for FormData
            : item.headers,
          body: body
        });
        
        if (response.ok) {
          await removeFromOfflineQueue(item.id);
          syncedCount++;
          logger.log('Successfully synced item:', item.id);
          
          notifyClients({
            type: 'PROOF_SYNCED',
            data: { itemId: item.id, url: item.url }
          });
        } else {
          failedCount++;
          logger.warn('Failed to sync item:', item.id, response.status);
        }
      } catch (error) {
        failedCount++;
        logger.error('Error syncing item:', item.id, error);
      }
    }
    
    // Send sync summary
    notifyClients({
      type: 'SYNC_COMPLETE',
      synced: syncedCount,
      failed: failedCount,
      remaining: queue.length - syncedCount,
      timestamp: Date.now()
    });
    
    logger.log('Sync complete:', { syncedCount, failedCount });
    
  } catch (error) {
    logger.error('Sync failed:', error);
  }
}

// ============================================
// PUSH NOTIFICATIONS
// ============================================

self.addEventListener('push', (event) => {
  logger.log('Push notification received');
  
  let data = {
    title: 'ProJob Shield',
    body: 'You have a new notification',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    url: '/'
  };
  
  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (e) {
      data.body = event.data.text();
    }
  }
  
  const options = {
    body: data.body,
    icon: data.icon,
    badge: data.badge,
    vibrate: [100, 50, 100],
    data: {
      url: data.url,
      timestamp: Date.now()
    },
    actions: data.actions || [
      { action: 'view', title: 'View' },
      { action: 'dismiss', title: 'Dismiss' }
    ],
    tag: data.tag || 'projob-notification',
    renotify: true,
    requireInteraction: data.requireInteraction || false
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  logger.log('Notification clicked:', event.action);
  
  event.notification.close();
  
  if (event.action === 'dismiss') {
    return;
  }
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        // Focus existing window if available
        for (const client of windowClients) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            client.focus();
            client.postMessage({
              type: 'NOTIFICATION_CLICKED',
              url: urlToOpen,
              data: event.notification.data
            });
            return;
          }
        }
        // Open new window
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// ============================================
// MESSAGE HANDLING
// ============================================

self.addEventListener('message', (event) => {
  logger.log('Received message:', event.data?.type);
  
  const { type, ...data } = event.data || {};
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'GET_OFFLINE_QUEUE':
      getOfflineQueue().then(queue => {
        event.ports[0]?.postMessage({ queue });
      });
      break;
      
    case 'SYNC_NOW':
      syncOfflineData().then(() => {
        event.ports[0]?.postMessage({ success: true });
      });
      break;
      
    case 'CACHE_URLS':
      if (data.urls) {
        caches.open(DYNAMIC_CACHE).then(cache => {
          cache.addAll(data.urls);
        });
      }
      break;
      
    case 'CLEAR_CACHE':
      Promise.all([
        caches.delete(DYNAMIC_CACHE),
        caches.delete(IMAGE_CACHE)
      ]).then(() => {
        event.ports[0]?.postMessage({ success: true });
      });
      break;
      
    case 'GET_CACHE_STATUS':
      getCacheStatus().then(status => {
        event.ports[0]?.postMessage(status);
      });
      break;
  }
});

async function getCacheStatus() {
  const cacheNames = await caches.keys();
  const status = {};
  
  for (const name of cacheNames) {
    const cache = await caches.open(name);
    const keys = await cache.keys();
    status[name] = keys.length;
  }
  
  const queue = await getOfflineQueue();
  status.offlineQueue = queue.length;
  
  return status;
}

function notifyClients(message) {
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage(message);
    });
  });
}

// ============================================
// PERIODIC SYNC
// ============================================

self.addEventListener('periodicsync', (event) => {
  logger.log('Periodic sync:', event.tag);
  
  if (event.tag === 'sync-proofs') {
    event.waitUntil(syncOfflineData());
  }
});

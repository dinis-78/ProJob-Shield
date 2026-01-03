import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

interface PushSubscriptionState {
  isSupported: boolean;
  isSubscribed: boolean;
  permission: NotificationPermission;
  subscription: PushSubscription | null;
}

// VAPID public key - in production, this should come from environment
const VAPID_PUBLIC_KEY = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export const usePushNotifications = (userId?: string) => {
  const [state, setState] = useState<PushSubscriptionState>({
    isSupported: false,
    isSubscribed: false,
    permission: 'default',
    subscription: null
  });
  const [loading, setLoading] = useState(false);

  // Check if push notifications are supported
  useEffect(() => {
    const isSupported = 'serviceWorker' in navigator && 
                        'PushManager' in window && 
                        'Notification' in window;
    
    setState(prev => ({
      ...prev,
      isSupported,
      permission: isSupported ? Notification.permission : 'denied'
    }));

    if (isSupported) {
      checkSubscription();
    }
  }, []);

  // Check current subscription status
  const checkSubscription = useCallback(async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      
      setState(prev => ({
        ...prev,
        isSubscribed: !!subscription,
        subscription
      }));
    } catch (error) {
      console.error('Error checking push subscription:', error);
    }
  }, []);

  // Request notification permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!state.isSupported) return false;

    try {
      const permission = await Notification.requestPermission();
      setState(prev => ({ ...prev, permission }));
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }, [state.isSupported]);

  // Subscribe to push notifications
  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!state.isSupported) return false;
    
    setLoading(true);
    
    try {
      // Request permission first
      const permissionGranted = await requestPermission();
      if (!permissionGranted) {
        setLoading(false);
        return false;
      }

      const registration = await navigator.serviceWorker.ready;
      
      // Subscribe to push
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });

      // Save subscription to database if user is logged in
      if (userId) {
        await saveSubscription(subscription);
      }

      setState(prev => ({
        ...prev,
        isSubscribed: true,
        subscription
      }));

      setLoading(false);
      return true;
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      setLoading(false);
      return false;
    }
  }, [state.isSupported, userId, requestPermission]);

  // Unsubscribe from push notifications
  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!state.subscription) return false;
    
    setLoading(true);
    
    try {
      await state.subscription.unsubscribe();
      
      // Remove subscription from database
      if (userId) {
        await removeSubscription();
      }

      setState(prev => ({
        ...prev,
        isSubscribed: false,
        subscription: null
      }));

      setLoading(false);
      return true;
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      setLoading(false);
      return false;
    }
  }, [state.subscription, userId]);

  // Save subscription to database
  const saveSubscription = async (subscription: PushSubscription) => {
    try {
      const subscriptionData = subscription.toJSON();
      
      await supabase
        .from('push_subscriptions')
        .upsert({
          user_id: userId,
          endpoint: subscriptionData.endpoint,
          p256dh: subscriptionData.keys?.p256dh,
          auth: subscriptionData.keys?.auth,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });
    } catch (error) {
      console.error('Error saving push subscription:', error);
    }
  };

  // Remove subscription from database
  const removeSubscription = async () => {
    try {
      await supabase
        .from('push_subscriptions')
        .delete()
        .eq('user_id', userId);
    } catch (error) {
      console.error('Error removing push subscription:', error);
    }
  };

  // Send a local notification (for testing)
  const sendLocalNotification = useCallback(async (title: string, options?: NotificationOptions) => {
    if (!state.isSupported || state.permission !== 'granted') return;

    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, {
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: [100, 50, 100],
        ...options
      });
    } catch (error) {
      console.error('Error sending local notification:', error);
    }
  }, [state.isSupported, state.permission]);

  return {
    ...state,
    loading,
    requestPermission,
    subscribe,
    unsubscribe,
    sendLocalNotification,
    checkSubscription
  };
};

export default usePushNotifications;

import { useCallback, useEffect, useState } from 'react';

let hasRequestedPermission = false;
let permissionRequest = null;
let shouldRetryAfterInteraction = false;

function browserSupportsNotifications() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

async function requestNotificationPermissionOnce() {
  if (!browserSupportsNotifications()) {
    return 'unsupported';
  }

  if (Notification.permission !== 'default') {
    return Notification.permission;
  }

  if (hasRequestedPermission && !shouldRetryAfterInteraction) {
    return permissionRequest ?? Notification.permission;
  }

  hasRequestedPermission = true;
  shouldRetryAfterInteraction = false;

  try {
    permissionRequest = Notification.requestPermission();
    const nextPermission = await permissionRequest;

    if (nextPermission === 'default') {
      shouldRetryAfterInteraction = true;
    }

    return nextPermission;
  } catch (error) {
    console.warn('Notification permission could not be requested:', error);
    shouldRetryAfterInteraction = true;
    return Notification.permission;
  }
}

export function useBrowserNotifications() {
  const [permission, setPermission] = useState(() => {
    if (!browserSupportsNotifications()) {
      return 'unsupported';
    }

    return Notification.permission;
  });

  useEffect(() => {
    let isMounted = true;
    let removeInteractionListeners = () => {};

    function requestAfterFirstInteraction() {
      removeInteractionListeners();

      requestNotificationPermissionOnce().then((nextPermission) => {
        if (isMounted) {
          setPermission(nextPermission);
        }
      });
    }

    function listenForFirstInteraction() {
      window.addEventListener('pointerdown', requestAfterFirstInteraction, { once: true });
      window.addEventListener('keydown', requestAfterFirstInteraction, { once: true });

      removeInteractionListeners = () => {
        window.removeEventListener('pointerdown', requestAfterFirstInteraction);
        window.removeEventListener('keydown', requestAfterFirstInteraction);
      };
    }

    requestNotificationPermissionOnce().then((nextPermission) => {
      if (isMounted) {
        setPermission(nextPermission);
      }

      if (nextPermission === 'default') {
        listenForFirstInteraction();
      }
    });

    return () => {
      isMounted = false;
      removeInteractionListeners();
    };
  }, []);

  const showNotification = useCallback((message) => {
    if (!browserSupportsNotifications() || Notification.permission !== 'granted') {
      return;
    }

    if (document.visibilityState === 'visible' && document.hasFocus()) {
      return;
    }

    try {
      new Notification('New Message', {
        body: message.text
      });
    } catch (error) {
      console.warn('Notification could not be shown:', error);
    }
  }, []);

  return {
    permission,
    showNotification
  };
}

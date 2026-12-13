import { useEffect, useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

/**
 * Subscribe to real-time Server-Sent Events (SSE) for specific domain channels.
 * Example: useRealtimeSync(['appointments', 'patients'], fetchAppointments);
 */
export const useRealtimeSync = (channels = [], onEvent) => {
  const [isLive, setIsLive] = useState(false);
  const callbackRef = useRef(onEvent);

  useEffect(() => {
    callbackRef.current = onEvent;
  }, [onEvent]);

  const channelsKey = channels.join(',');

  useEffect(() => {
    if (!channelsKey) return;

    const eventSource = new EventSource(`${API_BASE}/events/stream`);
    let debounceTimer = null;

    const handleConnected = () => {
      setIsLive(true);
    };

    const handleChannelEvent = (evt) => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        let parsed = {};
        try {
          parsed = evt.data ? JSON.parse(evt.data) : {};
        } catch {
          // ignore malformed payload
        }
        if (typeof callbackRef.current === 'function') {
          callbackRef.current(evt.type, parsed);
        }
      }, 150);
    };

    eventSource.addEventListener('connected', handleConnected);
    const channelList = channelsKey.split(',').filter(Boolean);
    channelList.forEach((ch) => {
      eventSource.addEventListener(ch, handleChannelEvent);
    });

    eventSource.onopen = () => setIsLive(true);
    eventSource.onerror = () => setIsLive(false);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      eventSource.removeEventListener('connected', handleConnected);
      channelList.forEach((ch) => {
        eventSource.removeEventListener(ch, handleChannelEvent);
      });
      eventSource.close();
    };
  }, [channelsKey]);

  return { isLive };
};

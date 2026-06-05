import { create } from 'zustand';
import api from '../utils/api';

const useNotificationStore = create((set, get) => {
  let reconnectTimeout = null;
  let reconnectAttempts = 0;
  const maxReconnectAttempts = 5;

  return {
    notifications: [],
    unreadCount: 0,
    unseenCount: 0,
    loading: false,
    socket: null,
    wsStatus: 'disconnected', // 'connecting' | 'connected' | 'disconnected'

    fetchNotifications: async () => {
      set({ loading: true });
      try {
        const data = await api.getNotifications(0, 50); // Fetch up to 50 latest notifications
        set({
          notifications: data.results || [],
          unreadCount: data.unread_count || 0,
          unseenCount: data.unseen_count || 0,
          loading: false
        });
      } catch (err) {
        console.error('[NotificationStore] Failed to fetch notifications:', err);
        set({ loading: false });
      }
    },

    markAsRead: async (id) => {
      try {
        await api.markNotificationRead(id);
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, is_read: true } : n
          ),
          unreadCount: Math.max(0, state.unreadCount - 1)
        }));
      } catch (err) {
        console.error('[NotificationStore] Failed to mark as read:', err);
      }
    },

    markAllAsRead: async () => {
      try {
        await api.markNotificationRead(null, true);
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
          unreadCount: 0
        }));
      } catch (err) {
        console.error('[NotificationStore] Failed to mark all as read:', err);
      }
    },

    markAllAsSeen: async () => {
      try {
        await api.markNotificationsSeen();
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, is_seen: true })),
          unseenCount: 0
        }));
      } catch (err) {
        console.error('[NotificationStore] Failed to mark all as seen:', err);
      }
    },

    deleteNotification: async (id) => {
      try {
        await api.deleteNotification(id);
        set((state) => {
          const deleted = state.notifications.find((n) => n.id === id);
          const unreadCountDiff = deleted && !deleted.is_read ? 1 : 0;
          return {
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount: Math.max(0, state.unreadCount - unreadCountDiff)
          };
        });
      } catch (err) {
        console.error('[NotificationStore] Failed to delete notification:', err);
      }
    },

    connectWebSocket: () => {
      const { socket, wsStatus } = get();
      if (socket || wsStatus === 'connecting') return;

      // Clear any pending reconnects
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }

      set({ wsStatus: 'connecting' });
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/notifications/`;

      console.log(`[NotificationWS] Connecting to ${wsUrl}...`);
      let ws;
      try {
        ws = new WebSocket(wsUrl);
      } catch (err) {
        console.error('[NotificationWS] Initialization error:', err);
        set({ wsStatus: 'disconnected' });
        return;
      }

      ws.onopen = () => {
        console.log('[NotificationWS] Connected successfully');
        reconnectAttempts = 0;
        set({ socket: ws, wsStatus: 'connected' });
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          const { type, data } = payload;
          console.log('[NotificationWS] Received event:', type, data);

          if (type === 'unread_count') {
            set({
              unreadCount: data.unread_count,
              unseenCount: data.unseen_count !== undefined ? data.unseen_count : data.unread_count
            });
          } else if (type === 'new_notification') {
            set((state) => {
              // Avoid duplicates
              if (state.notifications.some((n) => n.id === data.id)) {
                return {};
              }
              return {
                notifications: [data, ...state.notifications],
                unreadCount: state.unreadCount + 1,
                unseenCount: state.unseenCount + 1
              };
            });
          }
        } catch (err) {
          console.error('[NotificationWS] Error parsing event message:', err);
        }
      };

      ws.onclose = (event) => {
        console.log(`[NotificationWS] Closed: code=${event.code}, reason=${event.reason}`);
        set({ socket: null, wsStatus: 'disconnected' });

        // Auto-reconnect logic if disconnected unexpectedly
        if (event.code !== 1000 && event.code !== 1001) {
          if (reconnectAttempts < maxReconnectAttempts) {
            reconnectAttempts += 1;
            const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 16000);
            console.log(`[NotificationWS] Reconnecting in ${delay}ms (attempt ${reconnectAttempts}/${maxReconnectAttempts})...`);
            reconnectTimeout = setTimeout(() => {
              get().connectWebSocket();
            }, delay);
          } else {
            console.log('[NotificationWS] Max reconnect attempts reached');
          }
        }
      };

      ws.onerror = (err) => {
        console.error('[NotificationWS] Error:', err);
        ws.close();
      };
    },

    disconnectWebSocket: () => {
      const { socket } = get();
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }
      reconnectAttempts = 0;
      if (socket) {
        console.log('[NotificationWS] Disconnecting WebSocket client');
        socket.close(1000, 'User logout');
        set({ socket: null, wsStatus: 'disconnected' });
      }
    }
  };
});

export default useNotificationStore;

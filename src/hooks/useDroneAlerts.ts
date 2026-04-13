import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { DroneAlert } from '@/types';
import { env } from '@/config/env';

const MAX_ALERTS = 500;

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

interface UseDroneAlertsOptions {
  /** Called for every new alert, useful to trigger UI side effects. */
  onAlert?: (alert: DroneAlert) => void;
}

/**
 * Subscribes to the FastAPI backend's WebSocket feed and keeps an in-memory
 * rolling buffer of the most recent drone alerts.
 *
 * Supports two transports:
 *   - "socketio":  expects a Socket.IO server emitting `VITE_WS_EVENT` events.
 *   - "native":    expects a raw WS server that sends JSON messages.
 *
 * The transport is selected via VITE_WS_TRANSPORT.
 */
export function useDroneAlerts({ onAlert }: UseDroneAlertsOptions = {}) {
  const [alerts, setAlerts] = useState<DroneAlert[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>('connecting');

  // Keep latest `onAlert` callback in a ref so we don't re-create the socket
  // every time the parent re-renders.
  const onAlertRef = useRef(onAlert);
  useEffect(() => {
    onAlertRef.current = onAlert;
  }, [onAlert]);

  const pushAlert = useCallback((alert: DroneAlert) => {
    setAlerts((prev) => {
      const next = [alert, ...prev];
      return next.length > MAX_ALERTS ? next.slice(0, MAX_ALERTS) : next;
    });
    onAlertRef.current?.(alert);
  }, []);

  useEffect(() => {
    if (env.wsTransport === 'native') {
      // --- Native WebSocket transport ----------------------------------
      let ws: WebSocket | null = null;
      let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

      const connect = () => {
        setStatus('connecting');
        try {
          ws = new WebSocket(env.wsUrl);
        } catch (err) {
          console.error('[useDroneAlerts] native WS init error', err);
          setStatus('disconnected');
          reconnectTimer = setTimeout(connect, 3000);
          return;
        }

        ws.onopen = () => setStatus('connected');
        ws.onclose = () => {
          setStatus('disconnected');
          reconnectTimer = setTimeout(connect, 3000);
        };
        ws.onerror = (err) => {
          console.warn('[useDroneAlerts] native WS error', err);
        };
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data) as DroneAlert;
            if (data?.type === 'drone_alert') pushAlert(data);
          } catch (err) {
            console.warn('[useDroneAlerts] malformed WS payload', err);
          }
        };
      };

      connect();

      return () => {
        if (reconnectTimer) clearTimeout(reconnectTimer);
        ws?.close();
      };
    }

    // --- Socket.IO transport -------------------------------------------
    setStatus('connecting');
    const socket: Socket = io(env.wsUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1500,
    });

    socket.on('connect', () => setStatus('connected'));
    socket.on('disconnect', () => setStatus('disconnected'));
    socket.on('connect_error', (err) => {
      console.warn('[useDroneAlerts] socket.io connect_error', err.message);
      setStatus('disconnected');
    });

    const handler = (payload: DroneAlert) => {
      if (payload?.type === 'drone_alert') pushAlert(payload);
    };

    socket.on(env.wsEvent, handler);
    // Also listen on a conventional channel name, for flexibility.
    socket.on('alert', handler);

    return () => {
      socket.off(env.wsEvent, handler);
      socket.off('alert', handler);
      socket.disconnect();
    };
  }, [pushAlert]);

  /**
   * Inject an alert manually - used by the demo button to simulate activity
   * when no backend is available.
   */
  const injectAlert = useCallback(
    (alert: DroneAlert) => pushAlert(alert),
    [pushAlert],
  );

  /** Clear the in-memory alert buffer. */
  const clearAlerts = useCallback(() => setAlerts([]), []);

  return { alerts, status, injectAlert, clearAlerts };
}

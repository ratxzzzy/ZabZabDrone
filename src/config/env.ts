/**
 * Centralized environment configuration.
 * All `VITE_*` variables are read here so the rest of the app can stay typed.
 */

const toNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  /** WebSocket / Socket.IO URL for the FastAPI backend. */
  wsUrl: import.meta.env.VITE_WS_URL ?? 'http://localhost:8000',

  /** Transport type: "socketio" or "native". */
  wsTransport:
    (import.meta.env.VITE_WS_TRANSPORT as 'socketio' | 'native' | undefined) ??
    'socketio',

  /** Event name used by the backend when emitting alerts over Socket.IO. */
  wsEvent: import.meta.env.VITE_WS_EVENT ?? 'drone_alert',

  /** Optional REST API base URL for sensor persistence. */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',

  /** Optional Mapbox token for premium tiles. */
  mapboxToken: import.meta.env.VITE_MAPBOX_TOKEN ?? '',

  /** Default map center. */
  defaultCenter: {
    lat: toNumber(import.meta.env.VITE_DEFAULT_LAT, -34.9011),
    lng: toNumber(import.meta.env.VITE_DEFAULT_LNG, -56.1645),
  },
  defaultZoom: toNumber(import.meta.env.VITE_DEFAULT_ZOOM, 13),
} as const;

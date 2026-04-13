/**
 * Core domain types for AcousticDroneGuard dashboard.
 */

/** Status of a physical acoustic sensor. */
export type SensorStatus = 'online' | 'offline' | 'degraded';

/** A physical acoustic sensor deployed in the field. */
export interface Sensor {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  status: SensorStatus;
  /** ISO timestamp of the last heartbeat received from this sensor. */
  lastSeen?: string;
}

/**
 * A drone alert event received from the backend over WebSocket.
 * Mirrors the JSON payload sent by the FastAPI server.
 */
export interface DroneAlert {
  /** Discriminant - always "drone_alert" from the backend. */
  type: 'drone_alert';
  sensor_id: string;
  /** ISO 8601 timestamp. */
  timestamp: string;
  latitude: number;
  longitude: number;
  /** Detection confidence in the [0, 1] range. */
  confidence: number;
  /** Dominant frequency peak in Hz. */
  frequency_peak: number;
  message: string;
  /** Optional URL to an audio clip of the detection. */
  audio_url?: string;
}

/** Filter state applied to the alerts table. */
export interface AlertFilters {
  sensorId: string | 'all';
  minConfidence: number;
  /** ISO date string (yyyy-MM-dd) or empty string for no filter. */
  date: string;
}

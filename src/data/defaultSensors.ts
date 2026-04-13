import type { Sensor } from '@/types';

/**
 * Default sensors used when the dashboard is started for the first time.
 * These positions are placeholders - they will be overwritten by localStorage
 * values (or backend data) once the user drags the markers.
 */
export const DEFAULT_SENSORS: Sensor[] = [
  {
    id: 'sensor-01',
    name: 'North Perimeter',
    latitude: -34.9011,
    longitude: -56.1645,
    status: 'online',
  },
  {
    id: 'sensor-02',
    name: 'East Gate',
    latitude: -34.9035,
    longitude: -56.1595,
    status: 'online',
  },
  {
    id: 'sensor-03',
    name: 'South Tower',
    latitude: -34.9065,
    longitude: -56.1665,
    status: 'offline',
  },
];

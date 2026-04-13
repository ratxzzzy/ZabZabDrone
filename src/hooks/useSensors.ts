import { useCallback, useEffect, useState } from 'react';
import type { Sensor, SensorStatus } from '@/types';
import { DEFAULT_SENSORS } from '@/data/defaultSensors';
import { env } from '@/config/env';

const STORAGE_KEY = 'adg.sensors.v1';

/**
 * Persist sensors in localStorage and (optionally) on the backend.
 * Returns the current sensor list plus mutators to update a sensor position
 * and its status.
 */
export function useSensors() {
  const [sensors, setSensors] = useState<Sensor[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Sensor[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      /* ignore parse errors - fall back to defaults */
    }
    return DEFAULT_SENSORS;
  });

  // Persist to localStorage whenever the list changes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sensors));
    } catch {
      /* storage full / disabled - silently ignore */
    }
  }, [sensors]);

  /** Persist a single sensor on the backend if an API base URL is configured. */
  const syncToBackend = useCallback(async (sensor: Sensor) => {
    if (!env.apiBaseUrl) return;
    try {
      await fetch(`${env.apiBaseUrl}/sensors/${sensor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sensor),
      });
    } catch (err) {
      console.warn('[useSensors] failed to sync sensor to backend', err);
    }
  }, []);

  /** Update the geographic position of a sensor (after a drag). */
  const updateSensorPosition = useCallback(
    (id: string, latitude: number, longitude: number) => {
      setSensors((prev) => {
        const next = prev.map((s) =>
          s.id === id ? { ...s, latitude, longitude } : s,
        );
        const updated = next.find((s) => s.id === id);
        if (updated) void syncToBackend(updated);
        return next;
      });
    },
    [syncToBackend],
  );

  /** Flip a sensor status (e.g. from a heartbeat event). */
  const updateSensorStatus = useCallback((id: string, status: SensorStatus) => {
    setSensors((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status, lastSeen: new Date().toISOString() }
          : s,
      ),
    );
  }, []);

  return {
    sensors,
    updateSensorPosition,
    updateSensorStatus,
  };
}

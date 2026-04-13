import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertMap } from '@/components/AlertMap';
import { SidebarAlerts } from '@/components/SidebarAlerts';
import { StatusBar } from '@/components/StatusBar';
import { useDroneAlerts } from '@/hooks/useDroneAlerts';
import { useSensors } from '@/hooks/useSensors';
import { useAlertSound } from '@/hooks/useAlertSound';
import type { DroneAlert } from '@/types';

/** How long a temporary red alert marker stays visible on the map, in ms. */
const ALERT_TTL_MS = 30_000;

/**
 * Top-level layout:
 *   ┌──────────────────────────────────────────────┐
 *   │                 StatusBar                    │
 *   ├──────────────────────────┬───────────────────┤
 *   │                          │                   │
 *   │        AlertMap          │  SidebarAlerts    │
 *   │                          │                   │
 *   └──────────────────────────┴───────────────────┘
 */
export default function App() {
  const { sensors, updateSensorPosition } = useSensors();

  const [muted, setMuted] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [liveAlerts, setLiveAlerts] = useState<DroneAlert[]>([]);

  const { play: playBeep } = useAlertSound(muted);

  const handleIncomingAlert = useCallback(
    (alert: DroneAlert) => {
      // Push to the "live" list so the temporary red marker appears.
      setLiveAlerts((prev) => [...prev, alert]);

      // Schedule removal after the TTL so the marker disappears.
      window.setTimeout(() => {
        setLiveAlerts((prev) =>
          prev.filter(
            (a) =>
              !(
                a.sensor_id === alert.sensor_id &&
                a.timestamp === alert.timestamp
              ),
          ),
        );
      }, ALERT_TTL_MS);

      playBeep();
    },
    [playBeep],
  );

  const { alerts, status, injectAlert, clearAlerts } = useDroneAlerts({
    onAlert: handleIncomingAlert,
  });

  // Set of sensor IDs that currently have a live alert, used to flash markers.
  const alertSensorIds = useMemo(
    () => new Set(liveAlerts.map((a) => a.sensor_id)),
    [liveAlerts],
  );

  // Alerts received "today" (device-local day).
  const alertsToday = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return alerts.filter((a) => a.timestamp.slice(0, 10) === todayIso).length;
  }, [alerts]);

  const onlineCount = sensors.filter((s) => s.status === 'online').length;

  /**
   * Developer helper: simulates a drone alert for a random online sensor.
   * Useful when the backend is not yet reachable.
   */
  const simulateAlert = useCallback(() => {
    const target =
      sensors.find((s) => s.status === 'online') ?? sensors[0];
    if (!target) return;

    const fake: DroneAlert = {
      type: 'drone_alert',
      sensor_id: target.id,
      timestamp: new Date().toISOString(),
      latitude: target.latitude + (Math.random() - 0.5) * 0.002,
      longitude: target.longitude + (Math.random() - 0.5) * 0.002,
      confidence: Math.round((0.6 + Math.random() * 0.4) * 100) / 100,
      frequency_peak: Math.round(200 + Math.random() * 200),
      message: 'Simulated detection - motor harmonics',
    };

    injectAlert(fake);
  }, [sensors, injectAlert]);

  // Expose the simulation helper on `window` so QA can trigger from devtools.
  useEffect(() => {
    (window as unknown as { __simulateAlert?: () => void }).__simulateAlert =
      simulateAlert;
  }, [simulateAlert]);

  return (
    <div className="flex h-full min-h-screen flex-col">
      <StatusBar
        totalSensors={sensors.length}
        onlineSensors={onlineCount}
        alertsToday={alertsToday}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        connectionStatus={status}
        showHeatmap={showHeatmap}
        onToggleHeatmap={() => setShowHeatmap((h) => !h)}
        onSimulate={simulateAlert}
      />

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative min-h-[50vh] flex-1">
          <AlertMap
            sensors={sensors}
            alerts={alerts}
            liveAlerts={liveAlerts}
            alertSensorIds={alertSensorIds}
            showHeatmap={showHeatmap}
            onSensorDragEnd={updateSensorPosition}
          />
        </div>

        <SidebarAlerts
          alerts={alerts}
          sensors={sensors}
          alertSensorIds={alertSensorIds}
          onClearAlerts={clearAlerts}
        />
      </main>
    </div>
  );
}

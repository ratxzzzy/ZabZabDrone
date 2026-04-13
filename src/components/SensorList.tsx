import { Antenna, CircleDot } from 'lucide-react';
import type { Sensor } from '@/types';

interface SensorListProps {
  sensors: Sensor[];
  alertSensorIds: Set<string>;
}

/** Compact list of sensors with online/offline status indicator. */
export function SensorList({ sensors, alertSensorIds }: SensorListProps) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <Antenna className="h-3.5 w-3.5" />
        Active Sensors
      </h2>

      <ul className="flex max-h-56 flex-col gap-1 overflow-y-auto pr-1">
        {sensors.map((sensor) => {
          const isOnline = sensor.status === 'online';
          const hasAlert = alertSensorIds.has(sensor.id);
          return (
            <li
              key={sensor.id}
              className={`flex items-center justify-between rounded-md border border-white/5 bg-background-card/50 px-3 py-2 text-xs transition ${
                hasAlert ? 'ring-1 ring-red-400/60' : ''
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <CircleDot
                  className={`h-3 w-3 shrink-0 ${
                    hasAlert
                      ? 'text-red-400 animate-pulse'
                      : isOnline
                        ? 'text-emerald-400'
                        : 'text-slate-500'
                  }`}
                />
                <div className="min-w-0">
                  <div className="truncate font-medium text-slate-100">
                    {sensor.name}
                  </div>
                  <div className="truncate font-mono text-[10px] text-slate-500">
                    {sensor.id}
                  </div>
                </div>
              </div>
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider ${
                  isOnline ? 'text-emerald-400' : 'text-slate-500'
                }`}
              >
                {sensor.status}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

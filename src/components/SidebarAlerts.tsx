import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Filter, ListFilter, Play, Siren, Trash2 } from 'lucide-react';
import type { AlertFilters, DroneAlert, Sensor } from '@/types';
import { SensorList } from './SensorList';

interface SidebarAlertsProps {
  alerts: DroneAlert[];
  sensors: Sensor[];
  alertSensorIds: Set<string>;
  onClearAlerts: () => void;
}

const MAX_ROWS = 50;

/** Right-hand sidebar - sensor list, filter toolbar and alert table. */
export function SidebarAlerts({
  alerts,
  sensors,
  alertSensorIds,
  onClearAlerts,
}: SidebarAlertsProps) {
  const [filters, setFilters] = useState<AlertFilters>({
    sensorId: 'all',
    minConfidence: 0,
    date: '',
  });

  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return alerts
      .filter((a) => {
        if (filters.sensorId !== 'all' && a.sensor_id !== filters.sensorId)
          return false;
        if (a.confidence < filters.minConfidence) return false;
        if (filters.date) {
          const day = a.timestamp.slice(0, 10);
          if (day !== filters.date) return false;
        }
        return true;
      })
      .slice(0, MAX_ROWS);
  }, [alerts, filters]);

  const playClip = (url: string) => {
    setPlayingUrl(url);
    const el = new Audio(url);
    el.play().catch((err) => console.warn('audio failed', err));
    el.onended = () => setPlayingUrl(null);
  };

  return (
    <aside className="flex h-full w-full max-w-md flex-col gap-4 overflow-hidden border-l border-white/5 bg-background-panel/80 p-4 backdrop-blur-md">
      <SensorList sensors={sensors} alertSensorIds={alertSensorIds} />

      {/* Filters ------------------------------------------------------ */}
      <section className="flex flex-col gap-2">
        <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Filter className="h-3.5 w-3.5" />
          Filters
        </h2>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[11px] text-slate-400">
            Sensor
            <select
              value={filters.sensorId}
              onChange={(e) =>
                setFilters((f) => ({ ...f, sensorId: e.target.value }))
              }
              className="rounded-md border border-white/10 bg-background-card/80 px-2 py-1 text-xs text-slate-100 focus:border-cyan-400/60 focus:outline-none"
            >
              <option value="all">All sensors</option>
              {sensors.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] text-slate-400">
            Date
            <input
              type="date"
              value={filters.date}
              onChange={(e) =>
                setFilters((f) => ({ ...f, date: e.target.value }))
              }
              className="rounded-md border border-white/10 bg-background-card/80 px-2 py-1 text-xs text-slate-100 focus:border-cyan-400/60 focus:outline-none"
            />
          </label>

          <label className="col-span-2 flex flex-col gap-1 text-[11px] text-slate-400">
            Min. confidence: {(filters.minConfidence * 100).toFixed(0)}%
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={filters.minConfidence}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  minConfidence: Number(e.target.value),
                }))
              }
              className="accent-cyan-400"
            />
          </label>
        </div>
      </section>

      {/* Alerts table ------------------------------------------------- */}
      <section className="flex min-h-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <ListFilter className="h-3.5 w-3.5" />
            Recent Alerts
            <span className="rounded bg-background-card px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              {filtered.length}
            </span>
          </h2>
          <button
            type="button"
            onClick={onClearAlerts}
            title="Clear alerts"
            className="flex items-center gap-1 rounded bg-background-card/80 px-2 py-1 text-[11px] text-slate-400 ring-1 ring-white/5 hover:text-red-300"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-md border border-white/5 bg-background-card/40">
          {filtered.length === 0 ? (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center gap-2 p-6 text-center text-xs text-slate-500">
              <Siren className="h-5 w-5 opacity-60" />
              No alerts match the current filters.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-background-panel/95 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-2 py-2">Time</th>
                  <th className="px-2 py-2">Sensor</th>
                  <th className="px-2 py-2">Conf.</th>
                  <th className="px-2 py-2">Hz</th>
                  <th className="px-2 py-2" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((alert) => (
                  <tr
                    key={`${alert.sensor_id}-${alert.timestamp}`}
                    className="border-t border-white/5 hover:bg-white/5"
                  >
                    <td className="px-2 py-1.5 font-mono text-[11px] text-slate-300">
                      {format(parseISO(alert.timestamp), 'HH:mm:ss')}
                    </td>
                    <td className="px-2 py-1.5 text-slate-200">
                      {alert.sensor_id}
                    </td>
                    <td
                      className={`px-2 py-1.5 font-mono ${
                        alert.confidence >= 0.8
                          ? 'text-red-300'
                          : alert.confidence >= 0.5
                            ? 'text-amber-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {(alert.confidence * 100).toFixed(0)}%
                    </td>
                    <td className="px-2 py-1.5 font-mono text-slate-400">
                      {alert.frequency_peak}
                    </td>
                    <td className="px-2 py-1.5 text-right">
                      {alert.audio_url ? (
                        <button
                          type="button"
                          onClick={() => playClip(alert.audio_url!)}
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold ring-1 transition ${
                            playingUrl === alert.audio_url
                              ? 'bg-cyan-500/30 text-cyan-100 ring-cyan-400/60'
                              : 'bg-cyan-500/10 text-cyan-300 ring-cyan-400/30 hover:bg-cyan-500/20'
                          }`}
                        >
                          <Play className="h-3 w-3" />
                          Play
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </aside>
  );
}

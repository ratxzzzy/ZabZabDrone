import { BellOff, BellRing, Radio, ShieldAlert, Wifi, WifiOff } from 'lucide-react';
import type { ConnectionStatus } from '@/hooks/useDroneAlerts';

interface StatusBarProps {
  totalSensors: number;
  onlineSensors: number;
  alertsToday: number;
  muted: boolean;
  onToggleMute: () => void;
  connectionStatus: ConnectionStatus;
  showHeatmap: boolean;
  onToggleHeatmap: () => void;
  onSimulate: () => void;
}

/** Top status bar with totals and global actions. */
export function StatusBar({
  totalSensors,
  onlineSensors,
  alertsToday,
  muted,
  onToggleMute,
  connectionStatus,
  showHeatmap,
  onToggleHeatmap,
  onSimulate,
}: StatusBarProps) {
  const connectionLabel: Record<ConnectionStatus, string> = {
    connecting: 'Connecting...',
    connected: 'Live',
    disconnected: 'Offline',
  };

  const connectionColor: Record<ConnectionStatus, string> = {
    connecting: 'text-amber-400',
    connected: 'text-emerald-400',
    disconnected: 'text-red-400',
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-background-panel/80 px-4 py-3 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-400/40">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-sm font-semibold leading-tight text-slate-100">
            AcousticDroneGuard
          </h1>
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            GIS Monitoring Dashboard
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Stat label="Sensors" value={`${onlineSensors}/${totalSensors}`} />
        <Stat label="Alerts today" value={alertsToday.toString()} accent />
        <div
          className={`flex items-center gap-1.5 rounded-lg bg-background-card/70 px-3 py-1.5 text-xs font-medium ring-1 ring-white/5 ${connectionColor[connectionStatus]}`}
        >
          {connectionStatus === 'connected' ? (
            <Wifi className="h-3.5 w-3.5" />
          ) : (
            <WifiOff className="h-3.5 w-3.5" />
          )}
          {connectionLabel[connectionStatus]}
        </div>

        <button
          type="button"
          onClick={onSimulate}
          title="Inject a simulated drone alert"
          className="flex items-center gap-1.5 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 ring-1 ring-cyan-400/30 transition hover:bg-cyan-500/25"
        >
          <Radio className="h-3.5 w-3.5" />
          Simulate alert
        </button>

        <button
          type="button"
          onClick={onToggleHeatmap}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 transition ${
            showHeatmap
              ? 'bg-amber-500/20 text-amber-200 ring-amber-400/40'
              : 'bg-background-card/70 text-slate-300 ring-white/5 hover:text-white'
          }`}
        >
          Heatmap {showHeatmap ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Unmute alerts' : 'Mute alerts'}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 transition ${
            muted
              ? 'bg-red-500/20 text-red-200 ring-red-400/40'
              : 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/40'
          }`}
        >
          {muted ? (
            <BellOff className="h-3.5 w-3.5" />
          ) : (
            <BellRing className="h-3.5 w-3.5" />
          )}
          {muted ? 'Muted' : 'Sound on'}
        </button>
      </div>
    </header>
  );
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-lg bg-background-card/70 px-3 py-1.5 ring-1 ring-white/5">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div
        className={`font-mono text-sm font-semibold ${
          accent ? 'text-cyan-300' : 'text-slate-100'
        }`}
      >
        {value}
      </div>
    </div>
  );
}

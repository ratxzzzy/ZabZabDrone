import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { format, parseISO } from 'date-fns';
import type { DroneAlert, Sensor } from '@/types';
import { createAlertIcon, createSensorIcon } from './icons';
import { HeatmapLayer } from './HeatmapLayer';
import { env } from '@/config/env';

interface AlertMapProps {
  sensors: Sensor[];
  alerts: DroneAlert[];
  /** Alerts that should currently render their temporary red marker. */
  liveAlerts: DroneAlert[];
  /** Flash a sensor when it has an active alert. */
  alertSensorIds: Set<string>;
  showHeatmap: boolean;
  onSensorDragEnd: (id: string, lat: number, lng: number) => void;
}

/**
 * Handles auto-centering on the sensor cluster when the sensor list changes.
 * Kept as a child component so it can use the `useMap` hook.
 */
function AutoCenter({ sensors }: { sensors: Sensor[] }) {
  const map = useMap();
  const didInitialFit = useRef(false);

  useEffect(() => {
    if (didInitialFit.current) return;
    if (sensors.length === 0) return;

    if (sensors.length === 1) {
      map.setView(
        [sensors[0].latitude, sensors[0].longitude],
        env.defaultZoom,
        { animate: true },
      );
    } else {
      const bounds = L.latLngBounds(
        sensors.map((s) => [s.latitude, s.longitude] as [number, number]),
      );
      map.fitBounds(bounds.pad(0.35), { animate: true });
    }
    didInitialFit.current = true;
  }, [map, sensors]);

  return null;
}

/** Chooses the tile URL based on available env configuration. */
function useTileConfig() {
  return useMemo(() => {
    if (env.mapboxToken) {
      return {
        url: `https://api.mapbox.com/styles/v1/mapbox/dark-v11/tiles/{z}/{x}/{y}?access_token=${env.mapboxToken}`,
        attribution:
          '&copy; <a href="https://www.mapbox.com/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      };
    }
    return {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    };
  }, []);
}

/**
 * Main map component. Renders:
 *  - Base tile layer (OSM or Mapbox)
 *  - Draggable sensor markers
 *  - Temporary alert markers (auto-removed after 30s by the parent)
 *  - Optional heatmap of detections
 */
export function AlertMap({
  sensors,
  alerts,
  liveAlerts,
  alertSensorIds,
  showHeatmap,
  onSensorDragEnd,
}: AlertMapProps) {
  const tile = useTileConfig();
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  // Cleanup any playing audio clip when the component unmounts.
  useEffect(() => () => audio?.pause(), [audio]);

  const playClip = (url: string) => {
    audio?.pause();
    const el = new Audio(url);
    el.play().catch((err) => console.warn('[AlertMap] audio play failed', err));
    setAudio(el);
  };

  return (
    <MapContainer
      center={[env.defaultCenter.lat, env.defaultCenter.lng]}
      zoom={env.defaultZoom}
      className="h-full w-full"
      zoomControl={true}
      scrollWheelZoom
    >
      <TileLayer url={tile.url} attribution={tile.attribution} />
      <AutoCenter sensors={sensors} />
      <HeatmapLayer alerts={alerts} enabled={showHeatmap} />

      {/* Sensor markers (draggable) ------------------------------------ */}
      {sensors.map((sensor) => (
        <Marker
          key={sensor.id}
          position={[sensor.latitude, sensor.longitude]}
          draggable
          icon={createSensorIcon(sensor.status, alertSensorIds.has(sensor.id))}
          eventHandlers={{
            dragend: (event) => {
              const { lat, lng } = (event.target as L.Marker).getLatLng();
              onSensorDragEnd(sensor.id, lat, lng);
            },
          }}
        >
          <Popup>
            <div className="min-w-[180px]">
              <div className="mb-1 flex items-center justify-between gap-2">
                <strong className="text-cyan-300">{sensor.name}</strong>
                <span
                  className={
                    sensor.status === 'online'
                      ? 'text-[10px] font-semibold uppercase tracking-wider text-emerald-400'
                      : 'text-[10px] font-semibold uppercase tracking-wider text-slate-400'
                  }
                >
                  {sensor.status}
                </span>
              </div>
              <div className="alert-popup-meta">
                ID: {sensor.id}
                <br />
                Lat: {sensor.latitude.toFixed(5)}
                <br />
                Lng: {sensor.longitude.toFixed(5)}
              </div>
              <div className="mt-2 text-[11px] text-slate-400">
                Tip: drag the marker to relocate.
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Temporary alert markers --------------------------------------- */}
      {liveAlerts.map((alert) => (
        <Marker
          key={`${alert.sensor_id}-${alert.timestamp}`}
          position={[alert.latitude, alert.longitude]}
          icon={createAlertIcon()}
        >
          <Popup autoClose={false} closeOnClick={false}>
            <div className="min-w-[200px] animate-fade-in">
              <div className="alert-popup-title">DRONE DETECTED</div>
              <div className="text-[13px] text-slate-200">{alert.message}</div>
              <div className="alert-popup-meta mt-2">
                Sensor: {alert.sensor_id}
                <br />
                Confidence: {(alert.confidence * 100).toFixed(1)}%
                <br />
                Peak: {alert.frequency_peak} Hz
                <br />
                {format(parseISO(alert.timestamp), 'yyyy-MM-dd HH:mm:ss')}
              </div>
              {alert.audio_url && (
                <button
                  type="button"
                  onClick={() => playClip(alert.audio_url!)}
                  className="mt-3 w-full rounded bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                >
                  ▶ Play audio clip
                </button>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

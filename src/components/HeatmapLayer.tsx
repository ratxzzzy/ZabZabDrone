import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import type { DroneAlert } from '@/types';

interface HeatmapLayerProps {
  alerts: DroneAlert[];
  enabled: boolean;
}

// leaflet.heat doesn't ship TS types that match the current API, so we alias
// the augmented function on `L` manually.
type HeatLayer = L.Layer & { setLatLngs: (points: number[][]) => void };
type HeatLayerFactory = (
  latlngs: number[][],
  options?: Record<string, unknown>,
) => HeatLayer;

/**
 * Renders a leaflet.heat layer on top of the map with recent alerts.
 * Heat intensity is driven by the alert confidence value.
 */
export function HeatmapLayer({ alerts, enabled }: HeatmapLayerProps) {
  const map = useMap();

  useEffect(() => {
    if (!enabled) return;

    const heatLayer = (L as unknown as { heatLayer: HeatLayerFactory }).heatLayer(
      alerts.map((a) => [a.latitude, a.longitude, a.confidence]),
      {
        radius: 30,
        blur: 22,
        maxZoom: 17,
        gradient: {
          0.2: '#22d3ee',
          0.5: '#f59e0b',
          0.8: '#ef4444',
          1.0: '#fca5a5',
        },
      },
    );

    heatLayer.addTo(map);
    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, alerts, enabled]);

  return null;
}

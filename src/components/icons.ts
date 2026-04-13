import L from 'leaflet';

// Leaflet's default marker icons break with bundlers because of the way they
// resolve asset URLs. We replace them with inline SVG divIcons so everything
// is self-contained and themeable via CSS.

/** Build an SVG string for an antenna/microphone sensor icon. */
const sensorSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 2v8"/>
    <path d="M5 8a7 7 0 0 0 14 0"/>
    <path d="M8 8a4 4 0 0 0 8 0"/>
    <circle cx="12" cy="13" r="1.5"/>
    <path d="M12 14v6"/>
    <path d="M9 22h6"/>
  </svg>
`;

/** Build an SVG string for an alert/drone icon. */
const alertSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 9v4"/>
    <path d="M12 17h.01"/>
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
  </svg>
`;

/**
 * Custom sensor marker. `status` drives the border color (online/offline),
 * `withAlert` toggles the red pulse animation.
 */
export function createSensorIcon(
  status: 'online' | 'offline' | 'degraded',
  withAlert = false,
): L.DivIcon {
  const offlineClass = status === 'online' ? '' : 'offline';
  const alertClass = withAlert ? 'alert' : '';
  const pulse = withAlert ? '<span class="pulse-ring"></span>' : '';

  return L.divIcon({
    className: `drone-marker ${offlineClass} ${alertClass}`.trim(),
    html: `<div class="marker-dot">${sensorSvg}${pulse}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

/** Temporary "boom" marker placed at the alert location for 30 seconds. */
export function createAlertIcon(): L.DivIcon {
  return L.divIcon({
    className: 'drone-marker alert',
    html: `<div class="marker-dot">${alertSvg}<span class="pulse-ring"></span></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

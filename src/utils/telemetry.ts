import { SpeedUnit } from '../types/car';

const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

export function convertSpeed(speedMps: number, unit: SpeedUnit): number {
  const safe = Math.max(0, Number.isFinite(speedMps) ? speedMps : 0);
  const kmh = safe * 3.6;
  return unit === 'mph' ? Math.round(kmh * 0.621371) : Math.round(kmh);
}

export function bearingToCardinal(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return '--';
  const normalized = ((deg % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return CARDINALS[index];
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const rKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return rKm * c;
}

export function formatDistance(km: number, unit: SpeedUnit): string {
  const safe = Math.max(0, Number.isFinite(km) ? km : 0);
  if (unit === 'mph') {
    return `${(safe * 0.621371).toFixed(1)} mi`;
  }
  return `${safe.toFixed(1)} km`;
}

export function formatAltitude(meters: number | null, unit: SpeedUnit): string {
  if (meters === null || !Number.isFinite(meters)) return '--';
  if (unit === 'mph') {
    return `${Math.round(meters * 3.28084)} ft`;
  }
  return `${Math.round(meters)} m`;
}

export function formatDriveDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function getSpeedAccentColor(speedKmh: number): string {
  if (speedKmh > 120) return '#FB7185';
  if (speedKmh >= 80) return '#FBBF24';
  return '#38BDF8';
}

import { formatDate, formatTime, getDayPeriod } from '../src/hooks/useClock';
import { togglePinnedPackage } from '../src/services/storageService';
import {
  bearingToCardinal,
  convertSpeed,
  formatAltitude,
  formatDistance,
  formatDriveDuration,
  getSpeedAccentColor,
  haversineDistanceKm,
} from '../src/utils/telemetry';

describe('telemetry utils', () => {
  test('converts speed in km/h and mph and clamps negatives', () => {
    expect(convertSpeed(0, 'kmh')).toBe(0);
    expect(convertSpeed(-5, 'kmh')).toBe(0);
    expect(convertSpeed(10, 'kmh')).toBe(36);
    expect(convertSpeed(27.78, 'kmh')).toBe(100);
    expect(convertSpeed(27.78, 'mph')).toBe(62);
  });

  test('maps compass bearings to 8 cardinal directions', () => {
    expect(bearingToCardinal(null)).toBe('--');
    expect(bearingToCardinal(0)).toBe('N');
    expect(bearingToCardinal(45)).toBe('NE');
    expect(bearingToCardinal(90)).toBe('E');
    expect(bearingToCardinal(135)).toBe('SE');
    expect(bearingToCardinal(180)).toBe('S');
    expect(bearingToCardinal(225)).toBe('SW');
    expect(bearingToCardinal(270)).toBe('W');
    expect(bearingToCardinal(315)).toBe('NW');
    expect(bearingToCardinal(360)).toBe('N');
  });

  test('computes haversine distance accurately', () => {
    expect(haversineDistanceKm(37.7749, -122.4194, 37.7749, -122.4194)).toBe(0);
    const sfToOak = haversineDistanceKm(37.7749, -122.4194, 37.8044, -122.2712);
    expect(sfToOak).toBeGreaterThan(12);
    expect(sfToOak).toBeLessThan(15);
  });

  test('formats distance, altitude, duration, and speed accent color', () => {
    expect(formatDistance(10, 'kmh')).toBe('10.0 km');
    expect(formatDistance(10, 'mph')).toBe('6.2 mi');
    expect(formatAltitude(null, 'kmh')).toBe('--');
    expect(formatAltitude(100, 'kmh')).toBe('100 m');
    expect(formatAltitude(100, 'mph')).toBe('328 ft');
    expect(formatDriveDuration(65)).toBe('01:05');
    expect(formatDriveDuration(3661)).toBe('1:01:01');
    expect(getSpeedAccentColor(60)).toBe('#38BDF8');
    expect(getSpeedAccentColor(95)).toBe('#FBBF24');
    expect(getSpeedAccentColor(135)).toBe('#FB7185');
  });
});

describe('clock helpers', () => {
  test('formats 12-hour and 24-hour times, date, and day period', () => {
    const dt = new Date(2026, 11, 29, 20, 5, 0);
    expect(formatTime(dt, false)).toEqual({ digits: '8:05', period: 'PM' });
    expect(formatTime(dt, true)).toEqual({ digits: '20:05', period: '' });
    expect(formatDate(dt)).toBe('Tuesday, Dec 29');
    expect(getDayPeriod(dt)).toBe('evening');
  });
});

describe('pinned apps helper', () => {
  test('toggles pinned packages with a max cap of 4', () => {
    expect(togglePinnedPackage(['a', 'b'], 'c')).toEqual(['a', 'b', 'c']);
    expect(togglePinnedPackage(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
    expect(togglePinnedPackage(['a', 'b', 'c', 'd'], 'e')).toEqual(['b', 'c', 'd', 'e']);
  });
});

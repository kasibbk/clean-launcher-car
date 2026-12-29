export type CarAppCategory = 'all' | 'navigation' | 'media' | 'car' | 'apps';
export type SpeedUnit = 'kmh' | 'mph';
export type DayPeriod = 'morning' | 'afternoon' | 'evening' | 'night';

export interface CarAppItem {
  packageName: string;
  name: string;
  category: Exclude<CarAppCategory, 'all'>;
  icon?: string;
  accentColor: string;
  fallbackIcon?: string;
}

export interface CarTelemetry {
  speedMps: number;
  bearingDeg: number | null;
  altitudeM: number | null;
  accuracyM: number | null;
  latitude: number | null;
  longitude: number | null;
  hasGpsFix: boolean;
}

export interface VehicleDeviceInfo {
  voltageV: number | null;
  batteryPct: number | null;
  tempC: number | null;
  isCharging: boolean;
  btEnabled: boolean;
  btDeviceName: string | null;
}

export interface MediaTrack {
  id: string;
  title: string;
  artist: string;
  sourceApp: string;
  accentColor: string;
  artwork?: string;
  packageName?: string;
}

export interface NowPlayingState {
  hasPermission: boolean;
  hasActiveSession: boolean;
  title: string | null;
  artist: string | null;
  album: string | null;
  sourceApp: string | null;
  packageName: string | null;
  isPlaying: boolean;
  artwork: string | null;
}

export interface WallpaperPreset {
  id: string;
  label: string;
  uri: string | null;
  previewColor: string;
}

export interface CarLauncherSettings {
  speedUnit: SpeedUnit;
  use24Hour: boolean;
  backgroundImageUri: string | null;
  navigationPackage: string | null;
  carSettingsPackage: string | null;
  phonePackage: string | null;
  demoDriveMode: boolean;
}

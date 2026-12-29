import { NativeEventEmitter, NativeModules, Platform } from 'react-native';
import { ACCENT_PALETTE, FALLBACK_CAR_APPS } from '../data/fallbackData';
import { CarAppItem, CarTelemetry, NowPlayingState, VehicleDeviceInfo } from '../types/car';

type MediaKeyAction = 'PLAY_PAUSE' | 'NEXT' | 'PREVIOUS' | 'STOP';

interface NativeCarAppRecord {
  packageName: string;
  name: string;
  category?: string;
  icon?: string;
}

interface CarLauncherNativeModule {
  getInstalledApps(): Promise<NativeCarAppRecord[]>;
  launchApp(packageName: string): Promise<boolean>;
  openAppSettings(packageName: string): void;
  openBluetoothSettings(): Promise<boolean>;
  openSystemSettings(): Promise<boolean>;
  openNavigationApp(preferredPackage: string | null): Promise<string | null>;
  openCarSettings(preferredPackage: string | null): Promise<string | null>;
  openPhoneApp(preferredPackage: string | null): Promise<string | null>;
  startTelemetry(): void;
  stopTelemetry(): void;
  getVehicleDeviceInfo(): Promise<VehicleDeviceInfo>;
  hasMediaListenerAccess(): Promise<boolean>;
  openNotificationListenerSettings(): Promise<boolean>;
  getNowPlaying(): Promise<NowPlayingState>;
  startMediaSessionTracking(): void;
  stopMediaSessionTracking(): void;
  sendMediaKey(action: MediaKeyAction): Promise<boolean>;
  toggleMute(): Promise<boolean>;
  isDefaultLauncher(): Promise<boolean>;
  requestDefaultLauncher(): Promise<string>;
  pickBackgroundImage(): Promise<string | null>;
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

const nativeModule = NativeModules.CarLauncher as CarLauncherNativeModule | undefined;

export function isNativeCarLauncherAvailable(): boolean {
  return Platform.OS === 'android' && Boolean(nativeModule?.getInstalledApps);
}

function getAccentForPackage(packageName: string): string {
  let hash = 0;
  for (let i = 0; i < packageName.length; i += 1) {
    hash = (hash * 31 + packageName.charCodeAt(i)) >>> 0;
  }
  return ACCENT_PALETTE[hash % ACCENT_PALETTE.length];
}

function normalizeCategory(value?: string): CarAppItem['category'] {
  if (value === 'navigation' || value === 'media' || value === 'car' || value === 'apps') {
    return value;
  }
  return 'apps';
}

export async function getInstalledApps(): Promise<CarAppItem[]> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) {
    return FALLBACK_CAR_APPS;
  }
  try {
    const records = await nativeModule.getInstalledApps();
    if (!Array.isArray(records) || records.length === 0) {
      return FALLBACK_CAR_APPS;
    }
    return records.map((rec) => {
      const category = normalizeCategory(rec.category);
      return {
        packageName: rec.packageName,
        name: rec.name || rec.packageName,
        category,
        icon: rec.icon,
        accentColor: getAccentForPackage(rec.packageName),
        fallbackIcon:
          category === 'navigation'
            ? 'navigate'
            : category === 'media'
            ? 'musical-notes'
            : category === 'car'
            ? 'car-sport'
            : 'apps',
      };
    });
  } catch {
    return FALLBACK_CAR_APPS;
  }
}

export async function launchApp(packageName: string): Promise<boolean> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return false;
  try {
    return await nativeModule.launchApp(packageName);
  } catch {
    return false;
  }
}

export function openAppSettings(packageName: string): void {
  if (isNativeCarLauncherAvailable() && nativeModule) {
    nativeModule.openAppSettings(packageName);
  }
}

export async function openBluetoothSettings(): Promise<boolean> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return false;
  try {
    return await nativeModule.openBluetoothSettings();
  } catch {
    return false;
  }
}

export async function openSystemSettings(): Promise<boolean> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return false;
  try {
    return await nativeModule.openSystemSettings();
  } catch {
    return false;
  }
}

export async function openNavigationApp(
  preferredPackage: string | null
): Promise<string | null> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return null;
  try {
    return await nativeModule.openNavigationApp(preferredPackage);
  } catch {
    return null;
  }
}

export async function openCarSettings(
  preferredPackage: string | null
): Promise<string | null> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return null;
  try {
    return await nativeModule.openCarSettings(preferredPackage);
  } catch {
    return null;
  }
}

export async function openPhoneApp(
  preferredPackage: string | null
): Promise<string | null> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return null;
  try {
    return await nativeModule.openPhoneApp(preferredPackage);
  } catch {
    return null;
  }
}

export function startNativeTelemetry(): void {
  if (isNativeCarLauncherAvailable() && nativeModule) {
    nativeModule.startTelemetry();
  }
}

export function stopNativeTelemetry(): void {
  if (isNativeCarLauncherAvailable() && nativeModule) {
    nativeModule.stopTelemetry();
  }
}

export function subscribeTelemetry(
  listener: (data: CarTelemetry) => void
): () => void {
  if (!isNativeCarLauncherAvailable() || !nativeModule) {
    return () => {};
  }
  const emitter = new NativeEventEmitter(nativeModule as any);
  const subscription = emitter.addListener('carTelemetry', (data) => {
    listener(data as CarTelemetry);
  });
  return () => subscription.remove();
}

export async function getVehicleDeviceInfo(): Promise<VehicleDeviceInfo | null> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return null;
  try {
    return await nativeModule.getVehicleDeviceInfo();
  } catch {
    return null;
  }
}

export async function sendMediaKey(action: MediaKeyAction): Promise<boolean> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return false;
  try {
    return await nativeModule.sendMediaKey(action);
  } catch {
    return false;
  }
}

export async function hasMediaListenerAccess(): Promise<boolean> {
  if (!isNativeCarLauncherAvailable() || !nativeModule?.hasMediaListenerAccess) return false;
  try {
    return await nativeModule.hasMediaListenerAccess();
  } catch {
    return false;
  }
}

export async function openNotificationListenerSettings(): Promise<boolean> {
  if (!isNativeCarLauncherAvailable() || !nativeModule?.openNotificationListenerSettings) {
    return false;
  }
  try {
    return await nativeModule.openNotificationListenerSettings();
  } catch {
    return false;
  }
}

export async function getNowPlaying(): Promise<NowPlayingState | null> {
  if (!isNativeCarLauncherAvailable() || !nativeModule?.getNowPlaying) return null;
  try {
    return await nativeModule.getNowPlaying();
  } catch {
    return null;
  }
}

export function startMediaSessionTracking(): void {
  if (isNativeCarLauncherAvailable() && nativeModule?.startMediaSessionTracking) {
    nativeModule.startMediaSessionTracking();
  }
}

export function stopMediaSessionTracking(): void {
  if (isNativeCarLauncherAvailable() && nativeModule?.stopMediaSessionTracking) {
    nativeModule.stopMediaSessionTracking();
  }
}

export function subscribeMediaSession(
  listener: (state: NowPlayingState) => void
): () => void {
  if (!isNativeCarLauncherAvailable() || !nativeModule) {
    return () => {};
  }
  const emitter = new NativeEventEmitter(nativeModule as any);
  const sub = emitter.addListener('mediaSessionChanged', (data) => {
    listener(data as NowPlayingState);
  });
  return () => sub.remove();
}

export async function toggleNativeMute(): Promise<boolean | null> {
  if (!isNativeCarLauncherAvailable() || !nativeModule) return null;
  try {
    return await nativeModule.toggleMute();
  } catch {
    return null;
  }
}

export async function isDefaultLauncher(): Promise<boolean> {
  if (!isNativeCarLauncherAvailable() || !nativeModule?.isDefaultLauncher) return false;
  try {
    return await nativeModule.isDefaultLauncher();
  } catch {
    return false;
  }
}

export async function requestDefaultLauncher(): Promise<string | null> {
  if (!isNativeCarLauncherAvailable() || !nativeModule?.requestDefaultLauncher) return null;
  try {
    return await nativeModule.requestDefaultLauncher();
  } catch {
    return null;
  }
}

export async function pickBackgroundImage(): Promise<string | null> {
  if (isNativeCarLauncherAvailable() && nativeModule?.pickBackgroundImage) {
    try {
      return await nativeModule.pickBackgroundImage();
    } catch {
      return null;
    }
  }

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) {
          resolve(null);
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          resolve(typeof reader.result === 'string' ? reader.result : null);
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      };
      input.oncancel = () => resolve(null);
      input.click();
    });
  }

  return null;
}

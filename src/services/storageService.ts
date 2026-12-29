import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_PINNED_PACKAGES, DEFAULT_SETTINGS } from '../data/fallbackData';
import { CarAppItem, CarLauncherSettings } from '../types/car';

const KEYS = {
  settings: '@clean_car_launcher/settings',
  pinned: '@clean_car_launcher/pinned_apps',
} as const;

export const MAX_PINNED_APPS = 4;

export function togglePinnedPackage(
  pinned: string[],
  packageName: string,
  maxPinned = MAX_PINNED_APPS
): string[] {
  if (pinned.includes(packageName)) {
    return pinned.filter((pkg) => pkg !== packageName);
  }
  if (pinned.length >= maxPinned) {
    return [...pinned.slice(1), packageName];
  }
  return [...pinned, packageName];
}

export function reconcilePinnedPackages(
  stored: string[] | null,
  installedApps: CarAppItem[]
): string[] {
  const installedSet = new Set(installedApps.map((app) => app.packageName));
  if (stored === null) {
    const matches = DEFAULT_PINNED_PACKAGES.filter((pkg) => installedSet.has(pkg));
    return matches.length > 0
      ? matches.slice(0, MAX_PINNED_APPS)
      : installedApps.slice(0, MAX_PINNED_APPS).map((app) => app.packageName);
  }
  return stored.filter((pkg) => installedSet.has(pkg)).slice(0, MAX_PINNED_APPS);
}

export async function loadSettings(): Promise<CarLauncherSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: CarLauncherSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
  } catch {
    // Non-fatal
  }
}

export async function loadPinnedPackages(): Promise<string[] | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.pinned);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : null;
  } catch {
    return null;
  }
}

export async function savePinnedPackages(pinned: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.pinned, JSON.stringify(pinned));
  } catch {
    // Non-fatal
  }
}

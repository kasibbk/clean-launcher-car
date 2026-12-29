import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getInstalledApps,
  isNativeCarLauncherAvailable,
  launchApp as nativeLaunchApp,
} from '../services/nativeCarLauncher';
import {
  loadPinnedPackages,
  reconcilePinnedPackages,
  savePinnedPackages,
  togglePinnedPackage,
} from '../services/storageService';
import { CarAppCategory, CarAppItem } from '../types/car';

export function useCarApps() {
  const [installedApps, setInstalledApps] = useState<CarAppItem[]>([]);
  const [pinnedPackages, setPinnedPackages] = useState<string[]>([]);
  const [category, setCategory] = useState<CarAppCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const isNative = isNativeCarLauncherAvailable();

  const refreshApps = useCallback(async () => {
    setLoading(true);
    try {
      const [apps, storedPinned] = await Promise.all([
        getInstalledApps(),
        loadPinnedPackages(),
      ]);
      const reconciled = reconcilePinnedPackages(storedPinned, apps);
      setInstalledApps(apps);
      setPinnedPackages(reconciled);
      if (storedPinned === null) {
        await savePinnedPackages(reconciled);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshApps();
  }, [refreshApps]);

  const appByPackage = useMemo(() => {
    const map = new Map<string, CarAppItem>();
    for (const app of installedApps) {
      map.set(app.packageName, app);
    }
    return map;
  }, [installedApps]);

  const pinnedApps = useMemo(
    () =>
      pinnedPackages
        .map((pkg) => appByPackage.get(pkg))
        .filter((app): app is CarAppItem => Boolean(app)),
    [pinnedPackages, appByPackage]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return installedApps.filter((app) => {
      if (category !== 'all' && app.category !== category) return false;
      if (q && !app.name.toLowerCase().includes(q) && !app.packageName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [installedApps, category, searchQuery]);

  const isPinned = useCallback(
    (packageName: string) => pinnedPackages.includes(packageName),
    [pinnedPackages]
  );

  const togglePin = useCallback((packageName: string) => {
    setPinnedPackages((prev) => {
      const next = togglePinnedPackage(prev, packageName);
      savePinnedPackages(next);
      return next;
    });
  }, []);

  const launchApp = useCallback(async (app: CarAppItem): Promise<boolean> => {
    return nativeLaunchApp(app.packageName);
  }, []);

  return {
    installedApps,
    pinnedApps,
    filteredApps,
    category,
    setCategory,
    searchQuery,
    setSearchQuery,
    isPinned,
    togglePin,
    refreshApps,
    launchApp,
    loading,
    isNative,
  };
}

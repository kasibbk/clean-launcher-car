import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import { AppDrawerModal } from '../components/AppDrawerModal';
import { BottomDock } from '../components/BottomDock';
import { CarHudWidget } from '../components/CarHudWidget';
import { CarMediaWidget } from '../components/CarMediaWidget';
import { CarSettingsModal } from '../components/CarSettingsModal';
import { CockpitBackground } from '../components/CockpitBackground';
import { LauncherSettingsModal } from '../components/LauncherSettingsModal';
import { StatusToast } from '../components/StatusToast';
import { TopBar } from '../components/TopBar';
import { DEFAULT_SETTINGS } from '../data/fallbackData';
import { useCarApps } from '../hooks/useCarApps';
import { useCarTelemetry } from '../hooks/useCarTelemetry';
import { useClock } from '../hooks/useClock';
import { useMediaControls } from '../hooks/useMediaControls';
import {
  isDefaultLauncher,
  openAppSettings,
  openBluetoothSettings,
  openCarSettings,
  openNavigationApp,
  openPhoneApp,
  openSystemSettings,
  pickBackgroundImage,
  requestDefaultLauncher,
} from '../services/nativeCarLauncher';
import { loadSettings, saveSettings } from '../services/storageService';
import { COLORS, SPACING } from '../theme/tokens';
import { CarAppItem, CarLauncherSettings } from '../types/car';

export function CarLauncherScreen() {
  const [settings, setSettings] = useState<CarLauncherSettings>(DEFAULT_SETTINGS);
  const [isDefaultHome, setIsDefaultHome] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [carSettingsOpen, setCarSettingsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadSettings().then(setSettings);
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<CarLauncherSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        saveSettings(next);
        return next;
      });
    },
    []
  );

  const clock = useClock(settings.use24Hour);
  const carTelemetry = useCarTelemetry(settings.demoDriveMode);
  const media = useMediaControls();
  const apps = useCarApps();

  const checkDefaultHome = useCallback(async () => {
    if (!apps.isNative) return;
    setIsDefaultHome(await isDefaultLauncher());
  }, [apps.isNative]);

  useEffect(() => {
    if (!apps.isNative) return;
    checkDefaultHome();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkDefaultHome();
    });
    return () => sub.remove();
  }, [apps.isNative, checkDefaultHome]);

  const handleRequestDefault = useCallback(async () => {
    if (!apps.isNative) {
      showToast('Available on Android head unit');
      return;
    }
    const result = await requestDefaultLauncher();
    if (result === 'already_default') {
      setIsDefaultHome(true);
      showToast('Already default Home launcher');
    } else if (result) {
      showToast('Select Clean Car Launcher as Home');
    } else {
      showToast('Could not open Home chooser');
    }
  }, [apps.isNative, showToast]);

  const handleLaunchApp = useCallback(
    async (app: CarAppItem) => {
      const ok = await apps.launchApp(app);
      showToast(ok ? `Opening ${app.name}...` : `Preview: ${app.name}`);
    },
    [apps, showToast]
  );

  const handleOpenNavigation = useCallback(async () => {
    if (!apps.isNative) {
      showToast('Preview: Opening Android Auto / Navigation');
      return;
    }
    const pkg = await openNavigationApp(settings.navigationPackage);
    if (!pkg) {
      showToast('Android Auto / Maps not found — bind in App Drawer');
      setDrawerOpen(true);
    }
  }, [apps.isNative, settings.navigationPackage, showToast]);

  const handleOpenPhone = useCallback(async () => {
    if (!apps.isNative) {
      showToast('Preview: Opening Phone app');
      return;
    }
    const pkg = await openPhoneApp(settings.phonePackage);
    if (!pkg) {
      showToast('Phone app not found — bind in App Drawer');
      setDrawerOpen(true);
    }
  }, [apps.isNative, settings.phonePackage, showToast]);

  const handleOpenBluetooth = useCallback(async () => {
    if (!apps.isNative) {
      showToast('Preview: Opening Bluetooth Settings');
      return;
    }
    await openBluetoothSettings();
  }, [apps.isNative, showToast]);

  const handleOpenCarSettings = useCallback(async () => {
    if (!apps.isNative) {
      setCarSettingsOpen(true);
      return;
    }
    const pkg = await openCarSettings(settings.carSettingsPackage);
    if (!pkg) {
      setCarSettingsOpen(true);
    }
  }, [apps.isNative, settings.carSettingsPackage]);

  const handleOpenSystemSettings = useCallback(async () => {
    if (!apps.isNative) {
      showToast('Preview: Opening System Settings');
      return;
    }
    await openSystemSettings();
  }, [apps.isNative, showToast]);

  const handlePickWallpaper = useCallback(async () => {
    const uri = await pickBackgroundImage();
    if (uri) {
      updateSettings({ backgroundImageUri: uri });
      showToast('Wallpaper updated');
    }
  }, [showToast, updateSettings]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <CockpitBackground
        dayPeriod={clock.dayPeriod}
        accentColor={media.currentTrack?.accentColor ?? COLORS.accentCyan}
        backgroundImageUri={settings.backgroundImageUri}
      />

      <SafeAreaView style={styles.safe}>
        <View style={styles.layout}>
          <TopBar
            time={clock.time}
            dateLabel={clock.dateLabel}
            hasGpsFix={carTelemetry.telemetry.hasGpsFix}
            isDemoActive={carTelemetry.isDemoActive}
            deviceInfo={carTelemetry.deviceInfo}
            isNative={apps.isNative}
            isDefaultHome={isDefaultHome}
            onPressBluetooth={handleOpenBluetooth}
            onPressSetDefault={handleRequestDefault}
            onPressSettings={() => setSettingsOpen(true)}
          />

          <View style={styles.dashboard}>
            <CarHudWidget
              telemetry={carTelemetry.telemetry}
              deviceInfo={carTelemetry.deviceInfo}
              speedUnit={settings.speedUnit}
              tripDistanceKm={carTelemetry.tripDistanceKm}
              driveSeconds={carTelemetry.driveSeconds}
              avgSpeedKmh={carTelemetry.avgSpeedKmh}
              isDemoActive={carTelemetry.isDemoActive}
              onToggleSpeedUnit={() =>
                updateSettings({
                  speedUnit: settings.speedUnit === 'kmh' ? 'mph' : 'kmh',
                })
              }
              onToggleDemoMode={() => {
                updateSettings({ demoDriveMode: !settings.demoDriveMode });
                showToast(
                  settings.demoDriveMode ? 'Switched to live GPS' : 'Demo Drive enabled'
                );
              }}
              onResetTrip={() => {
                carTelemetry.resetTrip();
                showToast('Trip odometer reset');
              }}
            />

            <CarMediaWidget
              track={media.currentTrack}
              isPlaying={media.isPlaying}
              isMuted={media.isMuted}
              isNativeMedia={media.isNative}
              hasMediaAccess={media.hasMediaAccess}
              onOpenMediaAccessSettings={media.openMediaAccessSettings}
              pinnedApps={apps.pinnedApps}
              onPlayPause={media.playPause}
              onPrevious={media.previous}
              onNext={media.next}
              onToggleMute={media.toggleMute}
              onPressApp={handleLaunchApp}
              onLongPressApp={(app) => {
                apps.togglePin(app.packageName);
                showToast(`Unpinned ${app.name}`);
              }}
            />
          </View>

          <BottomDock
            onPressNavigation={handleOpenNavigation}
            onPressPhone={handleOpenPhone}
            onPressBluetooth={handleOpenBluetooth}
            onPressCarSettings={handleOpenCarSettings}
            onPressSystemSettings={handleOpenSystemSettings}
            onPressAppDrawer={() => setDrawerOpen(true)}
          />
        </View>
      </SafeAreaView>

      <AppDrawerModal
        visible={drawerOpen}
        apps={apps.filteredApps}
        category={apps.category}
        searchQuery={apps.searchQuery}
        isPinned={apps.isPinned}
        navigationPackage={settings.navigationPackage}
        carSettingsPackage={settings.carSettingsPackage}
        phonePackage={settings.phonePackage}
        isNative={apps.isNative}
        onChangeCategory={apps.setCategory}
        onChangeSearch={apps.setSearchQuery}
        onPressApp={handleLaunchApp}
        onTogglePin={(app) => {
          const wasPinned = apps.isPinned(app.packageName);
          apps.togglePin(app.packageName);
          showToast(wasPinned ? `Unpinned ${app.name}` : `Pinned ${app.name}`);
        }}
        onBindNavigation={(app) => {
          updateSettings({ navigationPackage: app.packageName });
          showToast(`Navigation set to ${app.name}`);
        }}
        onBindPhone={(app) => {
          updateSettings({ phonePackage: app.packageName });
          showToast(`Phone set to ${app.name}`);
        }}
        onBindCarSettings={(app) => {
          updateSettings({ carSettingsPackage: app.packageName });
          showToast(`Car Settings set to ${app.name}`);
        }}
        onOpenAppInfo={(app) => openAppSettings(app.packageName)}
        onClose={() => setDrawerOpen(false)}
      />

      <CarSettingsModal
        visible={carSettingsOpen}
        telemetry={carTelemetry.telemetry}
        deviceInfo={carTelemetry.deviceInfo}
        apps={apps.installedApps}
        boundPackage={settings.carSettingsPackage}
        onBindPackage={(pkg) => {
          updateSettings({ carSettingsPackage: pkg });
          showToast('Car Settings app bound');
        }}
        onOpenSystemSettings={handleOpenSystemSettings}
        onClose={() => setCarSettingsOpen(false)}
      />

      <LauncherSettingsModal
        visible={settingsOpen}
        settings={settings}
        isNative={apps.isNative}
        isDefaultHome={isDefaultHome}
        hasMediaAccess={media.hasMediaAccess}
        onUpdateSettings={(patch) => {
          updateSettings(patch);
          showToast('Settings saved');
        }}
        onPickBackgroundImage={handlePickWallpaper}
        onOpenSystemSettings={handleOpenSystemSettings}
        onOpenMediaAccessSettings={media.openMediaAccessSettings}
        onRequestDefaultLauncher={handleRequestDefault}
        onRefreshApps={() => {
          apps.refreshApps();
          showToast('Refreshing apps...');
        }}
        onClose={() => setSettingsOpen(false)}
      />

      <StatusToast message={toast} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safe: {
    flex: 1,
  },
  layout: {
    flex: 1,
    justifyContent: 'space-between',
  },
  dashboard: {
    flex: 1,
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: SPACING.screenX,
    paddingVertical: 10,
  },
});

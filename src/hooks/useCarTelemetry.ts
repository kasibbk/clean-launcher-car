import { useCallback, useEffect, useRef, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import {
  getVehicleDeviceInfo,
  isNativeCarLauncherAvailable,
  startNativeTelemetry,
  stopNativeTelemetry,
  subscribeTelemetry,
} from '../services/nativeCarLauncher';
import { CarTelemetry, VehicleDeviceInfo } from '../types/car';
import { haversineDistanceKm } from '../utils/telemetry';

const INITIAL_TELEMETRY: CarTelemetry = {
  speedMps: 0,
  bearingDeg: null,
  altitudeM: null,
  accuracyM: null,
  latitude: null,
  longitude: null,
  hasGpsFix: false,
};

const INITIAL_DEVICE: VehicleDeviceInfo = {
  voltageV: 14.1,
  batteryPct: 92,
  tempC: 33,
  isCharging: true,
  btEnabled: true,
  btDeviceName: 'Pixel Phone',
};

export function useCarTelemetry(demoDriveMode: boolean) {
  const isNative = isNativeCarLauncherAvailable();
  const isDemoActive = demoDriveMode || !isNative;

  const [telemetry, setTelemetry] = useState<CarTelemetry>(INITIAL_TELEMETRY);
  const [deviceInfo, setDeviceInfo] = useState<VehicleDeviceInfo>(
    isNative
      ? {
          voltageV: null,
          batteryPct: null,
          tempC: null,
          isCharging: false,
          btEnabled: false,
          btDeviceName: null,
        }
      : INITIAL_DEVICE
  );
  const [tripDistanceKm, setTripDistanceKm] = useState(0);
  const [driveSeconds, setDriveSeconds] = useState(0);
  const lastCoordRef = useRef<{ lat: number; lon: number } | null>(null);
  const demoTickRef = useRef(0);

  const resetTrip = useCallback(() => {
    setTripDistanceKm(0);
    setDriveSeconds(0);
    lastCoordRef.current = null;
  }, []);

  // Poll vehicle/head-unit power & Bluetooth info
  useEffect(() => {
    if (!isNative) return;
    let active = true;

    const poll = async () => {
      const info = await getVehicleDeviceInfo();
      if (active && info) {
        setDeviceInfo(info);
      }
    };

    poll();
    const timer = setInterval(poll, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isNative]);

  // Native GPS telemetry
  useEffect(() => {
    if (!isNative || demoDriveMode) return;
    let active = true;
    let unsubscribe = () => {};

    const start = async () => {
      if (Platform.OS === 'android') {
        try {
          await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          ]);
        } catch {
          // Ignore permission prompt errors
        }
      }
      if (!active) return;

      unsubscribe = subscribeTelemetry((next) => {
        setTelemetry(next);
        if (next.latitude !== null && next.longitude !== null) {
          const prev = lastCoordRef.current;
          if (prev) {
            const deltaKm = haversineDistanceKm(
              prev.lat,
              prev.lon,
              next.latitude,
              next.longitude
            );
            // Ignore GPS jitter (< 5m) and impossible jumps (> 2km/tick)
            if (deltaKm >= 0.005 && deltaKm <= 2.0) {
              setTripDistanceKm((total) => total + deltaKm);
            }
          }
          lastCoordRef.current = { lat: next.latitude, lon: next.longitude };
        }
      });

      startNativeTelemetry();
    };

    start();
    return () => {
      active = false;
      unsubscribe();
      stopNativeTelemetry();
    };
  }, [isNative, demoDriveMode]);

  // Smooth Demo Drive simulator for previewing/testing HUD
  useEffect(() => {
    if (!isDemoActive) return;

    const timer = setInterval(() => {
      demoTickRef.current += 1;
      const t = demoTickRef.current;
      // Smooth wave between ~24 km/h and ~88 km/h
      const speedKmh = 56 + 30 * Math.sin(t / 7) + 4 * Math.cos(t / 2.5);
      const speedMps = Math.max(0, speedKmh / 3.6);
      const bearingDeg = (42 + t * 2) % 360;
      const altitudeM = 138 + 8 * Math.sin(t / 12);

      setTelemetry({
        speedMps,
        bearingDeg,
        altitudeM,
        accuracyM: 4,
        latitude: 37.7749,
        longitude: -122.4194,
        hasGpsFix: true,
      });
      setTripDistanceKm((prev) => prev + speedMps / 1000);
      setDriveSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isDemoActive]);

  // Live drive time counter on native GPS mode
  useEffect(() => {
    if (isDemoActive) return;
    const timer = setInterval(() => {
      if (telemetry.hasGpsFix) {
        setDriveSeconds((prev) => prev + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isDemoActive, telemetry.hasGpsFix]);

  const avgSpeedKmh =
    driveSeconds > 0 ? (tripDistanceKm / driveSeconds) * 3600 : 0;

  return {
    telemetry,
    deviceInfo,
    tripDistanceKm,
    driveSeconds,
    avgSpeedKmh,
    isDemoActive,
    isNative,
    resetTrip,
  };
}

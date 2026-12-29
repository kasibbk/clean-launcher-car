import {
  CarAppItem,
  CarLauncherSettings,
  MediaTrack,
  WallpaperPreset,
} from '../types/car';

export const DEFAULT_SETTINGS: CarLauncherSettings = {
  speedUnit: 'kmh',
  use24Hour: false,
  backgroundImageUri: null,
  navigationPackage: null,
  carSettingsPackage: null,
  phonePackage: null,
  demoDriveMode: false,
};

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  { id: 'ambient', label: 'Ambient Cockpit', uri: null, previewColor: '#0F172A' },
  {
    id: 'night-highway',
    label: 'Night Highway',
    uri: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1920&q=80',
    previewColor: '#1E293B',
  },
  {
    id: 'alpine-dusk',
    label: 'Alpine Dusk',
    uri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=80',
    previewColor: '#2B4C7E',
  },
  {
    id: 'midnight-ocean',
    label: 'Midnight Ocean',
    uri: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1920&q=80',
    previewColor: '#123C4A',
  },
  {
    id: 'aurora',
    label: 'Aurora Night',
    uri: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1920&q=80',
    previewColor: '#10B981',
  },
  {
    id: 'carbon',
    label: 'Carbon Slate',
    uri: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1920&q=80',
    previewColor: '#7C2D12',
  },
];

export const ACCENT_PALETTE = [
  '#38BDF8',
  '#34D399',
  '#FBBF24',
  '#A78BFA',
  '#FB7185',
  '#2DD4BF',
  '#F97316',
  '#60A5FA',
] as const;

export const FALLBACK_CAR_APPS: CarAppItem[] = [
  {
    packageName: 'com.google.android.projection.gearhead',
    name: 'Android Auto',
    category: 'navigation',
    accentColor: '#34D399',
    fallbackIcon: 'navigate',
  },
  {
    packageName: 'com.zjinnova.zlink',
    name: 'ZLink / CarPlay',
    category: 'navigation',
    accentColor: '#38BDF8',
    fallbackIcon: 'car-sport',
  },
  {
    packageName: 'com.google.android.apps.maps',
    name: 'Google Maps',
    category: 'navigation',
    accentColor: '#22C55E',
    fallbackIcon: 'map',
  },
  {
    packageName: 'com.waze',
    name: 'Waze',
    category: 'navigation',
    accentColor: '#38BDF8',
    fallbackIcon: 'compass',
  },
  {
    packageName: 'com.spotify.music',
    name: 'Spotify',
    category: 'media',
    accentColor: '#1DB954',
    fallbackIcon: 'musical-notes',
  },
  {
    packageName: 'com.google.android.apps.youtube.music',
    name: 'YT Music',
    category: 'media',
    accentColor: '#EF4444',
    fallbackIcon: 'disc',
  },
  {
    packageName: 'com.car.radio',
    name: 'FM Radio',
    category: 'media',
    accentColor: '#F59E0B',
    fallbackIcon: 'radio',
  },
  {
    packageName: 'com.maxmpz.audioplayer',
    name: 'Poweramp',
    category: 'media',
    accentColor: '#A78BFA',
    fallbackIcon: 'headset',
  },
  {
    packageName: 'com.android.car.settings',
    name: 'Car Settings',
    category: 'car',
    accentColor: '#FBBF24',
    fallbackIcon: 'speedometer',
  },
  {
    packageName: 'org.prowl.torque',
    name: 'Torque OBD2',
    category: 'car',
    accentColor: '#FB7185',
    fallbackIcon: 'hardware-chip',
  },
  {
    packageName: 'com.car.btaudio',
    name: 'BT Audio',
    category: 'media',
    accentColor: '#60A5FA',
    fallbackIcon: 'bluetooth',
  },
  {
    packageName: 'com.android.dialer',
    name: 'Phone',
    category: 'car',
    accentColor: '#34D399',
    fallbackIcon: 'call',
  },
  {
    packageName: 'com.android.settings',
    name: 'Settings',
    category: 'car',
    accentColor: '#94A3B8',
    fallbackIcon: 'settings',
  },
  {
    packageName: 'com.google.android.youtube',
    name: 'YouTube',
    category: 'media',
    accentColor: '#EF4444',
    fallbackIcon: 'logo-youtube',
  },
  {
    packageName: 'com.car.files',
    name: 'File Manager',
    category: 'apps',
    accentColor: '#38BDF8',
    fallbackIcon: 'folder',
  },
  {
    packageName: 'com.android.chrome',
    name: 'Browser',
    category: 'apps',
    accentColor: '#2DD4BF',
    fallbackIcon: 'globe',
  },
];

export const DEFAULT_PINNED_PACKAGES = [
  'com.google.android.apps.maps',
  'com.spotify.music',
  'com.car.radio',
  'com.android.dialer',
];

export const DEMO_MEDIA_QUEUE: MediaTrack[] = [
  {
    id: 'm1',
    title: 'Night Drive',
    artist: 'Synthwave Radio',
    sourceApp: 'Spotify',
    accentColor: '#1DB954',
  },
  {
    id: 'm2',
    title: 'Pacific Coastline',
    artist: 'Ambient Roads',
    sourceApp: 'YT Music',
    accentColor: '#EF4444',
  },
  {
    id: 'm3',
    title: 'FM 104.3 Classic',
    artist: 'Live Broadcast',
    sourceApp: 'FM Radio',
    accentColor: '#F59E0B',
  },
];

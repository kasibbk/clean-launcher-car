import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { CarAppCategory, CarAppItem } from '../types/car';
import { TouchCard } from './TouchCard';

const CATEGORY_TABS: Array<{ id: CarAppCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'media', label: 'Media' },
  { id: 'car', label: 'Car' },
  { id: 'apps', label: 'Apps' },
];

interface AppDrawerModalProps {
  visible: boolean;
  apps: CarAppItem[];
  category: CarAppCategory;
  searchQuery: string;
  isPinned: (pkg: string) => boolean;
  navigationPackage: string | null;
  carSettingsPackage: string | null;
  phonePackage: string | null;
  isNative: boolean;
  onChangeCategory: (cat: CarAppCategory) => void;
  onChangeSearch: (query: string) => void;
  onPressApp: (app: CarAppItem) => void;
  onTogglePin: (app: CarAppItem) => void;
  onBindNavigation: (app: CarAppItem) => void;
  onBindPhone: (app: CarAppItem) => void;
  onBindCarSettings: (app: CarAppItem) => void;
  onOpenAppInfo: (app: CarAppItem) => void;
  onClose: () => void;
}

export function AppDrawerModal({
  visible,
  apps,
  category,
  searchQuery,
  isPinned,
  navigationPackage,
  carSettingsPackage,
  phonePackage,
  isNative,
  onChangeCategory,
  onChangeSearch,
  onPressApp,
  onTogglePin,
  onBindNavigation,
  onBindPhone,
  onBindCarSettings,
  onOpenAppInfo,
  onClose,
}: AppDrawerModalProps) {
  const [selectedApp, setSelectedApp] = useState<CarAppItem | null>(null);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (selectedApp) setSelectedApp(null);
        else onClose();
      }}
    >
      <View style={styles.backdrop}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons name="apps" size={20} color={COLORS.accentCyan} />
              <Text style={styles.title}>App Drawer</Text>
              <Text style={styles.count}>{apps.length}</Text>
            </View>

            <View style={styles.searchWrap}>
              <Ionicons name="search" size={16} color={COLORS.textMuted} />
              <TextInput
                value={searchQuery}
                onChangeText={onChangeSearch}
                placeholder="Search apps..."
                placeholderTextColor={COLORS.textMuted}
                style={styles.searchInput}
                autoCorrect={false}
              />
              {searchQuery ? (
                <Pressable onPress={() => onChangeSearch('')}>
                  <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
                </Pressable>
              ) : null}
            </View>

            <TouchCard onPress={onClose} style={styles.closeBtn} focusedStyle={styles.focused}>
              <Ionicons name="close" size={20} color={COLORS.textPrimary} />
            </TouchCard>
          </View>

          <View style={styles.tabsRow}>
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <TouchCard
                  key={tab.id}
                  onPress={() => onChangeCategory(tab.id)}
                  style={[styles.tabPill, active && styles.tabPillActive]}
                  focusedStyle={styles.focused}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {tab.label}
                  </Text>
                </TouchCard>
              );
            })}
            <Text style={styles.hint}>Hold any app to pin or bind to dock</Text>
          </View>

          <FlatList
            data={apps}
            numColumns={5}
            keyExtractor={(item) => item.packageName}
            contentContainerStyle={styles.gridContent}
            columnWrapperStyle={styles.gridRow}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No apps match your search.</Text>
              </View>
            }
            renderItem={({ item }) => {
              const pinned = isPinned(item.packageName);
              const isNav = navigationPackage === item.packageName;
              const isPhone = phonePackage === item.packageName;
              const isCar = carSettingsPackage === item.packageName;
              return (
                <TouchCard
                  onPress={() => {
                    onPressApp(item);
                    onClose();
                  }}
                  onLongPress={() => setSelectedApp(item)}
                  style={styles.appTile}
                  focusedStyle={styles.focused}
                >
                  {pinned || isNav || isPhone || isCar ? (
                    <View style={styles.badgeRow}>
                      {isNav ? (
                        <Ionicons name="navigate" size={10} color={COLORS.accentEmerald} />
                      ) : null}
                      {isPhone ? (
                        <Ionicons name="call" size={10} color="#2DD4BF" />
                      ) : null}
                      {isCar ? (
                        <Ionicons name="car-sport" size={10} color={COLORS.accentAmber} />
                      ) : null}
                      {pinned ? (
                        <Ionicons name="star" size={10} color={COLORS.accentCyan} />
                      ) : null}
                    </View>
                  ) : null}

                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: `${item.accentColor}26` },
                    ]}
                  >
                    {item.icon ? (
                      <Image source={{ uri: item.icon }} style={styles.iconImg} />
                    ) : (
                      <Ionicons
                        name={(item.fallbackIcon || 'apps') as any}
                        size={26}
                        color={item.accentColor}
                      />
                    )}
                  </View>
                  <Text style={styles.appName} numberOfLines={1}>
                    {item.name}
                  </Text>
                </TouchCard>
              );
            }}
          />

          {selectedApp ? (
            <Pressable style={styles.sheetBackdrop} onPress={() => setSelectedApp(null)}>
              <Pressable style={styles.sheet} onPress={() => {}}>
                <Text style={styles.sheetTitle}>{selectedApp.name}</Text>
                <Text style={styles.sheetPkg}>{selectedApp.packageName}</Text>

                <View style={styles.sheetActions}>
                  <TouchCard
                    onPress={() => {
                      onPressApp(selectedApp);
                      setSelectedApp(null);
                      onClose();
                    }}
                    style={[styles.sheetBtn, styles.sheetBtnPrimary]}
                  >
                    <Ionicons name="play" size={16} color={COLORS.background} />
                    <Text style={styles.sheetBtnPrimaryText}>Launch App</Text>
                  </TouchCard>

                  <TouchCard
                    onPress={() => {
                      onTogglePin(selectedApp);
                      setSelectedApp(null);
                    }}
                    style={styles.sheetBtn}
                  >
                    <Ionicons
                      name={isPinned(selectedApp.packageName) ? 'star-outline' : 'star'}
                      size={16}
                      color={COLORS.accentCyan}
                    />
                    <Text style={styles.sheetBtnText}>
                      {isPinned(selectedApp.packageName)
                        ? 'Unpin from Dashboard'
                        : 'Pin to Dashboard'}
                    </Text>
                  </TouchCard>

                  <TouchCard
                    onPress={() => {
                      onBindNavigation(selectedApp);
                      setSelectedApp(null);
                    }}
                    style={styles.sheetBtn}
                  >
                    <Ionicons name="navigate" size={16} color={COLORS.accentEmerald} />
                    <Text style={styles.sheetBtnText}>
                      Set as Navigation (Android Auto)
                    </Text>
                  </TouchCard>

                  <TouchCard
                    onPress={() => {
                      onBindPhone(selectedApp);
                      setSelectedApp(null);
                    }}
                    style={styles.sheetBtn}
                  >
                    <Ionicons name="call" size={16} color="#2DD4BF" />
                    <Text style={styles.sheetBtnText}>
                      Set as Phone App
                    </Text>
                  </TouchCard>

                  <TouchCard
                    onPress={() => {
                      onBindCarSettings(selectedApp);
                      setSelectedApp(null);
                    }}
                    style={styles.sheetBtn}
                  >
                    <Ionicons name="car-sport" size={16} color={COLORS.accentAmber} />
                    <Text style={styles.sheetBtnText}>
                      Set as Car Settings App
                    </Text>
                  </TouchCard>

                  {isNative ? (
                    <TouchCard
                      onPress={() => {
                        onOpenAppInfo(selectedApp);
                        setSelectedApp(null);
                      }}
                      style={styles.sheetBtn}
                    >
                      <Ionicons
                        name="information-circle-outline"
                        size={16}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.sheetBtnText}>App Info</Text>
                    </TouchCard>
                  ) : null}
                </View>
              </Pressable>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 7, 12, 0.90)',
    padding: 20,
  },
  container: {
    flex: 1,
    borderRadius: RADIUS.xl,
    backgroundColor: '#0D121D',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '600',
  },
  count: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  searchWrap: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    marginBottom: 10,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  tabPillActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.22)',
    borderColor: 'rgba(56, 189, 248, 0.5)',
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: 12.5,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.textPrimary,
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    marginLeft: 'auto',
  },
  gridContent: {
    paddingVertical: 6,
    gap: 10,
  },
  gridRow: {
    gap: 10,
  },
  appTile: {
    flex: 1,
    maxWidth: '20%',
    height: 98,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.045)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 8,
  },
  badgeRow: {
    position: 'absolute',
    top: 7,
    right: 8,
    flexDirection: 'row',
    gap: 4,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconImg: {
    width: 36,
    height: 36,
    borderRadius: 9,
  },
  appName: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  focused: {
    backgroundColor: COLORS.glassStrong,
  },
  sheetBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 7, 12, 0.72)',
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#131926',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
  },
  sheetTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  sheetPkg: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    marginBottom: 14,
  },
  sheetActions: {
    gap: 8,
  },
  sheetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  sheetBtnPrimary: {
    backgroundColor: COLORS.textPrimary,
  },
  sheetBtnPrimaryText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: '700',
  },
  sheetBtnText: {
    color: COLORS.textPrimary,
    fontSize: 13.5,
    fontWeight: '600',
  },
});

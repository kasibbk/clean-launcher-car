import React, { useCallback, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { COLORS } from '../theme/tokens';

export interface TouchCardProps {
  children: React.ReactNode | ((state: { focused: boolean; pressed: boolean }) => React.ReactNode);
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  focusedStyle?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}

const OUTER_LAYOUT_KEYS = [
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'maxWidth',
  'minWidth',
  'margin',
  'marginHorizontal',
  'marginVertical',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'alignSelf',
] as const;

export function TouchCard({
  children,
  onPress,
  onLongPress,
  style,
  focusedStyle,
  pressedStyle,
  disabled = false,
  accessibilityLabel,
  testID,
}: TouchCardProps) {
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;

  const animate = useCallback(
    (toValue: number) => {
      Animated.spring(scale, {
        toValue,
        friction: 7,
        tension: 160,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    },
    [scale]
  );

  const flatStyle = (StyleSheet.flatten(style) || {}) as Record<string, any>;
  const outerStyle: Record<string, any> = {};
  const innerStyle: Record<string, any> = {};

  for (const key of Object.keys(flatStyle)) {
    if ((OUTER_LAYOUT_KEYS as readonly string[]).includes(key)) {
      outerStyle[key] = flatStyle[key];
    } else {
      innerStyle[key] = flatStyle[key];
    }
  }

  const fillsOuter = outerStyle.flex !== undefined || outerStyle.flexGrow !== undefined;

  return (
    <Animated.View style={[outerStyle, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={420}
        onPressIn={() => {
          setPressed(true);
          animate(0.96);
        }}
        onPressOut={() => {
          setPressed(false);
          animate(1);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onHoverIn={Platform.OS === 'web' ? () => setFocused(true) : undefined}
        onHoverOut={Platform.OS === 'web' ? () => setFocused(false) : undefined}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={[
          styles.base,
          fillsOuter && styles.fillWidth,
          innerStyle,
          focused && styles.focused,
          focused && focusedStyle,
          pressed && pressedStyle,
          Platform.OS === 'web' && (styles.webReset as any),
        ]}
      >
        {typeof children === 'function' ? children({ focused, pressed }) : children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  fillWidth: {
    width: '100%',
  },
  focused: {
    borderColor: 'rgba(248, 250, 252, 0.45)',
  },
  webReset: {
    outlineStyle: 'none',
    cursor: 'pointer',
  } as any,
});

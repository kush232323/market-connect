// components/CustomMenuIcon.js
import React, { useEffect } from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';

const GOLD = '#D4AF37';
const ROYAL_BLUE = '#2563EB';
const TEAL = '#0D9488';

export default function CustomMenuIcon({ onPress, isOpen = false }) {
  const topRotate = useSharedValue(0);
  const topY = useSharedValue(0);
  const midOpacity = useSharedValue(1);
  const midScaleX = useSharedValue(1);
  const botRotate = useSharedValue(0);
  const botY = useSharedValue(0);
  const glow = useSharedValue(0.3);

  useEffect(() => {
    if (isOpen) {
      topRotate.value = withTiming(45, { duration: 400, easing: Easing.inOut(Easing.cubic) });
      topY.value = withTiming(7, { duration: 400, easing: Easing.inOut(Easing.cubic) });
      midOpacity.value = withTiming(0, { duration: 250 });
      midScaleX.value = withTiming(0, { duration: 250 });
      botRotate.value = withTiming(-45, { duration: 400, easing: Easing.inOut(Easing.cubic) });
      botY.value = withTiming(-7, { duration: 400, easing: Easing.inOut(Easing.cubic) });
    } else {
      topRotate.value = withTiming(0, { duration: 400, easing: Easing.inOut(Easing.cubic) });
      topY.value = withTiming(0, { duration: 400, easing: Easing.inOut(Easing.cubic) });
      midOpacity.value = withTiming(1, { duration: 350 });
      midScaleX.value = withTiming(1, { duration: 350 });
      botRotate.value = withTiming(0, { duration: 400, easing: Easing.inOut(Easing.cubic) });
      botY.value = withTiming(0, { duration: 400, easing: Easing.inOut(Easing.cubic) });
    }
  }, [isOpen]);

  useEffect(() => {
    glow.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.25, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const topStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: topY.value },
      { rotate: `${topRotate.value}deg` },
    ],
  }));

  const midStyle = useAnimatedStyle(() => ({
    opacity: midOpacity.value,
    transform: [{ scaleX: midScaleX.value }],
  }));

  const botStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: botY.value },
      { rotate: `${botRotate.value}deg` },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.wrapper}
      activeOpacity={0.9}
    >
      <Animated.View style={[styles.glowRing, glowStyle]} pointerEvents="none" />

      <LinearGradient
        colors={[ROYAL_BLUE, TEAL, GOLD, ROYAL_BLUE]}
        style={styles.gradientBorder}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.innerContainer}>
          <View style={styles.barsWrapper}>
            <Animated.View style={[styles.bar, styles.barTop, topStyle]} />
            <Animated.View style={[styles.bar, styles.barMid, midStyle]} />
            <Animated.View style={[styles.bar, styles.barBottom, botStyle]} />
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 52,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: GOLD,
    opacity: 0.3,
  },
  gradientBorder: {
    width: 48,
    height: 48,
    borderRadius: 14,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  innerContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#031B44',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  barsWrapper: {
    width: 22,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bar: {
    position: 'absolute',
    width: 22,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: GOLD,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  barTop: { top: 4 },
  barMid: { top: 9 },
  barBottom: { top: 14 },
});
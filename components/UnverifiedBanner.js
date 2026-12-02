// components/UnverifiedBanner.js — NEW
// ✅ Reusable "Unverified account" banner
// ✅ Shows on Home, Chat, Connections, Plans while unverified
// ✅ Tap to CHECK STATUS (refresh verification) — NO upload CTA
// ✅ Right "UPLOAD" button removed
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

const C = {
  red: '#DC2626',
  redSoft: '#FEF2F2',
  redDeep: '#991B1B',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',
  white: '#FFFFFF',
  navy: '#0A2540',
  gold: '#C8A951',
  border: '#FECACA',
};

export default function UnverifiedBanner({ compact = false }) {
  const navigation = useNavigation();
  const { refreshVerification, verificationStatus } = useAuth();

  const pulse = useRef(new Animated.Value(1)).current;
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 2200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  // REJECTED / SUSPENDED states
  const rejected =
    verificationStatus === '3' || verificationStatus === '4';
  const bg = rejected ? C.red : C.redSoft;
  const fg = rejected ? C.white : C.redDeep;
  const subFg = rejected ? 'rgba(255,255,255,0.85)' : C.red;
  const iconColor = rejected ? C.white : C.red;

  const handleCheckStatus = async () => {
    const res = await refreshVerification();
    if (res?.success && !res.requires_verification) {
      Alert.alert('Verified! 🎉', 'Your account is now verified.');
    } else {
      Alert.alert(
        'Still Pending',
        'Your account is still under review. Please check back later.'
      );
    }
  };

  // ✅ Tap → status-check alert (no Upload Documents option)
  const handlePress = () => {
    Alert.alert(
      'Account Not Verified',
      rejected
        ? 'Your account was rejected or suspended. Please contact support.'
        : 'Your account is pending admin verification. You can browse the app, but connecting, chatting and purchasing plans will be enabled once verified.',
      [
        { text: 'Later', style: 'cancel' },
        {
          text: 'Check Status',
          onPress: handleCheckStatus,
        },
      ]
    );
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactWrap, { backgroundColor: bg }]}
        onPress={handlePress}
        activeOpacity={0.85}
      >
        <Animated.View style={{ opacity: pulse }}>
          <Feather name="alert-circle" size={14} color={iconColor} />
        </Animated.View>
        <Text style={[styles.compactText, { color: fg }]} numberOfLines={1}>
          {rejected
            ? 'Account Rejected — Contact Support'
            : 'Account Not Verified — Tap for details'}
        </Text>
        <Feather name="chevron-right" size={14} color={fg} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.wrap, { backgroundColor: bg }]}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <View style={styles.leftIcon}>
        <MaterialCommunityIcons
          name={rejected ? 'close-octagon' : 'shield-alert'}
          size={22}
          color={iconColor}
        />
      </View>

      <View style={{ flex: 1 }}>
        <View style={styles.titleRow}>
          <Animated.View style={[styles.dot, { opacity: pulse }]}>
            <View
              style={[
                styles.dotInner,
                { backgroundColor: rejected ? C.white : C.red },
              ]}
            />
          </Animated.View>
          <Text style={[styles.title, { color: fg }]} numberOfLines={1}>
            {rejected
              ? 'ACCOUNT REJECTED'
              : 'ACCOUNT NOT VERIFIED'}
          </Text>
        </View>
        <Text style={[styles.sub, { color: subFg }]} numberOfLines={2}>
          {rejected
            ? 'Your account was rejected. Please contact support.'
            : 'Chat, connect and plan purchase are disabled until admin verifies your account.'}
        </Text>
      </View>

      {/* ✅ Right "UPLOAD" button removed — no CTA shown */}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 10,
    marginVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  leftIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  dot: {
    width: 8,
    height: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  title: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 1,
  },
  sub: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 14,
  },

  // Compact variant
  compactWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 10,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  compactText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
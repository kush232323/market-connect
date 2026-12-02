// components/Role.js — COMPACT SIZE (Smaller Cards) + IMAGE FIX
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  PixelRatio,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';

const { width: SCREEN_W } = Dimensions.get('window');

// ═══════════════════════════════════════════
// 📐 RESPONSIVE
// ═══════════════════════════════════════════
const BASE_W = 375;
const scale = (s) =>
  Math.round(
    PixelRatio.roundToNearestPixel(
      s * Math.min(Math.max(SCREEN_W / BASE_W, 0.9), 1.15)
    )
  );
const fontScale = (s) =>
  Math.round(
    PixelRatio.roundToNearestPixel(
      s * Math.min(Math.max(SCREEN_W / BASE_W, 0.95), 1.1)
    )
  );
const isSmall = SCREEN_W < 360;
const isTablet = SCREEN_W >= 600;
const PAD = isSmall ? 14 : isTablet ? 28 : 18;

// ═══════════════════════════════════════════
// 🎨 COLORS
// ═══════════════════════════════════════════
const NAVY = '#0A2540';
const WHITE = '#FFFFFF';
const GRAY = '#64748B';
const GRAY_LIGHT = '#94A3B8';
const BORDER = '#E2E8F0';
const BG_LIGHT = '#F8FAFC';
const GOLD = '#C8A951';
const GOLD_BRIGHT = '#F4D77E';
const GOLD_DEEP = '#A8893A';

// ✅ Default image fallback
const DEFAULT_ROLE_IMAGE =
  'https://via.placeholder.com/150/003366/FFFFFF?text=Role';

// ═══════════════════════════════════════════
// 🖼️ SAFE IMAGE URL BUILDER (local — api.js untouched)
// Handles: full URL, /app/uploads/..., /uploads/..., roles/x.png, x.png
// ═══════════════════════════════════════════
const APP_UPLOADS_ROOT = 'https://keshavastocktrading.com/app/uploads';
const APP_DOMAIN = 'https://keshavastocktrading.com';

const buildRoleImageUrl = (raw) => {
  if (!raw) return null;
  const p = String(raw).trim();
  if (!p) return null;

  // Already a full URL → return as-is
  if (p.startsWith('http://') || p.startsWith('https://')) return p;
  if (p.startsWith('data:') || p.startsWith('file:')) return p;

  // Full app path
  if (p.startsWith('/app/uploads/')) return `${APP_DOMAIN}${p}`;
  if (p.startsWith('app/uploads/')) return `${APP_DOMAIN}/${p}`;

  // /uploads/...  → map to /app/uploads/...
  if (p.startsWith('/uploads/')) {
    return `${APP_UPLOADS_ROOT}${p.replace('/uploads', '')}`;
  }
  if (p.startsWith('uploads/')) {
    return `${APP_UPLOADS_ROOT}/${p.replace(/^uploads\/?/, '')}`;
  }

  // Relative like "roles/x.png" or "x.png" → keep sub-folder
  const cleaned = p.replace(/^\/+/, '');
  return `${APP_UPLOADS_ROOT}/${cleaned}`;
};

// Prefer api.js builder if it produces a sane URL, else fall back to local
const resolveRoleImage = (raw) => {
  if (!raw) return null;
  try {
    const fromApi = buildImageUrl(raw);
    if (fromApi && /^https?:\/\//i.test(fromApi)) {
      // If the raw had a subfolder (roles/) but api stripped it → use local instead
      const rawClean = String(raw).split('?')[0].split('#')[0];
      const rawHasSubfolder = /\/[^/]+\/[^/]+$/.test(rawClean) &&
        !rawClean.includes('/app/uploads/') &&
        !rawClean.includes('/uploads/');
      if (rawHasSubfolder) {
        return buildRoleImageUrl(raw);
      }
      return fromApi;
    }
  } catch (e) {
    console.log('⚠️ [ROLE] api.buildImageUrl failed:', e?.message);
  }
  return buildRoleImageUrl(raw);
};

// ═══════════════════════════════════════════
// ✨ COMPACT ANIMATED ROLE ITEM
// ═══════════════════════════════════════════
const AnimatedRoleItem = ({ role, index, isActive, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const ringRotate = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowPulse = useRef(new Animated.Value(0.4)).current;
  const entrySlide = useRef(new Animated.Value(20)).current;
  const entryFade = useRef(new Animated.Value(0)).current;
  const statusPulse = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  // ✅ Image error fallback
  const [imgError, setImgError] = useState(false);

  // ─── ENTRANCE ───
  useEffect(() => {
    Animated.parallel([
      Animated.timing(entrySlide, {
        toValue: 0,
        duration: 400,
        delay: index * 60,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(entryFade, {
        toValue: 1,
        duration: 400,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // ─── RING ROTATION ───
  useEffect(() => {
    Animated.loop(
      Animated.timing(ringRotate, {
        toValue: 1,
        duration: 10000 + index * 500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  // ─── PULSE ───
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.04,
          duration: 1800 + index * 100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800 + index * 100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // ─── GLOW ───
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 0.85,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0.35,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // ─── STATUS PULSE ───
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(statusPulse, {
          toValue: 1.2,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(statusPulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // ─── SHIMMER ───
  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 3500,
        delay: index * 300,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.9,
      friction: 4,
      tension: 200,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  const ringSpin = ringRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const shimmerX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-50, 50],
  });

  const primary = role.color_primary || '#2563EB';
  const secondary = role.color_secondary || '#60A5FA';

  const shortName = (() => {
    if (!role.role_name) return '';
    const words = role.role_name.split(' ');
    if (words.length === 1) return role.role_name;
    return words.slice(0, 2).join(' ');
  })();

  // ✅ SAFE IMAGE URL + DEBUG LOG
  const builtUri = !imgError ? resolveRoleImage(role.img) : null;

  if (__DEV__) {
    console.log(
      '🖼️ [ROLE-IMG]',
      role.role_name,
      '| raw =', role.img,
      '| built =', builtUri,
      '| imgError =', imgError
    );
  }

  const imageSource = builtUri
    ? { uri: builtUri }
    : { uri: DEFAULT_ROLE_IMAGE };

  return (
    <Animated.View
      style={{
        opacity: entryFade,
        transform: [{ translateY: entrySlide }],
      }}
    >
      <TouchableOpacity
        style={styles.roleItem}
        activeOpacity={1}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View
          style={[styles.avatarWrapper, { transform: [{ scale: scaleAnim }] }]}
        >
          {isActive && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.rotatingRing,
                { transform: [{ rotate: ringSpin }] },
              ]}
            >
              <View style={styles.ringDot1} />
              <View style={styles.ringDot2} />
              <View style={styles.ringDot3} />
              <View style={styles.ringDot4} />
            </Animated.View>
          )}

          {isActive && (
            <Animated.View
              pointerEvents="none"
              style={[styles.avatarGlow, { opacity: glowPulse }]}
            />
          )}

          <Animated.View
            style={{ transform: [{ scale: isActive ? 1 : pulseAnim }] }}
          >
            <LinearGradient
              colors={
                isActive
                  ? [GOLD_BRIGHT, GOLD, GOLD_DEEP, GOLD, GOLD_BRIGHT]
                  : [primary, secondary, primary]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.avatarRing, isActive && styles.avatarRingActive]}
            >
              {isActive && (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.ringShimmer,
                    { transform: [{ translateX: shimmerX }] },
                  ]}
                >
                  <LinearGradient
                    colors={[
                      'transparent',
                      'rgba(255,255,255,0.5)',
                      'transparent',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ flex: 1, width: 20 }}
                  />
                </Animated.View>
              )}

              <View
                style={[
                  styles.avatarInner,
                  isActive && styles.avatarInnerActive,
                ]}
              >
                <Image
                  source={imageSource}
                  style={styles.avatarImage}
                  resizeMode="cover"
                  onError={(e) => {
                    if (__DEV__) {
                      console.log(
                        '❌ [ROLE-IMG-ERR]',
                        role.role_name,
                        '| uri =', imageSource.uri,
                        '| event =', e?.nativeEvent
                      );
                    }
                    setImgError(true);
                  }}
                  onLoad={() => {
                    if (__DEV__) {
                      console.log(
                        '✅ [ROLE-IMG-OK]',
                        role.role_name,
                        '| uri =', imageSource.uri
                      );
                    }
                  }}
                />
              </View>
            </LinearGradient>
          </Animated.View>

          <Animated.View
            style={[
              styles.statusDot,
              { backgroundColor: isActive ? GOLD : primary },
              isActive && styles.statusDotActive,
              { transform: [{ scale: statusPulse }] },
            ]}
          >
            <Feather
              name={isActive ? 'check' : 'check'}
              size={isActive ? 8 : 6}
              color={isActive ? NAVY : WHITE}
            />
          </Animated.View>
        </Animated.View>

        <Text
          style={[styles.roleName, isActive && styles.roleNameActive]}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {shortName}
        </Text>

        {isActive && (
          <View style={styles.activeUnderlineWrap}>
            <LinearGradient
              colors={[GOLD, GOLD_BRIGHT, GOLD]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.activeUnderline}
            />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════
// 🎯 MAIN COMPONENT
// ═══════════════════════════════════════════
export default function Role({ navigation, activeRole = null }) {
  const { getRoles } = useAuth();

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState(activeRole);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const result = await getRoles();
      if (result.success) {
        const filteredRoles = result.roles.filter(
          (r) => r.role_id !== 'ROLE011'
        );

        if (__DEV__ && filteredRoles.length > 0) {
          console.log(
            '📋 [ROLES-FETCH] sample role object:',
            JSON.stringify(filteredRoles[0], null, 2)
          );
        }

        setRoles(filteredRoles);
      }
    } catch (error) {
      console.log('❌ Roles fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  useEffect(() => {
    if (activeRole) setSelectedRole(activeRole);
  }, [activeRole]);

  const handleRolePress = (role) => {
    setSelectedRole(role.role_name);

    if (!navigation) return;

    try {
      navigation.navigate('Discover', {
        screen: 'DiscoverMain',
        params: { category: role.role_name },
        category: role.role_name,
      });
    } catch (error) {
      console.log('❌ Navigation error:', error);
      navigation.navigate('Discover', { category: role.role_name });
    }
  };

  return (
    <View style={styles.container}>
      {/* ═══ HEADER ═══ */}
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Explore Categories</Text>
        </View>
        <TouchableOpacity
          style={styles.arrowBtn}
          onPress={() => navigation.navigate('Discover')}
          activeOpacity={0.7}
        >
          <Feather name="arrow-up-right" size={14} color={NAVY} />
        </TouchableOpacity>
      </View>

      {/* ═══ CONTENT ═══ */}
      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="small" color={NAVY} />
        </View>
      ) : roles.length === 0 ? (
        <View style={styles.emptyWrap}>
          <MaterialCommunityIcons
            name="account-search"
            size={28}
            color={GRAY_LIGHT}
          />
          <Text style={styles.emptyText}>No categories available</Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {roles.map((role, index) => (
            <AnimatedRoleItem
              key={role.role_id}
              role={role}
              index={index}
              isActive={selectedRole === role.role_name}
              onPress={() => handleRolePress(role)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

// ═══════════════════════════════════════════
// 🎨 STYLES — COMPACT
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { marginBottom: 18 },

  // ─── HEADER ───
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: PAD,
  },
  title: {
    fontSize: fontScale(15),
    fontWeight: '900',
    color: NAVY,
    letterSpacing: -0.3,
  },
  arrowBtn: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(9),
    backgroundColor: BG_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BORDER,
  },

  // ─── SCROLL ───
  scrollContent: {
    paddingHorizontal: PAD,
    paddingVertical: 6,
    gap: 12,
  },

  // ─── ROLE ITEM (SMALLER) ───
  roleItem: {
    alignItems: 'center',
    width: scale(62),
  },

  avatarWrapper: {
    position: 'relative',
    marginBottom: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── ROTATING RING (SMALLER) ───
  rotatingRing: {
    position: 'absolute',
    width: scale(62),
    height: scale(62),
    borderRadius: scale(31),
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringDot1: {
    position: 'absolute',
    top: 0,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: GOLD_BRIGHT,
  },
  ringDot2: {
    position: 'absolute',
    right: 0,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: GOLD,
  },
  ringDot3: {
    position: 'absolute',
    bottom: 0,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: GOLD_BRIGHT,
  },
  ringDot4: {
    position: 'absolute',
    left: 0,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: GOLD,
  },

  // ─── GLOW (SMALLER) ───
  avatarGlow: {
    position: 'absolute',
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    backgroundColor: GOLD,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 6,
  },

  // ─── AVATAR RING (SMALLER) ───
  avatarRing: {
    width: scale(52),
    height: scale(52),
    borderRadius: scale(26),
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarRingActive: {
    shadowColor: GOLD,
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 6,
  },

  // ─── SHIMMER ───
  ringShimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 20,
    zIndex: 5,
  },

  // ─── INNER ───
  avatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: scale(24),
    backgroundColor: WHITE,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 1.5,
  },
  avatarInnerActive: {
    backgroundColor: '#FFFBEF',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: scale(22),
  },

  // ─── STATUS DOT (SMALLER) ───
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: scale(14),
    height: scale(14),
    borderRadius: scale(7),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: WHITE,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  statusDotActive: {
    width: scale(16),
    height: scale(16),
    borderRadius: scale(8),
    borderColor: WHITE,
    borderWidth: 2,
  },

  // ─── ROLE NAME (SMALLER FONT) ───
  roleName: {
    fontSize: fontScale(9.5),
    fontWeight: '800',
    color: NAVY,
    textAlign: 'center',
    letterSpacing: -0.1,
    lineHeight: fontScale(12),
    paddingHorizontal: 1,
  },
  roleNameActive: {
    color: GOLD,
    fontWeight: '900',
  },

  // ─── ACTIVE UNDERLINE ───
  activeUnderlineWrap: {
    marginTop: 3,
    width: '60%',
    height: 2,
    borderRadius: 1,
    overflow: 'hidden',
  },
  activeUnderline: {
    flex: 1,
    borderRadius: 1,
  },

  // ─── LOADER / EMPTY ───
  loaderWrap: { paddingVertical: 20, alignItems: 'center' },
  emptyWrap: { paddingVertical: 20, alignItems: 'center' },
  emptyText: {
    fontSize: fontScale(10),
    color: GRAY,
    fontWeight: '600',
    marginTop: 4,
  },
});
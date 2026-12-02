// screens/HomeScreen.js — Auto-refresh verification on refresh/focus
// ✅ UNVERIFIED BANNER on top
// ✅ Connect / Chat gated when unverified
// ✅ NO-PLAN support for Connect
// ✅ All image + hero logic preserved
// ✅ NEW: refreshVerification() called in fetchData → no app restart needed
import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Share,
  Easing,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';
import Role from '../components/Role';
import SearchBar from '../components/SearchBar';
import UnverifiedBanner from '../components/UnverifiedBanner';

const { width: SCREEN_W } = Dimensions.get('window');

const CONN_STATUS = {
  NONE: 'none',
  PENDING: '1',
  ACCEPTED: '2',
  REJECTED: '3',
  BLOCKED: '4',
};

const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  navyMid: '#0B4F8A',
  saffron: '#FF9933',
  green: '#138808',
  greenBright: '#22C55E',
  gold: '#C8A951',
  goldLight: '#F4D77E',
  goldBright: '#FFD97A',
  bg: '#F0F2F5',
  white: '#FFFFFF',
  gray: '#5A6B7B',
  grayLight: '#8B9AAB',
  border: '#D0D7DE',
  textPrimary: '#1A2B3C',
  success: '#138808',
  successSoft: '#E8F5E9',
  verified: '#0B5ED7',
  verifiedSoft: '#E7F1FF',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  amber: '#B45309',
  amberBright: '#F59E0B',
  amberSoft: '#FEF3C7',
  purple: '#6D28D9',
  purpleSoft: '#EDE9FE',
  mintBg: '#F7FBF7',
};

const isSmall = SCREEN_W < 360;
const isTablet = SCREEN_W >= 600;
const PAD = isSmall ? 8 : isTablet ? 18 : 9;
const CARD_W = (SCREEN_W - PAD * 2 - 26) / 3.4;

const FallbackAvatar = ({ name = '', size = 46, rounded = true }) => {
  const initial = (name?.trim()?.[0] || 'U').toUpperCase();
  const palette = ['#003366', '#138808', '#B45309', '#0B5ED7', '#B91C1C', '#6B21A8'];
  const colorIndex =
    (name || 'User').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    palette.length;
  const bg = palette[colorIndex] || C.navy;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: rounded ? size / 2 : 4,
        backgroundColor: bg,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: C.gold,
      }}
    >
      <Text style={{ color: C.white, fontSize: size * 0.42, fontWeight: '900', letterSpacing: 0.5 }}>
        {initial}
      </Text>
    </View>
  );
};

const stripHtml = (html) => {
  if (!html) return '';
  return String(html)
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
};

const safeNum = (val, fallback = 0) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
};

const formatCurrency = (val) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return '—';
  return `₹${n.toLocaleString('en-IN')}`;
};

const PageDivider = ({ label }) => {
  const shimmer = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmer, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.3, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const shimmerTranslate = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, SCREEN_W + 100],
  });

  return (
    <View style={styles.pageDivider}>
      <View style={styles.pageDividerLineWrap}>
        <View style={styles.pageDividerLine} />
        <Animated.View style={[styles.pageDividerShimmer, { transform: [{ translateX: shimmerTranslate }] }]} />
      </View>
      {label && (
        <View style={styles.pageDividerLabel}>
          <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <MaterialCommunityIcons name="rhombus-medium" size={7} color={C.gold} />
          </Animated.View>
          <Text style={styles.pageDividerText}>{label}</Text>
          <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <MaterialCommunityIcons name="rhombus-medium" size={7} color={C.gold} />
          </Animated.View>
        </View>
      )}
      <View style={styles.pageDividerLineWrap}>
        <View style={styles.pageDividerLine} />
        <Animated.View style={[styles.pageDividerShimmer, { transform: [{ translateX: shimmerTranslate }] }]} />
      </View>
    </View>
  );
};

const ConnectionStream = ({ metrics, navigation }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const headerShimmer = useRef(new Animated.Value(0)).current;
  const p1 = useRef(new Animated.Value(0)).current;
  const p2 = useRef(new Animated.Value(0)).current;
  const p3 = useRef(new Animated.Value(0)).current;
  const rowScales = useRef([new Animated.Value(1), new Animated.Value(1), new Animated.Value(1)]).current;
  const iconPulses = useRef([new Animated.Value(1), new Animated.Value(1), new Animated.Value(1)]).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.35, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.timing(headerShimmer, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true })
    ).start();
    iconPulses.forEach((v, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: 1.08, duration: 1800 + i * 200, useNativeDriver: true }),
          Animated.timing(v, { toValue: 1, duration: 1800 + i * 200, useNativeDriver: true }),
        ])
      ).start();
    });
    Animated.parallel([
      Animated.timing(p1, { toValue: metrics.connectionsProgress, duration: 1200, delay: 200, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(p2, { toValue: metrics.ratingProgress, duration: 1200, delay: 400, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(p3, { toValue: metrics.referralsProgress, duration: 1200, delay: 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
  }, [metrics]);

  const width1 = p1.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  const width2 = p2.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  const width3 = p3.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  const headerShimmerX = headerShimmer.interpolate({ inputRange: [0, 1], outputRange: [-100, SCREEN_W] });

  const rows = [
    {
      key: 'connections', icon: 'users', label: 'Total Connections',
      sub: 'People in your trusted circle',
      value: metrics.connections ?? 0, unit: 'people',
      status: metrics.connections > 0 ? 'ACTIVE' : 'NEW', statusColor: C.navy,
      colors: ['#003366', '#0B4F8A', '#1565C0'], width: width1,
      onPress: () => navigation?.navigate('Chats'),
    },
    {
      key: 'rating', icon: 'star', label: 'Profile Rating',
      sub: 'Your verified score from reviews',
      value: metrics.ratingDisplay || '—',
      unit: metrics.ratingCount > 0 ? `${metrics.ratingCount} reviews` : 'no reviews yet',
      status: metrics.rating > 0 ? 'RATED' : 'PENDING',
      statusColor: metrics.rating > 0 ? C.gold : C.grayLight,
      colors: ['#78350F', '#B45309', '#F59E0B'], width: width2,
      onPress: () => navigation?.navigate('Profile'),
    },
    {
      key: 'referrals', icon: 'gift', label: 'Referrals Earned',
      sub: 'Friends joined using your code',
      value: metrics.referrals ?? 0,
      unit: metrics.walletBalance > 0 ? `${formatCurrency(metrics.walletBalance)} earned` : 'people joined',
      status: metrics.referrals > 0 ? 'EARNING' : 'START', statusColor: C.greenBright,
      colors: ['#0F5132', '#138808', '#22C55E'], width: width3,
      onPress: () => navigation?.navigate('ReferEarn'),
    },
  ];

  const handlePressIn = (i) => {
    Animated.spring(rowScales[i], { toValue: 0.98, friction: 4, useNativeDriver: true }).start();
  };
  const handlePressOut = (i) => {
    Animated.spring(rowScales[i], { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  return (
    <View style={styles.streamWrap}>
      <View style={styles.streamHeader}>
        <Animated.View pointerEvents="none" style={[styles.streamHeaderShimmer, { transform: [{ translateX: headerShimmerX }] }]}>
          <LinearGradient colors={['transparent', 'rgba(200,169,81,0.15)', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, width: 80 }} />
        </Animated.View>
        <View style={styles.streamHeaderLeft}>
          <View style={styles.streamHeaderDotWrap}>
            <Animated.View style={[styles.streamHeaderDotPulse, { opacity: pulseAnim }]} />
            <View style={styles.streamHeaderDot} />
          </View>
          <View>
            <Text style={styles.streamHeaderTitle}>Your Activity</Text>
            <Text style={styles.streamHeaderSub}>Live metrics from your account</Text>
          </View>
        </View>
        <View style={styles.streamHeaderBadge}>
          <MaterialCommunityIcons name="shield-check" size={12} color={C.greenBright} />
          <Text style={styles.streamHeaderBadgeText}>LIVE</Text>
        </View>
      </View>

      <View style={styles.streamRows}>
        {rows.map((row, i) => (
          <Animated.View key={row.key} style={{ transform: [{ scale: rowScales[i] }] }}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={row.onPress}
              onPressIn={() => handlePressIn(i)}
              onPressOut={() => handlePressOut(i)}
              style={[styles.streamRow, i === rows.length - 1 && styles.streamRowLast]}
            >
              <Animated.View style={{ transform: [{ scale: iconPulses[i] }] }}>
                <LinearGradient colors={row.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.streamRowIcon}>
                  <Feather name={row.icon} size={16} color={C.white} />
                </LinearGradient>
              </Animated.View>

              <View style={styles.streamRowContent}>
                <View style={styles.streamRowTop}>
                  <Text style={styles.streamRowLabel}>{row.label}</Text>
                  <View style={[styles.streamRowChip, { backgroundColor: row.statusColor + '18' }]}>
                    <View style={[styles.streamRowChipDot, { backgroundColor: row.statusColor }]} />
                    <Text style={[styles.streamRowChipText, { color: row.statusColor }]}>{row.status}</Text>
                  </View>
                </View>
                <Text style={styles.streamRowSub}>{row.sub}</Text>
                <View style={styles.streamBarBg}>
                  <Animated.View style={{ width: row.width }}>
                    <LinearGradient colors={row.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.streamBarFill} />
                  </Animated.View>
                </View>
              </View>

              <View style={styles.streamRowRight}>
                <Text style={styles.streamRowValue}>{row.value}</Text>
                <Text style={styles.streamRowUnit} numberOfLines={1}>{row.unit}</Text>
                <Feather name="chevron-right" size={16} color={C.grayLight} style={{ marginTop: 6 }} />
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </View>
  );
};

const ProCardAvatar = ({ pro }) => {
  const [hasError, setHasError] = useState(false);
  const uri = buildImageUrl(pro.avatar);

  useEffect(() => { setHasError(false); }, [uri]);

  const showImage = !!uri && !hasError;
  if (!showImage) return <FallbackAvatar name={pro.name} size={46} rounded={true} />;

  return (
    <Image key={uri} source={{ uri }} style={styles.proCardAvatar} onError={() => setHasError(true)} />
  );
};

const ProHorizontalCard = ({ pro, status, onConnect, onChat, onCancel, onViewProfile, index }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay: index * 60, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, delay: index * 60, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [index]);

  const renderButton = () => {
    if (status === CONN_STATUS.ACCEPTED) {
      return (
        <TouchableOpacity style={[styles.cardBtn, styles.cardBtnChat]} onPress={onChat} activeOpacity={0.85}>
          <Feather name="message-circle" size={11} color={C.white} />
          <Text style={[styles.cardBtnText, { color: C.white, marginLeft: 4 }]}>Chat</Text>
        </TouchableOpacity>
      );
    }
    if (status === CONN_STATUS.PENDING) {
      return (
        <TouchableOpacity style={[styles.cardBtn, styles.cardBtnPending]} onPress={onCancel} activeOpacity={0.85}>
          <Feather name="x-circle" size={11} color={C.amber} />
          <Text style={[styles.cardBtnText, { color: C.amber, marginLeft: 4 }]}>Cancel</Text>
        </TouchableOpacity>
      );
    }
    if (status === CONN_STATUS.REJECTED) {
      return (
        <TouchableOpacity style={[styles.cardBtn, styles.cardBtnConnect]} onPress={onConnect} activeOpacity={0.85}>
          <Feather name="refresh-cw" size={11} color={C.white} />
          <Text style={[styles.cardBtnText, { color: C.white, marginLeft: 4 }]}>Retry</Text>
        </TouchableOpacity>
      );
    }
    return (
      <TouchableOpacity style={[styles.cardBtn, styles.cardBtnConnect]} onPress={onConnect} activeOpacity={0.85}>
        <Feather name="user-plus" size={11} color={C.white} />
        <Text style={[styles.cardBtnText, { color: C.white, marginLeft: 4 }]}>Connect</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Animated.View style={[styles.proCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <TouchableOpacity style={styles.proCardInner} activeOpacity={0.85} onPress={onViewProfile}>
        <View style={styles.proCardAvatarWrap}>
          <ProCardAvatar pro={pro} />
        </View>
        <Text style={styles.proCardName} numberOfLines={1}>{pro.name}</Text>
        <Text style={styles.proCardCategory} numberOfLines={1}>{pro.category}</Text>
        {pro.rating ? (
          <View style={styles.proCardRatingRow}>
            <MaterialCommunityIcons name="star" size={10} color={C.gold} />
            <Text style={styles.proCardRating}>{pro.rating}</Text>
            {pro.reviews > 0 && <Text style={styles.proCardReviews}>({pro.reviews})</Text>}
          </View>
        ) : (
          <View style={styles.proCardRatingRow} />
        )}
      </TouchableOpacity>
      {renderButton()}
    </Animated.View>
  );
};

const HeroAvatar = ({ uri, name }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => { setHasError(false); }, [uri]);

  const showImage = !!uri && !hasError;
  if (!showImage) {
    return (
      <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: C.gold, overflow: 'hidden' }}>
        <FallbackAvatar name={name} size={38} rounded={true} />
      </View>
    );
  }
  return <Image key={uri} source={{ uri }} style={styles.heroAvatar} onError={() => setHasError(true)} />;
};

export default function HomeScreen({ navigation }) {
  const {
    user,
    getProfessionals,
    checkConnectionStatus,
    sendConnectionRequest,
    getConnections,
    getReferralInfo,
    getActiveReward,
    cancelConnection,
    getVerifiedByMarketConnectPage,
    fetchUserProfile,
    socket,
    requiresVerification,
    refreshVerification,   // ✅ NEW
  } = useAuth();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const heroGlowPulse = useRef(new Animated.Value(0.4)).current;
  const avatarRing = useRef(new Animated.Value(0)).current;
  const trustPulse = useRef(new Animated.Value(1)).current;
  const referFloat = useRef(new Animated.Value(0)).current;
  const footerShimmer = useRef(new Animated.Value(0)).current;

  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connectionStatuses, setConnectionStatuses] = useState({});

  const [metrics, setMetrics] = useState({
    connections: 0, rating: 0, ratingDisplay: '—', ratingCount: 0,
    referrals: 0, walletBalance: 0,
    connectionsProgress: 0, ratingProgress: 0, referralsProgress: 0,
  });

  const [referralCode, setReferralCode] = useState('');
  const [rewardAmount, setRewardAmount] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
  const [totalReferrals, setTotalReferrals] = useState(0);
  const [verifiedPage, setVerifiedPage] = useState(null);
  const [freshProfilePhoto, setFreshProfilePhoto] = useState(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
    Animated.loop(Animated.timing(shimmerAnim, { toValue: 1, duration: 2500, easing: Easing.linear, useNativeDriver: true })).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(heroGlowPulse, { toValue: 0.9, duration: 2200, useNativeDriver: true }),
        Animated.timing(heroGlowPulse, { toValue: 0.35, duration: 2200, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(Animated.timing(avatarRing, { toValue: 1, duration: 12000, easing: Easing.linear, useNativeDriver: true })).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(trustPulse, { toValue: 1.15, duration: 1400, useNativeDriver: true }),
        Animated.timing(trustPulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(referFloat, { toValue: -5, duration: 1600, useNativeDriver: true }),
        Animated.timing(referFloat, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(Animated.timing(footerShimmer, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true })).start();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleDisconnected = (data) => {
      setConnectionStatuses((prev) => {
        const copy = { ...prev };
        Object.keys(copy).forEach((uid) => {
          if (copy[uid]?.connection?.connection_id === data.connection_id) delete copy[uid];
        });
        return copy;
      });
    };
    const handleCancelled = (data) => {
      setConnectionStatuses((prev) => {
        const copy = { ...prev };
        Object.keys(copy).forEach((uid) => {
          if (copy[uid]?.connection?.connection_id === data.connection_id) delete copy[uid];
        });
        return copy;
      });
    };
    socket.on('connection_disconnected', handleDisconnected);
    socket.on('connection_cancelled', handleCancelled);
    return () => {
      socket.off('connection_disconnected', handleDisconnected);
      socket.off('connection_cancelled', handleCancelled);
    };
  }, [socket]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // ✅ NEW: Refresh verification status from backend FIRST
      // This makes admin approvals reflect without restarting the app.
      try {
        await refreshVerification();
      } catch (e) {
        console.log('⚠️ refreshVerification error:', e?.message);
      }

      const result = await getProfessionals();
      if (result.success) {
        let data = result.professionals.slice(0, 6);
        data = data.filter((p) => p.user_id !== user?.user_id);
        setProfessionals(data);
        await fetchAllStatuses(data);
      }

      const connResult = await getConnections();
      const connectionsCount = connResult.success ? connResult.accepted?.length || 0 : 0;

      let realRating = 0;
      let realRatingCount = 0;
      let realConnections = connectionsCount;

      try {
        const profileRes = await fetchUserProfile(user?.user_id);
        if (profileRes.success && profileRes.user) {
          const u = profileRes.user;
          realRating = parseFloat(u.rating) || 0;
          realRatingCount = parseInt(u.total_reviews) || 0;
          realConnections = parseInt(u.total_connections) || connectionsCount;
          if (u.profile_photo) {
            setFreshProfilePhoto(buildImageUrl(u.profile_photo));
          } else {
            setFreshProfilePhoto(null);
          }
        }
      } catch (e) {
        console.log('Profile fetch error:', e);
      }

      let realReferrals = 0;
      let realWalletBalance = 0;
      const infoResult = await getReferralInfo();
      if (infoResult.success) {
        setReferralCode(infoResult.referral_code || '');
        realWalletBalance = safeNum(infoResult.wallet?.balance, 0);
        realReferrals = safeNum(infoResult.total_referrals, 0);
        setWalletBalance(realWalletBalance);
        setTotalReferrals(realReferrals);
      }

      setMetrics({
        connections: realConnections,
        rating: realRating,
        ratingDisplay: realRating > 0 ? realRating.toFixed(1) : '—',
        ratingCount: realRatingCount,
        referrals: realReferrals,
        walletBalance: realWalletBalance,
        connectionsProgress: Math.min(realConnections * 10, 100),
        ratingProgress: Math.min((realRating / 5) * 100, 100),
        referralsProgress: Math.min(realReferrals * 20, 100),
      });

      const rewardResult = await getActiveReward();
      if (rewardResult.success && rewardResult.reward) {
        setRewardAmount(parseFloat(rewardResult.reward.reward_amount) || 0);
      }

      const verifiedRes = await getVerifiedByMarketConnectPage();
      if (verifiedRes.success && verifiedRes.page) {
        setVerifiedPage(verifiedRes.page);
      } else {
        setVerifiedPage({
          id: 4,
          page_menu: 'Verified by Market Connect',
          content: 'All professionals are verified. Deals happen directly between you and them.',
        });
      }
    } catch (error) {
      console.log('❌ Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchAllStatuses = async (pros) => {
    const statusMap = {};
    for (const pro of pros) {
      try {
        const result = await checkConnectionStatus(pro.user_id);
        if (result.success) {
          statusMap[pro.user_id] = { status: result.status, connection: result.connection };
        }
      } catch (error) {
        statusMap[pro.user_id] = { status: CONN_STATUS.NONE };
      }
    }
    setConnectionStatuses(statusMap);
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => { fetchData(); });
    return unsubscribe;
  }, [navigation]);

  // ✅ NEW: Auto-poll verification while user is still unverified
  // Once verified, this interval stops. No restart needed.
  useEffect(() => {
    if (!requiresVerification) return;
    const interval = setInterval(() => {
      refreshVerification().catch(() => {});
    }, 30000); // every 30s
    return () => clearInterval(interval);
  }, [requiresVerification]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ✅ GATED: Connect — NO PLAN support
  const handleConnect = async (pro) => {
    if (requiresVerification) {
      Alert.alert(
        'Verification Required',
        'Your account is pending admin verification. You cannot send connection requests until verified.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      const result = await sendConnectionRequest(pro.user_id, 'Hi, I would like to connect!');
      if (result.success) {
        Alert.alert('Success', 'Connection request sent!');
        const statusRes = await checkConnectionStatus(pro.user_id);
        if (statusRes.success) {
          setConnectionStatuses((prev) => ({
            ...prev,
            [pro.user_id]: { status: statusRes.status, connection: statusRes.connection },
          }));
        }
      } else {
        if (result.verification_required) {
          Alert.alert('Verification Required', result.error);
        } else if (result.no_plan) {
          Alert.alert(
            'Plan Required',
            'Purchase a plan to send connection requests.',
            [
              { text: 'Later', style: 'cancel' },
              {
                text: 'View Plans',
                onPress: () =>
                  navigation.navigate('ReferEarn', {
                    screen: 'PlansPricing',
                  }),
              },
            ]
          );
        } else if (result.limit_reached) {
          Alert.alert('Limit Reached', result.error || 'Daily limit reached');
        } else {
          Alert.alert('Info', result.error || 'Request already sent');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send request');
    }
  };

  const handleCancelRequest = (pro) => {
    const conn = connectionStatuses[pro.user_id]?.connection;
    const connId = conn?.connection_id;
    if (!connId) return Alert.alert('Error', 'Connection ID missing');

    Alert.alert('Cancel Request', `Cancel your request to ${pro.name}?`, [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes',
        style: 'destructive',
        onPress: async () => {
          const result = await cancelConnection(connId);
          if (result.success) {
            setConnectionStatuses((prev) => {
              const copy = { ...prev };
              delete copy[pro.user_id];
              return copy;
            });
          }
        },
      },
    ]);
  };

  // ✅ GATED: Chat — OK-only alert
  const handleChat = (pro) => {
    if (requiresVerification) {
      Alert.alert(
        'Verification Required',
        'Your account is pending admin verification. Chat will be enabled once verified.',
        [{ text: 'OK' }]
      );
      return;
    }

    navigation.navigate('ChatRoom', {
      chat: {
        user_id: pro.user_id,
        name: pro.name,
        role: pro.category,
        role_id: pro.role_id,
        avatar: buildImageUrl(pro.avatar) || null,
        verified: pro.verified,
      },
    });
  };

  const handleViewProfile = (pro) => {
    navigation.navigate('ProfileDetails', {
      pro: { ...pro, avatar: buildImageUrl(pro.avatar) || null },
    });
  };

  const handleCopyCode = async () => {
    if (!referralCode) return Alert.alert('Info', 'Code not available');
    await Clipboard.setStringAsync(referralCode);
    Alert.alert('Copied!', `Code "${referralCode}" copied.`);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join Market Connect using my referral code: ${referralCode}\n\nEarn ₹${rewardAmount} for each successful referral! 🎁`,
      });
    } catch (error) {
      Alert.alert('Share failed', error.message);
    }
  };

  const shimmerTranslate = shimmerAnim.interpolate({ inputRange: [0, 1], outputRange: [-200, 300] });
  const footerShimmerX = footerShimmer.interpolate({ inputRange: [0, 1], outputRange: [-100, 100] });
  const avatarRingSpin = avatarRing.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const verifiedTitle =
    verifiedPage?.page_menu && String(verifiedPage.page_menu).trim()
      ? verifiedPage.page_menu
      : 'Verified by Market Connect';

  const verifiedSub = verifiedPage?.content
    ? stripHtml(verifiedPage.content)
    : 'All professionals are verified. Deals happen directly between you and them.';

  const heroAvatarUri = freshProfilePhoto || buildImageUrl(user?.image) || null;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[C.navy]} tintColor={C.navy} />
        }
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <SearchBar style={styles.searchBar} />

          {/* ✅ UNVERIFIED BANNER */}
          {requiresVerification && <UnverifiedBanner />}

          <PageDivider label="Verified Network" />

          {/* HERO CARD */}
          <View style={[styles.section, { paddingHorizontal: PAD, marginTop: 4 }]}>
            <View style={styles.heroCard}>
              <LinearGradient colors={[C.gold, C.goldBright, C.gold]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.heroTopAccent} />
              <Animated.View pointerEvents="none" style={[styles.heroAmbientGlow, { opacity: heroGlowPulse }]} />

              <View style={styles.heroBrandRow}>
                <View style={styles.heroBrandLeft}>
                  <MaterialCommunityIcons name="shield-account" size={14} color={C.navy} />
                  <Text style={styles.heroBrandText}>MARKET CONNECT</Text>
                  <Animated.View style={[styles.heroBrandVerifiedBadge, { transform: [{ scale: trustPulse }] }]}>
                    <MaterialCommunityIcons name="check-decagram" size={8} color={C.white} />
                  </Animated.View>
                </View>
              </View>

              <View style={styles.heroHeaderRow}>
                <View style={styles.heroHeaderLeft}>
                  <Text style={styles.heroGreet}>WELCOME BACK</Text>
                  <Text style={styles.heroName} numberOfLines={1}>{user?.name || 'User'}</Text>
                </View>

                <TouchableOpacity style={styles.heroAvatarBtn} activeOpacity={0.7} onPress={() => navigation?.navigate('Profile')}>
                  <Animated.View pointerEvents="none" style={[styles.heroAvatarRing, { transform: [{ rotate: avatarRingSpin }] }]}>
                    <View style={styles.avatarRingDot1} />
                    <View style={styles.avatarRingDot2} />
                  </Animated.View>
                  <HeroAvatar uri={heroAvatarUri} name={user?.name} />
                </TouchableOpacity>
              </View>

              <View style={styles.heroTrustStrip}>
                <View style={styles.heroTrustIconCircle}>
                  <MaterialCommunityIcons name="shield-check" size={14} color={C.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.heroTrustTitleRow}>
                    <Text style={styles.heroTrustTitle} numberOfLines={1}>{verifiedTitle}</Text>
                    <Animated.View style={[styles.heroTrustBadgeMini, { transform: [{ scale: trustPulse }] }]}>
                      <MaterialCommunityIcons name="check" size={6} color={C.white} />
                    </Animated.View>
                  </View>
                  <Text style={styles.heroTrustSub} numberOfLines={1}>{verifiedSub}</Text>
                </View>
              </View>
            </View>
          </View>

          <PageDivider label="Explore" />

          <Role navigation={navigation} />

          <PageDivider label="Professionals" />

          <View style={[styles.section, { paddingHorizontal: 0, marginTop: 14 }]}>
            <View style={[styles.proHeaderRow, { paddingHorizontal: PAD }]}>
              <Text style={styles.proHeaderTitle}>Recommended Professionals</Text>
              <TouchableOpacity onPress={() => navigation?.navigate('Discover')}>
                <Text style={styles.proHeaderViewAll}>View All</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <View style={styles.loaderWrap}>
                <ActivityIndicator size="large" color={C.navy} />
                <Text style={styles.loaderText}>Loading professionals...</Text>
              </View>
            ) : professionals.length === 0 ? (
              <View style={styles.emptyWrap}>
                <MaterialCommunityIcons name="account-search" size={50} color={C.grayLight} />
                <Text style={styles.emptyTitle}>No Professionals Yet</Text>
                <Text style={styles.emptySub}>Verified professionals will appear here</Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: PAD, gap: 10, paddingVertical: 4 }}
                decelerationRate="fast"
                snapToInterval={CARD_W + 10}
                snapToAlignment="start"
              >
                {professionals.map((pro, index) => {
                  const status = connectionStatuses[pro.user_id]?.status || CONN_STATUS.NONE;
                  return (
                    <ProHorizontalCard
                      key={pro.user_id}
                      pro={pro}
                      status={status}
                      index={index}
                      onConnect={() => handleConnect(pro)}
                      onChat={() => handleChat(pro)}
                      onCancel={() => handleCancelRequest(pro)}
                      onViewProfile={() => handleViewProfile(pro)}
                    />
                  );
                })}
              </ScrollView>
            )}
          </View>

          <PageDivider label="Your Network" />

          <View style={[styles.section, { paddingHorizontal: PAD, marginTop: 8 }]}>
            <ConnectionStream metrics={metrics} navigation={navigation} />
          </View>

          <PageDivider label="Rewards" />

          <View style={[styles.section, { paddingHorizontal: PAD, marginTop: 18 }]}>
            <View style={styles.referCardOuter}>
              <Animated.View style={[styles.referGlow1, { opacity: heroGlowPulse }]} />
              <Animated.View style={[styles.referGlow2, { opacity: heroGlowPulse }]} />

              <View style={styles.referCard}>
                <LinearGradient
                  colors={['#001F3F', '#003366', '#0B4F8A']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.referHeaderBand}
                >
                  <View style={styles.referCornerTL} />
                  <View style={styles.referCornerTR} />

                  <View style={styles.referHeaderLeft}>
                    <LinearGradient colors={['#F4D77E', '#C8A951', '#A8893A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.referHeaderIcon}>
                      <MaterialCommunityIcons name="gift" size={20} color={C.navyDark} />
                    </LinearGradient>
                    <View style={{ marginLeft: 11, flex: 1 }}>
                      <Text style={styles.referHeaderTitle}>REFERRAL PROGRAM</Text>
                      <View style={styles.referHeaderSubRow}>
                        <MaterialCommunityIcons name="shield-check" size={9} color="rgba(255,255,255,0.7)" />
                        <Text style={styles.referHeaderSub}>OFFICIAL REWARD SCHEME</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.referStatusPill}>
                    <Animated.View style={[styles.referStatusDot, { opacity: pulseAnim }]} />
                    <Text style={styles.referStatusText}>LIVE</Text>
                  </View>
                </LinearGradient>

                <View style={styles.referBody}>
                  <View style={styles.referHeroRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.referTitle}>Invite & Earn</Text>
                      <LinearGradient colors={['#C8A951', '#FFD97A', '#C8A951']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.referTitleAccent} />
                      <Text style={styles.referSub}>Share your code · Earn instant wallet rewards on every successful referral</Text>
                    </View>

                    <Animated.View style={[styles.referHeroIconWrap, { transform: [{ translateY: referFloat }] }]}>
                      <LinearGradient colors={['#FFF7E1', '#FFE9B0']} style={styles.referHeroIconGradient}>
                        <MaterialCommunityIcons name="gift-open-outline" size={26} color={C.gold} />
                      </LinearGradient>
                    </Animated.View>
                  </View>

                  <View style={styles.referStatsGrid}>
                    {[
                      { icon: 'currency-inr', value: `₹${rewardAmount}`, label: 'PER REFERRAL', accent: '#138808' },
                      { icon: 'account-group', value: `${totalReferrals}`, label: 'REFERRALS', accent: '#003366' },
                      { icon: 'wallet', value: `₹${walletBalance}`, label: 'BALANCE', accent: '#C8A951' },
                    ].map((s, i) => (
                      <React.Fragment key={s.label}>
                        <View style={styles.referStatBox}>
                          <View style={[styles.referStatIconCircle, { backgroundColor: s.accent + '15' }]}>
                            <MaterialCommunityIcons name={s.icon} size={14} color={s.accent} />
                          </View>
                          <Text style={styles.referStatValue}>{s.value}</Text>
                          <Text style={styles.referStatLabel}>{s.label}</Text>
                        </View>
                        {i < 2 && <View style={styles.referStatDivider} />}
                      </React.Fragment>
                    ))}
                  </View>

                  <View style={styles.referCodeSection}>
                    <View style={styles.referCodeLabelRow}>
                      <MaterialCommunityIcons name="ticket-percent" size={11} color={C.gold} />
                      <Text style={styles.referCodeLabel}>YOUR REFERRAL CODE</Text>
                    </View>

                    <LinearGradient colors={['#001F3F', '#003366', '#001F3F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.referCodeBox}>
                      <Animated.View
                        pointerEvents="none"
                        style={[styles.referShimmer, { transform: [{ translateX: shimmerTranslate }, { rotate: '18deg' }] }]}
                      />
                      <View style={styles.referCodeInner}>
                        <MaterialCommunityIcons name="ticket-percent-outline" size={16} color={C.gold} />
                        <Text style={styles.referCodeText}>{referralCode || '...'}</Text>
                      </View>
                      <TouchableOpacity style={styles.referCopyBtn} activeOpacity={0.8} onPress={handleCopyCode}>
                        <Feather name="copy" size={12} color={C.navy} />
                        <Text style={styles.referCopyText}>COPY</Text>
                      </TouchableOpacity>
                    </LinearGradient>
                  </View>

                  <View style={styles.referActionRow}>
                    <TouchableOpacity style={styles.referShareBtn} activeOpacity={0.85} onPress={handleShare}>
                      <Feather name="share-2" size={14} color={C.navy} />
                      <Text style={styles.referShareText}>SHARE</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.85} onPress={() => navigation?.navigate('ReferEarn')}>
                      <LinearGradient colors={['#C8A951', '#F4D77E', '#C8A951']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.referViewBtn}>
                        <Text style={styles.referViewText}>VIEW DETAILS</Text>
                        <Feather name="arrow-right" size={13} color={C.navyDark} />
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.footerLineWrap}>
              <View style={styles.footerLine} />
              <Animated.View style={[styles.footerLineShimmer, { transform: [{ translateX: footerShimmerX }] }]} />
            </View>
            <Text style={styles.footerText}>MARKET CONNECT • VERIFIED NETWORK</Text>
            <Text style={styles.footerVersion}>v1.0.0</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  searchBar: { marginTop: 10 },

  pageDivider: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 4, gap: 10 },
  pageDividerLineWrap: { flex: 1, height: 1, backgroundColor: C.border, overflow: 'hidden', borderRadius: 1 },
  pageDividerLine: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.border },
  pageDividerShimmer: { position: 'absolute', top: 0, bottom: 0, width: 60, backgroundColor: C.gold, opacity: 0.5 },
  pageDividerLabel: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.bg, paddingHorizontal: 8, paddingVertical: 2 },
  pageDividerText: { fontSize: 9, color: C.gold, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' },

  section: { paddingHorizontal: 12, marginTop: 16 },

  heroCard: { backgroundColor: C.white, overflow: 'hidden', borderRadius: 4, borderWidth: 1, borderColor: C.border },
  heroTopAccent: { height: 3 },
  heroAmbientGlow: { position: 'absolute', top: -50, right: -50, width: 140, height: 140, borderRadius: 70, backgroundColor: C.gold },
  heroBrandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#EDF2F7' },
  heroBrandLeft: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  heroBrandText: { fontSize: 10, fontWeight: '900', color: C.navy, letterSpacing: 1 },
  heroBrandVerifiedBadge: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.green, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.white },
  heroHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 10, paddingBottom: 2, gap: 10 },
  heroHeaderLeft: { flex: 1 },
  heroGreet: { fontSize: 9, color: C.gray, fontWeight: '900', letterSpacing: 1.2 },
  heroName: { fontSize: 17, fontWeight: '900', color: C.navy, letterSpacing: -0.3, marginTop: 2 },
  heroAvatarBtn: { width: 42, height: 42, borderRadius: 21, overflow: 'visible', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  heroAvatarRing: { position: 'absolute', width: 48, height: 48, borderRadius: 24, borderWidth: 1.2, borderColor: C.gold, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center' },
  avatarRingDot1: { position: 'absolute', top: -2, width: 5, height: 5, borderRadius: 2.5, backgroundColor: C.goldBright },
  avatarRingDot2: { position: 'absolute', bottom: -2, width: 5, height: 5, borderRadius: 2.5, backgroundColor: C.goldBright },
  heroAvatar: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: C.gold },
  heroTrustStrip: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: C.mintBg, marginTop: 8 },
  heroTrustIconCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.successSoft, justifyContent: 'center', alignItems: 'center', borderWidth: 1.2, borderColor: C.green + '40' },
  heroTrustTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  heroTrustTitle: { fontSize: 11.5, fontWeight: '900', color: C.navy, letterSpacing: 0.2, flexShrink: 1 },
  heroTrustBadgeMini: { width: 11, height: 11, borderRadius: 6, backgroundColor: C.green, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.white },
  heroTrustSub: { fontSize: 10, color: C.gray, fontWeight: '500', marginTop: 2, lineHeight: 13 },

  streamWrap: { paddingTop: 4 },
  streamHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingVertical: 10, marginBottom: 12, position: 'relative', overflow: 'hidden', borderRadius: 8 },
  streamHeaderShimmer: { position: 'absolute', top: 0, bottom: 0, width: 80, zIndex: 0 },
  streamHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, zIndex: 2 },
  streamHeaderDotWrap: { width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  streamHeaderDotPulse: { position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: C.greenBright },
  streamHeaderDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.greenBright, borderWidth: 1.5, borderColor: C.white },
  streamHeaderTitle: { fontSize: 14, color: C.navy, fontWeight: '900', letterSpacing: -0.2 },
  streamHeaderSub: { fontSize: 10, color: C.gray, fontWeight: '600', marginTop: 2 },
  streamHeaderBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(34,197,94,0.12)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(34,197,94,0.35)', zIndex: 2 },
  streamHeaderBadgeText: { fontSize: 8.5, color: C.greenBright, fontWeight: '900', letterSpacing: 1 },
  streamRows: { backgroundColor: C.white, borderRadius: 8, borderWidth: 1, borderColor: C.border, overflow: 'hidden', shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  streamRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#EDF2F7', gap: 12 },
  streamRowLast: { borderBottomWidth: 0 },
  streamRowIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  streamRowContent: { flex: 1 },
  streamRowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
  streamRowLabel: { fontSize: 13, color: C.navy, fontWeight: '900', letterSpacing: 0.2 },
  streamRowChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 3 },
  streamRowChipDot: { width: 5, height: 5, borderRadius: 3 },
  streamRowChipText: { fontSize: 7.5, fontWeight: '900', letterSpacing: 0.8 },
  streamRowSub: { fontSize: 10, color: C.gray, fontWeight: '600', marginBottom: 8 },
  streamBarBg: { height: 5, backgroundColor: '#E5EAF0', borderRadius: 3, overflow: 'hidden' },
  streamBarFill: { height: '100%', borderRadius: 3 },
  streamRowRight: { alignItems: 'flex-end', minWidth: 70 },
  streamRowValue: { fontSize: 24, color: C.navy, fontWeight: '900', letterSpacing: -1, lineHeight: 26 },
  streamRowUnit: { fontSize: 8.5, color: C.gray, fontWeight: '700', letterSpacing: 0.3, marginTop: 1, maxWidth: 80 },

  proHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  proHeaderTitle: { fontSize: 14, fontWeight: '900', color: C.navy, letterSpacing: -0.3 },
  proHeaderViewAll: { fontSize: 11, color: C.gold, fontWeight: '800', letterSpacing: 0.3 },

  proCard: { width: CARD_W, backgroundColor: C.white, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 8, borderWidth: 1, borderColor: '#E8EDF2', alignItems: 'center', shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  proCardInner: { width: '100%', alignItems: 'center', marginBottom: 6 },
  proCardAvatarWrap: { position: 'relative', marginBottom: 7 },
  proCardAvatar: { width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: '#F0F4F8', backgroundColor: C.border },
  proCardName: { fontSize: 10.5, fontWeight: '900', color: C.navy, textAlign: 'center', letterSpacing: -0.2, marginBottom: 2, width: '100%' },
  proCardCategory: { fontSize: 8.5, color: C.gray, fontWeight: '600', textAlign: 'center', marginBottom: 4, width: '100%' },
  proCardRatingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, marginBottom: 0, height: 14 },
  proCardRating: { fontSize: 10, color: C.navy, fontWeight: '900' },
  proCardReviews: { fontSize: 8.5, color: C.grayLight, fontWeight: '600', marginLeft: 1 },

  cardBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 6, borderRadius: 14, width: '100%', borderWidth: 1.2 },
  cardBtnConnect: { backgroundColor: C.navy, borderColor: C.navy },
  cardBtnChat: { backgroundColor: C.green, borderColor: C.green },
  cardBtnPending: { backgroundColor: C.amberSoft, borderColor: C.amber },
  cardBtnText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },

  loaderWrap: { paddingVertical: 30, alignItems: 'center' },
  loaderText: { marginTop: 12, color: C.gray, fontWeight: '600', fontSize: 12 },
  emptyWrap: { paddingVertical: 30, alignItems: 'center' },
  emptyTitle: { fontSize: 15, fontWeight: '900', color: C.navy, marginTop: 12 },
  emptySub: { fontSize: 12, color: C.gray, marginTop: 4 },

  referCardOuter: { position: 'relative' },
  referGlow1: { position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: 60, backgroundColor: C.gold, zIndex: 0 },
  referGlow2: { position: 'absolute', bottom: -30, left: -30, width: 140, height: 140, borderRadius: 70, backgroundColor: C.navy, zIndex: 0 },
  referCard: { backgroundColor: C.white, borderRadius: 10, borderWidth: 1, borderColor: C.border, overflow: 'hidden', zIndex: 1 },
  referHeaderBand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 13, borderBottomWidth: 3, borderBottomColor: C.gold, overflow: 'hidden', position: 'relative' },
  referCornerTL: { position: 'absolute', top: 6, left: 6, width: 14, height: 14, borderTopWidth: 1.5, borderLeftWidth: 1.5, borderColor: 'rgba(200,169,81,0.5)' },
  referCornerTR: { position: 'absolute', top: 6, right: 6, width: 14, height: 14, borderTopWidth: 1.5, borderRightWidth: 1.5, borderColor: 'rgba(200,169,81,0.5)' },
  referHeaderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  referHeaderIcon: { width: 36, height: 36, borderRadius: 6, justifyContent: 'center', alignItems: 'center', shadowColor: C.gold, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 6, elevation: 3 },
  referHeaderTitle: { color: C.white, fontSize: 12.5, fontWeight: '900', letterSpacing: 1.2 },
  referHeaderSubRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  referHeaderSub: { color: 'rgba(255,255,255,0.7)', fontSize: 8.5, fontWeight: '800', letterSpacing: 1 },
  referStatusPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(19,136,8,0.22)', borderWidth: 1, borderColor: 'rgba(74,222,128,0.5)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 3 },
  referStatusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ADE80' },
  referStatusText: { fontSize: 8.5, color: '#4ADE80', fontWeight: '900', letterSpacing: 1 },
  referBody: { padding: 14 },
  referHeroRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  referTitle: { fontSize: 20, fontWeight: '900', color: C.navy, letterSpacing: -0.5 },
  referTitleAccent: { width: 40, height: 3, borderRadius: 2, marginTop: 5, marginBottom: 7 },
  referSub: { fontSize: 11.5, color: C.gray, fontWeight: '500', lineHeight: 16, paddingRight: 10 },
  referHeroIconWrap: { shadowColor: C.gold, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 },
  referHeroIconGradient: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: C.gold + '60' },
  referStatsGrid: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F7F9FC', borderRadius: 8, borderWidth: 1, borderColor: C.border, paddingVertical: 12, marginBottom: 16 },
  referStatBox: { flex: 1, alignItems: 'center', gap: 4 },
  referStatIconCircle: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  referStatDivider: { width: 1, height: 42, backgroundColor: C.border },
  referStatValue: { fontSize: 14, fontWeight: '900', color: C.navy, letterSpacing: -0.3, marginTop: 2 },
  referStatLabel: { fontSize: 7.5, color: C.gray, fontWeight: '900', letterSpacing: 0.8 },
  referCodeSection: { marginBottom: 16 },
  referCodeLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 7 },
  referCodeLabel: { fontSize: 9, color: C.gray, fontWeight: '900', letterSpacing: 1.2 },
  referCodeBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 6, borderWidth: 1.5, borderColor: C.gold, overflow: 'hidden', position: 'relative' },
  referShimmer: { position: 'absolute', top: -30, bottom: -30, width: 40, backgroundColor: 'rgba(200,169,81,0.25)' },
  referCodeInner: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 8 },
  referCodeText: { fontSize: 15, fontWeight: '900', color: C.white, letterSpacing: 3 },
  referCopyBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.gold, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 4 },
  referCopyText: { fontSize: 10, color: C.navyDark, fontWeight: '900', letterSpacing: 1 },
  referActionRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  referShareBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 5, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.navy },
  referShareText: { fontSize: 11, color: C.navy, fontWeight: '900', letterSpacing: 0.8 },
  referViewBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 5, shadowColor: C.gold, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 5, elevation: 3 },
  referViewText: { fontSize: 11, color: C.navyDark, fontWeight: '900', letterSpacing: 1 },

  footer: { alignItems: 'center', marginTop: 28, marginBottom: 24, paddingHorizontal: 16 },
  footerLineWrap: { width: 60, height: 2, marginBottom: 10, overflow: 'hidden', borderRadius: 2, position: 'relative' },
  footerLine: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.gold },
  footerLineShimmer: { position: 'absolute', top: 0, bottom: 0, width: 30, backgroundColor: C.goldBright, opacity: 0.8 },
  footerText: { fontSize: 9.5, color: C.gray, fontWeight: '900', letterSpacing: 1.2 },
  footerVersion: { fontSize: 10, color: C.grayLight, fontWeight: '600', marginTop: 4 },
});
// navigation/DrawerNavigation.js — CLEAN WHITE + Subscription Expiry + UPI
import React, { useState, useEffect, useRef } from 'react';
import {
  createDrawerNavigator,
  useDrawerStatus,
} from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Image,
  Alert,
  AppState,
  Animated,
} from 'react-native';
import { MaterialIcons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions, useNavigationState } from '@react-navigation/native';

import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import BottomTab from './BottomTab';
import Header from '../components/Header';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const { width: SCREEN_WIDTH } = Dimensions.get('screen');
const DRAWER_WIDTH = Math.min(Math.max(SCREEN_WIDTH * 0.82, 280), 320);

const C = {
  white: '#FFFFFF',
  navy: '#0A2540',
  navyMid: '#0B4F8A',
  gold: '#C8A951',
  goldSoft: '#FBF3DD',
  goldBorder: '#E8D9A8',
  greenBright: '#22C55E',
  brandGreen: '#10B981',
  textDark: '#1F2937',
  textMuted: '#6B7280',
  textLight: '#9CA3AF',
  border: '#F1F3F5',
  activeBlue: '#2563EB',
  activeBg: '#EFF6FF',
  red: '#DC2626',
  redSoft: '#FEF2F2',
  purple: '#6D28D9',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',
  greenSoft: '#ECFDF5',
  greenText: '#059669',
};

const FALLBACK_AVATAR =
  'https://via.placeholder.com/200x200/0A2540/FFFFFF?text=User';

// ═══════════════════════════════════════════
// 🗓️ Format subscription end_date → "23 Nov 2026"
// ═══════════════════════════════════════════
function formatExpiryDate(raw) {
  if (!raw) return null;
  try {
    const d = new Date(raw.replace(' ', 'T'));
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch (e) {
    return null;
  }
}

// Days remaining helper
function daysRemaining(raw) {
  if (!raw) return null;
  try {
    const end = new Date(raw.replace(' ', 'T'));
    end.setHours(23, 59, 59, 999);
    const diff = Math.ceil((end - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  } catch (e) {
    return null;
  }
}

function HomeStackWithBottomTab() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeWithBottomTab" component={BottomTab} />
    </Stack.Navigator>
  );
}

function LoginStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LoginMain" component={LoginScreen} />
      <Stack.Screen name="RegisterMain" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function ClientDrawerContent({ navigation }) {
  const {
    user,
    logout,
    isAuthenticated,
    fetchUserProfile,
    requiresVerification,
    getMySubscription,
  } = useAuth();
  const insets = useSafeAreaInsets();
  const [focusedItem, setFocusedItem] = useState('Home');
  const [freshPhoto, setFreshPhoto] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const drawerStatus = useDrawerStatus();

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // 🆕 Load fresh photo + subscription when drawer opens
  useEffect(() => {
    if (drawerStatus !== 'open') return;
    let cancelled = false;

    const loadData = async () => {
      if (!user?.user_id) return;

      // 1. Photo
      try {
        const res = await fetchUserProfile(user.user_id);
        if (cancelled) return;
        if (res?.success && res.user?.profile_photo) {
          setFreshPhoto(buildImageUrl(res.user.profile_photo));
        } else {
          setFreshPhoto(null);
        }
      } catch (e) {
        console.log('❌ [DRAWER] fetchUserProfile error:', e.message);
      }

      // 2. Subscription
      try {
        const subRes = await getMySubscription();
        if (cancelled) return;
        if (subRes?.success && subRes.has_subscription) {
          setSubscription(subRes.subscription || null);
        } else {
          setSubscription(null);
        }
      } catch (e) {
        console.log('❌ [DRAWER] getMySubscription error:', e.message);
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [drawerStatus, user?.user_id]);

  useEffect(() => {
    let previousState = AppState.currentState;
    const subscription = AppState.addEventListener('change', (nextState) => {
      const wasActive = previousState === 'active';
      const isBackgrounded =
        nextState === 'background' || nextState === 'inactive';
      if (wasActive && isBackgrounded && drawerStatus === 'open') {
        navigation.closeDrawer();
      }
      previousState = nextState;
    });
    return () => subscription.remove();
  }, [drawerStatus, navigation]);

  const activeRouteName = useNavigationState((state) => {
    try {
      const homeStack = state.routes.find((r) => r.name === 'HomeStack');
      const tabRoute = homeStack?.state?.routes?.[homeStack.state.index];
      return tabRoute?.name || 'Home';
    } catch {
      return 'Home';
    }
  });

  // ── Subscription info derived values ──
  const subExpiryRaw = subscription?.end_date || null;
  const subExpiry = formatExpiryDate(subExpiryRaw);
  const subDaysLeft = daysRemaining(subExpiryRaw);
  const hasActiveSub = !!subscription;

  let subStatusText = null;
  let subStatusColor = C.textMuted;
  let subStatusBg = 'transparent';

  if (hasActiveSub && subExpiry) {
    if (subDaysLeft !== null && subDaysLeft > 0) {
      subStatusText = `Valid till ${subExpiry} · ${subDaysLeft} day${
        subDaysLeft === 1 ? '' : 's'
      } left`;
      subStatusColor = C.greenText;
      subStatusBg = C.greenSoft;
    } else {
      subStatusText = `Expired on ${subExpiry}`;
      subStatusColor = C.red;
      subStatusBg = C.redSoft;
    }
  } else {
    subStatusText = 'No active plan';
    subStatusColor = C.amber;
    subStatusBg = C.amberSoft;
  }

  const mainMenuItems = [
    { icon: 'home', label: 'Home', tab: 'Home', screen: null },
    { icon: 'compass', label: 'Discover', tab: 'Discover', screen: null },
    { icon: 'message-circle', label: 'Chats', tab: 'Chats', screen: null },
    {
      icon: 'gift',
      label: 'Refer & Earn',
      tab: 'ReferEarn',
      screen: null,
    },
    { icon: 'user', label: 'My Profile', tab: 'Profile', screen: null },
    {
      icon: 'upload',
      label: 'Upload Documents',
      tab: 'Profile',
      screen: 'DocumentUpload',
    },
    {
      icon: 'edit',
      label: 'Complete Profile',
      tab: 'Profile',
      screen: 'ProfileSetup',
    },
    {
      icon: 'credit-card',
      label: 'Upgrade to Premium',
      tab: 'Profile',
      screen: 'PlansPricing',
      showSubInfo: true,
    },
    {
      icon: 'trending-up',
      label: 'Add Money (UPI)',
      tab: 'Profile',
      screen: 'UpiPayment',
    },
    {
      icon: 'clock',
      label: 'Top-up History',
      tab: 'Profile',
      screen: 'TopupHistory',
    },
    { icon: 'info', label: 'About Us', tab: 'Profile', screen: 'AboutUs' },
    {
      icon: 'shield',
      label: 'Privacy Policy',
      tab: 'Profile',
      screen: 'PrivacyPolicy',
    },
    {
      icon: 'file-text',
      label: 'Terms & Conditions',
      tab: 'Profile',
      screen: 'TermsCondition',
    },
    {
      icon: 'headphones',
      label: 'Help & Support',
      tab: 'Profile',
      screen: 'HelpAndSupport',
    },
  ];

  useEffect(() => {
    const matched = mainMenuItems.find(
      (i) => i.tab === activeRouteName && !i.screen
    );
    if (matched) setFocusedItem(matched.label);
  }, [activeRouteName]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          navigation.closeDrawer();
          await logout();
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          );
        },
      },
    ]);
  };

  const handleMenuPress = (item) => {
    setFocusedItem(item.label);
    navigation.closeDrawer();

    setTimeout(() => {
      if (item.screen) {
        navigation.navigate('HomeStack', {
          screen: 'HomeWithBottomTab',
          params: {
            screen: item.tab,
            params: { screen: item.screen },
          },
        });
      } else if (item.tab) {
        navigation.navigate('HomeStack', {
          screen: 'HomeWithBottomTab',
          params: { screen: item.tab },
        });
      }
    }, 250);
  };

  const userName = user?.name || 'User';
  const userRole = user?.role_name || 'Member';
  const userCode = user?.user_id || '';

  const drawerAvatarUri =
    freshPhoto || buildImageUrl(user?.image) || FALLBACK_AVATAR;

  return (
    <View style={styles.drawerContainer}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* TOP BAR */}
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <View style={styles.brandRow}>
            <Image
              source={require('../assets/logo.png')}
              style={styles.brandLogo}
              resizeMode="contain"
            />
            <Text style={styles.brandText}>
              market <Text style={styles.brandTextGreen}>connect</Text>
            </Text>
          </View>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => navigation.closeDrawer()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather name="x" size={22} color={C.navy} />
          </TouchableOpacity>
        </View>

        {/* PROFILE SECTION */}
        <View style={styles.profileSection}>
          <View style={styles.avatarWrap}>
            <Image source={{ uri: drawerAvatarUri }} style={styles.avatar} />
            <Animated.View style={[styles.onlineDot, { opacity: pulseAnim }]} />
          </View>

          <Text style={styles.userName} numberOfLines={1}>
            {isAuthenticated ? userName : 'Guest User'}
          </Text>
          <Text style={styles.userMeta} numberOfLines={1}>
            {isAuthenticated
              ? userCode
                ? `${userRole} • ${userCode}`
                : userRole
              : 'Tap to login'}
          </Text>

          {requiresVerification ? (
            <View style={styles.unverifiedBadge}>
              <MaterialCommunityIcons
                name="shield-alert"
                size={13}
                color={C.red}
              />
              <Text style={styles.unverifiedText}>Not Verified</Text>
            </View>
          ) : (
            <View style={styles.verifiedBadge}>
              <MaterialIcons name="verified" size={14} color="#B8860B" />
              <Text style={styles.verifiedText}>Verified Member</Text>
            </View>
          )}

          {/* 🆕 Subscription Status Bar */}
          <View
            style={[
              styles.subStatusBar,
              { backgroundColor: subStatusBg },
            ]}
          >
            <MaterialCommunityIcons
              name={
                hasActiveSub && subDaysLeft !== null && subDaysLeft > 0
                  ? 'crown'
                  : hasActiveSub
                  ? 'crown-outline'
                  : 'shield-off-outline'
              }
              size={11}
              color={subStatusColor}
            />
            <Text style={[styles.subStatusText, { color: subStatusColor }]}>
              {subStatusText}
            </Text>
          </View>
        </View>

        {/* MENU */}
        <View style={styles.menuList}>
          {mainMenuItems.map((item, index) => {
            const isFocused = focusedItem === item.label;

            return (
              <TouchableOpacity
                key={index}
                style={[styles.menuItem, isFocused && styles.menuItemActive]}
                onPress={() => handleMenuPress(item)}
                activeOpacity={0.6}
              >
                <View style={styles.menuIconWrap}>
                  <Feather
                    name={item.icon}
                    size={19}
                    color={isFocused ? C.activeBlue : C.navy}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.menuLabel,
                      isFocused && styles.menuLabelActive,
                    ]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>

                  {/* 🆕 Show subscription info under "Upgrade to Premium" */}
                  {item.showSubInfo && (
                    <Text
                      style={[
                        styles.menuSubText,
                        { color: subStatusColor },
                      ]}
                      numberOfLines={1}
                    >
                      {hasActiveSub && subExpiry
                        ? `Valid till ${subExpiry}`
                        : 'No active plan'}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ flex: 1, minHeight: 20 }} />

        {isAuthenticated && (
          <TouchableOpacity
            style={[styles.logoutBtn, { marginBottom: insets.bottom + 16 }]}
            onPress={handleLogout}
          >
            <Feather name="log-out" size={20} color={C.red} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        )}

        <View style={[styles.footer, { paddingBottom: insets.bottom + 6 }]}>
          <View style={styles.footerDivider} />
          <Text style={styles.footerText}>MARKET CONNECT • v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function DrawerHeader({ navigation, route }) {
  const title = getHeaderTitle(route);
  return <Header navigation={navigation} title={title} />;
}

export default function DrawerNavigation() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <ClientDrawerContent {...props} />}
      screenOptions={{
        header: (props) => <DrawerHeader {...props} />,
        headerShown: true,
        drawerStyle: {
          width: DRAWER_WIDTH,
          height: '100%',
          backgroundColor: C.white,
          zIndex: 1000,
          elevation: 1000,
        },
        drawerType: 'front',
        overlayColor: 'rgba(0,0,0,0.5)',
        sceneContainerStyle: { backgroundColor: '#F0F2F5' },
        swipeEdgeWidth: SCREEN_WIDTH * 0.15,
      }}
      initialRouteName="HomeStack"
    >
      <Drawer.Screen
        name="HomeStack"
        component={HomeStackWithBottomTab}
        options={{ title: 'Dashboard' }}
      />
      <Drawer.Screen
        name="LoginStack"
        component={LoginStack}
        options={{ title: 'Login', headerShown: false }}
      />
    </Drawer.Navigator>
  );
}

function getHeaderTitle(route) {
  const map = { HomeStack: 'Market Connect', LoginStack: 'Login' };
  return map[route.name] || 'Market Connect';
}

const styles = StyleSheet.create({
  drawerContainer: { flex: 1, backgroundColor: C.white },
  scrollView: { flex: 1, backgroundColor: C.white },
  scrollContent: { flexGrow: 1, paddingBottom: 0, backgroundColor: C.white },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandLogo: { width: 30, height: 30 },
  brandText: {
    fontSize: 16.5,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.3,
  },
  brandTextGreen: { color: C.brandGreen },
  closeBtn: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileSection: {
    alignItems: 'center',
    paddingTop: 22,
    paddingBottom: 18,
    paddingHorizontal: 20,
  },
  avatarWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    borderColor: C.goldBorder,
    overflow: 'visible',
    marginBottom: 12,
    backgroundColor: C.goldSoft,
    position: 'relative',
  },
  avatar: { width: '100%', height: '100%', borderRadius: 40 },
  onlineDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: C.greenBright,
    borderWidth: 2.5,
    borderColor: C.white,
  },
  userName: {
    fontSize: 17,
    fontWeight: '900',
    color: C.textDark,
    letterSpacing: -0.2,
    marginBottom: 3,
  },
  userMeta: {
    fontSize: 11.5,
    color: C.textMuted,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginBottom: 10,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.goldSoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.goldBorder,
  },
  verifiedText: {
    fontSize: 10.5,
    color: '#8B6914',
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  unverifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.redSoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  unverifiedText: {
    fontSize: 10.5,
    color: C.red,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  // 🆕 Subscription status bar (below verified badge)
  subStatusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  subStatusText: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  menuList: { paddingHorizontal: 10, paddingTop: 6 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginVertical: 1,
  },
  menuItemActive: { backgroundColor: C.activeBg },
  menuIconWrap: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuLabel: {
    fontSize: 14,
    color: C.textDark,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  menuLabelActive: { color: C.activeBlue, fontWeight: '800' },

  // 🆕 Sub-text under "Upgrade to Premium"
  menuSubText: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.2,
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.redSoft,
    backgroundColor: C.redSoft,
  },
  logoutText: {
    fontSize: 14,
    color: C.red,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  footer: {
    alignItems: 'center',
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  footerDivider: {
    width: '50%',
    height: 1,
    backgroundColor: C.border,
    marginBottom: 10,
  },
  footerText: {
    fontSize: 9,
    color: C.textLight,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
});
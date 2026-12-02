// navigation/BottomTab.js — FOCUS GOLD | INACTIVE BLUE-GRAY + PlansPricing + UPI + TopupHistory
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ✅ Screens
import HomeScreen from '../screens/HomeScreen';
import DiscoverScreen from '../screens/DiscoverScreen';
import ChatListScreen from '../screens/ChatListScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProfileDetailsScreen from '../screens/ProfileDetailsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import PlansPricingScreen from '../screens/PlansPricingScreen';
import UpiPaymentScreen from '../screens/UpiPaymentScreen';
import TopupHistoryScreen from '../screens/TopupHistoryScreen';
import ReferEarnScreen from '../screens/ReferEarnScreen';
import DocumentUploadScreen from '../screens/DocumentUploadScreen';
import ProfileSetupScreen from '../screens/ProfileSetupScreen';
import ConnectionsScreen from '../screens/ConnectionsScreen';
import SearchBarScreen from '../screens/SearchBarScreen';
import AboutUsScreen from '../screens/AboutUsScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import TermsAndConditionScreen from '../screens/TermsAndConditionScreen';
import HelpAndSupportScreen from '../screens/HelpAndSupportScreen';
import AnnouncementScreen from '../screens/AnnouncementScreen';
import NotificationScreen from '../screens/NotificationScreen';

const Tab = createMaterialTopTabNavigator();
const Stack = createNativeStackNavigator();

const { width: SCREEN_W } = Dimensions.get('window');

const P = {
  navyDeep: '#020818',
  navyDark: '#050B22',
  navy: '#0B1437',
  navyLight: '#0F1B42',
  navyAccent: '#17b409',
  gold: '#D4AF37',
  goldBright: '#FFD97A',
  goldDeep: '#A8893A',
  goldLight: '#F4D77E',
  white: '#FFFFFF',
  offWhite: '#F8FAFC',
  inactive: '#003972',
  inactiveSoft: '#8896A6',
  gray: '#09358b',
  grayDim: '#0d225a',
  green: '#22C55E',
};

// ═══════════════════════════════════════════
// STACKS
// ═══════════════════════════════════════════
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="ProfileDetails" component={ProfileDetailsScreen} />
      <Stack.Screen name="SearchBarScreen" component={SearchBarScreen} />
      <Stack.Screen name="AnnouncementScreen" component={AnnouncementScreen} />
      <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
    </Stack.Navigator>
  );
}

function DiscoverStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DiscoverMain" component={DiscoverScreen} />
      <Stack.Screen name="ProfileDetails" component={ProfileDetailsScreen} />
      <Stack.Screen name="SearchBarScreen" component={SearchBarScreen} />
      <Stack.Screen name="AnnouncementScreen" component={AnnouncementScreen} />
    </Stack.Navigator>
  );
}

function ChatListStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ChatListMain" component={ChatListScreen} />
      <Stack.Screen name="Connections" component={ConnectionsScreen} />
    </Stack.Navigator>
  );
}

function ReferEarnStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ReferEarnMain" component={ReferEarnScreen} />
      <Stack.Screen name="PlansPricing" component={PlansPricingScreen} />
      <Stack.Screen name="UpiPayment" component={UpiPaymentScreen} />
      <Stack.Screen name="TopupHistory" component={TopupHistoryScreen} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
      <Stack.Screen name="DocumentUpload" component={DocumentUploadScreen} />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="Payment" component={PaymentScreen} />
      <Stack.Screen name="PlansPricing" component={PlansPricingScreen} />
      <Stack.Screen name="UpiPayment" component={UpiPaymentScreen} />
      <Stack.Screen name="TopupHistory" component={TopupHistoryScreen} />
      <Stack.Screen name="AboutUs" component={AboutUsScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      <Stack.Screen name="TermsCondition" component={TermsAndConditionScreen} />
      <Stack.Screen name="HelpAndSupport" component={HelpAndSupportScreen} />
    </Stack.Navigator>
  );
}

// ═══════════════════════════════════════════
// 🎨 REGULAR TAB ITEM
// ═══════════════════════════════════════════
const TabItem = ({ tab, isFocused, onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const rippleScale = useRef(new Animated.Value(0)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;
  const pressOverlay = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: isFocused ? -4 : 0,
        friction: 6,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(glowOpacity, {
        toValue: isFocused ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFocused]);

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.85,
      friction: 4,
      tension: 200,
      useNativeDriver: true,
    }).start();

    rippleScale.setValue(0);
    rippleOpacity.setValue(0.6);
    Animated.parallel([
      Animated.timing(rippleScale, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(pressOverlay, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 3,
      tension: 180,
      useNativeDriver: true,
    }).start();

    Animated.timing(pressOverlay, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const rippleScaleInterpolate = rippleScale.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 2.2],
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={styles.tabItem}
    >
      <Animated.View
        style={[
          styles.tabItemInner,
          { transform: [{ translateY }, { scale }] },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.rippleBurst,
            {
              opacity: rippleOpacity,
              transform: [{ scale: rippleScaleInterpolate }],
            },
          ]}
        >
          <View style={styles.rippleBurstInner} />
        </Animated.View>

        <Animated.View
          style={[styles.tabGlow, { opacity: glowOpacity }]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={['rgba(212,175,55,0.35)', 'rgba(212,175,55,0)']}
            style={styles.tabGlowInner}
          />
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={[styles.pressOverlay, { opacity: pressOverlay }]}
        />

        <Feather
          name={tab.icon}
          size={20}
          color={isFocused ? '#D4AF37' : '#4B5B6B'}
          strokeWidth={isFocused ? 2.6 : 2}
        />

        <Text
          style={[styles.tabLabel, isFocused && styles.tabLabelActive]}
          numberOfLines={1}
        >
          {tab.label}
        </Text>

        {isFocused && (
          <View style={styles.activeDotWrap}>
            <LinearGradient
              colors={[P.goldBright, P.gold, P.goldDeep]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.activeDot}
            />
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

// ═══════════════════════════════════════════
// 🎨 CENTER BUTTON
// ═══════════════════════════════════════════
const CenterChatButton = ({ onPress, isFocused }) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.94,
      friction: 5,
      tension: 200,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.centerWrapper}>
      <Animated.View
        style={[styles.centerBtnOuter, { transform: [{ scale }] }]}
      >
        <TouchableOpacity
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
        >
          <LinearGradient
            colors={[P.goldBright, P.gold, P.goldDeep, P.gold, P.goldBright]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.centerGoldRing}
          >
            <View style={styles.centerInnerCore}>
              <LinearGradient
                colors={['#1A1A1A', '#0F0F0F', '#000000']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.centerCoreGradient}
              >
                <LinearGradient
                  colors={[
                    'rgba(255,255,255,0.15)',
                    'transparent',
                    'transparent',
                  ]}
                  style={StyleSheet.absoluteFill}
                />
                <MaterialCommunityIcons
                  name="chat"
                  size={26}
                  color={P.goldBright}
                />
              </LinearGradient>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
      <Text
        style={[styles.centerLabel, isFocused && styles.centerLabelActive]}
        numberOfLines={1}
      >
        Chats
      </Text>
    </View>
  );
};

// ═══════════════════════════════════════════
// 🎨 CUSTOM BOTTOM NAV
// ═══════════════════════════════════════════
const CustomBottomNav = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();
  const barSlide = useRef(new Animated.Value(80)).current;
  const barFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(barSlide, {
        toValue: 0,
        friction: 8,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.timing(barFade, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const tabs = [
    { name: 'Home', label: 'Home', icon: 'home' },
    { name: 'Discover', label: 'Discover', icon: 'search' },
    { name: 'Chats', label: 'Chats', icon: 'chat' },
    { name: 'ReferEarn', label: 'Refer', icon: 'gift' },
    { name: 'Profile', label: 'Profile', icon: 'user' },
  ];

  return (
    <Animated.View
      style={[
        styles.navWrapper,
        {
          paddingBottom: Math.max(insets.bottom, 6),
          transform: [{ translateY: barSlide }],
          opacity: barFade,
        },
      ]}
    >
      <View style={styles.navBar}>
        <View style={styles.navRow}>
          {state.routes.map((route, index) => {
            const isFocused = state.index === index;
            const tab = tabs.find((t) => t.name === route.name);

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.jumpTo(route.name);
              }
            };

            if (route.name === 'Chats') {
              return (
                <CenterChatButton
                  key={route.key}
                  onPress={onPress}
                  isFocused={isFocused}
                />
              );
            }

            return (
              <TabItem
                key={route.key}
                tab={tab}
                isFocused={isFocused}
                onPress={onPress}
              />
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════
// ✅ MAIN BOTTOM TAB
// ═══════════════════════════════════════════
export default function BottomTab({ route }) {
  const initialRoute = route?.params?.screen || 'Home';

  return (
    <View style={{ flex: 1, backgroundColor: P.offWhite }}>
      <Tab.Navigator
        initialRouteName={initialRoute}
        tabBar={(props) => <CustomBottomNav {...props} />}
        screenOptions={{
          headerShown: false,
          swipeEnabled: true,
          animationEnabled: true,
          lazy: true,
          tabBarStyle: { display: 'none' },
          tabBarPosition: 'bottom',
          swipeVelocityImpact: 0.3,
        }}
      >
        <Tab.Screen name="Home" component={HomeStack} />
        <Tab.Screen name="Discover" component={DiscoverStack} />
        <Tab.Screen name="Chats" component={ChatListStack} />
        <Tab.Screen name="ReferEarn" component={ReferEarnStack} />
        <Tab.Screen name="Profile" component={ProfileStack} />
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  navWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: '#FFFFFF',
  },
  navBar: {
    position: 'relative',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 6,
    paddingBottom: 4,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'visible',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 62,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabItemInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    position: 'relative',
  },
  rippleBurst: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  rippleBurstInner: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(212,175,55,0.35)',
  },
  tabGlow: {
    position: 'absolute',
    top: -10,
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  tabGlowInner: { width: '100%', height: '100%' },
  pressOverlay: {
    position: 'absolute',
    top: -6,
    bottom: -6,
    left: -10,
    right: -10,
    backgroundColor: 'rgba(212,175,55,0.08)',
    borderRadius: 12,
  },
  tabLabel: {
    fontSize: 9.5,
    color: '#4B5B6B',
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: 0.4,
  },
  tabLabelActive: {
    color: '#D4AF37',
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  activeDotWrap: {
    position: 'absolute',
    bottom: -3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDot: {
    width: 12,
    height: 3,
    borderRadius: 2,
    shadowColor: P.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },
  centerWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 4,
    position: 'relative',
  },
  centerBtnOuter: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: P.gold,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.55,
    shadowRadius: 12,
    elevation: 18,
  },
  centerGoldRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
    shadowColor: P.goldBright,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 10,
    elevation: 14,
  },
  centerInnerCore: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.5)',
  },
  centerCoreGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerLabel: {
    fontSize: 10,
    color: '#4B5B6B',
    fontWeight: '800',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  centerLabelActive: {
    color: '#D4AF37',
    fontWeight: '900',
    letterSpacing: 0.7,
  },
});
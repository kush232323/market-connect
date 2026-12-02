// components/Header.js — WHITE BG + Avatar opens drawer (left)
// ✅ FIX: fetch fresh profile_photo on focus
// ✅ FIX: notification badge syncs with backend count
// ✅ NEW: Badge updates instantly when new message/request arrives
// ✅ FIXED: Badge does NOT clear on click — only after Notification screen loads
import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDrawerStatus } from '@react-navigation/drawer';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';

const C = {
  navy: '#0A1E3F',
  navyMid: '#0F2A52',
  gold: '#C9A961',
  white: '#FFFFFF',
  textDark: '#1F2937',
  badgeRed: '#EF4444',
  border: '#E5E7EB',
};

const FALLBACK_AVATAR =
  'https://via.placeholder.com/200x200/0A1E3F/FFFFFF?text=User';

export default function Header({ navigation }) {
  const drawerStatus = useDrawerStatus?.();
  const route = useRoute();
  const {
    user,
    fetchUserProfile,
    getNotifications,
    notifCount, // ✅ Badge count comes from AuthContext
    socket,
  } = useAuth();

  // ✅ Local state — fresh profile_photo
  const [freshPhoto, setFreshPhoto] = useState(null);
  const isMountedRef = useRef(true);

  // ═══════════════════════════════════════════
  // PROFILE PHOTO LOADER
  // ═══════════════════════════════════════════
  const loadFreshPhoto = useCallback(async () => {
    if (!user?.user_id) return;
    try {
      const res = await fetchUserProfile(user.user_id);
      if (!isMountedRef.current) return;

      if (res?.success && res.user?.profile_photo) {
        const url = buildImageUrl(res.user.profile_photo);
        setFreshPhoto(url);
      } else {
        setFreshPhoto(null);
      }
    } catch (e) {
      console.log('❌ [HEADER] fetchUserProfile error:', e.message);
    }
  }, [user?.user_id, fetchUserProfile]);

  // ═══════════════════════════════════════════
  // 1. SCREEN FOCUS REFRESH (photo + notifications)
  // ═══════════════════════════════════════════
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const run = async () => {
        if (cancelled) return;
        await loadFreshPhoto();
        // ✅ Fetch latest notification count from backend
        if (user?.user_id && getNotifications) {
          console.log('🔔 [HEADER] Fetching notifications count...');
          await getNotifications();
        }
      };
      run();
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadFreshPhoto, user?.user_id])
  );

  // ═══════════════════════════════════════════
  // 2. NAVIGATION FOCUS LISTENER
  // ═══════════════════════════════════════════
  useEffect(() => {
    if (!navigation?.addListener) return;
    const unsubscribe = navigation.addListener('focus', () => {
      loadFreshPhoto();
    });
    return unsubscribe;
  }, [navigation, loadFreshPhoto]);

  // ═══════════════════════════════════════════
  // 3. INSTANT SYNC — when auth user.image changes
  // ═══════════════════════════════════════════
  useEffect(() => {
    if (user?.image) {
      const url = buildImageUrl(user.image);
      if (url && url !== freshPhoto) {
        setFreshPhoto(url);
      }
    } else if (user?.user_id === undefined || user?.image === null) {
      setFreshPhoto(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.image]);

  // ═══════════════════════════════════════════
  // 4. PERIODIC REFRESH every 30s
  // ═══════════════════════════════════════════
  useEffect(() => {
    if (!user?.user_id) return;
    const interval = setInterval(() => {
      loadFreshPhoto();
      if (getNotifications) getNotifications();
    }, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.user_id]);

  // ═══════════════════════════════════════════
  // 5. 🔔 REFRESH BADGE ON SOCKET EVENTS
  // ═══════════════════════════════════════════
  useEffect(() => {
    if (!socket) return;
    const refresh = () => {
      console.log('🔔 [HEADER] Socket event received, refreshing count...');
      if (getNotifications) getNotifications();
    };
    socket.on('new_message', refresh);
    socket.on('new_connection_request', refresh);
    socket.on('connection_accepted', refresh);
    socket.on('connection_cancelled', refresh);
    socket.on('connection_disconnected', refresh);
    socket.on('messages_read', refresh);
    return () => {
      socket.off('new_message', refresh);
      socket.off('new_connection_request', refresh);
      socket.off('connection_accepted', refresh);
      socket.off('connection_cancelled', refresh);
      socket.off('connection_disconnected', refresh);
      socket.off('messages_read', refresh);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  // ═══════════════════════════════════════════
  // 6. CLEANUP on unmount
  // ═══════════════════════════════════════════
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // ✅ Priority: freshPhoto → user.image → fallback
  const avatarUri =
    freshPhoto || buildImageUrl(user?.image) || FALLBACK_AVATAR;

  // ═══════════════════════════════════════════
  // AVATAR TAP → open drawer
  // ═══════════════════════════════════════════
  const handleAvatarPress = () => {
    if (navigation?.toggleDrawer) {
      navigation.toggleDrawer();
    }
  };

  // ═══════════════════════════════════════════
  // 🔔 NOTIFICATION TAP → Parent walk (No Badge Clear here)
  // ═══════════════════════════════════════════
  const handleNotificationPress = () => {
    if (!navigation) return;

    let nav = navigation;
    let hops = 0;

    while (nav && hops < 6) {
      try {
        const state = nav.getState?.();
        const hasScreen = state?.routeNames?.includes('NotificationScreen');
        if (hasScreen) {
          nav.navigate('NotificationScreen');
          return;
        }
      } catch (e) {}
      try {
        nav = nav.getParent?.();
      } catch (e) {
        nav = null;
      }
      hops++;
    }

    try {
      let parent = navigation.getParent?.();
      let safety = 0;
      while (parent && safety < 4) {
        const state = parent.getState?.();
        if (state?.routeNames?.includes('NotificationScreen')) {
          parent.navigate('NotificationScreen');
          return;
        }
        parent = parent.getParent?.();
        safety++;
      }
    } catch (e) {
      console.log('❌ [HEADER] fallback navigation failed:', e.message);
    }

    console.log(
      '⚠️ [HEADER] NotificationScreen not found in any parent navigator — check StackNavigation.js'
    );
  };

  const badgeCount = notifCount || 0;

  return (
    <View style={styles.wrapper}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <View style={styles.header}>
        {/* ══════ LEFT: AVATAR (opens drawer) ══════ */}
        <TouchableOpacity
          style={styles.avatarWrapLeft}
          activeOpacity={0.8}
          onPress={handleAvatarPress}
        >
          <Image
            key={avatarUri}
            source={{ uri: avatarUri }}
            style={styles.avatar}
            onError={(e) =>
              console.log('❌ [HEADER] AVATAR ERROR:', avatarUri, e.nativeEvent)
            }
            onLoad={() =>
              console.log('✅ [HEADER] AVATAR LOADED:', avatarUri)
            }
          />
        </TouchableOpacity>

        {/* ══════ RIGHT: NOTIFICATION ICON ══════ */}
        <View style={styles.rightIcons}>
          <TouchableOpacity
            style={styles.iconBtn}
            activeOpacity={0.7}
            onPress={handleNotificationPress}
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={C.textDark}
            />
            {badgeCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {badgeCount > 99 ? '99+' : badgeCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: C.white,
    paddingTop: Platform.OS === 'ios' ? 6 : 10,
    paddingBottom: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  avatarWrapLeft: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: C.gold,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.white,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 21,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: C.badgeRed,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: C.white,
  },
  badgeText: {
    color: C.white,
    fontSize: 9,
    fontWeight: '900',
  },
});
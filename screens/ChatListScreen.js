// screens/ChatListScreen.js — GOVERNMENT / OFFICIAL STYLE (Real-time Block + Unblock)
// ✅ MESSAGES header section removed
// ✅ IMAGE FIX: chat avatars normalized via buildImageUrl
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  Animated,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api'; // ✅ IMAGE FIX

// ═══════════════════════════════════════════
// OFFICIAL PALETTE
// ═══════════════════════════════════════════
const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  saffron: '#FF9933',
  green: '#138808',
  gold: '#C8A951',
  bg: '#F0F2F5',
  white: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF2F7',
  surfaceAlt: '#FAFBFC',
  gray: '#5A6B7B',
  grayLight: '#8B9AAB',
  border: '#D0D7DE',
  borderDark: '#B0BCC7',
  textPrimary: '#1A2B3C',
  textSecondary: '#5A6B7B',
  textMuted: '#8B9AAB',
  success: '#138808',
  successSoft: '#E8F5E9',
  verified: '#0B5ED7',
  verifiedSoft: '#E7F1FF',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
  onNavyMuted: 'rgba(255,255,255,0.6)',
  onNavy: '#FFFFFF',
};

const FALLBACK_AVATAR =
  'https://via.placeholder.com/200x200/003366/FFFFFF?text=User';

// ═══════════════════════════════════════════
// RESPONSIVE HOOK
// ═══════════════════════════════════════════
const useResponsive = () => {
  const { width, height } = useWindowDimensions();
  const isSmallPhone = width < 360;
  const isTablet = width >= 600 && width < 1024;
  const isLargeTablet = width >= 1024;

  const scale = (size) => {
    if (isSmallPhone) return size * 0.9;
    if (isLargeTablet) return size * 1.15;
    if (isTablet) return size * 1.08;
    return size;
  };

  const contentMaxWidth = isLargeTablet ? 900 : isTablet ? 720 : width;
  const horizontalPadding = isSmallPhone ? 10 : isTablet ? 24 : 12;
  const avatarSize = scale(isSmallPhone ? 46 : isTablet ? 62 : 54);

  const fontScale = (size) => {
    if (isSmallPhone) return size * 0.9;
    if (isTablet) return size * 1.08;
    if (isLargeTablet) return size * 1.15;
    return size;
  };

  return {
    width,
    height,
    isSmallPhone,
    isTablet,
    isLargeTablet,
    scale,
    fontScale,
    contentMaxWidth,
    horizontalPadding,
    avatarSize,
  };
};

// ═══════════════════════════════════════════
// PAGE DIVIDER
// ═══════════════════════════════════════════
const PageDivider = ({ label }) => (
  <View style={styles.pageDivider}>
    <View style={styles.pageDividerLine} />
    {label && (
      <View style={styles.pageDividerLabel}>
        <MaterialCommunityIcons name="rhombus-medium" size={8} color={C.gold} />
        <Text style={styles.pageDividerText}>{label}</Text>
        <MaterialCommunityIcons name="rhombus-medium" size={8} color={C.gold} />
      </View>
    )}
    <View style={styles.pageDividerLine} />
  </View>
);

// ═══════════════════════════════════════════
// CHAT ROW
// ═══════════════════════════════════════════
const ChatRow = ({
  item,
  onPress,
  isOnline,
  isBlockedByMe,
  isBlockedByThem,
  getTimeAgo,
  R,
  index,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(15)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        delay: index * 30,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        delay: index * 30,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index]);

  const avatarSize = R.isSmallPhone ? 44 : R.avatarSize;
  const showOnline = isOnline && !isBlockedByMe && !isBlockedByThem;

  // ✅ IMAGE FIX — normalize chat avatar
  const chatAvatarUri = buildImageUrl(item.avatar) || FALLBACK_AVATAR;

  return (
    <Animated.View
      style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
    >
      <TouchableOpacity
        style={[
          styles.chatRow,
          item.unread > 0 && styles.chatRowUnread,
          isBlockedByMe && styles.chatRowBlocked,
        ]}
        activeOpacity={0.7}
        onPress={onPress}
      >
        {item.unread > 0 && !isBlockedByMe && !isBlockedByThem && (
          <View style={styles.unreadBar} />
        )}

        <View style={styles.avatarWrap}>
          <Image
            source={{ uri: chatAvatarUri }}
            style={[
              styles.avatar,
              { width: avatarSize, height: avatarSize, borderRadius: 4 },
            ]}
            onError={(e) =>
              console.log(
                '❌ [CHAT LIST] AVATAR ERROR:',
                item.avatar,
                '→',
                chatAvatarUri,
                e.nativeEvent
              )
            }
            onLoad={() =>
              console.log('✅ [CHAT LIST] AVATAR LOADED:', chatAvatarUri)
            }
          />
          {showOnline && (
            <View
              style={[
                styles.onlineRing,
                {
                  width: avatarSize + 4,
                  height: avatarSize + 4,
                  borderRadius: 6,
                },
              ]}
            />
          )}
          <View
            style={[
              styles.verifiedDot,
              (isBlockedByMe || isBlockedByThem) && { backgroundColor: C.gray },
            ]}
          >
            <MaterialCommunityIcons
              name={isBlockedByMe || isBlockedByThem ? 'slash' : 'check'}
              size={8}
              color={C.white}
            />
          </View>
        </View>

        <View style={styles.chatInfo}>
          <View style={styles.chatTop}>
            <Text
              style={[styles.chatName, { fontSize: R.fontScale(14.5) }]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
            <Text
              style={[
                styles.chatTime,
                { fontSize: R.fontScale(10.5) },
                item.unread > 0 && !isBlockedByMe && !isBlockedByThem && styles.chatTimeUnread,
              ]}
            >
              {getTimeAgo(item.time || item.created_at)}
            </Text>
          </View>

          <View style={styles.roleRow}>
            <Text
              style={[styles.chatRole, { fontSize: R.fontScale(10.5) }]}
              numberOfLines={1}
            >
              {item.role}
            </Text>

            {isBlockedByMe && (
              <View style={styles.blockedPill}>
                <Feather name="slash" size={8} color={C.danger} />
                <Text style={[styles.blockedText, { fontSize: R.fontScale(8.5) }]}>
                  BLOCKED
                </Text>
              </View>
            )}

            {isBlockedByThem && !isBlockedByMe && (
              <View style={styles.blockedPillGray}>
                <Feather name="lock" size={8} color={C.gray} />
                <Text style={[styles.blockedTextGray, { fontSize: R.fontScale(8.5) }]}>
                  UNAVAILABLE
                </Text>
              </View>
            )}

            {showOnline && !isBlockedByMe && !isBlockedByThem && (
              <View style={styles.onlinePill}>
                <View style={styles.onlineDot} />
                <Text
                  style={[styles.onlineText, { fontSize: R.fontScale(8.5) }]}
                >
                  ONLINE
                </Text>
              </View>
            )}
          </View>

          <Text
            style={[
              styles.chatMsg,
              { fontSize: R.fontScale(11.5) },
              item.unread > 0 && !isBlockedByMe && !isBlockedByThem && styles.chatMsgUnread,
              isBlockedByMe && styles.chatMsgBlocked,
            ]}
            numberOfLines={1}
          >
            {isBlockedByMe
              ? 'You blocked this user'
              : isBlockedByThem
              ? "You can't message this user"
              : item.last_message || 'Tap to start chatting'}
          </Text>
        </View>

        {item.unread > 0 && !isBlockedByMe && !isBlockedByThem && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>
              {item.unread > 99 ? '99+' : item.unread}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════
// SKELETON ROW
// ═══════════════════════════════════════════
const SkeletonRow = ({ R }) => {
  const avatarSize = R.isSmallPhone ? 44 : R.avatarSize;
  return (
    <View style={styles.chatRow}>
      <View
        style={[
          styles.skeleton,
          { width: avatarSize, height: avatarSize, borderRadius: 4 },
        ]}
      />
      <View style={{ flex: 1, marginLeft: 12, gap: 8 }}>
        <View style={[styles.skeletonLine, { width: '60%' }]} />
        <View style={[styles.skeletonLine, { width: '40%', height: 10 }]} />
        <View style={[styles.skeletonLine, { width: '80%', height: 10 }]} />
      </View>
    </View>
  );
};

// ═══════════════════════════════════════════
// MAIN SCREEN
// ═══════════════════════════════════════════
export default function ChatListScreen({ navigation }) {
  const {
    getConnections,
    getChatList,
    checkBlockStatus,
    socket,
    user,
    onlineUsers,
  } = useAuth();
  const R = useResponsive();

  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const [blockStatusMap, setBlockStatusMap] = useState({});
  const blockStatusRef = useRef({});

  useEffect(() => {
    blockStatusRef.current = blockStatusMap;
  }, [blockStatusMap]);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const fetchBlockStatuses = useCallback(
    async (chatList) => {
      if (!chatList || chatList.length === 0) {
        setBlockStatusMap({});
        blockStatusRef.current = {};
        return;
      }

      const newMap = {};
      await Promise.all(
        chatList.map(async (chat) => {
          try {
            const res = await checkBlockStatus(chat.user_id);
            if (res?.success) {
              if (res.i_blocked) {
                newMap[chat.user_id] = 'blocked_by_me';
              } else if (res.they_blocked_me) {
                newMap[chat.user_id] = 'blocked_by_them';
              }
            }
          } catch (e) {}
        })
      );

      setBlockStatusMap(newMap);
      blockStatusRef.current = newMap;
    },
    [checkBlockStatus]
  );

  const fetchData = useCallback(async () => {
    try {
      const connResult = await getConnections();
      if (connResult.success) {
        setPendingCount(connResult.pending?.length || 0);
      }
      const chatResult = await getChatList();
      if (chatResult.success) {
        const chatList = chatResult.chats || [];
        setChats(chatList);
        await fetchBlockStatuses(chatList);
      } else {
        setChats([]);
        setBlockStatusMap({});
        blockStatusRef.current = {};
      }
    } catch (error) {
      console.log('❌ Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getConnections, getChatList, fetchBlockStatuses]);

  useEffect(() => {
    fetchData();
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => fetchData());
    return unsubscribe;
  }, [navigation, fetchData]);

  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (data) => {
      if (data.receiver_id === user.user_id || data.sender_id === user.user_id) {
        const otherUserId =
          data.sender_id === user.user_id ? data.receiver_id : data.sender_id;

        const blockStatus = blockStatusRef.current[otherUserId];
        if (blockStatus) {
          console.log('🚫 Ignoring message from blocked user:', otherUserId);
          return;
        }

        setChats((prevChats) => {
          const existingIndex = prevChats.findIndex(
            (c) => c.user_id === otherUserId
          );
          if (existingIndex !== -1) {
            const updatedChats = [...prevChats];
            updatedChats[existingIndex] = {
              ...updatedChats[existingIndex],
              last_message: data.message,
              time: 'Just now',
              unread:
                data.receiver_id === user.user_id
                  ? (updatedChats[existingIndex].unread || 0) + 1
                  : 0,
            };
            const [updated] = updatedChats.splice(existingIndex, 1);
            return [updated, ...updatedChats];
          } else {
            fetchData();
            return prevChats;
          }
        });
      }
    };

    const handleMessagesRead = (data) => {
      if (data.by_user) {
        setChats((prev) =>
          prev.map((c) =>
            c.user_id === data.by_user ? { ...c, unread: 0 } : c
          )
        );
      }
    };

    const handleUserBlocked = (data) => {
      const otherUserId = data.i_blocked ? data.blocked_user : data.by_user;

      console.log('🚫 Real-time block in list:', data, 'other:', otherUserId);

      setBlockStatusMap((prev) => {
        const updated = {
          ...prev,
          [otherUserId]: data.i_blocked ? 'blocked_by_me' : 'blocked_by_them',
        };
        blockStatusRef.current = updated;
        return updated;
      });

      setChats((prev) =>
        prev.map((c) =>
          c.user_id === otherUserId ? { ...c, unread: 0 } : c
        )
      );
    };

    const handleUserUnblocked = (data) => {
      console.log('✅ Real-time unblock received:', data);

      const affectedUsers = [data.by_user, data.unblocked_user];

      setBlockStatusMap((prev) => {
        const updated = { ...prev };
        affectedUsers.forEach((uid) => {
          if (uid && uid !== user.user_id) {
            delete updated[uid];
          }
        });
        blockStatusRef.current = updated;
        return updated;
      });
    };

    socket.on('new_message', handleNewMessage);
    socket.on('messages_read', handleMessagesRead);
    socket.on('user_blocked', handleUserBlocked);
    socket.on('user_unblocked', handleUserUnblocked);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('messages_read', handleMessagesRead);
      socket.off('user_blocked', handleUserBlocked);
      socket.off('user_unblocked', handleUserUnblocked);
    };
  }, [socket, user?.user_id, fetchData]);

  const getTimeAgo = useCallback((timeString) => {
    if (!timeString || timeString === 'Just now') return 'Just now';
    try {
      const now = new Date();
      const time = new Date(timeString);
      const diffMs = now - time;
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m`;
      if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h`;
      if (diffMins < 10080) return `${Math.floor(diffMins / 1440)}d`;
      return `${Math.floor(diffMins / 10080)}w`;
    } catch {
      return 'Now';
    }
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const handleChatPress = useCallback(
    (item) => {
      navigation.navigate('ChatRoom', {
        chat: {
          user_id: item.user_id,
          name: item.name,
          role: item.role,
          avatar: buildImageUrl(item.avatar) || FALLBACK_AVATAR, // ✅ FIX
          verified: true,
        },
      });
    },
    [navigation]
  );

  const totalUnread = useMemo(
    () =>
      chats.reduce((sum, c) => {
        const status = blockStatusMap[c.user_id];
        if (status) return sum;
        return sum + (c.unread || 0);
      }, 0),
    [chats, blockStatusMap]
  );

  const headerTranslateY = headerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 0],
  });

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          { paddingBottom: 100 },
          { alignSelf: 'center', width: '100%', maxWidth: R.contentMaxWidth },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[C.navy]}
            tintColor={C.navy}
          />
        }
      >
        <View style={styles.bannerStripe}>
          <View style={[styles.stripe, { backgroundColor: C.saffron }]} />
          <View style={[styles.stripe, { backgroundColor: C.white }]} />
          <View style={[styles.stripe, { backgroundColor: C.green }]} />
        </View>

        <Animated.View
          style={{
            opacity: headerAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <View
            style={[
              styles.section,
              { paddingHorizontal: R.horizontalPadding, marginTop: 14 },
            ]}
          >
            <TouchableOpacity
              style={styles.connectionsBanner}
              onPress={() => navigation.navigate('Connections')}
              activeOpacity={0.85}
            >
              <View style={styles.bannerIconBox}>
                <Feather name="user-plus" size={16} color={C.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>CONNECTIONS</Text>
                <Text style={styles.bannerSub} numberOfLines={1}>
                  {pendingCount > 0
                    ? `${pendingCount} pending request${
                        pendingCount > 1 ? 's' : ''
                      } — Tap to view`
                    : 'Manage your network'}
                </Text>
              </View>
              <View style={styles.bannerArrow}>
                <Feather name="chevron-right" size={14} color={C.gold} />
              </View>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <PageDivider label="Conversations" />

        <View
          style={[
            styles.listContent,
            { paddingHorizontal: R.horizontalPadding, marginTop: 4 },
          ]}
        >
          {loading ? (
            [0, 1, 2, 3, 4].map((i) => <SkeletonRow key={i} R={R} />)
          ) : chats.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons
                  name="message-text-outline"
                  size={42}
                  color={C.navy}
                />
              </View>
              <Text style={styles.emptyTitle}>NO CHATS YET</Text>
              <Text style={styles.emptySub}>
                Start connecting with professionals to begin chatting
              </Text>
              <TouchableOpacity
                style={styles.exploreBtn}
                onPress={() => navigation.navigate('Discover')}
                activeOpacity={0.85}
              >
                <Feather name="search" size={14} color={C.white} />
                <Text style={styles.exploreText}>EXPLORE PROFESSIONALS</Text>
              </TouchableOpacity>
            </View>
          ) : (
            chats.map((item, index) => {
              const blockStatus = blockStatusMap[item.user_id];
              const isBlockedByMe = blockStatus === 'blocked_by_me';
              const isBlockedByThem = blockStatus === 'blocked_by_them';

              return (
                <View key={item.user_id || `chat-${index}`}>
                  <ChatRow
                    item={item}
                    index={index}
                    onPress={() => handleChatPress(item)}
                    isOnline={onlineUsers.includes(item.user_id)}
                    isBlockedByMe={isBlockedByMe}
                    isBlockedByThem={isBlockedByThem}
                    getTimeAgo={getTimeAgo}
                    R={R}
                  />
                  {index !== chats.length - 1 && (
                    <View style={styles.separator} />
                  )}
                </View>
              );
            })
          )}
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            MARKET CONNECT • VERIFIED NETWORK
          </Text>
          <Text style={styles.footerVersion}>VERSION 1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════
// STYLES (unchanged from original)
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  bannerStripe: {
    flexDirection: 'row',
    height: 4,
    backgroundColor: C.white,
  },
  stripe: { flex: 1 },

  headerBar: {
    backgroundColor: C.navyDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  headerTitle: {
    color: C.white,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  headerSub: {
    color: C.onNavyMuted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  connectionsBtn: {
    width: 38,
    height: 38,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  connectionsBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.danger,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: C.navyDark,
  },
  connectionsBadgeText: { fontSize: 9, color: C.white, fontWeight: '900' },

  section: { paddingHorizontal: 12, marginTop: 14 },

  connectionsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.navy,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: C.navyDark,
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
  },
  bannerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: 'rgba(200,169,81,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(200,169,81,0.3)',
  },
  bannerTitle: {
    fontSize: 11.5,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 1,
  },
  bannerSub: {
    fontSize: 10,
    color: C.onNavyMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  bannerArrow: {
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: 'rgba(200,169,81,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(200,169,81,0.3)',
  },

  pageDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginTop: 18,
    marginBottom: 4,
    gap: 10,
  },
  pageDividerLine: { flex: 1, height: 1, backgroundColor: C.border },
  pageDividerLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.bg,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pageDividerText: {
    fontSize: 9.5,
    color: C.gold,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },

  listContent: { paddingTop: 12 },
  separator: { height: 8 },

  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 4,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.navy,
    overflow: 'hidden',
  },
  chatRowUnread: {
    borderLeftColor: C.verified,
    backgroundColor: C.verifiedSoft,
  },
  chatRowBlocked: {
    borderLeftColor: C.danger,
    backgroundColor: '#FEF2F2',
    opacity: 0.85,
  },
  unreadBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: C.verified,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    borderWidth: 1.5,
    borderColor: C.gold,
    backgroundColor: C.border,
  },
  onlineRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    borderWidth: 2,
    borderColor: C.success,
  },
  verifiedDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.green,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: C.white,
  },
  chatInfo: { flex: 1, marginLeft: 12, minWidth: 0 },
  chatTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatName: {
    fontWeight: '900',
    color: C.navy,
    flex: 1,
    letterSpacing: -0.2,
  },
  chatTime: { color: C.gray, fontWeight: '600', marginLeft: 8 },
  chatTimeUnread: { color: C.verified, fontWeight: '900' },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 6,
  },
  chatRole: {
    color: C.verified,
    fontWeight: '800',
    letterSpacing: 0.3,
    flexShrink: 1,
  },
  onlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.successSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    gap: 4,
    borderWidth: 1,
    borderColor: C.green + '30',
  },
  onlineDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: C.green,
  },
  onlineText: { color: C.green, fontWeight: '900', letterSpacing: 0.5 },

  blockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.dangerSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    gap: 3,
    borderWidth: 1,
    borderColor: C.danger + '40',
  },
  blockedText: {
    color: C.danger,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  blockedPillGray: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    gap: 3,
    borderWidth: 1,
    borderColor: C.border,
  },
  blockedTextGray: {
    color: C.gray,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  chatMsg: {
    color: C.gray,
    fontWeight: '500',
    marginTop: 5,
    lineHeight: 16,
  },
  chatMsgUnread: { color: C.textPrimary, fontWeight: '700' },
  chatMsgBlocked: { color: C.danger, fontStyle: 'italic' },

  unreadBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 3,
    backgroundColor: C.verified,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: C.navy,
  },
  unreadText: { fontSize: 10.5, color: C.white, fontWeight: '900' },

  skeleton: { backgroundColor: C.surfaceMuted },
  skeletonLine: {
    height: 12,
    borderRadius: 3,
    backgroundColor: C.surfaceMuted,
  },

  emptyWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 4,
    backgroundColor: C.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    marginTop: 16,
    letterSpacing: 1.2,
  },
  emptySub: {
    fontSize: 12,
    color: C.gray,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 20,
    maxWidth: 400,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    backgroundColor: C.navy,
    borderRadius: 4,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: C.navyDark,
  },
  exploreText: {
    color: C.white,
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  footer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  footerLine: {
    width: 40,
    height: 2,
    backgroundColor: C.gold,
    marginBottom: 10,
  },
  footerText: {
    fontSize: 9.5,
    color: C.textSecondary,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  footerVersion: {
    fontSize: 10,
    color: C.textMuted,
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 0.5,
  },
});
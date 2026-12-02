// screens/ChatRoomScreen.js — ULTRA PRO MAX (NO FREE TIER)
// ✅ IMAGE FIX: person.avatar normalized via buildImageUrl
// ✅ NO PLAN handling — shows purchase popup when user has no subscription
// ✅ FIXED: Navigation to PlansPricing via parent loop
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  Platform,
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  useWindowDimensions,
  Animated,
  Keyboard,
  InteractionManager,
} from 'react-native';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';

const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  saffron: '#FF9933',
  green: '#138808',
  greenBright: '#4ADE80',
  gold: '#C8A951',
  goldBright: '#FFD700',
  bg: '#F0F2F5',
  white: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF2F7',
  surfaceAlt: '#FAFBFC',
  gray: '#5A6B7B',
  grayLight: '#8B9AAB',
  border: '#D0D7DE',
  textPrimary: '#1A2B3C',
  textSecondary: '#5A6B7B',
  textMuted: '#8B9AAB',
  verified: '#0B5ED7',
  verifiedSoft: '#E7F1FF',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
  onNavyMuted: 'rgba(255,255,255,0.6)',
  onNavy: '#FFFFFF',
  bubbleMe: '#003366',
  bubbleOther: '#FFFFFF',
};

const DEFAULT_AVATAR = 'https://via.placeholder.com/150/003366/FFFFFF?text=User';

const wallpaperDoodles = [
  { name: 'chart-box-outline', top: '6%', left: '8%', rotate: '-12deg', size: 38 },
  { name: 'cash-multiple', top: '14%', left: '78%', rotate: '10deg', size: 34 },
  { name: 'briefcase-outline', top: '26%', left: '20%', rotate: '8deg', size: 36 },
  { name: 'chat-outline', top: '38%', left: '84%', rotate: '-8deg', size: 40 },
  { name: 'bank-outline', top: '52%', left: '6%', rotate: '10deg', size: 34 },
  { name: 'chart-line', top: '64%', left: '70%', rotate: '-6deg', size: 38 },
  { name: 'wallet-outline', top: '78%', left: '36%', rotate: '8deg', size: 36 },
  { name: 'shield-check-outline', top: '90%', left: '80%', rotate: '-10deg', size: 32 },
  { name: 'trending-up', top: '4%', left: '50%', rotate: '6deg', size: 30 },
  { name: 'currency-inr', top: '44%', left: '44%', rotate: '-4deg', size: 32 },
];

const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const isSmall = width < 360;
    const isMedium = width >= 360 && width < 420;
    const isLarge = width >= 420 && width < 768;
    const isTablet = width >= 768;
    const isLandscape = width > height;

    const rawScale = width / 390;
    const scale = Math.min(Math.max(rawScale, 0.85), 1.35);

    const s = (size) => Math.round(size * scale);
    const fs = (size) => {
      const v = size * scale;
      return Math.round(Math.min(Math.max(v, size * 0.9), size * 1.35) * 10) / 10;
    };

    return {
      width, height, scale, isSmall, isMedium, isLarge, isTablet, isLandscape, s, fs,
      headerPaddingTop: isTablet ? 24 : isLandscape ? 10 : 15,
      headerPaddingBottom: isTablet ? 18 : isLandscape ? 10 : 14,
      avatarSize: isTablet ? 48 : isSmall ? 34 : 38,
      btnSize: isTablet ? 46 : isSmall ? 34 : 38,
      sendBtnSize: isTablet ? 52 : isSmall ? 40 : 44,
      bubbleMaxWidth: isTablet ? '65%' : isSmall ? 0.82 : 0.78,
      menuWidth: isSmall ? Math.min(width - 28, 240) : isTablet ? 320 : 260,
      listPaddingTop: isSmall ? 240 : isTablet ? 380 : 370,
      listPaddingTopKeyboard: isSmall ? 16 : isTablet ? 30 : 24,
      restrictedIconSize: isSmall ? 96 : isTablet ? 150 : 120,
      sidePadding: isTablet ? 24 : isSmall ? 10 : 14,
    };
  }, [width, height]);
};

const getDayLabel = (value) => {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  const options = { day: 'numeric', month: 'short' };
  if (date.getFullYear() !== today.getFullYear()) options.year = 'numeric';
  return date.toLocaleDateString(undefined, options);
};

const REPORT_REASONS = [
  { id: 'spam', label: 'Spam or Scam', icon: 'alert-octagon' },
  { id: 'abuse', label: 'Abusive / Harassment', icon: 'alert-circle' },
  { id: 'fake', label: 'Fake Profile', icon: 'account-alert' },
  { id: 'fraud', label: 'Financial Fraud', icon: 'cash-remove' },
  { id: 'other', label: 'Other', icon: 'dots-horizontal' },
];

const WallpaperLayer = ({ dark = false, doodles = true }) => {
  const shimmer = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 6000, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 6000, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  const glowOpacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.03, 0.08] });
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <LinearGradient
        colors={dark ? ['#001F3F', '#003366', '#001F3F'] : ['#F0F4FA', '#E8EEF7', '#F5F8FC']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <Animated.View
        style={[
          styles.wallpaperGlow,
          { opacity: glowOpacity, backgroundColor: dark ? C.goldBright : C.navy },
        ]}
      />
      {doodles && (
        <View style={StyleSheet.absoluteFillObject}>
          {wallpaperDoodles.map((d) => (
            <MaterialCommunityIcons
              key={d.name}
              name={d.name}
              size={d.size}
              color={dark ? C.goldBright : C.navy}
              style={{
                position: 'absolute',
                top: d.top,
                left: d.left,
                opacity: dark ? 0.06 : 0.08,
                transform: [{ rotate: d.rotate }],
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const RestrictedScreen = ({ navigation, person, reason }) => {
  const R = useResponsive();
  return (
    <View style={styles.root}>
      <View style={styles.headerBar}>
        <WallpaperLayer dark={true} doodles={true} />
        <View
          style={[
            styles.headerContent,
            {
              paddingHorizontal: R.sidePadding,
              paddingTop: R.headerPaddingTop,
              paddingBottom: R.headerPaddingBottom,
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.backBtn, { width: R.btnSize, height: R.btnSize }]}
            onPress={() => navigation.goBack()}
          >
            <Feather name="arrow-left" size={R.s(18)} color={C.white} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerTextWrap}>
              <Text
                style={[
                  styles.headerName,
                  { fontSize: R.fs(14), fontWeight: '900' },
                ]}
              >
                CHAT NOT ALLOWED
              </Text>
              <Text style={[styles.headerRole, { fontSize: R.fs(10.5) }]} numberOfLines={1}>
                {person?.name} · {person?.role}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.headerGoldLine} />
      </View>

      <View style={styles.restrictedBody}>
        <WallpaperLayer dark={false} doodles={true} />
        <View style={[styles.restrictedContent, { paddingHorizontal: R.s(30) }]}>
          <View
            style={[
              styles.restrictedIconWrap,
              {
                width: R.restrictedIconSize,
                height: R.restrictedIconSize,
                borderRadius: R.restrictedIconSize / 2,
                marginBottom: R.s(24),
              },
            ]}
          >
            <View
              style={[
                styles.restrictedIconInner,
                {
                  width: R.restrictedIconSize * 0.83,
                  height: R.restrictedIconSize * 0.83,
                  borderRadius: (R.restrictedIconSize * 0.83) / 2,
                },
              ]}
            >
              <Feather name="lock" size={R.s(44)} color={C.navy} />
            </View>
          </View>
          <Text style={[styles.restrictedTitle, { fontSize: R.fs(18) }]}>CHAT RESTRICTED</Text>
          <Text style={[styles.restrictedReason, { fontSize: R.fs(13) }]}>{reason}</Text>
          <TouchableOpacity style={styles.restrictedBackBtn} onPress={() => navigation.goBack()}>
            <LinearGradient colors={[C.navy, C.navyDark]} style={styles.restrictedBackBtnGradient}>
              <Feather name="arrow-left" size={R.s(14)} color={C.white} />
              <Text style={[styles.restrictedBackBtnText, { fontSize: R.fs(12) }]}>
                GO BACK
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default function ChatRoomScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const R = useResponsive();
  const {
    user,
    sendMessage,
    getChatHistory,
    socket,
    onlineUsers,
    sendTyping,
    markAsRead,
    canChatWith,
    clearChat,
    blockUser,
    unblockUser,
    reportUser,
    checkBlockStatus,
    getMessageUsage,
  } = useAuth();

  const { chat, professional } = route.params || {};
  const person = chat || professional || null;

  const personAvatarUri = buildImageUrl(person?.avatar) || DEFAULT_AVATAR;

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const flatListRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const hasScrolledInitial = useRef(false);

  const [menuVisible, setMenuVisible] = useState(false);
  const [iBlockedThem, setIBlockedThem] = useState(false);
  const [theyBlockedMe, setTheyBlockedMe] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportReason, setReportReason] = useState(null);
  const [clearing, setClearing] = useState(false);

  const [usage, setUsage] = useState(null);
  const [rechargeModalVisible, setRechargeModalVisible] = useState(false);
  const [limitType, setLimitType] = useState('daily'); // 'daily' | 'monthly' | 'no_plan'

  const iBlockedThemRef = useRef(false);
  const theyBlockedMeRef = useRef(false);
  const personRef = useRef(person);
  const userRef = useRef(user);
  const chatBlockedRef = useRef(false);
  const markAsReadRef = useRef(markAsRead);
  const sendTypingRef = useRef(sendTyping);

  useEffect(() => { iBlockedThemRef.current = iBlockedThem; }, [iBlockedThem]);
  useEffect(() => { theyBlockedMeRef.current = theyBlockedMe; }, [theyBlockedMe]);
  useEffect(() => { personRef.current = person; }, [person]);
  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { markAsReadRef.current = markAsRead; }, [markAsRead]);
  useEffect(() => { sendTypingRef.current = sendTyping; }, [sendTyping]);

  const blocked = iBlockedThem || theyBlockedMe;
  const isOnline = person ? onlineUsers.includes(person.user_id) && !blocked : false;

  const chatCheck = person && canChatWith
    ? canChatWith(person.user_id)
    : { allowed: false, reason: 'User data not available' };
  const chatBlocked = !chatCheck.allowed;
  useEffect(() => { chatBlockedRef.current = chatBlocked; }, [chatBlocked]);

  const reversedMessages = useMemo(() => [...messages].reverse(), [messages]);

  const dailyLimitReached = usage && usage.daily_limit > 0 && usage.daily_count >= usage.daily_limit;
  const monthlyLimitReached = usage && usage.monthly_limit > 0 && usage.monthly_count >= usage.monthly_limit;
  const noPlan = usage?.no_plan === true;
  const limitReached = dailyLimitReached || monthlyLimitReached || noPlan;

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showL = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
      InteractionManager.runAfterInteractions(() => {
        setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: false }), 100);
        setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 350);
      });
    });
    const hideL = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
      setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 150);
    });
    return () => {
      showL.remove();
      hideL.remove();
    };
  }, []);

  if (!person) {
    return (
      <View style={styles.root}>
        <View style={styles.headerBar}>
          <WallpaperLayer dark={true} doodles={true} />
          <View
            style={[
              styles.headerContent,
              {
                paddingHorizontal: R.sidePadding,
                paddingTop: R.headerPaddingTop,
                paddingBottom: R.headerPaddingBottom,
              },
            ]}
          >
            <TouchableOpacity
              style={[styles.backBtn, { width: R.btnSize, height: R.btnSize }]}
              onPress={() => navigation.goBack()}
            >
              <Feather name="arrow-left" size={R.s(18)} color={C.white} />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <View style={styles.headerTextWrap}>
                <Text
                  style={[styles.headerName, { fontSize: R.fs(14), fontWeight: '900' }]}
                >
                  INVALID CHAT
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.headerGoldLine} />
        </View>
        <View style={styles.restrictedBody}>
          <WallpaperLayer dark={false} doodles={true} />
          <View style={styles.restrictedContent}>
            <Feather name="alert-circle" size={R.s(44)} color={C.navy} />
            <Text style={[styles.restrictedTitle, { fontSize: R.fs(18) }]}>NO USER DATA</Text>
            <TouchableOpacity style={styles.restrictedBackBtn} onPress={() => navigation.goBack()}>
              <LinearGradient colors={[C.navy, C.navyDark]} style={styles.restrictedBackBtnGradient}>
                <Text style={[styles.restrictedBackBtnText, { fontSize: R.fs(12) }]}>
                  GO BACK
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  const fetchHistory = async () => {
    setLoading(true);
    hasScrolledInitial.current = false;
    try {
      const result = await getChatHistory(person.user_id);
      if (result.success) {
        setMessages(result.messages || []);
        if (markAsRead) markAsRead(person.user_id);
      }
    } catch (error) {
      console.log('❌ Fetch history error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsage = async () => {
    if (!getMessageUsage) return;
    try {
      const res = await getMessageUsage();
      if (res?.success) setUsage(res.usage);
    } catch (e) {
      console.log('❌ Fetch usage error:', e);
    }
  };

  useEffect(() => {
    if (chatBlocked || !person) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const init = async () => {
      if (checkBlockStatus) {
        const res = await checkBlockStatus(person.user_id);
        if (!cancelled && res?.success) {
          setIBlockedThem(res.i_blocked || false);
          iBlockedThemRef.current = res.i_blocked || false;
          setTheyBlockedMe(res.they_blocked_me || false);
          theyBlockedMeRef.current = res.they_blocked_me || false;
        }
      }
      if (!cancelled) {
        await fetchUsage();
        await fetchHistory();
      }
    };
    init();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person?.user_id, chatBlocked]);

  useEffect(() => {
    if (!socket) return;
    if (!person?.user_id) return;

    const handleNewMessage = (data) => {
      const currentUser = userRef.current;
      const currentPerson = personRef.current;
      if (!currentUser || !currentPerson) return;
      if (iBlockedThemRef.current || theyBlockedMeRef.current) return;
      if (chatBlockedRef.current) return;
      if (data.sender_id === currentUser.user_id) return;

      if (
        (data.sender_id === currentPerson.user_id && data.receiver_id === currentUser.user_id) ||
        (data.sender_id === currentUser.user_id && data.receiver_id === currentPerson.user_id)
      ) {
        setMessages((prev) => {
          if (prev.some((m) => m.message_id === data.message_id)) return prev;
          return [...prev, data];
        });
        if (data.receiver_id === currentUser.user_id && markAsReadRef.current) {
          markAsReadRef.current(data.sender_id);
        }
        setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 100);
      }
    };

    const handleUserTyping = (data) => {
      const currentPerson = personRef.current;
      if (!currentPerson) return;
      if (
        data.user_id === currentPerson.user_id &&
        !iBlockedThemRef.current &&
        !theyBlockedMeRef.current
      ) {
        setIsTyping(data.is_typing);
      }
    };

    const handleMessagesRead = (data) => {
      const currentPerson = personRef.current;
      const currentUser = userRef.current;
      if (!currentPerson || !currentUser) return;
      if (data.by_user === currentPerson.user_id) {
        setMessages((prev) =>
          prev.map((m) =>
            m.sender_id === currentUser.user_id ? { ...m, is_read: '1' } : m
          )
        );
      }
    };

    const handleUserBlocked = (data) => {
      const currentPerson = personRef.current;
      const currentUser = userRef.current;
      if (!currentPerson || !currentUser) return;

      const isRelevant =
        (data.by_user === currentPerson.user_id && data.blocked_user === currentUser.user_id) ||
        (data.by_user === currentUser.user_id && data.blocked_user === currentPerson.user_id);
      if (!isRelevant) return;

      if (data.i_blocked) {
        setIBlockedThem(true);
        iBlockedThemRef.current = true;
        setTheyBlockedMe(false);
        theyBlockedMeRef.current = false;
      } else {
        setTheyBlockedMe(true);
        theyBlockedMeRef.current = true;
        setIBlockedThem(false);
        iBlockedThemRef.current = false;
      }

      setIsTyping(false);
      setInputText('');

      if (!data.i_blocked) {
        Alert.alert(
          'User Blocked You',
          `${currentPerson.name} has blocked you. You can't send messages.`,
          [{ text: 'OK' }]
        );
      }
    };

    const handleUserUnblocked = (data) => {
      const currentPerson = personRef.current;
      const currentUser = userRef.current;
      if (!currentPerson || !currentUser) return;

      const isRelevant =
        (data.by_user === currentPerson.user_id && data.unblocked_user === currentUser.user_id) ||
        (data.by_user === currentUser.user_id && data.unblocked_user === currentPerson.user_id);
      if (!isRelevant) return;

      setIBlockedThem(false);
      iBlockedThemRef.current = false;
      setTheyBlockedMe(false);
      theyBlockedMeRef.current = false;
    };

    const handleUsageUpdate = (data) => {
      setUsage({
        daily_count: data.daily_count || 0,
        daily_limit: data.daily_limit || 0,
        monthly_count: data.monthly_count || 0,
        monthly_limit: data.monthly_limit || 0,
        no_plan: data.no_plan || false,
      });
    };

    // ✅ NO PLAN / LIMIT HANDLER
    const handleMessageError = (err) => {
      if (err?.verification_required) {
        Alert.alert(
          'Verification Required',
          err.error || 'Your account is pending admin verification.',
          [{ text: 'OK' }]
        );
        return;
      }
      if (err?.no_plan) {
        setLimitType('no_plan');
        setRechargeModalVisible(true);
        fetchUsage();
        return;
      }
      if (err?.limit_reached) {
        const isDaily = (err.daily_limit > 0 && err.daily_count >= err.daily_limit);
        setLimitType(isDaily ? 'daily' : 'monthly');
        setRechargeModalVisible(true);
        fetchUsage();
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleUserTyping);
    socket.on('messages_read', handleMessagesRead);
    socket.on('user_blocked', handleUserBlocked);
    socket.on('user_unblocked', handleUserUnblocked);
    socket.on('message_usage_update', handleUsageUpdate);
    socket.on('message_error', handleMessageError);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleUserTyping);
      socket.off('messages_read', handleMessagesRead);
      socket.off('user_blocked', handleUserBlocked);
      socket.off('user_unblocked', handleUserUnblocked);
      socket.off('message_usage_update', handleUsageUpdate);
      socket.off('message_error', handleMessageError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, person?.user_id]);

  useEffect(() => {
    if (messages.length > 0 && !chatBlocked && !hasScrolledInitial.current) {
      hasScrolledInitial.current = true;
      setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: false }), 80);
      setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: false }), 250);
    }
  }, [messages, chatBlocked]);

  const handleTextChange = (text) => {
    setInputText(text);
    if (
      sendTypingRef.current &&
      !iBlockedThemRef.current &&
      !theyBlockedMeRef.current &&
      !chatBlockedRef.current &&
      personRef.current
    ) {
      sendTypingRef.current(personRef.current.user_id, true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        if (sendTypingRef.current && personRef.current) {
          sendTypingRef.current(personRef.current.user_id, false);
        }
      }, 2000);
    }
  };

  const handleInputFocus = () => {
    setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 100);
    setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 350);
  };

  const handleSend = async () => {
    if (!inputText.trim() || sending) return;
    if (chatBlocked) {
      Alert.alert('Chat Restricted', chatCheck.reason || 'Chat not allowed.');
      return;
    }
    if (iBlockedThem) {
      Alert.alert('User Blocked', 'Unblock this user to send messages.');
      return;
    }
    if (theyBlockedMe) {
      Alert.alert('Cannot Send', 'This user has blocked you.');
      return;
    }
    if (limitReached) {
      if (noPlan) {
        setLimitType('no_plan');
      } else {
        setLimitType(dailyLimitReached ? 'daily' : 'monthly');
      }
      setRechargeModalVisible(true);
      return;
    }

    const messageText = inputText.trim();
    setInputText('');
    setSending(true);

    if (sendTyping) sendTyping(person.user_id, false);

    const tempMessage = {
      message_id: 'temp_' + Date.now(),
      sender_id: user?.user_id,
      receiver_id: person.user_id,
      message: messageText,
      message_type: 'text',
      created_at: new Date().toISOString(),
      is_read: '0',
    };

    setMessages((prev) => [...prev, tempMessage]);
    setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 100);

    try {
      const result = await sendMessage(person.user_id, messageText);
      if (result.success) {
        setMessages((prev) =>
          prev.map((m) => {
            if (m.message_id === tempMessage.message_id) {
              return (
                result.data || {
                  ...tempMessage,
                  message_id: result.message_id || tempMessage.message_id,
                  status: 'sent',
                }
              );
            }
            return m;
          })
        );
        if (result.usage) {
          setUsage(result.usage);
        } else {
          fetchUsage();
        }
      } else {
        if (result.no_plan) {
          setLimitType('no_plan');
          setRechargeModalVisible(true);
          fetchUsage();
        } else if (result.limit_reached || result.restriction === 'limit_reached') {
          setLimitType(
            result.daily_limit > 0 && result.daily_count >= result.daily_limit
              ? 'daily'
              : 'monthly'
          );
          setRechargeModalVisible(true);
          fetchUsage();
        } else if (result.verification_required) {
          Alert.alert(
            'Verification Required',
            result.error || 'Account pending verification.'
          );
        } else {
          Alert.alert('Error', result.error || 'Failed to send');
        }
        setMessages((prev) =>
          prev.filter((m) => m.message_id !== tempMessage.message_id)
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
      setMessages((prev) =>
        prev.filter((m) => m.message_id !== tempMessage.message_id)
      );
    } finally {
      setSending(false);
    }
  };

  const handleBlock = () => {
    setMenuVisible(false);

    if (theyBlockedMe && !iBlockedThem) {
      Alert.alert(
        'Cannot Unblock',
        `${person.name} has blocked you. Only they can unblock.`
      );
      return;
    }

    setTimeout(() => {
      Alert.alert(
        iBlockedThem ? 'Unblock User' : 'Block User',
        iBlockedThem
          ? `Unblock ${person.name}? You can chat again.`
          : `Block ${person.name}? You won't receive messages from them.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: iBlockedThem ? 'Unblock' : 'Block',
            style: iBlockedThem ? 'default' : 'destructive',
            onPress: async () => {
              const wasBlocked = iBlockedThem;
              if (wasBlocked) {
                setIBlockedThem(false);
                iBlockedThemRef.current = false;
                setTheyBlockedMe(false);
                theyBlockedMeRef.current = false;
              } else {
                setIBlockedThem(true);
                iBlockedThemRef.current = true;
              }

              const res = wasBlocked
                ? await unblockUser(person.user_id)
                : await blockUser(person.user_id);

              if (res?.success) {
                Alert.alert('Success', res.message || (wasBlocked ? 'Unblocked' : 'Blocked'));
              } else {
                if (wasBlocked) {
                  setIBlockedThem(true);
                  iBlockedThemRef.current = true;
                } else {
                  setIBlockedThem(false);
                  iBlockedThemRef.current = false;
                }
                Alert.alert('Error', res?.error || 'Action failed');
              }
            },
          },
        ]
      );
    }, 300);
  };

  const handleReport = () => {
    setMenuVisible(false);
    setTimeout(() => setReportModalVisible(true), 300);
  };

  const submitReport = async () => {
    if (!reportReason) {
      Alert.alert('Select Reason', 'Please select a reason.');
      return;
    }
    const res = await reportUser(person.user_id, reportReason, '');
    setReportModalVisible(false);
    setReportReason(null);
    if (res?.success) {
      Alert.alert('Report Submitted', 'Thank you for reporting.');
    } else {
      Alert.alert('Error', res?.error || 'Failed to submit report');
    }
  };

  const handleClearChat = () => {
    setMenuVisible(false);
    setTimeout(() => {
      Alert.alert(
        'Clear Chat',
        `Delete all messages with ${person.name} from your side? This only affects your view.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Clear',
            style: 'destructive',
            onPress: async () => {
              setClearing(true);
              try {
                const res = await clearChat(person.user_id);
                if (res?.success) {
                  setMessages([]);
                  Alert.alert('Cleared', 'Chat cleared from your side.');
                } else {
                  Alert.alert('Error', res?.error || 'Failed to clear');
                }
              } catch (e) {
                Alert.alert('Error', 'Failed to clear');
              } finally {
                setClearing(false);
              }
            },
          },
        ]
      );
    }, 300);
  };


    const handleRechargeNow = () => {
    setRechargeModalVisible(false);
    setTimeout(() => {
      // ✅ FIXED: First navigate to 'Drawer' (which is in Root Stack), then to 'HomeStack' inside it
      navigation.navigate('Drawer', {
        screen: 'HomeStack',
        params: {
          screen: 'HomeWithBottomTab',
          params: {
            screen: 'ReferEarn',
            params: {
              screen: 'PlansPricing',
            },
          },
        },
      });
    }, 300);
  };


  if (chatBlocked) {
    return (
      <RestrictedScreen
        navigation={navigation}
        person={person}
        reason={chatCheck.reason}
      />
    );
  }

  const renderMessage = ({ item, index }) => {
    const isMe = item.sender_id === user?.user_id;
    const olderMessage = reversedMessages[index + 1];
    const showDaySeparator =
      !olderMessage ||
      new Date(olderMessage.created_at).toDateString() !==
        new Date(item.created_at).toDateString();

    return (
      <View>
        <View style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowOther]}>
          {!isMe && (
            <View
              style={[
                styles.msgAvatarWrap,
                { marginRight: R.s(7) },
              ]}
            >
              <Image
                source={{ uri: personAvatarUri }}
                style={[
                  styles.msgAvatar,
                  { width: R.s(26), height: R.s(26) },
                ]}
              />
            </View>
          )}
          <View
            style={[
              styles.bubble,
              {
                maxWidth: typeof R.bubbleMaxWidth === 'number'
                  ? R.width * R.bubbleMaxWidth
                  : R.bubbleMaxWidth,
                paddingHorizontal: R.s(14),
                paddingVertical: R.s(10),
              },
              isMe ? styles.bubbleMe : styles.bubbleOther,
            ]}
          >
            <Text
              style={[
                styles.msgText,
                { fontSize: R.fs(13.5), lineHeight: R.fs(19) },
                isMe ? styles.msgTextMe : styles.msgTextOther,
              ]}
            >
              {item.message}
            </Text>
            <View style={[styles.msgFooter, { marginTop: R.s(5) }]}>
              <Text
                style={[
                  styles.msgTime,
                  { fontSize: R.fs(9.5) },
                  isMe ? styles.msgTimeMe : styles.msgTimeOther,
                ]}
              >
                {new Date(item.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
              {isMe && (
                <MaterialCommunityIcons
                  name={item.is_read === '1' ? 'check-all' : 'check'}
                  size={R.s(13)}
                  color={item.is_read === '1' ? C.goldBright : 'rgba(255,255,255,0.5)'}
                  style={{ marginLeft: R.s(4) }}
                />
              )}
            </View>
          </View>
        </View>

        {showDaySeparator && (
          <View style={[styles.daySeparatorWrap, { marginVertical: R.s(14), gap: R.s(10) }]}>
            <View style={styles.daySeparatorLine} />
            <View
              style={[
                styles.daySeparator,
                {
                  gap: R.s(5),
                  paddingHorizontal: R.s(10),
                  paddingVertical: R.s(4),
                },
              ]}
            >
              <MaterialCommunityIcons name="calendar-range" size={R.s(10)} color={C.gold} />
              <Text style={[styles.daySeparatorText, { fontSize: R.fs(9.5) }]}>
                {getDayLabel(item.created_at)}
              </Text>
            </View>
            <View style={styles.daySeparatorLine} />
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.root}>
      {/* HEADER */}
      <View style={styles.headerBar}>
        <WallpaperLayer dark={true} doodles={true} />
        <View
          style={[
            styles.headerContent,
            {
              paddingHorizontal: R.sidePadding,
              paddingTop: R.headerPaddingTop,
              paddingBottom: R.headerPaddingBottom,
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.backBtn, { width: R.btnSize, height: R.btnSize }]}
            onPress={() => navigation.goBack()}
          >
            <Feather name="arrow-left" size={R.s(18)} color={C.white} />
          </TouchableOpacity>

          <View style={[styles.headerCenter, { marginHorizontal: R.s(10) }]}>
            <View style={styles.avatarWrap}>
              <LinearGradient colors={[C.gold, C.goldBright, C.gold]} style={styles.avatarRing}>
                <Image
                  source={{ uri: personAvatarUri }}
                  style={[
                    styles.headerAvatar,
                    { width: R.avatarSize, height: R.avatarSize },
                  ]}
                />
              </LinearGradient>
              {isOnline && (
                <View
                  style={[
                    styles.onlineRing,
                    {
                      width: R.avatarSize + 10,
                      height: R.avatarSize + 10,
                      borderRadius: R.s(8),
                    },
                  ]}
                />
              )}
              {person.verified && (
                <View
                  style={[
                    styles.verifiedDot,
                    {
                      width: R.s(16),
                      height: R.s(16),
                      borderRadius: R.s(8),
                      borderWidth: 2,
                    },
                  ]}
                >
                  <MaterialCommunityIcons name="check" size={R.s(8)} color={C.white} />
                </View>
              )}
            </View>

            <View style={[styles.headerTextWrap, { marginLeft: R.s(12) }]}>
              <Text style={[styles.headerName, { fontSize: R.fs(14) }]} numberOfLines={1}>
                {person.name}
              </Text>
              <View style={[styles.statusRow, { gap: R.s(5), marginTop: R.s(3) }]}>
                <View
                  style={[
                    styles.onlineDot,
                    {
                      width: R.s(6),
                      height: R.s(6),
                      borderRadius: R.s(3),
                      backgroundColor: isOnline ? C.greenBright : C.grayLight,
                    },
                  ]}
                />
                <Text
                  style={[styles.headerRole, { fontSize: R.fs(10.5) }]}
                  numberOfLines={1}
                >
                  {theyBlockedMe
                    ? 'Unavailable'
                    : iBlockedThem
                    ? `You blocked ${person.name}`
                    : isTyping
                    ? 'typing...'
                    : isOnline
                    ? 'Online'
                    : person.role || 'Offline'}
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.moreBtn, { width: R.btnSize, height: R.btnSize }]}
            onPress={() => setMenuVisible(true)}
          >
            <Feather name="more-vertical" size={R.s(18)} color={C.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerGoldLine} />
      </View>

      {/* MESSAGES */}
      <View style={styles.messagesContainer}>
        <WallpaperLayer dark={false} doodles={true} />

        {loading ? (
          <View style={[styles.centerWrap, { padding: R.s(40) }]}>
            <ActivityIndicator size="large" color={C.navy} />
            <Text style={[styles.loaderText, { fontSize: R.fs(10), marginTop: R.s(14) }]}>
              LOADING MESSAGES...
            </Text>
          </View>
        ) : messages.length === 0 ? (
          <View style={[styles.centerWrap, { padding: R.s(40) }]}>
            <MaterialCommunityIcons
              name="message-text-outline"
              size={R.s(42)}
              color={C.navy}
            />
            <Text style={[styles.emptyTitle, { fontSize: R.fs(13), marginTop: R.s(18) }]}>
              NO MESSAGES YET
            </Text>
            <Text style={[styles.emptySub, { fontSize: R.fs(12), marginTop: R.s(8) }]}>
              Say hi to start 👋
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={reversedMessages}
            inverted
            keyExtractor={(item) => item.message_id || item.id?.toString()}
            renderItem={renderMessage}
            contentContainerStyle={[
              styles.listContent,
              {
                paddingHorizontal: R.sidePadding,
                paddingTop: keyboardVisible ? R.listPaddingTop : R.listPaddingTopKeyboard,
                paddingBottom: R.s(12),
              },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            initialNumToRender={20}
            maxToRenderPerBatch={20}
            windowSize={21}
            removeClippedSubviews={false}
          />
        )}

        {clearing && (
          <View style={styles.clearingOverlay}>
            <ActivityIndicator size="large" color={C.navy} />
            <Text style={[styles.clearingText, { fontSize: R.fs(12), marginTop: R.s(12) }]}>
              Clearing chat...
            </Text>
          </View>
        )}
      </View>

      {/* USAGE BANNER */}
      {usage && !iBlockedThem && !theyBlockedMe && (noPlan || usage.daily_limit > 0 || usage.monthly_limit > 0) && (
        <TouchableOpacity
          style={[
            styles.usageBanner,
            { paddingHorizontal: R.s(12), paddingVertical: R.s(6) },
            limitReached && styles.usageBannerDanger,
          ]}
          activeOpacity={limitReached ? 0.85 : 1}
          onPress={() => {
            if (limitReached) {
              setLimitType(noPlan ? 'no_plan' : dailyLimitReached ? 'daily' : 'monthly');
              setRechargeModalVisible(true);
            }
          }}
        >
          <Feather
            name={limitReached ? 'alert-circle' : 'message-square'}
            size={R.s(12)}
            color={limitReached ? C.danger : C.navy}
          />
          <Text
            style={[
              styles.usageText,
              { fontSize: R.fs(10.5) },
              limitReached && styles.usageTextDanger,
            ]}
            numberOfLines={1}
          >
            {noPlan
              ? 'No plan active · Purchase a plan to chat'
              : dailyLimitReached
              ? `Daily limit reached (${usage.daily_count}/${usage.daily_limit}) · Tap to recharge`
              : monthlyLimitReached
              ? `Monthly limit reached (${usage.monthly_count}/${usage.monthly_limit}) · Tap to recharge`
              : usage.daily_limit > 0
              ? `${usage.daily_count}/${usage.daily_limit} messages today`
              : `${usage.monthly_count}/${usage.monthly_limit} messages this month`}
          </Text>
          {limitReached && (
            <View style={styles.rechargeBtnSmall}>
              <Feather name="zap" size={R.s(10)} color={C.white} />
              <Text style={[styles.rechargeBtnSmallText, { fontSize: R.fs(9) }]}>
                {noPlan ? 'PURCHASE' : 'RECHARGE'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {/* INPUT BAR */}
      <KeyboardStickyView offset={{ closed: 0, opened: 0 }}>
        <View
          style={[
            styles.inputBar,
            {
              paddingHorizontal: R.s(12),
              paddingTop: R.s(10),
              gap: R.s(8),
              paddingBottom: keyboardVisible ? R.s(10) : Math.max(insets.bottom, R.s(10)),
            },
          ]}
        >
          {iBlockedThem && (
            <View style={[styles.blockedBanner, { gap: R.s(8), paddingVertical: R.s(14) }]}>
              <Feather name="slash" size={R.s(14)} color={C.danger} />
              <Text style={[styles.blockedBannerText, { fontSize: R.fs(12) }]} numberOfLines={1}>
                You blocked {person.name}
              </Text>
              <TouchableOpacity
                onPress={handleBlock}
                style={[styles.unblockBtn, { paddingHorizontal: R.s(12), paddingVertical: R.s(6) }]}
              >
                <Text style={[styles.unblockBtnText, { fontSize: R.fs(10) }]}>UNBLOCK</Text>
              </TouchableOpacity>
            </View>
          )}

          {theyBlockedMe && !iBlockedThem && (
            <View style={[styles.blockedBannerDisabled, { gap: R.s(8), paddingVertical: R.s(14) }]}>
              <Feather name="lock" size={R.s(14)} color={C.gray} />
              <Text style={[styles.blockedBannerTextDisabled, { fontSize: R.fs(12) }]} numberOfLines={1}>
                You can't message this user
              </Text>
            </View>
          )}

          {!iBlockedThem && !theyBlockedMe && (
            <>
              <View
                style={[
                  styles.inputWrap,
                  {
                    paddingHorizontal: R.s(14),
                    paddingVertical: R.s(3),
                    maxHeight: R.s(100),
                  },
                ]}
              >
                <TextInput
                  style={[
                    styles.input,
                    {
                      fontSize: R.fs(13.5),
                      maxHeight: R.s(80),
                      paddingTop: Platform.OS === 'ios' ? R.s(9) : R.s(7),
                      paddingBottom: Platform.OS === 'ios' ? R.s(9) : R.s(7),
                    },
                  ]}
                  placeholder={
                    noPlan
                      ? 'Purchase a plan to send messages'
                      : limitReached
                      ? 'Limit reached - Tap to recharge'
                      : 'Type a message...'
                  }
                  placeholderTextColor={limitReached ? C.danger : C.gray}
                  value={inputText}
                  onChangeText={handleTextChange}
                  onFocus={handleInputFocus}
                  multiline
                  maxLength={500}
                  editable={!limitReached}
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.sendBtn,
                  { width: R.sendBtnSize, height: R.sendBtnSize },
                  (!inputText.trim() || sending || limitReached) && styles.sendBtnDisabled,
                ]}
                onPress={handleSend}
                disabled={!inputText.trim() || sending || limitReached}
              >
                <LinearGradient
                  colors={
                    !inputText.trim() || sending || limitReached
                      ? [C.grayLight, C.gray]
                      : [C.navy, C.navyDark]
                  }
                  style={styles.sendBtnGradient}
                >
                  {sending ? (
                    <ActivityIndicator size="small" color={C.white} />
                  ) : (
                    <Feather name="send" size={R.s(16)} color={C.white} />
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardStickyView>

      {/* MENU MODAL */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setMenuVisible(false)}>
          <View
            style={[
              styles.menuCard,
              { top: insets.top + R.s(60), width: R.menuWidth, right: R.s(14) },
            ]}
          >
            <TouchableOpacity
              style={[styles.menuItem, { gap: R.s(12), paddingHorizontal: R.s(14), paddingVertical: R.s(14) }]}
              onPress={handleReport}
            >
              <Feather name="alert-triangle" size={R.s(14)} color={C.amber} />
              <Text style={[styles.menuItemText, { fontSize: R.fs(12) }]}>REPORT USER</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, { gap: R.s(12), paddingHorizontal: R.s(14), paddingVertical: R.s(14) }]}
              onPress={handleBlock}
            >
              <Feather name="slash" size={R.s(14)} color={C.danger} />
              <Text style={[styles.menuItemText, { color: C.danger, fontSize: R.fs(12) }]}>
                {theyBlockedMe && !iBlockedThem
                  ? 'BLOCKED BY USER'
                  : iBlockedThem
                  ? 'UNBLOCK USER'
                  : 'BLOCK USER'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, { borderBottomWidth: 0, gap: R.s(12), paddingHorizontal: R.s(14), paddingVertical: R.s(14) }]}
              onPress={handleClearChat}
            >
              <Feather name="trash-2" size={R.s(14)} color={C.navy} />
              <Text style={[styles.menuItemText, { fontSize: R.fs(12) }]}>CLEAR CHAT</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* REPORT MODAL */}
      <Modal
        visible={reportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReportModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setReportModalVisible(false)}>
          <Pressable style={[styles.reportCard, { padding: R.s(20) }]}>
            <Text style={[styles.reportTitle, { fontSize: R.fs(15), marginBottom: R.s(16) }]}>
              Report {person.name}
            </Text>
            {REPORT_REASONS.map((reason) => (
              <TouchableOpacity
                key={reason.id}
                style={[
                  styles.reasonRow,
                  {
                    gap: R.s(12),
                    paddingVertical: R.s(12),
                    paddingHorizontal: R.s(12),
                    marginBottom: R.s(5),
                  },
                  reportReason === reason.id && styles.reasonRowActive,
                ]}
                onPress={() => setReportReason(reason.id)}
              >
                <MaterialCommunityIcons
                  name={reason.icon}
                  size={R.s(14)}
                  color={reportReason === reason.id ? C.danger : C.gray}
                />
                <Text style={[styles.reasonText, { fontSize: R.fs(12.5) }]}>
                  {reason.label}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[
                styles.reportSubmitBtn,
                { paddingVertical: R.s(14), marginTop: R.s(16) },
                !reportReason && { opacity: 0.5 },
              ]}
              onPress={submitReport}
              disabled={!reportReason}
            >
              <Text style={[styles.reportSubmitText, { fontSize: R.fs(12) }]}>
                SUBMIT REPORT
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* RECHARGE / NO-PLAN MODAL */}
      <Modal
        visible={rechargeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setRechargeModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setRechargeModalVisible(false)}>
          <Pressable style={[styles.rechargeCard, { padding: R.s(22) }]} onPress={() => {}}>
            <View style={styles.rechargeHeader}>
              <LinearGradient colors={['#FFF4D6', '#FFE9B0']} style={styles.rechargeIconGradient}>
                <Feather name="zap" size={R.s(28)} color={C.navy} />
              </LinearGradient>
              <View style={styles.rechargeTitleWrap}>
                <Text style={[styles.rechargeTitle, { fontSize: R.fs(18) }]}>
                  {limitType === 'no_plan' ? 'PLAN REQUIRED' : 'LIMIT REACHED'}
                </Text>
                <Text style={[styles.rechargeSubtitle, { fontSize: R.fs(12) }]}>
                  {limitType === 'no_plan'
                    ? 'Purchase a plan to send messages'
                    : limitType === 'daily'
                    ? "You've used all messages for today"
                    : "You've used all messages for this month"}
                </Text>
              </View>
            </View>

            {limitType !== 'no_plan' && (
              <View style={styles.rechargeUsageBox}>
                <View style={styles.rechargeUsageRow}>
                  <Feather name="message-square" size={R.s(12)} color={C.navy} />
                  <Text style={[styles.rechargeUsageLabel, { fontSize: R.fs(11) }]}>
                    {limitType === 'daily' ? 'Daily' : 'Monthly'} Messages Used
                  </Text>
                  <Text style={[styles.rechargeUsageValue, { fontSize: R.fs(12) }]}>
                    {limitType === 'daily'
                      ? `${usage?.daily_count || 0}/${usage?.daily_limit || 0}`
                      : `${usage?.monthly_count || 0}/${usage?.monthly_limit || 0}`}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.rechargeInfoBox}>
              <MaterialCommunityIcons name="information" size={R.s(14)} color={C.verified} />
              <Text style={[styles.rechargeInfoText, { fontSize: R.fs(11.5) }]}>
                {limitType === 'no_plan'
                  ? 'You need an active subscription to send messages. Purchase a plan to continue chatting.'
                  : 'Recharge your plan to continue chatting and connecting with professionals.'}
              </Text>
            </View>

            <View style={styles.rechargeActions}>
              <TouchableOpacity
                style={[styles.rechargeCancelBtn, { paddingVertical: R.s(12) }]}
                onPress={() => setRechargeModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.rechargeCancelText, { fontSize: R.fs(12) }]}>LATER</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.rechargeNowBtn, { paddingVertical: R.s(12) }]}
                onPress={handleRechargeNow}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[C.gold, '#F4D77E', C.gold]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.rechargeNowBtnGradient}
                >
                  <Feather name="zap" size={R.s(14)} color={C.navyDark} />
                  <Text style={[styles.rechargeNowText, { fontSize: R.fs(12) }]}>
                    {limitType === 'no_plan' ? 'PURCHASE PLAN' : 'RECHARGE NOW'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  headerBar: { position: 'relative', overflow: 'hidden' },
  headerContent: { flexDirection: 'row', alignItems: 'center' },
  headerGoldLine: { height: 3, backgroundColor: C.gold },
  backBtn: {
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  avatarWrap: { position: 'relative' },
  avatarRing: { padding: 2, borderRadius: 6 },
  headerAvatar: { borderRadius: 4, backgroundColor: C.navyDark },
  onlineRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    borderWidth: 2,
    borderColor: C.greenBright,
  },
  verifiedDot: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    backgroundColor: C.green,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: C.navyDark,
  },
  headerTextWrap: { flex: 1 },
  headerName: { fontWeight: '900', color: C.onNavy },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  onlineDot: {},
  headerRole: { color: C.onNavyMuted, fontWeight: '700' },
  moreBtn: {
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wallpaperGlow: {
    position: 'absolute',
    top: '20%',
    left: '10%',
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  messagesContainer: { flex: 1, position: 'relative', backgroundColor: C.bg },
  centerWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { color: C.textSecondary, fontWeight: '900' },
  emptyTitle: { fontWeight: '900', color: C.navy },
  emptySub: { color: C.textSecondary },
  listContent: { flexGrow: 1 },
  clearingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearingText: { color: C.navy, fontWeight: '900' },
  daySeparatorWrap: { flexDirection: 'row', alignItems: 'center' },
  daySeparatorLine: { flex: 1, height: 1, backgroundColor: C.border },
  daySeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 3,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  daySeparatorText: { color: C.navy, fontWeight: '900' },
  msgRow: { flexDirection: 'row', marginBottom: 10, alignItems: 'flex-end' },
  msgRowMe: { justifyContent: 'flex-end' },
  msgRowOther: { justifyContent: 'flex-start' },
  msgAvatarWrap: { padding: 2, backgroundColor: C.gold, borderRadius: 6 },
  msgAvatar: { borderRadius: 4 },
  bubble: { borderRadius: 6 },
  bubbleMe: { backgroundColor: C.bubbleMe, borderBottomRightRadius: 0 },
  bubbleOther: {
    backgroundColor: C.bubbleOther,
    borderBottomLeftRadius: 0,
    borderWidth: 1,
    borderColor: C.border,
  },
  msgText: { fontWeight: '500' },
  msgTextMe: { color: C.white },
  msgTextOther: { color: C.navy },
  msgFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  msgTime: { fontWeight: '700' },
  msgTimeMe: { color: 'rgba(255,255,255,0.75)' },
  msgTimeOther: { color: C.textMuted },

  usageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  usageBannerDanger: {
    backgroundColor: C.dangerSoft,
    borderTopColor: C.danger,
  },
  usageText: {
    fontWeight: '700',
    color: C.navy,
    flex: 1,
  },
  usageTextDanger: {
    color: C.danger,
    fontWeight: '900',
  },
  rechargeBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.danger,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
    marginLeft: 6,
  },
  rechargeBtnSmallText: {
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: C.surface,
  },
  inputWrap: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.border,
  },
  input: { color: C.navy, fontWeight: '500' },
  sendBtn: { borderRadius: 4, overflow: 'hidden' },
  sendBtnGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
  },
  sendBtnDisabled: { opacity: 0.6 },
  blockedBanner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.dangerSoft,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.danger,
  },
  blockedBannerText: {
    color: C.danger,
    fontWeight: '700',
    flexShrink: 1,
  },
  unblockBtn: {
    backgroundColor: C.danger,
    borderRadius: 3,
  },
  unblockBtnText: { color: C.white, fontWeight: '900' },
  blockedBannerDisabled: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.border,
  },
  blockedBannerTextDisabled: { color: C.gray, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  menuCard: {
    position: 'absolute',
    backgroundColor: C.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  menuItemText: { color: C.navy, fontWeight: '900' },
  reportCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.surface,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  reportTitle: { fontWeight: '900', color: C.navy },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 4,
  },
  reasonRowActive: { backgroundColor: C.dangerSoft },
  reasonText: { color: C.navy, fontWeight: '700' },
  reportSubmitBtn: {
    borderRadius: 4,
    backgroundColor: C.danger,
    alignItems: 'center',
  },
  reportSubmitText: { color: C.white, fontWeight: '900' },
  restrictedBody: { flex: 1, position: 'relative', backgroundColor: C.bg },
  restrictedContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  restrictedIconWrap: {
    backgroundColor: C.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: C.gold,
  },
  restrictedIconInner: {
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  restrictedTitle: {
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 2,
  },
  restrictedReason: {
    color: C.gray,
    textAlign: 'center',
    lineHeight: 20,
  },
  restrictedBackBtn: { borderRadius: 4, overflow: 'hidden' },
  restrictedBackBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 26,
    paddingVertical: 13,
    borderRadius: 4,
  },
  restrictedBackBtnText: { color: C.white, fontWeight: '900' },

  rechargeCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 3,
    borderTopColor: C.gold,
  },
  rechargeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  rechargeIconGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: C.gold,
  },
  rechargeTitleWrap: { flex: 1 },
  rechargeTitle: {
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 1,
    marginBottom: 4,
  },
  rechargeSubtitle: {
    color: C.textSecondary,
    fontWeight: '600',
    lineHeight: 16,
  },
  rechargeUsageBox: {
    backgroundColor: C.surfaceMuted,
    borderRadius: 6,
    padding: 14,
    marginBottom: 14,
    borderLeftWidth: 3,
    borderLeftColor: C.danger,
  },
  rechargeUsageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rechargeUsageLabel: {
    color: C.textSecondary,
    fontWeight: '700',
    flex: 1,
  },
  rechargeUsageValue: {
    color: C.navy,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  rechargeInfoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: C.verifiedSoft,
    padding: 12,
    borderRadius: 6,
    marginBottom: 18,
  },
  rechargeInfoText: {
    flex: 1,
    color: C.verified,
    fontWeight: '600',
    lineHeight: 16,
  },
  rechargeActions: {
    flexDirection: 'row',
    gap: 10,
  },
  rechargeCancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  rechargeCancelText: {
    color: C.textSecondary,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  rechargeNowBtn: {
    flex: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  rechargeNowBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  rechargeNowText: {
    color: C.navyDark,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
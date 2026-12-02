// screens/NotificationScreen.js — INSTAGRAM STYLE GROUPING (No Filter Bar)
// ✅ IMAGE FIX: Smart URL Resolver added for avatars and announcements
import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Animated,
  StatusBar,
  Modal,
  Pressable,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl, IMAGE_BASE_URL } from '../config/api';

const { height: SCREEN_H } = Dimensions.get('window');

const C = {
  saffron: '#FF9933',
  green: '#138808',
  greenSoft: '#E8F5E9',
  greenBright: '#22C55E',
  navy: '#003366',
  navyDark: '#001F3F',
  gold: '#C8A951',
  bg: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF2F7',
  textPrimary: '#1A2B3C',
  textSecondary: '#5A6B7B',
  textMuted: '#8B9AAB',
  border: '#D0D7DE',
  borderDark: '#B0BCC7',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  blue: '#0B5ED7',
  white: '#FFFFFF',
};

const DEFAULT_TYPE_STYLE = {
  color: C.navy,
  bg: C.surfaceMuted,
};

const PRIORITY_CONFIG = {
  '1': { label: 'HIGH', color: '#B91C1C', bg: '#FEE2E2' },
  '2': { label: 'NORMAL', color: '#0B5ED7', bg: '#E7F1FF' },
  '3': { label: 'LOW', color: '#5A6B7B', bg: '#EDF2F7' },
};

// ═══════════════════════════════════════════
// 🖼️ SMART URL RESOLVER & FALLBACKS
// ═══════════════════════════════════════════
const APP_DOMAIN = 'https://keshavastocktrading.com';
const APP_UPLOADS_ROOT = `${APP_DOMAIN}/app/uploads`;

const hasFileExtension = (str) => {
  if (!str) return false;
  return /\.(jpe?g|png|webp|gif|bmp|pdf)$/i.test(String(str).split('?')[0]);
};

const resolveImageUrl = (rawUrl) => {
  if (!rawUrl) return null;
  const p = String(rawUrl).trim();
  if (!p) return null;

  if (/^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?/i.test(p)) {
    const pathPart = p.replace(/^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?/i, '');
    const filename = pathPart.split('/').pop();
    if (!filename || !hasFileExtension(filename)) return null;
    return `${IMAGE_BASE_URL}/${encodeURIComponent(filename)}`;
  }

  if (/^https?:\/\//i.test(p)) {
    if (!hasFileExtension(p)) return null;
    return p;
  }

  try {
    const built = buildImageUrl(p);
    if (built && /^https?:\/\//i.test(built)) return built;
  } catch(e) {}
  
  if (hasFileExtension(p)) return `${APP_UPLOADS_ROOT}/${p}`;
  return null;
};

// Smart Avatar Component
const SmartAvatar = ({ uri, name, style }) => {
  const [error, setError] = useState(false);
  const finalUri = resolveImageUrl(uri);
  
  if (!finalUri || error) {
    const initial = (name?.trim()?.[0] || 'U').toUpperCase();
    return (
      <View style={[style, { backgroundColor: C.navy, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: C.white, fontSize: 16, fontWeight: '900' }}>{initial}</Text>
      </View>
    );
  }
  
  return (
    <Image 
      source={{ uri: finalUri }} 
      style={style} 
      onError={() => setError(true)} 
    />
  );
};

// Smart Image Component for Announcements
const SmartImage = ({ uri, style }) => {
  const [error, setError] = useState(false);
  const finalUri = resolveImageUrl(uri);
  
  if (!finalUri || error) return null;
  
  return (
    <Image 
      source={{ uri: finalUri }} 
      style={style} 
      resizeMode="cover"
      onError={() => setError(true)} 
    />
  );
};


function CustomScrollBar({ scrollHeight, contentHeight, scrollY, color = C.navy }) {
  if (!scrollHeight || !contentHeight || contentHeight <= scrollHeight) {
    return null;
  }
  const trackHeight = scrollHeight;
  const thumbHeight = Math.max(36, (scrollHeight / contentHeight) * trackHeight);
  const maxScroll = contentHeight - scrollHeight;
  const scrollProgress = maxScroll > 0 ? scrollY / maxScroll : 0;
  const maxThumbTravel = trackHeight - thumbHeight;
  const thumbTop = scrollProgress * maxThumbTravel;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.customScrollTrack,
        { height: trackHeight, backgroundColor: 'rgba(0,51,102,0.06)' },
      ]}
    >
      <View
        style={[
          styles.customScrollThumb,
          {
            height: thumbHeight,
            transform: [{ translateY: thumbTop }],
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const PageDivider = ({ label }) => (
  <View style={styles.pageDivider}>
    <View style={styles.pageDividerLine} />
    {label && (
      <View style={styles.pageDividerLabel}>
        <Text style={styles.pageDividerText}>{label}</Text>
      </View>
    )}
    <View style={styles.pageDividerLine} />
  </View>
);

export default function NotificationScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const {
    getNotifications,
    getAnnouncements,
    acceptConnection,
    rejectConnection,
    requiresVerification,
    markAllNotificationsRead,
  } = useAuth();

  const [notifData, setNotifData] = useState({
    requests: [],
    messages: [],
    accepted: [],
    count: 0,
  });
  const [notifLoading, setNotifLoading] = useState(true);
  const [announcements, setAnnouncements] = useState([]);
  const [annLoading, setAnnLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const modalSlide = useRef(new Animated.Value(SCREEN_H)).current;

  const [modalScrollY, setModalScrollY] = useState(0);
  const [modalScrollHeight, setModalScrollHeight] = useState(0);
  const [modalContentHeight, setModalContentHeight] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const openModal = (item) => {
    setSelectedItem(item);
    setModalVisible(true);
    setModalScrollY(0);
    setModalScrollHeight(0);
    setModalContentHeight(0);
    modalSlide.setValue(SCREEN_H);
    Animated.timing(modalSlide, {
      toValue: 0,
      duration: 320,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(modalSlide, {
      toValue: SCREEN_H,
      duration: 260,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedItem(null);
      setModalScrollY(0);
      setModalScrollHeight(0);
      setModalContentHeight(0);
    });
  };

  const fetchNotifications = useCallback(async () => {
    const res = await getNotifications({ date_filter: 'all' });
    if (res.success) {
      setNotifData({
        requests: res.requests || [],
        messages: res.messages || [],
        accepted: res.accepted || [],
        count: res.count || 0,
      });
    }
    setNotifLoading(false);
  }, [getNotifications]);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const res = await getAnnouncements();
      if (res.success) setAnnouncements(res.announcements || []);
    } catch (e) {
      console.log('❌ announcements fetch error:', e);
    } finally {
      setAnnLoading(false);
    }
  }, [getAnnouncements]);

  const fetchAll = useCallback(async () => {
    await Promise.all([fetchNotifications(), fetchAnnouncements()]);
    setRefreshing(false);
  }, [fetchNotifications, fetchAnnouncements]);

  useFocusEffect(
    useCallback(() => {
      fetchAll();
      if (markAllNotificationsRead) {
        markAllNotificationsRead();
      }
    }, [fetchAll, markAllNotificationsRead])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAll();
  };

  const handleAccept = async (item) => {
    if (requiresVerification) {
      Alert.alert('Verification Required', 'Please wait for admin approval before accepting.', [{ text: 'OK' }]);
      return;
    }
    const res = await acceptConnection(item.connection_id);
    if (res.success) {
      Alert.alert('Connected', `You are now connected with ${item.name}`);
      fetchNotifications();
    } else {
      Alert.alert('Error', res.error || 'Failed to accept');
    }
  };

  const handleReject = (item) => {
    Alert.alert('Reject Request', `Reject connection request from ${item.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          const res = await rejectConnection(item.connection_id);
          if (res.success) fetchNotifications();
          else Alert.alert('Error', res.error);
        },
      },
    ]);
  };

  const openChat = (item) => {
    if (requiresVerification) {
      Alert.alert('Verification Required', 'Chat enabled after admin approval.', [{ text: 'OK' }]);
      return;
    }
    navigation.navigate('ChatRoom', {
      chat: {
        name: item.name,
        avatar: resolveImageUrl(item.avatar) || null, // ✅ Fixed here
        role: item.role,
        user_id: item.user_id,
        verified: true,
      },
    });
  };

  const renderRequest = (item) => (
    <View key={`req-${item.connection_id}`} style={styles.notifCard}>
      <View style={styles.notifTop}>
        <SmartAvatar uri={item.avatar} name={item.name} style={styles.notifAvatar} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.notifName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.notifRole} numberOfLines={1}>{item.role}</Text>
        </View>
        {item.unread === 1 && (
          <View style={styles.chipRequest}>
            <Text style={styles.chipRequestText}>NEW</Text>
          </View>
        )}
      </View>

      <View style={styles.notifMsgBox}>
        <Text style={styles.notifMsgText} numberOfLines={2}>"{item.message}"</Text>
      </View>

      <View style={styles.notifActions}>
        <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(item)} activeOpacity={0.8}>
          <Text style={styles.rejectText}>REJECT</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAccept(item)} activeOpacity={0.8}>
          <Text style={styles.acceptText}>ACCEPT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderMessage = (item) => (
    <TouchableOpacity
      key={`msg-${item.user_id}`}
      style={styles.notifCard}
      onPress={() => openChat(item)}
      activeOpacity={0.85}
    >
      <View style={styles.notifTop}>
        <SmartAvatar uri={item.avatar} name={item.name} style={styles.notifAvatar} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.notifName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.notifRole} numberOfLines={1}>{item.role}</Text>
        </View>
        {item.unread_count > 0 && (
          <View style={styles.chipMessage}>
            <Text style={styles.chipMessageText}>{item.unread_count} NEW</Text>
          </View>
        )}
      </View>

      <View style={styles.notifMsgBox}>
        <Text style={styles.notifMsgText} numberOfLines={2}>{item.message}</Text>
      </View>

      <View style={styles.tapChat}>
        <Text style={styles.tapChatText}>TAP TO OPEN CHAT →</Text>
      </View>
    </TouchableOpacity>
  );

  const renderAccepted = (item) => {
    return (
      <View key={`acc-${item.connection_id}`} style={[styles.notifCard, styles.acceptedCard]}>
        <View style={styles.notifTop}>
          <SmartAvatar uri={item.avatar} name={item.name} style={styles.notifAvatar} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.notifName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.notifRole} numberOfLines={1}>{item.role}</Text>
          </View>
          <View style={styles.chipAccepted}>
            <Text style={styles.chipAcceptedText}>ACCEPTED</Text>
          </View>
        </View>

        <View style={styles.acceptedMsgBox}>
          <Text style={styles.acceptedMsgText} numberOfLines={2}>{item.message}</Text>
        </View>

        <View style={styles.acceptedFooter}>
          <Text style={styles.acceptedFooterText}>
            {item.created_at
              ? new Date(item.created_at).toLocaleString([], {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Recently'}
          </Text>
        </View>
      </View>
    );
  };

  const renderAnnouncement = (item, index) => {
    const typeConfig = DEFAULT_TYPE_STYLE;
    const displayTypeLabel = item.type ? String(item.type).toUpperCase() : 'NOTICE';
    const priorityConfig = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG['2'];

    return (
      <Animated.View
        key={item.announcement_id || item.id || index}
        style={[styles.annCardWrap, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        <TouchableOpacity
          style={styles.annCard}
          onPress={() => openModal(item)}
          activeOpacity={0.85}
        >
          <View style={[styles.annCardLeftBar, { backgroundColor: typeConfig.color }]} />
          <View style={styles.annCardSerial}>
            <Text style={styles.annCardSerialText}>
              {String(index + 1).padStart(2, '0')}
            </Text>
          </View>

          <View style={styles.annCardHeader}>
            <View style={styles.annChipsWrap}>
              <View
                style={[styles.annTypeChip, { backgroundColor: typeConfig.bg, borderColor: typeConfig.color + '40' }]}
              >
                <View style={[styles.annTypeChipDot, { backgroundColor: typeConfig.color }]} />
                <Text style={[styles.annTypeChipText, { color: typeConfig.color }]}>
                  {displayTypeLabel}
                </Text>
              </View>

              {item.priority && (
                <View
                  style={[styles.annPriorityChip, { backgroundColor: priorityConfig.bg, borderColor: priorityConfig.color + '40' }]}
                >
                  <Text style={[styles.annPriorityChipText, { color: priorityConfig.color }]}>
                    {priorityConfig.label}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.annTimeBadge}>
              <Text style={styles.annTimeText}>
                {item.created_at
                  ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : 'Now'}
              </Text>
            </View>
          </View>

          {item.title && (
            <View style={styles.annTitleRow}>
              <View style={[styles.annTitleBar, { backgroundColor: typeConfig.color }]} />
              <Text style={styles.annTitle} numberOfLines={2}>{item.title}</Text>
            </View>
          )}

          {item.img_url ? (
            <View style={styles.annImageWrap}>
              <SmartImage uri={item.img_url} style={styles.annImage} />
            </View>
          ) : null}

          <Text style={styles.annText} numberOfLines={3}>{item.text}</Text>

          <TouchableOpacity style={styles.readMoreBtn} onPress={() => openModal(item)} activeOpacity={0.7}>
            <Text style={styles.readMoreText}>READ MORE  →</Text>
          </TouchableOpacity>

          {item.start_date && (
            <View style={styles.annFooter}>
              <Text style={styles.annFooterText}>
                {new Date(item.start_date).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}
                {item.end_date
                  ? `  →  ${new Date(item.end_date).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}`
                  : ''}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderModal = () => {
    if (!selectedItem) return null;

    const typeConfig = DEFAULT_TYPE_STYLE;
    const displayTypeLabel = selectedItem.type ? String(selectedItem.type).toUpperCase() : 'NOTICE';
    const priorityConfig = PRIORITY_CONFIG[selectedItem.priority] || PRIORITY_CONFIG['2'];

    return (
      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={closeModal}
        statusBarTranslucent
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={{ flex: 1 }} onPress={closeModal} />

          <Animated.View
            style={[
              styles.modalSheet,
              {
                paddingBottom: insets.bottom + 12,
                transform: [{ translateY: modalSlide }],
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <View style={styles.modalHandleWrap}>
                <View style={styles.modalHandle} />
              </View>

              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.modalChipsRow}>
                    <View
                      style={[styles.annTypeChip, { backgroundColor: typeConfig.bg, borderColor: typeConfig.color + '40' }]}
                    >
                      <View style={[styles.annTypeChipDot, { backgroundColor: typeConfig.color }]} />
                      <Text style={[styles.annTypeChipText, { color: typeConfig.color }]}>
                        {displayTypeLabel}
                      </Text>
                    </View>

                    {selectedItem.priority && (
                      <View
                        style={[styles.annPriorityChip, { backgroundColor: priorityConfig.bg, borderColor: priorityConfig.color + '40' }]}
                      >
                        <Text style={[styles.annPriorityChipText, { color: priorityConfig.color }]}>
                          {priorityConfig.label}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={closeModal}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalCloseBtnText}>X</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalScrollWrapper}>
                <ScrollView
                  style={{ flex: 1 }}
                  contentContainerStyle={styles.modalBody}
                  showsVerticalScrollIndicator={false}
                  onScroll={(e) => setModalScrollY(e.nativeEvent.contentOffset.y)}
                  onContentSizeChange={(w, h) => setModalContentHeight(h)}
                  onLayout={(e) => setModalScrollHeight(e.nativeEvent.layout.height)}
                  scrollEventThrottle={16}
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                  bounces={false}
                >
                  {selectedItem.img_url ? (
                    <View style={styles.modalImageWrap}>
                      <SmartImage uri={selectedItem.img_url} style={styles.modalImage} />
                    </View>
                  ) : null}

                  {selectedItem.title && (
                    <Text style={styles.modalTitle}>{selectedItem.title}</Text>
                  )}

                  <View style={styles.modalMetaRow}>
                    {selectedItem.created_at && (
                      <View style={styles.modalMetaChip}>
                        <Text style={styles.modalMetaText}>
                          {new Date(selectedItem.created_at).toLocaleString([], {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                      </View>
                    )}
                    {selectedItem.announcement_id && (
                      <View style={styles.modalMetaChip}>
                        <Text style={styles.modalMetaText}>{selectedItem.announcement_id}</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.modalDivider} />

                  <Text style={styles.modalText}>{selectedItem.text}</Text>

                  {selectedItem.start_date && (
                    <View style={styles.modalDatesBox}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.modalDatesLabel}>VALIDITY PERIOD</Text>
                        <Text style={styles.modalDatesValue}>
                          {new Date(selectedItem.start_date).toLocaleDateString([], {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                          {selectedItem.end_date
                            ? `  →  ${new Date(selectedItem.end_date).toLocaleDateString([], {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}`
                            : ''}
                        </Text>
                      </View>
                    </View>
                  )}

                  <View style={styles.modalNote}>
                    <Text style={styles.modalNoteText}>
                      Official announcement issued by Market Connect authorities.
                    </Text>
                  </View>
                </ScrollView>

                <CustomScrollBar
                  scrollHeight={modalScrollHeight}
                  contentHeight={modalContentHeight}
                  scrollY={modalScrollY}
                  color={C.navy}
                />
              </View>

              <TouchableOpacity
                style={styles.modalBottomClose}
                onPress={closeModal}
                activeOpacity={0.85}
              >
                <Text style={styles.modalBottomCloseText}>CLOSE</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  };

  const groupedNotifications = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    const groups = {
      today: [],
      yesterday: [],
      last7Days: [],
      last30Days: [],
      older: [],
    };

    const allItems = [
      ...notifData.requests.map(r => ({ ...r, _sortDate: new Date(r.created_at) })),
      ...notifData.messages.map(m => ({ ...m, _sortDate: new Date(m.created_at) })),
      ...notifData.accepted.map(a => ({ ...a, _sortDate: new Date(a.created_at) })),
    ];

    allItems.sort((a, b) => b._sortDate - a._sortDate);

    allItems.forEach(item => {
      if (!item._sortDate || isNaN(item._sortDate.getTime())) {
        groups.older.push(item);
        return;
      }

      const itemDateStr = item._sortDate.toDateString();
      const diffDays = Math.floor((now - item._sortDate) / (1000 * 60 * 60 * 24));

      if (itemDateStr === todayStr) {
        groups.today.push(item);
      } else if (itemDateStr === yesterdayStr) {
        groups.yesterday.push(item);
      } else if (diffDays <= 7) {
        groups.last7Days.push(item);
      } else if (diffDays <= 30) {
        groups.last30Days.push(item);
      } else {
        groups.older.push(item);
      }
    });

    return groups;
  }, [notifData]);

  const hasNotifs =
    notifData.requests.length > 0 ||
    notifData.messages.length > 0 ||
    notifData.accepted.length > 0;

  const renderGroup = (title, items) => {
    if (items.length === 0) return null;

    return (
      <View style={styles.groupWrap}>
        <Text style={styles.groupTitle}>{title}</Text>
        {items.map((item) => {
          if (item.type === 'connection_request') return renderRequest(item);
          if (item.type === 'message') return renderMessage(item);
          if (item.type === 'connection_accepted') return renderAccepted(item);
          return null;
        })}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.navyDark} />

      <View style={styles.bannerStripe}>
        <View style={[styles.stripe, { backgroundColor: C.saffron }]} />
        <View style={[styles.stripe, { backgroundColor: C.white }]} />
        <View style={[styles.stripe, { backgroundColor: C.green }]} />
      </View>

      <View style={[styles.headerBar, { paddingTop: 30 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <View style={styles.headerTitleRow}>
              <Text style={styles.headerTitle}>NOTIFICATIONS</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefresh}
            activeOpacity={0.8}
          >
            <Text style={styles.refreshBtnText}>↻</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 60 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[C.navy]}
            tintColor={C.navy}
          />
        }
      >
        {notifLoading ? (
          <View style={styles.loaderSmall}>
            <ActivityIndicator size="small" color={C.navy} />
            <Text style={styles.loaderSmallText}>Loading notifications...</Text>
          </View>
        ) : hasNotifs ? (
          <View style={styles.listWrap}>
            {renderGroup('Today', groupedNotifications.today)}
            {renderGroup('Yesterday', groupedNotifications.yesterday)}
            {renderGroup('Last 7 days', groupedNotifications.last7Days)}
            {renderGroup('Last 30 days', groupedNotifications.last30Days)}
            {renderGroup('Older', groupedNotifications.older)}
          </View>
        ) : (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconBox}>
              <Text style={styles.emptyIconText}>!</Text>
            </View>
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptySub}>You have no notifications yet</Text>
          </View>
        )}

        <PageDivider label="Official Announcements" />

        <View style={styles.resultsSectionHeader}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionBar} />
            <Text style={styles.sectionTitle}>ALL OFFICIAL UPDATES</Text>
          </View>
          <View style={styles.resultsCount}>
            <Text style={styles.resultsCountText}>
              {announcements.length}{' '}
              {announcements.length === 1 ? 'RECORD' : 'RECORDS'}
            </Text>
          </View>
        </View>

        <View style={styles.listWrap}>
          {annLoading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={C.navy} />
              <Text style={styles.loaderText}>Loading official records...</Text>
            </View>
          ) : announcements.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconBox}>
                <Text style={styles.emptyIconText}>!</Text>
              </View>
              <Text style={styles.emptyTitle}>No Announcements</Text>
              <Text style={styles.emptySub}>
                Announcements will appear here when posted
              </Text>
            </View>
          ) : (
            announcements.map((item, idx) => renderAnnouncement(item, idx))
          )}
        </View>

        <PageDivider label="Official Notice" />

        <View style={styles.footerNote}>
          <Text style={styles.footerNoteText}>
            All announcements are issued by Market Connect authorities. Data is
            dynamically loaded from official records.
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>MARKET CONNECT • OFFICIAL ANNOUNCEMENTS</Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
        </View>
      </ScrollView>

      {renderModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  bannerStripe: { flexDirection: 'row', height: 4, backgroundColor: C.surface },
  stripe: { flex: 1 },

  headerBar: {
    backgroundColor: C.navyDark, paddingHorizontal: 14, paddingBottom: 14,
    borderBottomWidth: 3, borderBottomColor: C.gold,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 36, height: 36, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  backBtnText: { fontSize: 20, color: C.white, fontWeight: '700' },
  refreshBtn: {
    width: 36, height: 36, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  refreshBtnText: { fontSize: 18, color: C.white, fontWeight: '900' },
  headerCenter: { flex: 1,  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { fontSize: 12.5, fontWeight: '900', color: C.white, letterSpacing: 1.4 },
  headerSub: { fontSize: 9.5, color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginTop: 3, letterSpacing: 0.3 },

  groupWrap: { marginBottom: 16 },
  groupTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: C.navyDark,
    marginBottom: 10,
    paddingHorizontal: 4,
    marginTop: 10,
    letterSpacing: 0.3,
  },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 4, paddingTop: 12, paddingBottom: 6 },
  sectionBar: { width: 3, height: 14, backgroundColor: C.saffron, borderRadius: 1, marginRight: 6 },
  sectionTitle: { fontSize: 11, fontWeight: '900', color: C.navy, letterSpacing: 1, flex: 1 },
  countBadge: { backgroundColor: C.navy, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 3, marginLeft: 6 },
  countBadgeText: { fontSize: 9, color: C.white, fontWeight: '900' },

  pageDivider: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, marginTop: 18, marginBottom: 6, gap: 10 },
  pageDividerLine: { flex: 1, height: 1, backgroundColor: C.border },
  pageDividerLabel: { backgroundColor: C.bg, paddingHorizontal: 10, paddingVertical: 3 },
  pageDividerText: { fontSize: 9.5, color: C.gold, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' },

  listWrap: { paddingHorizontal: 12, paddingTop: 4 },

  notifCard: {
    backgroundColor: C.surface, marginBottom: 10, borderRadius: 4, padding: 14,
    borderWidth: 1, borderColor: C.border, borderLeftWidth: 3, borderLeftColor: C.navy,
  },
  notifTop: { flexDirection: 'row', alignItems: 'center' },
  notifAvatar: {
    width: 48, height: 48, borderRadius: 4, borderWidth: 1.5,
    borderColor: C.gold, backgroundColor: C.border,
  },
  notifName: { fontSize: 14, fontWeight: '900', color: C.navy },
  notifRole: { fontSize: 11, color: C.blue, fontWeight: '700', marginTop: 2 },
  chipRequest: {
    backgroundColor: C.warningSoft, paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 3, borderWidth: 1, borderColor: C.warning + '40',
  },
  chipRequestText: { fontSize: 9, color: C.warning, fontWeight: '900', letterSpacing: 0.8 },
  chipMessage: {
    backgroundColor: C.dangerSoft, paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 3, borderWidth: 1, borderColor: C.danger + '40',
  },
  chipMessageText: { fontSize: 9, color: C.danger, fontWeight: '900', letterSpacing: 0.5 },
  notifMsgBox: {
    backgroundColor: C.surfaceMuted, padding: 10, borderRadius: 4,
    marginTop: 12, borderLeftWidth: 2, borderLeftColor: C.saffron,
  },
  notifMsgText: { fontSize: 11.5, color: C.textSecondary, fontStyle: 'italic', fontWeight: '500', lineHeight: 16 },
  notifActions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  rejectBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 4,
    borderWidth: 1.5, borderColor: C.danger, justifyContent: 'center',
    alignItems: 'center', backgroundColor: C.white,
  },
  rejectText: { fontSize: 11, color: C.danger, fontWeight: '900', letterSpacing: 0.8 },
  acceptBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 4,
    backgroundColor: C.green, justifyContent: 'center', alignItems: 'center',
  },
  acceptText: { fontSize: 11, color: C.white, fontWeight: '900', letterSpacing: 0.8 },
  tapChat: {
    marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border,
    alignItems: 'flex-end',
  },
  tapChatText: { fontSize: 10, color: C.blue, fontWeight: '900', letterSpacing: 0.8 },

  acceptedCard: { borderLeftColor: C.green, backgroundColor: '#F0FDF4' },
  chipAccepted: {
    backgroundColor: C.greenSoft, paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 3, borderWidth: 1, borderColor: C.green + '40',
  },
  chipAcceptedText: { fontSize: 9, color: C.green, fontWeight: '900', letterSpacing: 0.5 },
  acceptedMsgBox: {
    backgroundColor: C.greenSoft, padding: 10, borderRadius: 4, marginTop: 12,
    borderLeftWidth: 2, borderLeftColor: C.green,
  },
  acceptedMsgText: { fontSize: 11.5, color: C.textPrimary, fontWeight: '600', lineHeight: 16 },
  acceptedFooter: {
    marginTop: 10, paddingTop: 8, borderTopWidth: 1,
    borderTopColor: C.border,
  },
  acceptedFooterText: { fontSize: 10, color: C.textMuted, fontWeight: '600', letterSpacing: 0.2 },

  filtersWrap: {
    backgroundColor: C.surface, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: C.border, marginTop: 4,
  },
  filtersRow: { paddingHorizontal: 14, gap: 6 },
  filterPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 11, paddingVertical: 7, borderRadius: 4,
    backgroundColor: C.surfaceMuted, borderWidth: 1, borderColor: C.border, marginRight: 6,
  },
  filterPillActive: { backgroundColor: C.navy, borderColor: C.navy },
  filterPillText: { fontSize: 10.5, fontWeight: '800', color: C.navy, letterSpacing: 0.3 },
  filterPillTextActive: { color: C.white },
  filterCountBadge: {
    minWidth: 16, height: 16, borderRadius: 3, backgroundColor: C.surface,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4,
    marginLeft: 2, borderWidth: 1, borderColor: C.border,
  },
  filterCountBadgeActive: { backgroundColor: C.gold, borderColor: C.gold },
  filterCountText: { fontSize: 8.5, color: C.navy, fontWeight: '900' },
  filterCountTextActive: { color: C.navyDark },

  resultsSectionHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, paddingTop: 14, paddingBottom: 4, gap: 10,
  },
  resultsCount: { backgroundColor: C.navy, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 3 },
  resultsCountText: { fontSize: 9, color: C.white, fontWeight: '900', letterSpacing: 0.8 },

  annCardWrap: { marginBottom: 10 },
  annCard: {
    backgroundColor: C.surface, borderRadius: 4, borderWidth: 1, borderColor: C.border,
    paddingTop: 12, paddingBottom: 14, paddingHorizontal: 14, paddingLeft: 18,
    overflow: 'hidden', position: 'relative',
  },
  annCardLeftBar: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 3 },
  annCardSerial: {
    position: 'absolute', top: 0, right: 0, backgroundColor: C.navy,
    paddingHorizontal: 7, paddingVertical: 3,
    borderBottomLeftRadius: 4, borderTopRightRadius: 3,
  },
  annCardSerialText: { fontSize: 8.5, color: C.gold, fontWeight: '900', letterSpacing: 0.5 },
  annCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 10, gap: 8 },
  annChipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, flex: 1 },
  annTypeChip: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 3, borderWidth: 1 },
  annTypeChipDot: { width: 5, height: 5, borderRadius: 3 },
  annTypeChipText: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  annPriorityChip: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 3, borderWidth: 1 },
  annPriorityChipText: { fontSize: 8, fontWeight: '900', letterSpacing: 0.9 },
  annTimeBadge: { backgroundColor: C.surfaceMuted, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 3, borderWidth: 1, borderColor: C.border },
  annTimeText: { fontSize: 9, color: C.textSecondary, fontWeight: '700', letterSpacing: 0.3 },
  annTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  annTitleBar: { width: 3, height: 14, borderRadius: 1 },
  annTitle: { flex: 1, fontSize: 13.5, fontWeight: '900', color: C.navy, lineHeight: 19, letterSpacing: -0.1 },

  annImageWrap: {
    marginTop: 2, marginBottom: 10, borderRadius: 4,
    overflow: 'hidden', borderWidth: 1, borderColor: C.border, backgroundColor: C.surfaceMuted,
  },
  annImage: { width: '100%', height: 170, backgroundColor: C.surfaceMuted },
  annText: { fontSize: 12.5, fontWeight: '500', color: C.textPrimary, lineHeight: 18.5, letterSpacing: 0.1, textAlign: 'justify' },

  readMoreBtn: {
    alignSelf: 'flex-end',
    marginTop: 10,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  readMoreText: { fontSize: 11, fontWeight: '900', color: C.navy, letterSpacing: 1 },

  annFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  annFooterText: { fontSize: 10, color: C.textMuted, fontWeight: '600', letterSpacing: 0.2 },

  loaderSmall: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 20 },
  loaderSmallText: { fontSize: 11, color: C.textSecondary, fontWeight: '600' },
  loaderWrap: { paddingVertical: 50, alignItems: 'center' },
  loaderText: { marginTop: 14, color: C.textSecondary, fontWeight: '600', fontSize: 12, letterSpacing: 0.3 },
  emptyWrap: { paddingVertical: 50, alignItems: 'center' },
  emptyIconBox: { width: 100, height: 100, borderRadius: 4, backgroundColor: C.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: C.border },
  emptyIconText: { fontSize: 44, color: C.textMuted, fontWeight: '900' },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: C.navy, marginTop: 18, letterSpacing: 1.3 },
  emptySub: { fontSize: 12, color: C.textSecondary, marginTop: 8, textAlign: 'center', paddingHorizontal: 30, lineHeight: 18 },

  footerNote: {
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: C.surface,
    borderRadius: 4, marginHorizontal: 14, borderLeftWidth: 3, borderLeftColor: C.green,
  },
  footerNoteText: { fontSize: 9.5, color: C.textSecondary, fontWeight: '600', fontStyle: 'italic', lineHeight: 13 },
  footer: { alignItems: 'center', marginTop: 28, marginBottom: 24, paddingHorizontal: 16 },
  footerLine: { width: 40, height: 2, backgroundColor: C.gold, marginBottom: 10 },
  footerText: { fontSize: 9.5, color: C.textSecondary, fontWeight: '900', letterSpacing: 1.2 },
  footerVersion: { fontSize: 10, color: C.textMuted, fontWeight: '600', marginTop: 4, letterSpacing: 0.3 },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: C.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16,
    height: SCREEN_H * 0.92, borderWidth: 1, borderColor: C.border, borderBottomWidth: 0,
  },
  modalHandleWrap: { alignItems: 'center', paddingTop: 8, paddingBottom: 4 },
  modalHandle: { width: 44, height: 4, borderRadius: 2, backgroundColor: C.borderDark },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 4, paddingBottom: 10,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  modalChipsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  modalCloseBtn: {
    width: 36, height: 36, borderRadius: 4, backgroundColor: C.surfaceMuted,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.border,
  },
  modalCloseBtnText: { fontSize: 16, color: C.navy, fontWeight: '900' },

  modalScrollWrapper: { flex: 1, position: 'relative' },
  customScrollTrack: {
    position: 'absolute', right: 4, top: 6, bottom: 6, width: 4,
    borderRadius: 2, justifyContent: 'flex-start', overflow: 'hidden',
  },
  customScrollThumb: { width: 4, borderRadius: 2 },

  modalBody: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24, paddingRight: 24 },
  modalImageWrap: { width: '100%', borderRadius: 6, overflow: 'hidden', borderWidth: 1, borderColor: C.border, marginBottom: 14, backgroundColor: C.surfaceMuted },
  modalImage: { width: '100%', height: 220, backgroundColor: C.surfaceMuted },
  modalTitle: { fontSize: 19, fontWeight: '900', color: C.navy, lineHeight: 26, letterSpacing: -0.3, marginBottom: 12 },
  modalMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  modalMetaChip: { backgroundColor: C.surfaceMuted, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 3, borderWidth: 1, borderColor: C.border },
  modalMetaText: { fontSize: 10, color: C.textSecondary, fontWeight: '700', letterSpacing: 0.2 },
  modalDivider: { height: 1, backgroundColor: C.border, marginVertical: 14 },
  modalText: { fontSize: 14, fontWeight: '500', color: C.textPrimary, lineHeight: 22, letterSpacing: 0.15, textAlign: 'justify' },
  modalDatesBox: { backgroundColor: C.surfaceMuted, padding: 12, borderRadius: 4, marginTop: 16, borderLeftWidth: 3, borderLeftColor: C.navy },
  modalDatesLabel: { fontSize: 9, color: C.textMuted, fontWeight: '900', letterSpacing: 1, marginBottom: 2 },
  modalDatesValue: { fontSize: 12, color: C.navy, fontWeight: '700' },
  modalNote: { padding: 12, backgroundColor: C.greenSoft, borderRadius: 4, marginTop: 16, borderLeftWidth: 3, borderLeftColor: C.green },
  modalNoteText: { fontSize: 11, color: C.textSecondary, fontWeight: '600', fontStyle: 'italic', lineHeight: 15 },
  modalBottomClose: { marginHorizontal: 16, marginTop: 8, paddingVertical: 12, borderRadius: 6, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' },
  modalBottomCloseText: { fontSize: 12, color: C.white, fontWeight: '900', letterSpacing: 1.4 },
});
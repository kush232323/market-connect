// screens/ConnectionsScreen.js — GOVERNMENT / OFFICIAL STYLE
// ✅ Unverified banner on top
// ✅ ACCEPT gated (unverified → alert)
// ✅ CHAT / TAP-TO-CHAT gated (unverified → alert)
// ✅ Reject / Cancel / Disconnect NOT gated (safe actions)
// ✅ Verification alert now shows only "OK" (no Upload Documents CTA)
// ✅ NO-PLAN support — shows "Purchase a plan" banner when user has no subscription
import React, { useState, useEffect } from 'react';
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
  useWindowDimensions,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import UnverifiedBanner from '../components/UnverifiedBanner';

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

// ═══════════════════════════════════════════
// RESPONSIVE
// ═══════════════════════════════════════════
const useResponsive = () => {
  const { width } = useWindowDimensions();

  const isSmallPhone = width < 360;
  const isTablet = width >= 600 && width < 1024;
  const isLargeTablet = width >= 1024;

  const horizontalPadding = isSmallPhone ? 10 : isTablet ? 24 : 12;
  const contentMaxWidth = isLargeTablet ? 900 : isTablet ? 720 : width;

  return {
    width,
    isSmallPhone,
    isTablet,
    isLargeTablet,
    horizontalPadding,
    contentMaxWidth,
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
        <MaterialCommunityIcons
          name="rhombus-medium"
          size={8}
          color={C.gold}
        />
        <Text style={styles.pageDividerText}>{label}</Text>
        <MaterialCommunityIcons
          name="rhombus-medium"
          size={8}
          color={C.gold}
        />
      </View>
    )}
    <View style={styles.pageDividerLine} />
  </View>
);

export default function ConnectionsScreen({ navigation }) {
  const {
    user,
    getConnections,
    acceptConnection,
    rejectConnection,
    cancelConnection,
    disconnectConnection,
    getConnectionUsage,
    socket,
    requiresVerification,
  } = useAuth();
  const R = useResponsive();

  const [activeTab, setActiveTab] = useState('pending');
  const [pending, setPending] = useState([]);
  const [sent, setSent] = useState([]);
  const [accepted, setAccepted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [connUsage, setConnUsage] = useState(null);

  // ═══════════════════════════════════════════
  // FETCH DATA
  // ═══════════════════════════════════════════
  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await getConnections();
      if (result.success) {
        setPending(result.pending || []);
        setSent(result.sent || []);
        setAccepted(result.accepted || []);
      }

      if (getConnectionUsage) {
        const usageRes = await getConnectionUsage();
        if (usageRes?.success) {
          setConnUsage(usageRes.usage);
        }
      }
    } catch (error) {
      console.log('❌ Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Socket listeners for real-time sync
  useEffect(() => {
    if (!socket) return;

    const handleUsageUpdate = (data) => {
      setConnUsage((prev) => ({
        ...prev,
        daily_count: data.daily_count || 0,
        daily_limit: data.daily_limit || 0,
        monthly_count: data.monthly_count || 0,
        monthly_limit: data.monthly_limit || 0,
        no_plan: data.no_plan || false, // ✅ NEW
      }));
    };

    const handleCancelled = (data) => {
      setPending((prev) =>
        prev.filter((p) => p.connection_id !== data.connection_id)
      );
      setSent((prev) =>
        prev.filter((s) => s.connection_id !== data.connection_id)
      );
    };

    const handleDisconnected = (data) => {
      setAccepted((prev) =>
        prev.filter((a) => a.connection_id !== data.connection_id)
      );
    };

    socket.on('connection_usage_update', handleUsageUpdate);
    socket.on('connection_cancelled', handleCancelled);
    socket.on('connection_disconnected', handleDisconnected);

    return () => {
      socket.off('connection_usage_update', handleUsageUpdate);
      socket.off('connection_cancelled', handleCancelled);
      socket.off('connection_disconnected', handleDisconnected);
    };
  }, [socket]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ✅ GATED: Accept — unverified users blocked
  const handleAccept = async (connectionId) => {
    if (requiresVerification) {
      Alert.alert(
        'Verification Required',
        'Please wait for admin to verify your account before accepting connections.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await acceptConnection(connectionId);
    if (result.success) {
      Alert.alert('Success', 'Connection accepted!');
      fetchData();
    } else if (result.verification_required) {
      Alert.alert('Verification Required', result.error || 'Account not verified');
    } else {
      Alert.alert('Error', result.error || 'Failed to accept');
    }
  };

  // Reject is safe → not gated
  const handleReject = async (connectionId) => {
    Alert.alert('Reject Connection', 'Are you sure you want to reject?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          const result = await rejectConnection(connectionId);
          if (result.success) {
            fetchData();
          } else {
            Alert.alert('Error', result.error || 'Failed to reject');
          }
        },
      },
    ]);
  };

  // Cancel is safe → not gated
  const handleCancelRequest = (connectionId) => {
    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this connection request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            const result = await cancelConnection(connectionId);
            if (result.success) {
              Alert.alert('Success', 'Request cancelled successfully');
              fetchData();
            } else {
              Alert.alert('Error', result.error || 'Failed to cancel');
            }
          },
        },
      ]
    );
  };

  // Disconnect is safe → not gated
  const handleDisconnect = (item) => {
    Alert.alert(
      'Disconnect',
      `Remove ${item.connected_name} from your connections?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            const result = await disconnectConnection(item.connection_id);
            if (result.success) {
              Alert.alert('Disconnected', 'Connection removed');
              fetchData();
            } else {
              Alert.alert('Error', result.error || 'Failed to disconnect');
            }
          },
        },
      ]
    );
  };

  // ✅ GATED: Open chat — unverified users blocked
  const handleOpenChat = (item) => {
    if (requiresVerification) {
      Alert.alert(
        'Verification Required',
        'Chat will be enabled once admin verifies your account.',
        [{ text: 'OK' }]
      );
      return;
    }

    navigation.navigate('ChatRoom', {
      chat: {
        name: item.connected_name,
        avatar: item.connected_photo,
        role: item.connected_role,
        user_id: item.connected_user_id,
        verified: true,
      },
    });
  };

  // ✅ Navigate to PlansPricing
  const handleGoToPlans = () => {
    navigation.navigate('HomeStack', {
      screen: 'HomeWithBottomTab',
      params: {
        screen: 'Profile',
        params: { screen: 'PlansPricing' },
      },
    });
  };

  // ═══════════════════════════════════════════
  // RENDER PENDING CARD
  // ═══════════════════════════════════════════
  const renderPending = (item) => (
    <View key={item.connection_id} style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.avatarWrap}>
          <Image
            source={{
              uri:
                item.sender_photo ||
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
            }}
            style={styles.avatar}
          />
          <View style={styles.avatarBadge}>
            <MaterialCommunityIcons name="check" size={9} color={C.white} />
          </View>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.name} numberOfLines={1}>
            {item.sender_name || 'Unknown User'}
          </Text>
          <Text style={styles.role} numberOfLines={1}>
            {item.sender_role || 'Professional'}
          </Text>
        </View>
        <View style={styles.newBadge}>
          <Text style={styles.newBadgeText}>NEW</Text>
        </View>
      </View>

      {item.message ? (
        <View style={styles.messageBox}>
          <MaterialCommunityIcons
            name="format-quote-open"
            size={14}
            color={C.gray}
          />
          <Text style={styles.message}>{item.message}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.rejectBtn}
          onPress={() => handleReject(item.connection_id)}
          activeOpacity={0.8}
        >
          <Feather name="x" size={14} color={C.danger} />
          <Text style={styles.rejectText}>REJECT</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.acceptBtn}
          onPress={() => handleAccept(item.connection_id)}
          activeOpacity={0.8}
        >
          <Feather name="check" size={14} color={C.white} />
          <Text style={styles.acceptText}>ACCEPT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ═══════════════════════════════════════════
  // RENDER SENT CARD
  // ═══════════════════════════════════════════
  const renderSent = (item) => (
    <View key={item.connection_id} style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.avatarWrap}>
          <Image
            source={{
              uri:
                item.receiver_photo ||
                'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop',
            }}
            style={styles.avatar}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.name} numberOfLines={1}>
            {item.receiver_name || 'Unknown User'}
          </Text>
          <Text style={styles.role} numberOfLines={1}>
            {item.receiver_role || 'Professional'}
          </Text>
        </View>
        <View style={styles.pendingBadge}>
          <Feather name="clock" size={10} color={C.amber} />
          <Text style={styles.pendingText}>PENDING</Text>
        </View>
      </View>

      {item.message ? (
        <View style={styles.messageBox}>
          <MaterialCommunityIcons
            name="format-quote-open"
            size={14}
            color={C.gray}
          />
          <Text style={styles.message}>{item.message}</Text>
        </View>
      ) : null}

      <View style={styles.sentFooter}>
        <MaterialCommunityIcons
          name="information-outline"
          size={13}
          color={C.gray}
        />
        <Text style={styles.sentFooterText}>
          Waiting for their response...
        </Text>
      </View>

      <TouchableOpacity
        style={styles.cancelBtn}
        onPress={() => handleCancelRequest(item.connection_id)}
        activeOpacity={0.8}
      >
        <Feather name="x-circle" size={14} color={C.danger} />
        <Text style={styles.cancelBtnText}>CANCEL REQUEST</Text>
      </TouchableOpacity>
    </View>
  );

  // ═══════════════════════════════════════════
  // RENDER ACCEPTED CARD (with GATED chat)
  // ═══════════════════════════════════════════
  const renderAccepted = (item) => (
    <View key={item.connection_id} style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => handleOpenChat(item)}
      >
        <View style={styles.cardTop}>
          <View style={styles.avatarWrap}>
            <Image
              source={{
                uri:
                  item.connected_photo ||
                  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop',
              }}
              style={styles.avatar}
            />
            <View style={styles.avatarBadge}>
              <MaterialCommunityIcons name="check" size={9} color={C.white} />
            </View>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.name} numberOfLines={1}>
              {item.connected_name || 'Unknown User'}
            </Text>
            <Text style={styles.role} numberOfLines={1}>
              {item.connected_role || 'Professional'}
            </Text>
          </View>
          <View style={styles.connectedBadge}>
            <Feather name="message-circle" size={14} color={C.green} />
          </View>
        </View>

        <View style={styles.connectedFooter}>
          <View style={styles.connectedStatus}>
            <View style={styles.onlineDot} />
            <Text style={styles.connectedStatusText}>CONNECTED</Text>
          </View>
          <Text style={styles.tapToChat}>TAP TO CHAT →</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.disconnectBtn}
        onPress={() => handleDisconnect(item)}
        activeOpacity={0.8}
      >
        <Feather name="user-minus" size={14} color={C.danger} />
        <Text style={styles.disconnectBtnText}>DISCONNECT</Text>
      </TouchableOpacity>
    </View>
  );

  const data =
    activeTab === 'pending'
      ? pending
      : activeTab === 'sent'
      ? sent
      : accepted;

  const renderItem = (item) => {
    if (activeTab === 'pending') return renderPending(item);
    if (activeTab === 'sent') return renderSent(item);
    return renderAccepted(item);
  };

  const getEmptyMessage = () => {
    if (activeTab === 'pending') return 'NO PENDING REQUESTS';
    if (activeTab === 'sent') return 'NO SENT REQUESTS';
    return 'NO CONNECTIONS YET';
  };

  const getEmptySubMessage = () => {
    if (activeTab === 'pending')
      return 'When someone sends you a request, it will appear here';
    if (activeTab === 'sent')
      return 'Requests you send will appear here';
    return 'Start connecting with professionals to build your network';
  };

  const dailyLimitReached =
    connUsage &&
    connUsage.daily_limit > 0 &&
    connUsage.daily_count >= connUsage.daily_limit;
  const monthlyLimitReached =
    connUsage &&
    connUsage.monthly_limit > 0 &&
    connUsage.monthly_count >= connUsage.monthly_limit;
  const noPlan = connUsage?.no_plan === true;
  const limitReached = dailyLimitReached || monthlyLimitReached || noPlan;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          { paddingBottom: 40 },
          {
            alignSelf: 'center',
            width: '100%',
            maxWidth: R.contentMaxWidth,
          },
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
        {/* ═══════ TRICOLOR STRIPE ═══════ */}
        <View style={styles.bannerStripe}>
          <View style={[styles.stripe, { backgroundColor: C.saffron }]} />
          <View style={[styles.stripe, { backgroundColor: C.white }]} />
          <View style={[styles.stripe, { backgroundColor: C.green }]} />
        </View>

        {/* ✅ UNVERIFIED BANNER */}
        {requiresVerification && <UnverifiedBanner />}

        {/* ═══════ OFFICIAL HEADER BAR ═══════ */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={18} color={C.white} />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <MaterialCommunityIcons
              name="account-group"
              size={16}
              color={C.gold}
            />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.headerTitle}>CONNECTIONS</Text>
              <Text style={styles.headerSub}>Manage your network</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefresh}
            activeOpacity={0.7}
          >
            <Feather name="refresh-cw" size={16} color={C.white} />
          </TouchableOpacity>
        </View>

        {/* ═══════ TABS ═══════ */}
        <View style={styles.tabsContainer}>
          {[
            { key: 'pending', label: 'REQUESTS', count: pending.length },
            { key: 'sent', label: 'SENT', count: sent.length },
            { key: 'accepted', label: 'CONNECTED', count: accepted.length },
          ].map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.tabText, isActive && styles.tabTextActive]}
                >
                  {tab.label}
                </Text>
                <View
                  style={[styles.tabBadge, isActive && styles.tabBadgeActive]}
                >
                  <Text
                    style={[
                      styles.tabBadgeText,
                      isActive && styles.tabBadgeTextActive,
                    ]}
                  >
                    {tab.count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ✅ Connection Usage Banner — NO-PLAN aware */}
        {connUsage && (noPlan || connUsage.daily_limit > 0 || connUsage.monthly_limit > 0) && (
          <TouchableOpacity
            style={[
              styles.usageBanner,
              limitReached && styles.usageBannerDanger,
            ]}
            activeOpacity={limitReached ? 0.85 : 1}
            onPress={() => {
              if (limitReached) {
                handleGoToPlans();
              }
            }}
          >
            <Feather
              name={limitReached ? 'alert-circle' : 'user-plus'}
              size={12}
              color={limitReached ? C.danger : C.navy}
            />
            <Text
              style={[
                styles.usageText,
                limitReached && styles.usageTextDanger,
              ]}
              numberOfLines={1}
            >
              {noPlan
                ? 'No plan active · Purchase a plan to connect'
                : dailyLimitReached
                ? `Daily limit reached (${connUsage.daily_count}/${connUsage.daily_limit}) · Resets tomorrow`
                : monthlyLimitReached
                ? `Monthly limit reached (${connUsage.monthly_count}/${connUsage.monthly_limit}) · Upgrade plan`
                : connUsage.daily_limit > 0
                ? `${connUsage.daily_count}/${connUsage.daily_limit} requests sent today`
                : `${connUsage.monthly_count}/${connUsage.monthly_limit} requests this month`}
            </Text>
            {limitReached && (
              <View style={styles.rechargeBtnSmall}>
                <Feather name="zap" size={10} color={C.white} />
                <Text style={styles.rechargeBtnSmallText}>
                  {noPlan ? 'PURCHASE' : 'RECHARGE'}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        <PageDivider
          label={
            activeTab === 'pending'
              ? 'Incoming Requests'
              : activeTab === 'sent'
              ? 'Sent Requests'
              : 'Your Network'
          }
        />

        {/* ═══════ BODY CONTENT ═══════ */}
        <View
          style={[
            styles.bodyContent,
            { paddingHorizontal: R.horizontalPadding },
          ]}
        >
          {loading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={C.navy} />
              <Text style={styles.loaderText}>Loading connections...</Text>
            </View>
          ) : data.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconBox}>
                <MaterialCommunityIcons
                  name="account-multiple-outline"
                  size={42}
                  color={C.navy}
                />
              </View>
              <Text style={styles.emptyTitle}>{getEmptyMessage()}</Text>
              <Text style={styles.emptySub}>{getEmptySubMessage()}</Text>

              {activeTab === 'accepted' && (
                <TouchableOpacity
                  style={styles.exploreBtn}
                  onPress={() => navigation.navigate('Discover')}
                  activeOpacity={0.85}
                >
                  <Feather name="search" size={14} color={C.white} />
                  <Text style={styles.exploreText}>
                    EXPLORE PROFESSIONALS
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            data.map(renderItem)
          )}
        </View>

        {/* ═══════ FOOTER ═══════ */}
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
// STYLES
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
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.onNavy,
    letterSpacing: 1.2,
  },
  headerSub: {
    fontSize: 10,
    color: C.onNavyMuted,
    fontWeight: '600',
    marginTop: 2,
  },

  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: C.navy,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: C.gold,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabText: {
    fontSize: 10.5,
    color: C.onNavyMuted,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tabTextActive: {
    color: C.gold,
    fontWeight: '900',
  },
  tabBadge: {
    minWidth: 20,
    height: 18,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  tabBadgeActive: {
    backgroundColor: C.gold,
  },
  tabBadgeText: {
    fontSize: 9.5,
    color: C.onNavyMuted,
    fontWeight: '900',
  },
  tabBadgeTextActive: {
    color: C.navy,
  },

  usageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  usageBannerDanger: {
    backgroundColor: C.dangerSoft,
    borderBottomColor: C.danger,
  },
  usageText: {
    fontSize: 10.5,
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
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  pageDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 4,
    gap: 10,
  },
  pageDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
  },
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

  bodyContent: { paddingTop: 10 },

  card: {
    backgroundColor: C.surface,
    borderRadius: 4,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.navy,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.gold,
    backgroundColor: C.border,
  },
  avatarBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.green,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: C.white,
  },
  name: {
    fontSize: 14.5,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.2,
  },
  role: {
    fontSize: 11.5,
    color: C.verified,
    fontWeight: '800',
    marginTop: 2,
  },

  newBadge: {
    backgroundColor: C.dangerSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.danger + '30',
  },
  newBadgeText: {
    fontSize: 9,
    color: C.danger,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.amberSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.amber + '30',
  },
  pendingText: {
    fontSize: 9,
    color: C.amber,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  connectedBadge: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: C.successSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.green + '30',
  },

  messageBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: C.surfaceMuted,
    padding: 10,
    borderRadius: 4,
    marginTop: 12,
    borderLeftWidth: 2,
    borderLeftColor: C.saffron,
  },
  message: {
    flex: 1,
    fontSize: 11.5,
    color: C.textSecondary,
    fontStyle: 'italic',
    fontWeight: '500',
    lineHeight: 16,
  },

  actions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  rejectBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 11,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.danger,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.white,
  },
  rejectText: {
    fontSize: 11,
    color: C.danger,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  acceptBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 11,
    borderRadius: 4,
    backgroundColor: C.green,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: C.green,
  },
  acceptText: {
    fontSize: 11,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  sentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
    borderStyle: 'dashed',
  },
  sentFooterText: {
    fontSize: 11,
    color: C.textSecondary,
    fontWeight: '600',
    fontStyle: 'italic',
  },

  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.danger,
    backgroundColor: C.white,
  },
  cancelBtnText: {
    fontSize: 11,
    color: C.danger,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  disconnectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.danger,
    backgroundColor: C.white,
  },
  disconnectBtnText: {
    fontSize: 11,
    color: C.danger,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  connectedFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
    borderStyle: 'dashed',
  },
  connectedStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.green,
  },
  connectedStatusText: {
    fontSize: 10,
    color: C.green,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  tapToChat: {
    fontSize: 10,
    color: C.verified,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  loaderWrap: { paddingVertical: 60, alignItems: 'center' },
  loaderText: {
    marginTop: 12,
    color: C.textSecondary,
    fontWeight: '600',
    fontSize: 12,
  },

  emptyWrap: { paddingVertical: 40, alignItems: 'center' },
  emptyIconBox: {
    width: 88,
    height: 88,
    borderRadius: 4,
    backgroundColor: C.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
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
    color: C.textSecondary,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 30,
    lineHeight: 18,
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
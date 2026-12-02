// screens/DiscoverScreen.js — WITH BANNER + POPUP + NO-PLAN + LOCAL FALLBACKS
// ✅ NO PLAN → shows purchase popup when user has no subscription
// ✅ IMAGE FIX: All category + pro images normalized via buildImageUrl
// ✅ LOCAL FALLBACK: DB images fail hone par local icon / initial-avatar dikhega
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';

const CONN_STATUS = {
  NONE: 'none',
  PENDING: '1',
  ACCEPTED: '2',
  REJECTED: '3',
  BLOCKED: '4',
};

const INVESTOR_ROLE_ID = 'ROLE001';

const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  saffron: '#FF9933',
  green: '#138808',
  gold: '#C8A951',
  goldBright: '#FFD700',
  bg: '#F0F2F5',
  white: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF2F7',
  gray: '#5A6B7B',
  grayLight: '#8B9AAB',
  border: '#D0D7DE',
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

// ============================================================
// ✅ LOCAL FALLBACK AVATAR — no network, always visible
// ============================================================
const FallbackAvatar = ({ name = '', size = 52, rounded = false }) => {
  const initial = (name?.trim()?.[0] || 'U').toUpperCase();

  const palette = [
    '#003366',
    '#138808',
    '#B45309',
    '#0B5ED7',
    '#B91C1C',
    '#6B21A8',
  ];
  const colorIndex =
    (name || 'User')
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % palette.length;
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
      <Text
        style={{
          color: C.white,
          fontSize: size * 0.42,
          fontWeight: '900',
          letterSpacing: 0.5,
        }}
      >
        {initial}
      </Text>
    </View>
  );
};

// ============================================================
// ✅ CATEGORY CHIP — image with local fallback icon
// ============================================================
const CategoryChip = ({ cat, isActive, onPress, onLayout }) => {
  const [iconError, setIconError] = useState(false);
  const catIconUri = cat.img ? buildImageUrl(cat.img) : null;
  const showImage = !!catIconUri && !iconError;

  return (
    <TouchableOpacity
      style={[styles.catPill, isActive && styles.catPillActive]}
      onPress={onPress}
      activeOpacity={0.8}
      onLayout={onLayout}
    >
      {showImage ? (
        <Image
          source={{ uri: catIconUri }}
          style={[styles.catIconImage, isActive && styles.catIconImageActive]}
          onError={() => setIconError(true)}
        />
      ) : (
        <View
          style={[
            styles.catIconFallback,
            isActive && styles.catIconFallbackActive,
          ]}
        >
          <MaterialCommunityIcons
            name={cat.role_name === 'All' ? 'apps' : 'briefcase-outline'}
            size={11}
            color={isActive ? C.gold : C.navy}
          />
        </View>
      )}

      <Text
        style={[styles.catPillText, isActive && styles.catPillTextActive]}
        numberOfLines={1}
      >
        {cat.role_name}
      </Text>
    </TouchableOpacity>
  );
};

// ============================================================
// ✅ PRO AVATAR — image with local initial fallback
// ============================================================
const ProAvatar = ({ pro }) => {
  const [hasError, setHasError] = useState(false);
  const uri = buildImageUrl(pro.avatar);
  const showImage = !!uri && !hasError;

  if (!showImage) {
    return <FallbackAvatar name={pro.name} size={52} />;
  }

  return (
    <Image
      source={{ uri }}
      style={styles.proAvatar}
      onError={() => setHasError(true)}
    />
  );
};

// ============================================================
// ✅ Responsive hook
// ============================================================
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

// ============================================================
// ✅ MAIN SCREEN
// ============================================================
export default function DiscoverScreen({ navigation, route }) {
  const {
    user,
    getRoles,
    getProfessionals,
    checkConnectionStatus,
    sendConnectionRequest,
    cancelConnection,
    getConnectionUsage,
    socket,
  } = useAuth();
  const R = useResponsive();

  const initialCategory =
    route?.params?.category || route?.params?.params?.category || 'All';

  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connectionStatuses, setConnectionStatuses] = useState({});
  const [connUsage, setConnUsage] = useState(null);

  const [rechargeModalVisible, setRechargeModalVisible] = useState(false);
  const [limitType, setLimitType] = useState('daily'); // 'daily' | 'monthly' | 'no_plan'

  const viewerIsInvestor = user?.role_id === INVESTOR_ROLE_ID;
  const lastParamsRef = useRef(null);
  const categoriesScrollRef = useRef(null);
  const chipLayouts = useRef({});

  // FOCUS LISTENER
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      const categoryParam =
        route?.params?.category || route?.params?.params?.category;

      if (categoryParam) {
        if (lastParamsRef.current !== categoryParam) {
          lastParamsRef.current = categoryParam;
          setSelectedCategory(categoryParam);
          setSearchQuery('');
        }
      }
      fetchUsage();
    });

    return unsubscribe;
  }, [navigation, route?.params?.category, route?.params?.params?.category]);

  // Route param change listener
  useEffect(() => {
    const categoryParam =
      route?.params?.category || route?.params?.params?.category;

    if (categoryParam && categoryParam !== selectedCategory) {
      lastParamsRef.current = categoryParam;
      setSelectedCategory(categoryParam);
      setSearchQuery('');
    }
  }, [route?.params?.category, route?.params?.params?.category]);

  // Auto-scroll to selected chip
  useEffect(() => {
    if (!selectedCategory || categories.length === 0) return;

    const selectedIndex = categories.findIndex(
      (c) => c.role_name === selectedCategory
    );

    if (selectedIndex === -1) return;

    const timer = setTimeout(() => {
      const chipX = chipLayouts.current[selectedIndex];

      if (chipX !== undefined && categoriesScrollRef.current) {
        categoriesScrollRef.current.scrollTo({
          x: Math.max(0, chipX - 20),
          animated: true,
        });
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [selectedCategory, categories]);

  // Real-time socket sync
  useEffect(() => {
    if (!socket) return;

    const removeConnectionFromState = (connectionId) => {
      setConnectionStatuses((prev) => {
        const copy = { ...prev };
        Object.keys(copy).forEach((uid) => {
          if (copy[uid]?.connection?.connection_id === connectionId) {
            delete copy[uid];
          }
        });
        return copy;
      });
    };

    const handleDisconnected = (data) => {
      removeConnectionFromState(data.connection_id);
    };

    const handleCancelled = (data) => {
      removeConnectionFromState(data.connection_id);
    };

    const handleUsageUpdate = (data) => {
      setConnUsage({
        daily_count: data.daily_count || 0,
        daily_limit: data.daily_limit || 0,
        monthly_count: data.monthly_count || 0,
        monthly_limit: data.monthly_limit || 0,
        no_plan: data.no_plan || false, // ✅ NO-PLAN SUPPORT
      });
    };

    socket.on('connection_disconnected', handleDisconnected);
    socket.on('connection_cancelled', handleCancelled);
    socket.on('connection_usage_update', handleUsageUpdate);

    return () => {
      socket.off('connection_disconnected', handleDisconnected);
      socket.off('connection_cancelled', handleCancelled);
      socket.off('connection_usage_update', handleUsageUpdate);
    };
  }, [socket]);

  // FETCH USAGE
  const fetchUsage = async () => {
    if (!getConnectionUsage) return;
    try {
      const res = await getConnectionUsage();
      if (res?.success) {
        setConnUsage(res.usage);
      }
    } catch (e) {
      console.log('❌ Fetch usage error:', e);
    }
  };

  // FETCH CATEGORIES
  const fetchCategories = async () => {
    setRolesLoading(true);
    try {
      const result = await getRoles();
      if (result.success) {
        const allOption = {
          role_id: 'All',
          role_name: 'All',
          img: null,
        };

        const filteredRoles = result.roles.filter(
          (r) => r.role_id !== 'ROLE011'
        );

        if (!viewerIsInvestor) {
          const investorOnly = filteredRoles.filter(
            (r) => r.role_id === INVESTOR_ROLE_ID
          );
          setCategories([allOption, ...investorOnly]);
        } else {
          setCategories([allOption, ...filteredRoles]);
        }
      }
    } catch (error) {
      console.log('❌ Categories fetch error:', error);
    } finally {
      setRolesLoading(false);
    }
  };

  // FETCH PROFESSIONALS
  const fetchData = async (category = 'All', search = '') => {
    setLoading(true);
    try {
      const result = await getProfessionals(
        category !== 'All' ? category : null,
        search.trim() ? search.trim() : null
      );

      if (result.success) {
        let data = result.professionals;
        data = data.filter((p) => p.user_id !== user?.user_id);
        setProfessionals(data);
        await fetchAllStatuses(data);
      } else {
        setProfessionals([]);
      }
    } catch (error) {
      console.log('❌ Fetch error:', error);
      setProfessionals([]);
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
          statusMap[pro.user_id] = {
            status: result.status,
            connection: result.connection,
          };
        }
      } catch (error) {
        statusMap[pro.user_id] = { status: CONN_STATUS.NONE };
      }
    }
    setConnectionStatuses(statusMap);
  };

  useEffect(() => {
    fetchCategories();
    fetchData(initialCategory, '');
    fetchUsage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedCategory !== undefined) {
      fetchData(selectedCategory, searchQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCategories();
    fetchData(selectedCategory, searchQuery);
    fetchUsage();
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    fetchData(selectedCategory, text);
  };

  // ✅ CONNECT — with NO-PLAN / RECHARGE POPUP
  const handleConnect = async (pro) => {
    try {
      const result = await sendConnectionRequest(
        pro.user_id,
        'Hi, I would like to connect!'
      );

      if (result.success) {
        setConnectionStatuses((prev) => ({
          ...prev,
          [pro.user_id]: {
            status: CONN_STATUS.PENDING,
            connection: {
              connection_id: result.connection_id,
              sender_id: user?.user_id,
              receiver_id: pro.user_id,
              status: CONN_STATUS.PENDING,
            },
          },
        }));

        const statusRes = await checkConnectionStatus(pro.user_id);
        if (statusRes.success) {
          setConnectionStatuses((prev) => ({
            ...prev,
            [pro.user_id]: {
              status: statusRes.status,
              connection: statusRes.connection,
            },
          }));
        }

        fetchUsage();
        Alert.alert('Success', 'Connection request sent!');
      } else {
        if (result.verification_required) {
          Alert.alert(
            'Verification Required',
            result.error || 'Account pending verification.',
            [{ text: 'OK' }]
          );
        } else if (result.restriction === 'role_based') {
          Alert.alert(
            'Connection Restricted',
            result.error ||
              'Only Investor can connect with all roles. You can only connect with Investor.',
            [{ text: 'OK' }]
          );
        } else if (result.no_plan) {
          fetchUsage();
          setLimitType('no_plan');
          setRechargeModalVisible(true);
        } else if (result.limit_reached) {
          fetchUsage();
          const isDaily =
            result.daily_limit > 0 && result.daily_count >= result.daily_limit;
          setLimitType(isDaily ? 'daily' : 'monthly');
          setRechargeModalVisible(true);
        } else {
          Alert.alert('Info', result.error || 'Request already sent');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send request');
    }
  };

  // ✅ CANCEL PENDING REQUEST
  const handleCancelRequest = (pro) => {
    const conn = connectionStatuses[pro.user_id]?.connection;
    const connId = conn?.connection_id;

    if (!connId) {
      Alert.alert('Error', 'Connection ID missing');
      return;
    }

    Alert.alert(
      'Cancel Request',
      `Cancel your connection request to ${pro.name}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            setConnectionStatuses((prev) => {
              const copy = { ...prev };
              delete copy[pro.user_id];
              return copy;
            });

            const result = await cancelConnection(connId);

            if (result.success) {
              fetchUsage();
              Alert.alert('Cancelled', 'Request cancelled successfully');
            } else {
              setConnectionStatuses((prev) => ({
                ...prev,
                [pro.user_id]: {
                  status: CONN_STATUS.PENDING,
                  connection: conn,
                },
              }));
              Alert.alert('Error', result.error || 'Failed to cancel');
            }
          },
        },
      ]
    );
  };

  const handleChat = (pro) => {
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
      pro: {
        ...pro,
        avatar: buildImageUrl(pro.avatar) || null,
      },
    });
  };

  // ✅ Handle Recharge Now
  const handleRechargeNow = () => {
    setRechargeModalVisible(false);
    setTimeout(() => {
      navigation.navigate('ReferEarn', {
        screen: 'PlansPricing',
      });
    }, 300);
  };

  // ACTION BUTTONS
  const renderActionButtons = (pro) => {
    const status =
      connectionStatuses[pro.user_id]?.status || CONN_STATUS.NONE;

    if (status === CONN_STATUS.ACCEPTED) {
      return (
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={() => handleChat(pro)}
          activeOpacity={0.85}
        >
          <Feather name="message-circle" size={13} color={C.white} />
          <Text style={styles.chatBtnText}>CHAT NOW</Text>
        </TouchableOpacity>
      );
    }

    if (status === CONN_STATUS.PENDING) {
      return (
        <TouchableOpacity
          style={styles.pendingBtn}
          onPress={() => handleCancelRequest(pro)}
          activeOpacity={0.8}
        >
          <Feather name="x-circle" size={13} color={C.amber} />
          <Text style={styles.pendingBtnText}>CANCEL REQUEST</Text>
        </TouchableOpacity>
      );
    }

    if (status === CONN_STATUS.REJECTED) {
      return (
        <TouchableOpacity
          style={styles.connectBtn}
          onPress={() => handleConnect(pro)}
          activeOpacity={0.85}
        >
          <Feather name="refresh-cw" size={13} color={C.white} />
          <Text style={styles.connectBtnText}>CONNECT AGAIN</Text>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={styles.connectBtn}
        onPress={() => handleConnect(pro)}
        activeOpacity={0.85}
      >
        <Feather name="user-plus" size={13} color={C.white} />
        <Text style={styles.connectBtnText}>CONNECT</Text>
      </TouchableOpacity>
    );
  };

  const renderMetaRow = (pro) => {
    const items = [];

    if (pro.location) {
      items.push({ icon: 'map-pin', type: 'feather', value: pro.location });
    }
    if (pro.rating) {
      items.push({
        icon: 'star',
        type: 'material',
        value: `${pro.rating}`,
      });
    }
    if (pro.experience) {
      items.push({ icon: 'award', type: 'feather', value: pro.experience });
    }

    if (items.length === 0) return null;

    return (
      <View style={styles.proMeta}>
        {items.map((item, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <View style={styles.dot} />}
            {item.type === 'material' ? (
              <MaterialCommunityIcons
                name={item.icon}
                size={10}
                color={C.gold}
              />
            ) : (
              <Feather name={item.icon} size={10} color={C.gray} />
            )}
            <Text style={styles.proMetaText} numberOfLines={1}>
              {item.value}
            </Text>
          </React.Fragment>
        ))}
      </View>
    );
  };

  const renderProfessional = (pro) => {
    const status =
      connectionStatuses[pro.user_id]?.status || CONN_STATUS.NONE;

    return (
      <View key={pro.user_id} style={styles.proCard}>
        <View style={styles.proTop}>
          <View style={styles.proAvatarWrap}>
            <ProAvatar pro={pro} />
            {pro.verified && (
              <View style={styles.verifiedDot}>
                <MaterialCommunityIcons name="check" size={9} color={C.white} />
              </View>
            )}
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={styles.nameRow}>
              <Text style={styles.proName} numberOfLines={1}>
                {pro.name}
              </Text>
              {status === CONN_STATUS.ACCEPTED && (
                <View style={styles.connectedBadge}>
                  <Feather name="check-circle" size={9} color={C.green} />
                  <Text style={styles.connectedBadgeText}>CONNECTED</Text>
                </View>
              )}
              {status === CONN_STATUS.PENDING && (
                <View style={styles.pendingBadge}>
                  <Feather name="clock" size={9} color={C.amber} />
                  <Text style={styles.pendingBadgeText}>PENDING</Text>
                </View>
              )}
            </View>
            {pro.category && (
              <Text style={styles.proCategory} numberOfLines={1}>
                {pro.category}
              </Text>
            )}
            {renderMetaRow(pro)}
          </View>
        </View>

        {(pro.about || pro.services) && (
          <Text style={styles.proDesc} numberOfLines={2}>
            {pro.about || pro.services}
          </Text>
        )}

        {pro.verified && (
          <View style={styles.proVerifyRow}>
            <View style={styles.proVerifyBadge}>
              <MaterialCommunityIcons
                name="shield-check"
                size={10}
                color={C.green}
              />
              <Text style={styles.proVerifyText}>
                VERIFIED BY MARKET CONNECT
              </Text>
            </View>
          </View>
        )}

        <View style={styles.proActions}>
          <TouchableOpacity
            style={styles.viewBtn}
            onPress={() => handleViewProfile(pro)}
            activeOpacity={0.85}
          >
            <Text style={styles.viewBtnText}>VIEW PROFILE</Text>
          </TouchableOpacity>

          {renderActionButtons(pro)}
        </View>
      </View>
    );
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
          { paddingBottom: 100 },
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
        {/* USAGE BANNER */}
        {connUsage && (
          <TouchableOpacity
            style={[
              styles.usageBanner,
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
              name={limitReached ? 'alert-circle' : 'user-plus'}
              size={13}
              color={limitReached ? C.danger : C.navy}
            />
            <Text
              style={[
                styles.usageText,
                limitReached && styles.usageTextDanger,
              ]}
              numberOfLines={2}
            >
              {noPlan
                ? 'No plan active · Purchase a plan to connect'
                : dailyLimitReached
                ? `Daily limit reached (${connUsage.daily_count}/${connUsage.daily_limit}) · Tap to recharge`
                : monthlyLimitReached
                ? `Monthly limit reached (${connUsage.monthly_count}/${connUsage.monthly_limit}) · Tap to recharge`
                : connUsage.daily_limit > 0
                ? `${connUsage.daily_count}/${connUsage.daily_limit} connection requests sent today`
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

        {/* SEARCH BAR */}
        <View
          style={[
            styles.section,
            { paddingHorizontal: R.horizontalPadding, marginTop: 14 },
          ]}
        >
          <View style={styles.searchBar}>
            <Feather name="search" size={16} color={C.gray} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search professionals, services..."
              placeholderTextColor={C.grayLight}
              value={searchQuery}
              onChangeText={handleSearch}
            />
            <TouchableOpacity style={styles.filterBtn}>
              <Feather name="sliders" size={13} color={C.white} />
            </TouchableOpacity>
          </View>
        </View>

        <PageDivider label="Categories" />

        {/* CATEGORIES */}
        <View
          style={[
            styles.section,
            { paddingHorizontal: R.horizontalPadding, marginTop: 4 },
          ]}
        >
          {rolesLoading ? (
            <View style={styles.catLoaderWrap}>
              <ActivityIndicator size="small" color={C.navy} />
            </View>
          ) : (
            <ScrollView
              ref={categoriesScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                gap: 8,
                paddingRight: 16,
                paddingLeft: 2,
              }}
              nestedScrollEnabled={true}
              scrollEventThrottle={16}
              keyboardShouldPersistTaps="handled"
            >
              {categories.map((cat, index) => (
                <CategoryChip
                  key={cat.role_id}
                  cat={cat}
                  isActive={selectedCategory === cat.role_name}
                  onPress={() => setSelectedCategory(cat.role_name)}
                  onLayout={(event) => {
                    chipLayouts.current[index] = event.nativeEvent.layout.x;
                  }}
                />
              ))}
            </ScrollView>
          )}
        </View>

        <PageDivider label="Professionals" />

        {/* PROFESSIONALS LIST */}
        <View
          style={[
            styles.section,
            { paddingHorizontal: R.horizontalPadding, marginTop: 4 },
          ]}
        >
          <View style={styles.sectionHead}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionBar} />
              <Text style={styles.sectionTitle}>
                {selectedCategory !== 'All'
                  ? selectedCategory.toUpperCase()
                  : viewerIsInvestor
                  ? 'VERIFIED PROFESSIONALS'
                  : 'INVESTORS'}
              </Text>
            </View>
            <View style={styles.resultBadge}>
              <Text style={styles.resultBadgeText}>
                {professionals.length} RESULTS
              </Text>
            </View>
          </View>

          {loading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={C.navy} />
              <Text style={styles.loaderText}>Loading professionals...</Text>
            </View>
          ) : professionals.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconBox}>
                <MaterialCommunityIcons
                  name="account-search"
                  size={42}
                  color={C.navy}
                />
              </View>
              <Text style={styles.emptyTitle}>
                {viewerIsInvestor
                  ? 'NO PROFESSIONALS FOUND'
                  : 'NO INVESTORS FOUND'}
              </Text>
              <Text style={styles.emptySub}>
                {selectedCategory !== 'All'
                  ? `No verified ${selectedCategory} available yet`
                  : 'Please try again later'}
              </Text>
            </View>
          ) : (
            professionals.map(renderProfessional)
          )}
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            MARKET CONNECT • VERIFIED NETWORK
          </Text>
          <Text style={styles.footerVersion}>VERSION 1.0.0</Text>
        </View>
      </ScrollView>

      {/* ✅ RECHARGE / NO-PLAN MODAL */}
      <Modal
        visible={rechargeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setRechargeModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setRechargeModalVisible(false)}
        >
          <Pressable style={styles.rechargeCard} onPress={() => {}}>
            {/* Header */}
            <View style={styles.rechargeHeader}>
              <LinearGradient
                colors={['#FFF4D6', '#FFE9B0']}
                style={styles.rechargeIconGradient}
              >
                <Feather name="zap" size={28} color={C.navy} />
              </LinearGradient>
              <View style={styles.rechargeTitleWrap}>
                <Text style={styles.rechargeTitle}>
                  {limitType === 'no_plan' ? 'PLAN REQUIRED' : 'LIMIT REACHED'}
                </Text>
                <Text style={styles.rechargeSubtitle}>
                  {limitType === 'no_plan'
                    ? 'Purchase a plan to send connection requests'
                    : limitType === 'daily'
                    ? "You've used all connection requests for today"
                    : "You've used all connection requests for this month"}
                </Text>
              </View>
            </View>

            {/* Usage Info */}
            {limitType !== 'no_plan' && (
              <View style={styles.rechargeUsageBox}>
                <View style={styles.rechargeUsageRow}>
                  <Feather name="user-plus" size={12} color={C.navy} />
                  <Text style={styles.rechargeUsageLabel}>
                    {limitType === 'daily' ? 'Daily' : 'Monthly'} Requests Used
                  </Text>
                  <Text style={styles.rechargeUsageValue}>
                    {limitType === 'daily'
                      ? `${connUsage?.daily_count || 0}/${
                          connUsage?.daily_limit || 0
                        }`
                      : `${connUsage?.monthly_count || 0}/${
                          connUsage?.monthly_limit || 0
                        }`}
                  </Text>
                </View>
              </View>
            )}

            {/* Info */}
            <View style={styles.rechargeInfoBox}>
              <MaterialCommunityIcons
                name="information"
                size={14}
                color={C.verified}
              />
              <Text style={styles.rechargeInfoText}>
                {limitType === 'no_plan'
                  ? 'You need an active subscription to send connection requests. Purchase a plan to continue connecting with professionals.'
                  : 'Recharge your plan to continue connecting with more professionals.'}
              </Text>
            </View>

            {/* Actions */}
            <View style={styles.rechargeActions}>
              <TouchableOpacity
                style={styles.rechargeCancelBtn}
                onPress={() => setRechargeModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.rechargeCancelText}>LATER</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.rechargeNowBtn}
                onPress={handleRechargeNow}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[C.gold, '#F4D77E', C.gold]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.rechargeNowBtnGradient}
                >
                  <Feather name="zap" size={14} color={C.navyDark} />
                  <Text style={styles.rechargeNowText}>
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

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  usageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.navy,
  },
  usageBannerDanger: {
    backgroundColor: C.dangerSoft,
    borderBottomColor: C.danger,
    borderLeftColor: C.danger,
  },
  usageText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.navy,
    flex: 1,
    lineHeight: 16,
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

  section: { paddingHorizontal: 12, marginTop: 14 },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionBar: {
    width: 4,
    height: 16,
    backgroundColor: C.saffron,
    borderRadius: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 1,
  },
  resultBadge: {
    backgroundColor: C.navy,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
  },
  resultBadgeText: {
    fontSize: 9,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.8,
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

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 4,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: C.border,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: C.navy,
    fontWeight: '600',
    paddingVertical: 8,
  },
  filterBtn: {
    width: 34,
    height: 34,
    borderRadius: 4,
    backgroundColor: C.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },

  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.border,
    minHeight: 38,
  },
  catPillActive: {
    backgroundColor: C.navy,
    borderColor: C.navy,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  catPillText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: C.navy,
    letterSpacing: 0.3,
  },
  catPillTextActive: { color: C.white },
  catIconImage: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: C.border,
  },
  catIconImageActive: { borderColor: C.gold },
  catIconFallback: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.surfaceMuted,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catIconFallbackActive: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: C.gold,
  },
  catLoaderWrap: { paddingVertical: 20, alignItems: 'center' },

  proCard: {
    backgroundColor: C.surface,
    borderRadius: 4,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.navy,
  },
  proTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  proAvatarWrap: { position: 'relative' },
  proAvatar: {
    width: 52,
    height: 52,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.gold,
    backgroundColor: C.border,
  },
  verifiedDot: {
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  proName: {
    fontSize: 14.5,
    fontWeight: '900',
    color: C.navy,
    flex: 1,
    letterSpacing: -0.2,
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: C.successSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.green + '30',
  },
  connectedBadgeText: {
    fontSize: 8,
    color: C.green,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: C.amberSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.amber + '30',
  },
  pendingBadgeText: {
    fontSize: 8,
    color: C.amber,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  proCategory: {
    fontSize: 11.5,
    color: C.verified,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  proMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  proMetaText: {
    fontSize: 10.5,
    color: C.textSecondary,
    fontWeight: '600',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: C.grayLight,
    marginHorizontal: 2,
  },
  proDesc: {
    fontSize: 11.5,
    color: C.textSecondary,
    fontWeight: '500',
    lineHeight: 16,
    marginBottom: 10,
  },
  proVerifyRow: { marginBottom: 12 },
  proVerifyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.successSoft,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.green + '30',
  },
  proVerifyText: {
    fontSize: 9,
    color: C.green,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  proActions: { flexDirection: 'row', gap: 8, alignItems: 'stretch' },
  viewBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.navy,
    alignItems: 'center',
    backgroundColor: C.white,
  },
  viewBtnText: {
    fontSize: 11,
    color: C.navy,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  connectBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 10,
    borderRadius: 4,
    backgroundColor: C.navy,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  connectBtnText: {
    fontSize: 11,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  pendingBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 10,
    borderRadius: 4,
    backgroundColor: C.amberSoft,
    borderWidth: 1.5,
    borderColor: C.amber,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  pendingBtnText: {
    fontSize: 11,
    color: C.amber,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  chatBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 10,
    borderRadius: 4,
    backgroundColor: C.green,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: C.green,
  },
  chatBtnText: {
    fontSize: 11,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  loaderWrap: { paddingVertical: 40, alignItems: 'center' },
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

  // RECHARGE MODAL STYLES
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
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
    padding: 22,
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
    fontSize: 18,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 1,
    marginBottom: 4,
  },
  rechargeSubtitle: {
    fontSize: 12,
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
    fontSize: 11,
    color: C.textSecondary,
    fontWeight: '700',
    flex: 1,
  },
  rechargeUsageValue: {
    fontSize: 12,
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
    fontSize: 11.5,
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
    paddingVertical: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  rechargeCancelText: {
    fontSize: 12,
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
    fontSize: 12,
    color: C.navyDark,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
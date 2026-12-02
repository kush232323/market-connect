// screens/SearchBarScreen.js — NEW ICONS + Government Structure
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  Animated,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_W } = Dimensions.get('window');

// ═══════════════════════════════════════════
// OFFICIAL / GOVERNMENT PALETTE
// ═══════════════════════════════════════════
const C = {
  saffron: '#FF9933',
  saffronSoft: '#FFF4E6',
  white: '#FFFFFF',
  green: '#138808',
  greenSoft: '#E8F5E9',
  greenBright: '#22C55E',
  chakra: '#000080',
  chakraLight: '#0B5ED7',

  navy: '#003366',
  navyDark: '#001F3F',
  navyMid: '#0B4F8A',

  gold: '#C8A951',
  goldBright: '#FFD700',
  goldDeep: '#A8893A',
  goldSoft: '#FDF6E3',

  bg: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceAlt: '#FAFBFC',
  surfaceMuted: '#EDF2F7',
  surfaceCream: '#FBF8F1',

  textPrimary: '#1A2B3C',
  textSecondary: '#5A6B7B',
  textMuted: '#8B9AAB',

  border: '#D0D7DE',
  borderDark: '#B0BCC7',
  borderGold: '#E8D9A8',

  verified: '#0B5ED7',
  verifiedSoft: '#E7F1FF',
  success: '#138808',
  successSoft: '#E8F5E9',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
};

const isSmall = SCREEN_W < 360;
const isTablet = SCREEN_W >= 600;
const PAD = isSmall ? 10 : isTablet ? 24 : 12;

const INVESTOR_ROLE_ID = 'ROLE001';

// ═══════════════════════════════════════════
// CATEGORIES — WITH BETTER ICONS
// ═══════════════════════════════════════════
const FALLBACK_CATEGORIES = [
  { id: 'all', label: 'All', icon: 'view-grid', lib: 'MaterialCommunityIcons' },
  { id: 'investor', label: 'Investor', icon: 'chart-timeline-variant', lib: 'MaterialCommunityIcons' },
  { id: 'broker', label: 'Broker', icon: 'bank', lib: 'MaterialCommunityIcons' },
  { id: 'advisor', label: 'Advisor', icon: 'account-tie', lib: 'MaterialCommunityIcons' },
  { id: 'mf', label: 'MF Dist.', icon: 'chart-donut', lib: 'MaterialCommunityIcons' },
  { id: 'franchise', label: 'Franchise', icon: 'store', lib: 'MaterialCommunityIcons' },
  { id: 'subbroker', label: 'Sub-Broker', icon: 'account-supervisor', lib: 'MaterialCommunityIcons' },
];

const CONN = {
  NONE: 'none',
  PENDING: '1',
  ACCEPTED: '2',
  REJECTED: '3',
  BLOCKED: '4',
};

// ═══════════════════════════════════════════
// ✅ ICON HELPER
// ═══════════════════════════════════════════
const CategoryIcon = ({ cat, isActive }) => {
  const Icon = cat.lib === 'MaterialCommunityIcons' ? MaterialCommunityIcons : Feather;
  return (
    <Icon
      name={cat.icon}
      size={13}
      color={isActive ? C.white : C.navy}
    />
  );
};

// ═══════════════════════════════════════════
// ✅ PAGE DIVIDER
// ═══════════════════════════════════════════
const PageDivider = ({ label, icon = 'diamond-stone' }) => (
  <View style={styles.pageDivider}>
    <View style={styles.pageDividerLine} />
    {label && (
      <View style={styles.pageDividerLabel}>
        <MaterialCommunityIcons name={icon} size={9} color={C.gold} />
        <Text style={styles.pageDividerText}>{label}</Text>
        <MaterialCommunityIcons name={icon} size={9} color={C.gold} />
      </View>
    )}
    <View style={styles.pageDividerLine} />
  </View>
);

// ═══════════════════════════════════════════
// OFFICIAL SECTION HEADER
// ═══════════════════════════════════════════
const SectionHeader = ({ label, icon = 'folder-outline' }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionBar} />
    <MaterialCommunityIcons
      name={icon}
      size={13}
      color={C.navy}
      style={{ marginRight: 6 }}
    />
    <Text style={styles.sectionTitle}>{label}</Text>
  </View>
);

export default function SearchBarScreen({ navigation }) {
  const {
    user,
    getProfessionals,
    checkConnectionStatus,
    sendConnectionRequest,
    canInteractWith,
  } = useAuth();

  const iAmInvestor = user?.role_id === INVESTOR_ROLE_ID;
  const myRoleName = user?.role_name || 'User';

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(true);

  const [results, setResults] = useState([]);
  const [allProfessionals, setAllProfessionals] = useState([]);
  const [connectionStatuses, setConnectionStatuses] = useState({});

  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState('recent');
  const [showSortModal, setShowSortModal] = useState(false);

  const inputRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const fetchInitialData = async () => {
    setInitialLoading(true);
    try {
      const prosResult = await getProfessionals();
      if (prosResult.success) {
        const filtered = prosResult.professionals.filter(
          (p) => p.user_id !== user?.user_id
        );
        setAllProfessionals(filtered);
        setResults(filtered);
        await fetchAllStatuses(filtered);
      }
    } catch (error) {
      console.log('❌ Fetch error:', error);
    } finally {
      setInitialLoading(false);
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
        statusMap[pro.user_id] = { status: CONN.NONE };
      }
    }
    setConnectionStatuses(statusMap);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [query, activeCategory, sortBy, verifiedOnly, allProfessionals]);

  const applyFilters = () => {
    let filtered = [...allProfessionals];

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          (p.name && p.name.toLowerCase().includes(q)) ||
          (p.category && p.category.toLowerCase().includes(q)) ||
          (p.location && p.location.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (activeCategory !== 'all') {
      const cat = FALLBACK_CATEGORIES.find((c) => c.id === activeCategory);
      if (cat) {
        const searchKey =
          activeCategory === 'mf'
            ? 'mf'
            : activeCategory === 'subbroker'
            ? 'sub'
            : activeCategory;

        filtered = filtered.filter((p) => {
          const catLower = (p.category || '').toLowerCase();
          return (
            catLower.includes(searchKey) ||
            catLower.includes(cat.label.toLowerCase().slice(0, 4))
          );
        });
      }
    }

    if (verifiedOnly) {
      filtered = filtered.filter((p) => p.verified === true);
    }

    if (sortBy === 'rating') {
      filtered.sort(
        (a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0)
      );
    } else if (sortBy === 'name') {
      filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    setResults(filtered);
  };

  const handleClear = () => {
    setQuery('');
    setActiveCategory('all');
    setVerifiedOnly(true);
    setSortBy('recent');
    inputRef.current?.focus();
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchInitialData();
  };

  const handleConnect = async (pro) => {
    if (canInteractWith) {
      const check = canInteractWith(pro.user_id);
      if (!check.allowed) {
        Alert.alert('Connection Restricted', check.reason, [{ text: 'OK' }]);
        return;
      }
    }

    try {
      const result = await sendConnectionRequest(
        pro.user_id,
        'Hi, I would like to connect!'
      );

      if (result.success) {
        Alert.alert('Success', 'Connection request sent successfully!');
        setConnectionStatuses((prev) => ({
          ...prev,
          [pro.user_id]: { status: CONN.PENDING },
        }));
      } else {
        if (result.restriction === 'role_based') {
          Alert.alert(
            'Connection Restricted',
            result.error ||
              `Only ${INVESTOR_ROLE_ID} role can connect with all roles. As ${myRoleName}, you can only connect with Investors.`,
            [{ text: 'Understood' }]
          );
        } else if (result.limit_reached) {
          Alert.alert(
            'Daily Limit Reached',
            result.error || 'Connection limit reached for today.',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert('Info', result.error || 'Request already sent');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send request. Please try again.');
    }
  };

  const handleProfilePress = (pro) => {
    navigation?.navigate('ProfileDetails', { pro });
  };

  const handleChatPress = (pro) => {
    navigation?.navigate('ChatRoom', {
      chat: {
        user_id: pro.user_id,
        name: pro.name,
        role: pro.category,
        role_id: pro.role_id,
        avatar: pro.avatar,
        verified: pro.verified,
      },
    });
  };

  // ═══════════════════════════════════════════
  // ACTION BUTTON — WITH NEW ICONS
  // ═══════════════════════════════════════════
  const renderActionBtn = (pro) => {
    const status = connectionStatuses[pro.user_id]?.status || CONN.NONE;

    const interactCheck = canInteractWith
      ? canInteractWith(pro.user_id)
      : { allowed: true };

    if (status === CONN.ACCEPTED) {
      return (
        <TouchableOpacity
          style={styles.actionBtnChat}
          onPress={() => handleChatPress(pro)}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons
            name="message-text"
            size={12}
            color={C.white}
          />
          <Text style={styles.actionBtnChatText}>CHAT</Text>
        </TouchableOpacity>
      );
    }

    if (status === CONN.PENDING) {
      return (
        <View style={styles.actionBtnPending}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={12}
            color={C.warning}
          />
          <Text style={styles.actionBtnPendingText}>PENDING</Text>
        </View>
      );
    }

    if (!interactCheck.allowed) {
      return (
        <View style={styles.actionBtnRestricted}>
          <MaterialCommunityIcons
            name="lock-outline"
            size={12}
            color={C.textMuted}
          />
          <Text style={styles.actionBtnRestrictedText}>RESTRICTED</Text>
        </View>
      );
    }

    return (
      <TouchableOpacity
        style={styles.actionBtnConnect}
        onPress={() => handleConnect(pro)}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons
          name="account-plus-outline"
          size={12}
          color={C.white}
        />
        <Text style={styles.actionBtnConnectText}>CONNECT</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[C.navy]}
            tintColor={C.white}
            progressBackgroundColor={C.navy}
          />
        }
      >
        {/* ═══════════════════════════════════════ */}
        {/* TRICOLOR STRIPE                          */}
        {/* ═══════════════════════════════════════ */}
        <View style={styles.bannerStripe}>
          <View style={[styles.stripe, { backgroundColor: C.saffron }]} />
          <View style={[styles.stripe, { backgroundColor: C.white }]} />
          <View style={[styles.stripe, { backgroundColor: C.green }]} />
        </View>

        {/* ═══════════════════════════════════════ */}
        {/* HEADER — SEARCH BAR                      */}
        {/* ═══════════════════════════════════════ */}
        <View>
          <View style={styles.searchWrap}>
            <View style={styles.searchBar}>
              <MaterialCommunityIcons
                name="magnify"
                size={18}
                color={C.textMuted}
              />
              <TextInput
                ref={inputRef}
                style={styles.searchInput}
                placeholder="Search by name, role, or city..."
                placeholderTextColor={C.textMuted}
                value={query}
                onChangeText={setQuery}
                returnKeyType="search"
              />
              {query.length > 0 && (
                <TouchableOpacity
                  onPress={() => setQuery('')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MaterialCommunityIcons
                    name="close-circle"
                    size={18}
                    color={C.textMuted}
                  />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.sortIconBtn}
                onPress={() => setShowSortModal(true)}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              >
                <MaterialCommunityIcons
                  name="sort-variant"
                  size={17}
                  color={C.navy}
                />
              </TouchableOpacity>
            </View>
          </View>

          {!iAmInvestor && (
            <View style={styles.roleBanner}>
              <MaterialCommunityIcons
                name="information-outline"
                size={14}
                color={C.saffron}
              />
              <Text style={styles.roleBannerText}>
                As <Text style={styles.roleBannerBold}>{myRoleName}</Text>, you
                can only connect with{' '}
                <Text style={styles.roleBannerBold}>Investors</Text>
              </Text>
            </View>
          )}
        </View>

        {/* ✅ DIVIDER — Filter Categories */}
        <PageDivider label="Filter Categories" icon="filter-variant" />

        {/* ═══════════════════════════════════════ */}
        {/* FILTER CHIPS — NEW ICONS                 */}
        {/* ═══════════════════════════════════════ */}
        <View style={styles.filterChipsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterChipsContent}
          >
            {FALLBACK_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.filterChip,
                    isActive && styles.filterChipActive,
                  ]}
                  onPress={() => setActiveCategory(cat.id)}
                  activeOpacity={0.85}
                >
                  <CategoryIcon cat={cat} isActive={isActive} />
                  <Text
                    style={[
                      styles.filterChipText,
                      isActive && styles.filterChipTextActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ✅ DIVIDER — Quick Filters */}
        <PageDivider label="Quick Filters" icon="tune-variant" />

        {/* ═══════════════════════════════════════ */}
        {/* VERIFIED TOGGLE + COUNT — NEW ICONS      */}
        {/* ═══════════════════════════════════════ */}
        <View style={styles.quickTogglesRow}>
          <TouchableOpacity
            style={[
              styles.verifiedToggle,
              verifiedOnly && styles.verifiedToggleActive,
            ]}
            onPress={() => setVerifiedOnly(!verifiedOnly)}
            activeOpacity={0.85}
          >
            <View
              style={[
                styles.toggleCheckbox,
                verifiedOnly && styles.toggleCheckboxActive,
              ]}
            >
              {verifiedOnly && (
                <MaterialCommunityIcons
                  name="check"
                  size={11}
                  color={C.white}
                />
              )}
            </View>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={14}
              color={verifiedOnly ? C.success : C.textMuted}
            />
            <Text
              style={[
                styles.verifiedToggleText,
                verifiedOnly && styles.verifiedToggleTextActive,
              ]}
            >
              Verified Only
            </Text>
          </TouchableOpacity>

          <View style={styles.resultsCount}>
            <MaterialCommunityIcons
              name="file-document-multiple-outline"
              size={11}
              color={C.gold}
              style={{ marginRight: 4 }}
            />
            <Text style={styles.resultsCountText}>
              {results.length} {results.length === 1 ? 'RECORD' : 'RECORDS'}
            </Text>
          </View>
        </View>

        {/* ✅ DIVIDER — Official Directory */}
        <PageDivider label="Official Directory" icon="shield-account-outline" />

        {/* ═══════════════════════════════════════ */}
        {/* SECTION HEADER                           */}
        {/* ═══════════════════════════════════════ */}
        <View style={styles.resultsSectionHeader}>
          <SectionHeader
            label="OFFICIAL DIRECTORY"
            icon="account-multiple-check-outline"
          />
        </View>

        {/* ═══════════════════════════════════════ */}
        {/* RESULTS                                  */}
        {/* ═══════════════════════════════════════ */}
        <View style={styles.resultsWrap}>
          {initialLoading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={C.navy} />
              <Text style={styles.loaderText}>
                Loading official records...
              </Text>
            </View>
          ) : results.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons
                  name="file-search-outline"
                  size={48}
                  color={C.textMuted}
                />
              </View>
              <Text style={styles.emptyTitle}>No Records Found</Text>
              <Text style={styles.emptySub}>
                Try different keywords or filters
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={handleClear}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons
                  name="refresh"
                  size={14}
                  color={C.white}
                />
                <Text style={styles.emptyBtnText}>RESET FILTERS</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
            >
              {results.map((p, index) => {
                const status =
                  connectionStatuses[p.user_id]?.status || CONN.NONE;

                return (
                  <View key={p.user_id} style={styles.resultCard}>
                    <View style={styles.serialBadge}>
                      <Text style={styles.serialBadgeText}>
                        {String(index + 1).padStart(2, '0')}
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleProfilePress(p)}
                      activeOpacity={0.85}
                    >
                      <View style={styles.resultAvatarWrap}>
                        <Image
                          source={{ uri: p.avatar }}
                          style={styles.resultAvatar}
                        />
                        {p.verified && (
                          <View style={styles.resultVerifiedDot}>
                            <MaterialCommunityIcons
                              name="check"
                              size={10}
                              color={C.white}
                            />
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.resultInfo}
                      onPress={() => handleProfilePress(p)}
                      activeOpacity={0.85}
                    >
                      <View style={styles.resultNameRow}>
                        <Text style={styles.resultName} numberOfLines={1}>
                          {p.name}
                        </Text>
                        {status === CONN.ACCEPTED && (
                          <View style={styles.connectedChip}>
                            <MaterialCommunityIcons
                              name="check-circle"
                              size={9}
                              color={C.success}
                            />
                            <Text style={styles.connectedChipText}>
                              CONNECTED
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.resultCategoryRow}>
                        <Text style={styles.resultCategory} numberOfLines={1}>
                          {p.category || 'Professional'}
                        </Text>
                        {p.verified && (
                          <View style={styles.verifiedTag}>
                            <MaterialCommunityIcons
                              name="shield-check"
                              size={10}
                              color={C.verified}
                            />
                            <Text style={styles.verifiedTagText}>
                              VERIFIED
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.resultMetaRow}>
                        <MaterialCommunityIcons
                          name="map-marker-outline"
                          size={11}
                          color={C.textSecondary}
                        />
                        <Text style={styles.resultMetaText} numberOfLines={1}>
                          {p.location || 'India'}
                        </Text>
                        {p.rating && (
                          <>
                            <View style={styles.resultMetaDot} />
                            <MaterialCommunityIcons
                              name="star"
                              size={11}
                              color={C.gold}
                            />
                            <Text style={styles.resultMetaText}>
                              {p.rating}
                            </Text>
                          </>
                        )}
                        {p.experience && (
                          <>
                            <View style={styles.resultMetaDot} />
                            <MaterialCommunityIcons
                              name="briefcase-outline"
                              size={10}
                              color={C.textSecondary}
                            />
                            <Text style={styles.resultMetaText}>
                              {p.experience}
                            </Text>
                          </>
                        )}
                      </View>
                    </TouchableOpacity>

                    <View style={styles.resultAction}>
                      {renderActionBtn(p)}
                    </View>
                  </View>
                );
              })}

              <View style={{ height: 40 }} />
            </Animated.View>
          )}
        </View>

        
      </ScrollView>

      {/* SORT MODAL — NEW ICONS */}
      <Modal
        visible={showSortModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSortModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSortModal(false)}
        >
          <TouchableOpacity
            style={styles.modalContent}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation && e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <MaterialCommunityIcons
                name="sort-variant"
                size={18}
                color={C.gold}
              />
              <Text style={styles.modalTitle}>SORT RECORDS BY</Text>
            </View>

            {[
              { id: 'recent', label: 'Recently Added', icon: 'clock-outline' },
              { id: 'rating', label: 'Highest Rated', icon: 'star-outline' },
              { id: 'name', label: 'Name (A-Z)', icon: 'sort-alphabetical-ascending' },
            ].map((opt) => {
              const isSelected = sortBy === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionActive,
                  ]}
                  onPress={() => {
                    setSortBy(opt.id);
                    setShowSortModal(false);
                  }}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons
                    name={opt.icon}
                    size={17}
                    color={isSelected ? C.navy : C.textSecondary}
                  />
                  <Text
                    style={[
                      styles.modalOptionText,
                      isSelected && styles.modalOptionTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {isSelected && (
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={17}
                      color={C.success}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// ═══════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  scrollView: { flex: 1, backgroundColor: C.bg },
  scrollContent: { paddingBottom: 40 },

  // ══════ PAGE DIVIDER ══════
  pageDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 6,
    paddingHorizontal: 14,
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

  // ══════ SEARCH BAR ══════
  searchWrap: {
    paddingHorizontal: 5,
    marginTop: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 4,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: 4,
    gap: 9,
    borderWidth: 1.5,
    borderColor: 'rgba(200,169,81,0.5)',
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: C.navy,
    fontWeight: '600',
    paddingVertical: 10,
  },
  sortIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 4,
    backgroundColor: C.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },

  // ══════ ROLE BANNER ══════
  roleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 14,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,153,51,0.15)',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,153,51,0.3)',
  },
  roleBannerText: {
    fontSize: 10.5,
    color: C.navy,
    fontWeight: '600',
    flex: 1,
    lineHeight: 14,
  },
  roleBannerBold: {
    color: C.navy,
    fontWeight: '900',
  },

  // ══════ FILTER CHIPS ══════
  filterChipsWrap: {
    backgroundColor: 'transparent',
    paddingVertical: 2,
  },
  filterChipsContent: {
    paddingHorizontal: 14,
    gap: 6,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 4,
    backgroundColor: C.surfaceMuted,
    borderWidth: 1,
    borderColor: C.border,
    marginRight: 6,
  },
  filterChipActive: {
    backgroundColor: C.navy,
    borderColor: C.navy,
  },
  filterChipText: {
    fontSize: 10.5,
    color: C.navy,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  filterChipTextActive: {
    color: C.white,
  },

  // ══════ TOGGLES ROW ══════
  quickTogglesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'transparent',
    gap: 10,
  },
  verifiedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  verifiedToggleActive: {
    backgroundColor: C.successSoft,
    borderColor: C.green + '50',
  },
  toggleCheckbox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: C.textMuted,
    backgroundColor: C.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleCheckboxActive: {
    backgroundColor: C.green,
    borderColor: C.green,
  },
  verifiedToggleText: {
    fontSize: 10.5,
    color: C.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  verifiedToggleTextActive: {
    color: C.success,
    fontWeight: '900',
  },
  resultsCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.navy,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 3,
  },
  resultsCountText: {
    fontSize: 9.5,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // ══════ SECTION HEADER ══════
  resultsSectionHeader: {
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  sectionBar: {
    width: 3,
    height: 14,
    backgroundColor: C.saffron,
    borderRadius: 1,
    marginRight: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 1,
  },

  // ══════ RESULTS ══════
  resultsWrap: { paddingHorizontal: 12, paddingTop: 8 },

  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 4,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.navy,
    gap: 10,
  },
  serialBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: C.navy,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderBottomLeftRadius: 4,
    borderTopRightRadius: 3,
  },
  serialBadgeText: {
    fontSize: 8,
    color: C.gold,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  resultAvatarWrap: { position: 'relative' },
  resultAvatar: {
    width: 52,
    height: 52,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  resultVerifiedDot: {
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

  resultInfo: { flex: 1, paddingRight: 4 },
  resultNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  resultName: {
    fontSize: 13.5,
    fontWeight: '900',
    color: C.navy,
    flexShrink: 1,
    letterSpacing: -0.1,
  },
  connectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: C.successSoft,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.green + '40',
  },
  connectedChipText: {
    fontSize: 7,
    color: C.success,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  resultCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 5,
  },
  resultCategory: {
    fontSize: 11,
    color: C.navyMid,
    fontWeight: '800',
    flexShrink: 1,
    letterSpacing: 0.2,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: C.verifiedSoft,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.verified + '30',
  },
  verifiedTagText: {
    fontSize: 7,
    color: C.verified,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  resultMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  resultMetaText: {
    fontSize: 9.5,
    color: C.textSecondary,
    fontWeight: '600',
  },
  resultMetaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: C.textMuted,
    marginHorizontal: 2,
  },

  resultAction: { alignItems: 'flex-end' },
  actionBtnChat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.green,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 3,
  },
  actionBtnChatText: {
    fontSize: 9,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  actionBtnPending: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.warningSoft,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.warning + '50',
  },
  actionBtnPendingText: {
    fontSize: 9,
    color: C.warning,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  actionBtnRestricted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.border,
  },
  actionBtnRestrictedText: {
    fontSize: 8.5,
    color: C.textMuted,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  actionBtnConnect: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.navy,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 3,
  },
  actionBtnConnectText: {
    fontSize: 9,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  // ══════ LOADER & EMPTY ══════
  loaderWrap: { paddingVertical: 60, alignItems: 'center' },
  loaderText: {
    marginTop: 12,
    color: C.textSecondary,
    fontWeight: '600',
    fontSize: 12,
    letterSpacing: 0.3,
  },
  emptyWrap: { paddingVertical: 50, alignItems: 'center' },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 4,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 0.5,
  },
  emptySub: {
    fontSize: 11.5,
    color: C.textSecondary,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.navy,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 4,
    marginTop: 16,
    borderWidth: 1,
    borderColor: C.gold,
  },
  emptyBtnText: {
    fontSize: 10.5,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // ══════ FOOTER NOTE ══════
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    marginTop: 6,
    paddingVertical: 12,
    backgroundColor: C.surface,
    borderRadius: 4,
    marginHorizontal: 14,
    borderLeftWidth: 3,
    borderLeftColor: C.green,
  },
  footerNoteText: {
    fontSize: 9.5,
    color: C.textSecondary,
    fontWeight: '600',
    fontStyle: 'italic',
    flex: 1,
    lineHeight: 13,
  },

  // ══════ SORT MODAL ══════
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: C.surface,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: C.navyDark,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  modalTitle: {
    fontSize: 11.5,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 1.3,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.surfaceMuted,
  },
  modalOptionActive: {
    backgroundColor: C.verifiedSoft,
  },
  modalOptionText: {
    flex: 1,
    fontSize: 12.5,
    color: C.textPrimary,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  modalOptionTextActive: {
    color: C.navy,
    fontWeight: '900',
  },
});
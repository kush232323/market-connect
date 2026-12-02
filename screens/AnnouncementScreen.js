// screens/AnnouncementScreen.js — GOVERNMENT / OFFICIAL STYLE
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Animated,
  Dimensions,
  StatusBar,
  Image,                    
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_W } = Dimensions.get('window');

// ═══════════════════════════════════════════
// OFFICIAL / GOVERNMENT PALETTE
// ═══════════════════════════════════════════
const C = {
  // Tricolor
  saffron: '#FF9933',
  saffronSoft: '#FFF4E6',
  green: '#138808',
  greenSoft: '#E8F5E9',
  greenBright: '#22C55E',
  chakra: '#000080',
  chakraLight: '#0B5ED7',

  // Navy
  navy: '#003366',
  navyDark: '#001F3F',
  navyMid: '#0B4F8A',

  // Gold accent
  gold: '#C8A951',
  goldBright: '#FFD700',
  goldSoft: '#FDF6E3',

  // Neutrals
  bg: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceAlt: '#FAFBFC',
  surfaceMuted: '#EDF2F7',
  surfaceCream: '#FBF8F1',

  // Text
  textPrimary: '#1A2B3C',
  textSecondary: '#5A6B7B',
  textMuted: '#8B9AAB',

  // Borders
  border: '#D0D7DE',
  borderDark: '#B0BCC7',
  borderGold: '#E8D9A8',

  // Status
  verified: '#0B5ED7',
  verifiedSoft: '#E7F1FF',
  success: '#138808',
  successSoft: '#E8F5E9',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  warning: '#B45309',
  warningSoft: '#FEF3C7',

  white: '#FFFFFF',
};

// ═══════════════════════════════════════════
// TYPE CONFIG — with official labels
// ═══════════════════════════════════════════
const TYPE_CONFIG = {
  bull: { icon: 'trending-up', label: 'BULLISH', color: '#138808', bg: '#E8F5E9' },
  bear: { icon: 'trending-down', label: 'BEARISH', color: '#B91C1C', bg: '#FEE2E2' },
  alert: { icon: 'alert-circle', label: 'ALERT', color: '#B45309', bg: '#FEF3C7' },
  tip: { icon: 'lightbulb-on', label: 'TIP', color: '#0B5ED7', bg: '#E7F1FF' },
  ipo: { icon: 'rocket-launch', label: 'IPO', color: '#6D28D9', bg: '#EDE9FE' },
  earnings: { icon: 'chart-bar', label: 'RESULTS', color: '#B45309', bg: '#FEF3C7' },
  '1': { icon: 'trending-up', label: 'BULLISH', color: '#138808', bg: '#E8F5E9' },
  '2': { icon: 'trending-down', label: 'BEARISH', color: '#B91C1C', bg: '#FEE2E2' },
  '3': { icon: 'alert-circle', label: 'ALERT', color: '#B45309', bg: '#FEF3C7' },
  '4': { icon: 'lightbulb-on', label: 'TIP', color: '#0B5ED7', bg: '#E7F1FF' },
  '5': { icon: 'rocket-launch', label: 'IPO', color: '#6D28D9', bg: '#EDE9FE' },
  '6': { icon: 'chart-bar', label: 'RESULTS', color: '#B45309', bg: '#FEF3C7' },
};

const PRIORITY_CONFIG = {
  '1': { label: 'HIGH', color: '#B91C1C', bg: '#FEE2E2' },
  '2': { label: 'NORMAL', color: '#0B5ED7', bg: '#E7F1FF' },
  '3': { label: 'LOW', color: '#5A6B7B', bg: '#EDF2F7' },
};

// ═══════════════════════════════════════════
// OFFICIAL PAGE DIVIDER
// ═══════════════════════════════════════════
const PageDivider = ({ label, icon = 'rhombus-medium' }) => (
  <View style={styles.pageDivider}>
    <View style={styles.pageDividerLine} />
    {label && (
      <View style={styles.pageDividerLabel}>
        <MaterialCommunityIcons name={icon} size={8} color={C.gold} />
        <Text style={styles.pageDividerText}>{label}</Text>
        <MaterialCommunityIcons name={icon} size={8} color={C.gold} />
      </View>
    )}
    <View style={styles.pageDividerLine} />
  </View>
);

// ═══════════════════════════════════════════
// SECTION HEADER — Official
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

export default function AnnouncementScreen({ navigation }) {
  const { getAnnouncements } = useAuth();
  const insets = useSafeAreaInsets();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // ═══════════════════════════════════════════
  // ANIMATIONS
  // ═══════════════════════════════════════════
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

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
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

  // ═══════════════════════════════════════════
  // FETCH ANNOUNCEMENTS
  // ═══════════════════════════════════════════
  const fetchAnnouncements = async () => {
    try {
      const result = await getAnnouncements();
      if (result.success) {
        setAnnouncements(result.announcements || []);
      } else {
        setAnnouncements([]);
      }
    } catch (error) {
      console.log('❌ Announcements fetch error:', error);
      setAnnouncements([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAnnouncements();
  };

  // ═══════════════════════════════════════════
  // FILTERS
  // ═══════════════════════════════════════════
  const filters = [
    { key: 'all', label: 'All', icon: 'view-grid' },
    { key: '1', label: 'Bullish', icon: 'trending-up' },
    { key: '2', label: 'Bearish', icon: 'trending-down' },
    { key: '3', label: 'Alert', icon: 'alert-circle' },
    { key: '4', label: 'Tip', icon: 'lightbulb-on' },
    { key: '5', label: 'IPO', icon: 'rocket-launch' },
    { key: '6', label: 'Results', icon: 'chart-bar' },
  ];

  const filteredAnnouncements =
    selectedFilter === 'all'
      ? announcements
      : announcements.filter((a) => String(a.type) === selectedFilter);

  // ═══════════════════════════════════════════
  // RENDER ANNOUNCEMENT CARD — Official Style
  // ═══════════════════════════════════════════
  const renderAnnouncement = (item, index) => {
    const typeConfig = TYPE_CONFIG[item.type] || TYPE_CONFIG.alert;
    const priorityConfig = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG['2'];

    return (
      <Animated.View
        key={item.announcement_id || item.id || index}
        style={[
          styles.cardWrap,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.card}
          onPress={() => console.log('Announcement tapped:', item)}
        >
          {/* Left accent bar (colored by type) */}
          <View
            style={[
              styles.cardLeftBar,
              { backgroundColor: typeConfig.color },
            ]}
          />

          {/* Serial Number Badge (top right) */}
          <View style={styles.cardSerial}>
            <Text style={styles.cardSerialText}>
              {String(index + 1).padStart(2, '0')}
            </Text>
          </View>

          {/* Header row */}
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              {/* Icon box (official square) */}
              <View
                style={[
                  styles.cardIconBox,
                  { backgroundColor: typeConfig.bg },
                ]}
              >
                <MaterialCommunityIcons
                  name={typeConfig.icon}
                  size={20}
                  color={typeConfig.color}
                />
              </View>

              {/* Chips */}
              <View style={styles.cardChipsWrap}>
                <View
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: typeConfig.bg,
                      borderColor: typeConfig.color + '40',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.typeChipDot,
                      { backgroundColor: typeConfig.color },
                    ]}
                  />
                  <Text
                    style={[
                      styles.typeChipText,
                      { color: typeConfig.color },
                    ]}
                  >
                    {typeConfig.label}
                  </Text>
                </View>

                {item.priority && (
                  <View
                    style={[
                      styles.priorityChip,
                      {
                        backgroundColor: priorityConfig.bg,
                        borderColor: priorityConfig.color + '40',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityChipText,
                        { color: priorityConfig.color },
                      ]}
                    >
                      {priorityConfig.label}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Time badge */}
            <View style={styles.timeBadge}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={10}
                color={C.textMuted}
              />
              <Text style={styles.timeText}>
                {item.created_at
                  ? new Date(item.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Now'}
              </Text>
            </View>
          </View>

          {/* Title */}
          {item.title && (
            <View style={styles.cardTitleRow}>
              <View
                style={[
                  styles.cardTitleBar,
                  { backgroundColor: typeConfig.color },
                ]}
              />
              <Text style={styles.cardTitle} numberOfLines={2}>
                {item.title}
              </Text>
            </View>
          )}

          {/* ✅ IMAGE (if img_url exists) */}
          {item.img_url ? (
            <View style={styles.cardImageWrap}>
              <Image
                source={{ uri: item.img_url }}
                style={styles.cardImage}
                resizeMode="cover"
                onError={(e) =>
                  console.log(
                    '❌ Announcement image error:',
                    item.img_url,
                    e?.nativeEvent?.error
                  )
                }
              />
              {/* Image overlay badge */}
              <View style={styles.cardImageBadge}>
                <MaterialCommunityIcons
                  name="image-outline"
                  size={9}
                  color={C.white}
                />
                <Text style={styles.cardImageBadgeText}>NOTICE</Text>
              </View>
            </View>
          ) : null}

          {/* Message text */}
          <Text style={styles.cardText} numberOfLines={5}>
            {item.text}
          </Text>

          {/* Date footer */}
          {item.start_date && (
            <View style={styles.cardFooter}>
              <MaterialCommunityIcons
                name="calendar-range"
                size={11}
                color={C.textMuted}
              />
              <Text style={styles.cardFooterText}>
                {new Date(item.start_date).toLocaleDateString([], {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
                {item.end_date
                  ? `  →  ${new Date(item.end_date).toLocaleDateString([], {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}`
                  : ''}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // ═══════════════════════════════════════════
  // MAIN RENDER
  // ═══════════════════════════════════════════
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.navyDark} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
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
        {/* ═══════════ TRICOLOR STRIPE ═══════════ */}
        <View style={styles.bannerStripe}>
          <View style={[styles.stripe, { backgroundColor: C.saffron }]} />
          <View style={[styles.stripe, { backgroundColor: C.white }]} />
          <View style={[styles.stripe, { backgroundColor: C.green }]} />
        </View>

        {/* ═══════════ OFFICIAL HEADER ═══════════ */}
        <View style={styles.headerBar}>
          <View style={styles.headerRow}>
            {/* Back button */}
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={20}
                color={C.white}
              />
            </TouchableOpacity>

            {/* Center Title */}
            <View style={styles.headerCenter}>
              <View style={styles.headerTitleRow}>
                <MaterialCommunityIcons
                  name="bullhorn-variant"
                  size={15}
                  color={C.gold}
                />
                <Text style={styles.headerTitle}>
                  OFFICIAL ANNOUNCEMENTS
                </Text>
              </View>
              <Text style={styles.headerSub}>
                Market Connect • Verified Updates
              </Text>
            </View>

            {/* Live pill */}
            <View style={styles.headerLivePill}>
              <Animated.View
                style={[styles.headerLiveDot, { opacity: pulseAnim }]}
              />
              <Text style={styles.headerLiveText}>LIVE</Text>
            </View>
          </View>
        </View>

        {/* ═══════════ FILTER CHIPS ═══════════ */}
        <View style={styles.filtersWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {filters.map((f) => {
              const isActive = selectedFilter === f.key;
              const count =
                f.key === 'all'
                  ? announcements.length
                  : announcements.filter((a) => String(a.type) === f.key).length;

              return (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    styles.filterPill,
                    isActive && styles.filterPillActive,
                  ]}
                  onPress={() => setSelectedFilter(f.key)}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons
                    name={f.icon}
                    size={12}
                    color={isActive ? C.white : C.navy}
                  />
                  <Text
                    style={[
                      styles.filterPillText,
                      isActive && styles.filterPillTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                  {count > 0 && (
                    <View
                      style={[
                        styles.filterCountBadge,
                        isActive && styles.filterCountBadgeActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterCountText,
                          isActive && styles.filterCountTextActive,
                        ]}
                      >
                        {count}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ═══════════ RESULTS HEADER ═══════════ */}
        <View style={styles.resultsSectionHeader}>
          <SectionHeader
            label={
              selectedFilter === 'all'
                ? 'ALL OFFICIAL UPDATES'
                : `${filters
                    .find((f) => f.key === selectedFilter)
                    ?.label.toUpperCase()} UPDATES`
            }
            icon="file-document-multiple-outline"
          />
          <View style={styles.resultsCount}>
            <Text style={styles.resultsCountText}>
              {filteredAnnouncements.length}{' '}
              {filteredAnnouncements.length === 1 ? 'RECORD' : 'RECORDS'}
            </Text>
          </View>
        </View>

        {/* ═══════════ LIST ═══════════ */}
        <View style={styles.listWrap}>
          {loading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={C.navy} />
              <Text style={styles.loaderText}>Loading official records...</Text>
            </View>
          ) : filteredAnnouncements.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconBox}>
                <MaterialCommunityIcons
                  name="bullhorn-outline"
                  size={48}
                  color={C.textMuted}
                />
              </View>
              <Text style={styles.emptyTitle}>No Announcements</Text>
              <Text style={styles.emptySub}>
                {selectedFilter === 'all'
                  ? 'Announcements will appear here when posted'
                  : `No ${filters.find((f) => f.key === selectedFilter)?.label} announcements`}
              </Text>
            </View>
          ) : (
            filteredAnnouncements.map((item, idx) =>
              renderAnnouncement(item, idx)
            )
          )}
        </View>

        {/* ═══════════ FOOTER NOTE ═══════════ */}
        <PageDivider label="Official Notice" icon="information-outline" />

        <View style={styles.footerNote}>
          <MaterialCommunityIcons
            name="shield-check-outline"
            size={13}
            color={C.green}
          />
          <Text style={styles.footerNoteText}>
            All announcements are issued by Market Connect authorities. Data is
            dynamically loaded from official records.
          </Text>
        </View>

        {/* ═══════════ FOOTER ═══════════ */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            MARKET CONNECT • OFFICIAL ANNOUNCEMENTS
          </Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════
// STYLES — OFFICIAL / GOVERNMENT
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  // ══════ TRICOLOR STRIPE ══════
  bannerStripe: {
    flexDirection: 'row',
    height: 4,
    backgroundColor: C.surface,
  },
  stripe: { flex: 1 },

  // ══════ OFFICIAL HEADER ══════
  headerBar: {
    backgroundColor: C.navyDark,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  headerCenter: { flex: 1 },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontSize: 12.5,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 1.4,
  },
  headerSub: {
    fontSize: 9.5,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
    marginTop: 3,
    letterSpacing: 0.3,
  },
  headerLivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(34,197,94,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.4)',
  },
  headerLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.greenBright,
  },
  headerLiveText: {
    fontSize: 8.5,
    color: C.greenBright,
    fontWeight: '900',
    letterSpacing: 1,
  },

  // ══════ FILTERS ══════
  filtersWrap: {
    backgroundColor: C.surface,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  filtersRow: {
    paddingHorizontal: 14,
    gap: 6,
  },
  filterPill: {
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
  filterPillActive: {
    backgroundColor: C.navy,
    borderColor: C.navy,
  },
  filterPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: C.navy,
    letterSpacing: 0.3,
  },
  filterPillTextActive: {
    color: C.white,
  },
  filterCountBadge: {
    minWidth: 16,
    height: 16,
    borderRadius: 3,
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginLeft: 2,
    borderWidth: 1,
    borderColor: C.border,
  },
  filterCountBadgeActive: {
    backgroundColor: C.gold,
    borderColor: C.gold,
  },
  filterCountText: {
    fontSize: 8.5,
    color: C.navy,
    fontWeight: '900',
  },
  filterCountTextActive: {
    color: C.navyDark,
  },

  // ══════ RESULTS HEADER ══════
  resultsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 4,
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flex: 1,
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
  resultsCount: {
    backgroundColor: C.navy,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
  },
  resultsCountText: {
    fontSize: 9,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // ══════ PAGE DIVIDER ══════
  pageDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginTop: 18,
    marginBottom: 6,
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

  // ══════ LIST WRAP ══════
  listWrap: {
    paddingHorizontal: 12,
    paddingTop: 8,
  },

  // ══════ CARD — OFFICIAL ══════
  cardWrap: {
    marginBottom: 10,
  },
  card: {
    backgroundColor: C.surface,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.border,
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 14,
    paddingLeft: 18,
    overflow: 'hidden',
    position: 'relative',
  },

  // Left color accent bar
  cardLeftBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 3,
  },

  // Serial number badge (top-right)
  cardSerial: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: C.navy,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderBottomLeftRadius: 4,
    borderTopRightRadius: 3,
  },
  cardSerialText: {
    fontSize: 8.5,
    color: C.gold,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 10,
    gap: 8,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },

  // Official icon box (square, not circle)
  cardIconBox: {
    width: 40,
    height: 40,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },

  cardChipsWrap: {
    flex: 1,
    gap: 5,
  },

  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 3,
    borderWidth: 1,
  },
  typeChipDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  typeChipText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  priorityChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
  },
  priorityChipText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
  },

  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.surfaceMuted,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.border,
  },
  timeText: {
    fontSize: 9,
    color: C.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Card title with left color bar
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cardTitleBar: {
    width: 3,
    height: 14,
    borderRadius: 1,
  },
  cardTitle: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '900',
    color: C.navy,
    lineHeight: 19,
    letterSpacing: -0.1,
  },

  // ✅ CARD IMAGE
  cardImageWrap: {
    position: 'relative',
    marginTop: 2,
    marginBottom: 10,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surfaceMuted,
  },
  cardImage: {
    width: '100%',
    height: 170,
    backgroundColor: C.surfaceMuted,
  },
  cardImageBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(0,31,63,0.85)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.gold,
  },
  cardImageBadgeText: {
    fontSize: 8,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  cardText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: C.textPrimary,
    lineHeight: 18.5,
    letterSpacing: 0.1,
    textAlign: 'justify',
  },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.surfaceMuted,
    borderStyle: 'dashed',
  },
  cardFooterText: {
    fontSize: 10,
    color: C.textMuted,
    fontWeight: '600',
    letterSpacing: 0.2,
  },

  // ══════ LOADER & EMPTY ══════
  loaderWrap: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 14,
    color: C.textSecondary,
    fontWeight: '600',
    fontSize: 12,
    letterSpacing: 0.3,
  },
  emptyWrap: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyIconBox: {
    width: 100,
    height: 100,
    borderRadius: 4,
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: C.border,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    marginTop: 18,
    letterSpacing: 1.3,
  },
  emptySub: {
    fontSize: 12,
    color: C.textSecondary,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 30,
    lineHeight: 18,
  },

  // ══════ FOOTER NOTE ══════
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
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

  // ══════ FOOTER ══════
  footer: {
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 24,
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
    letterSpacing: 0.3,
  },
});
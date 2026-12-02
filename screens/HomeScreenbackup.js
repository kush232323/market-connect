import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons, Feather } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// ═══════════════════════════════════════════
// 🎨 PRO MAX PREMIUM PALETTE
// ═══════════════════════════════════════════
const NAVY = '#0A2540';
const DEEP_NAVY = '#031B44';
const ROYAL_BLUE = '#2563EB';
const LIGHT_BLUE = '#EFF6FF';
const TEAL = '#0D9488';
const MINT = '#D1FAE5';
const GOLD = '#D4AF37';
const LIGHT_GOLD = '#FEF3C7';
const WHITE = '#FFFFFF';
const BG = '#F8FAFC';
const GRAY = '#64748B';
const LIGHT_GRAY = '#E2E8F0';
const SUCCESS = '#10B981';
const RED = '#EF4444';
const PURPLE = '#8B5CF6';

// ═══════════════════════════════════════════
// 📌 HARDCODED DATA
// ═══════════════════════════════════════════
const USER_DATA = {
  name: 'Gitanjali Kumari',
  role: 'Role Processtor',
  empId: 'D0021',
  empCode: 'EMP-KST-0049',
  branch: 'RT0015',
  avatar:
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop',
};

const CLIENTS = [
  {
    id: 1,
    name: 'Amit Sharma',
    status: 'Active',
    brokerage: '₹1,200',
    assets: '₹3.5L',
    mt: '1.5x Margin',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
  },
  {
    id: 2,
    name: 'Priya Patel',
    status: 'Active',
    brokerage: '₹1,200',
    assets: '₹3.5L',
    mt: '1.5x Margin',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
  },
];

export default function HomeScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // ═══════════════════════════════════════════
  // 👤 HEADER (Only Greeting - No Logo/Search/Notif)
  // ═══════════════════════════════════════════
  const Header = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.greetingText}>Good Morning,</Text>
      <Text style={styles.userNameText}>{USER_DATA.name}</Text>
    </View>
  );

  // ═══════════════════════════════════════════
  // 👤 PROFILE CARD
  // ═══════════════════════════════════════════
  const ProfileCard = () => (
    <View style={styles.profileCardWrapper}>
      <LinearGradient
        colors={[WHITE, '#F8FAFC']}
        style={styles.profileCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.cardBorderAccent} />

        <View style={styles.profileTopRow}>
          <View style={styles.avatarSection}>
            <LinearGradient
              colors={[ROYAL_BLUE, TEAL]}
              style={styles.avatarRing}
            >
              <Image source={{ uri: USER_DATA.avatar }} style={styles.avatarImage} />
            </LinearGradient>
            <View style={styles.onlineDot} />
          </View>
          <View style={styles.nameSection}>
            <Text style={styles.empName}>{USER_DATA.name}</Text>
            <Text style={styles.empRole}>{USER_DATA.role}</Text>
          </View>
          <TouchableOpacity style={styles.profileArrow}>
            <Feather name="chevron-right" size={20} color={ROYAL_BLUE} />
          </TouchableOpacity>
        </View>

        <View style={styles.badgesRow}>
          <View style={styles.badge}>
            <View style={styles.badgeIconBg}>
              <MaterialCommunityIcons
                name="badge-account-outline"
                size={12}
                color={ROYAL_BLUE}
              />
            </View>
            <View>
              <Text style={styles.badgeLabel}>EMP ID</Text>
              <Text style={styles.badgeValue}>{USER_DATA.empId}</Text>
            </View>
          </View>
          <View style={styles.badge}>
            <View style={styles.badgeIconBg}>
              <MaterialCommunityIcons name="identifier" size={12} color={TEAL} />
            </View>
            <View>
              <Text style={styles.badgeLabel}>EMP CODE</Text>
              <Text style={styles.badgeValue}>{USER_DATA.empCode}</Text>
            </View>
          </View>
          <View style={styles.badge}>
            <View style={styles.badgeIconBg}>
              <MaterialCommunityIcons
                name="office-building"
                size={12}
                color={GOLD}
              />
            </View>
            <View>
              <Text style={styles.badgeLabel}>BRANCH</Text>
              <Text style={styles.badgeValue}>{USER_DATA.branch}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  // ═══════════════════════════════════════════
  // 📈 DASHBOARD OVERVIEW
  // ═══════════════════════════════════════════
  const DashboardOverview = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>DASHBOARD OVERVIEW</Text>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      <View style={styles.overviewRow}>
        <Animated.View
          style={[styles.overviewCard, { transform: [{ scale: pulseAnim }] }]}
        >
          <View style={styles.progressRing}>
            <View style={styles.progressRingInner}>
              <Text style={styles.progressValue}>95%</Text>
            </View>
          </View>
          <Text style={styles.overviewLabel}>Attendance</Text>
        </Animated.View>

        <View style={styles.overviewCard}>
          <LinearGradient
            colors={[MINT, '#A7F3D0']}
            style={styles.overviewIconBg}
          >
            <Feather name="check-circle" size={28} color={SUCCESS} />
          </LinearGradient>
          <Text style={styles.overviewLabel}>Salary Paid</Text>
          <Text style={styles.overviewSub}>Last Payout</Text>
        </View>

        <View style={styles.overviewCard}>
          <LinearGradient
            colors={[LIGHT_BLUE, '#DBEAFE']}
            style={styles.overviewIconBg}
          >
            <MaterialCommunityIcons
              name="file-document"
              size={28}
              color={ROYAL_BLUE}
            />
          </LinearGradient>
          <Text style={styles.overviewLabel}>Documents</Text>
          <Text style={styles.overviewSub}>5/6 Submitted</Text>
        </View>
      </View>

      <View style={styles.financePanel}>
        <LinearGradient
          colors={['#0A2540', '#031B44']}
          style={styles.financePanelGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.financeHeader}>
            <Text style={styles.financeTitleLight}>
              Client & Financial Summary
            </Text>
            <Feather name="chevron-right" size={20} color={GOLD} />
          </View>
          <View style={styles.financeGrid}>
            <View style={styles.financeItem}>
              <Text style={styles.financeLabelLight}>Client Details</Text>
              <Text style={styles.financeValueLight}>Active</Text>
            </View>
            <View style={styles.financeItem}>
              <Text style={styles.financeLabelLight}>Brokerage</Text>
              <Text style={styles.financeValueLight}>2.5%</Text>
            </View>
            <View style={styles.financeItem}>
              <Text style={styles.financeLabelLight}>Assets & MF</Text>
              <Text style={styles.financeValueLight}>12 Funds</Text>
            </View>
            <View style={styles.financeItem}>
              <Text style={styles.financeLabelLight}>MT / Margin</Text>
              <Text style={styles.financeValueLight}>Enabled</Text>
            </View>
          </View>
        </LinearGradient>
      </View>
    </View>
  );

  // ═══════════════════════════════════════════
  // 🎯 WORK PUNCH TRACKER
  // ═══════════════════════════════════════════
  const WorkPunchSection = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>WORK PUNCH</Text>
        <View style={styles.liveBadgeGold}>
          <View style={styles.liveDotGold} />
          <Text style={styles.liveTextGold}>ACTIVE</Text>
        </View>
      </View>

      <View style={styles.trackerContainer}>
        <LinearGradient
          colors={[ROYAL_BLUE, GOLD, TEAL]}
          style={styles.trackerLine}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />

        <View style={styles.trackerStep}>
          <View
            style={[
              styles.trackerDot,
              { backgroundColor: SUCCESS, shadowColor: SUCCESS },
            ]}
          />
          <View style={styles.trackerContent}>
            <View style={styles.trackerHeader}>
              <Text style={styles.trackerTitle}>Account Case Punch</Text>
              <Text style={styles.trackerTime}>09:00 AM</Text>
            </View>
            <Text style={styles.trackerSub}>Start your day</Text>
            <TouchableOpacity
              style={[styles.trackerBtn, { backgroundColor: ROYAL_BLUE }]}
            >
              <Text style={styles.trackerBtnText}>Start Day</Text>
              <Feather name="arrow-right" size={14} color={WHITE} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.trackerStep}>
          <View
            style={[
              styles.trackerDot,
              { backgroundColor: GOLD, shadowColor: GOLD },
            ]}
          />
          <View style={styles.trackerContent}>
            <View style={styles.trackerHeader}>
              <Text style={styles.trackerTitle}>Quick Case Punch</Text>
              <Text style={styles.trackerTime}>01:00 PM</Text>
            </View>
            <Text style={styles.trackerSub}>Quick break</Text>
            <TouchableOpacity
              style={[styles.trackerBtn, { backgroundColor: GOLD }]}
            >
              <Text style={[styles.trackerBtnText, { color: NAVY }]}>
                Actions
              </Text>
              <Feather name="arrow-right" size={14} color={NAVY} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.trackerStep}>
          <View
            style={[
              styles.trackerDot,
              { backgroundColor: TEAL, shadowColor: TEAL },
            ]}
          />
          <View style={styles.trackerContent}>
            <View style={styles.trackerHeader}>
              <Text style={styles.trackerTitle}>Final Work Punch</Text>
              <Text style={styles.trackerTime}>06:00 PM</Text>
            </View>
            <Text style={styles.trackerSub}>End of day</Text>
            <TouchableOpacity
              style={[styles.trackerBtn, { backgroundColor: TEAL }]}
            >
              <Text style={styles.trackerBtnText}>End Day</Text>
              <Feather name="arrow-right" size={14} color={WHITE} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  // ═══════════════════════════════════════════
  // 👑 PROMOTIONAL BANNER
  // ═══════════════════════════════════════════
  const PromotionalBanner = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>PROMOTIONAL BANNER</Text>
        <View style={styles.liveBadgeGold}>
          <View style={styles.liveDotGold} />
          <Text style={styles.liveTextGold}>PREMIUM</Text>
        </View>
      </View>

      <TouchableOpacity activeOpacity={0.95} style={styles.promoCard}>
        <LinearGradient
          colors={['#031b44', '#0a2a5c', '#031b44']}
          style={styles.promoGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.promoGlow1} pointerEvents="none" />
          <View style={styles.promoGlow2} pointerEvents="none" />
          <View style={styles.promoLine1} pointerEvents="none" />

          <View style={[styles.promoSparkle, { top: 12, left: 18 }]}>
            <MaterialCommunityIcons
              name="star-four-points"
              size={9}
              color={GOLD}
            />
          </View>
          <View style={[styles.promoSparkle, { bottom: 14, right: 24 }]}>
            <MaterialCommunityIcons
              name="star-four-points"
              size={7}
              color={GOLD}
            />
          </View>

          <View style={styles.promoTopRow}>
            <View style={styles.promoBadge}>
              <MaterialCommunityIcons name="crown" size={10} color={GOLD} />
              <Text style={styles.promoBadgeText}>PREMIUM</Text>
            </View>

            <View style={styles.promoShine}>
              <MaterialCommunityIcons
                name="diamond-stone"
                size={12}
                color={GOLD}
              />
            </View>
          </View>

          <View style={styles.promoTitleWrap}>
            <Text style={styles.promoTitle}>PROMOTIONAL</Text>
            <View style={styles.promoTitleRow}>
              <View style={styles.promoTitleLine} />
              <Text style={styles.promoTitleAccent}>BANNER</Text>
              <View style={styles.promoTitleLine} />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  // ═══════════════════════════════════════════
  // 💼 CLIENT SECTION
  // ═══════════════════════════════════════════
  const ClientSection = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>CLIENT PORTFOLIO</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>
            View All <Feather name="arrow-right" size={12} />
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 20 }}
      >
        {CLIENTS.map((client) => (
          <View key={client.id} style={styles.clientCard}>
            <View style={styles.clientHeader}>
              <LinearGradient
                colors={[ROYAL_BLUE, TEAL]}
                style={styles.clientAvatarRing}
              >
                <Image
                  source={{ uri: client.avatar }}
                  style={styles.clientAvatar}
                />
              </LinearGradient>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.clientName}>{client.name}</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeText}>{client.status}</Text>
                <Feather name="chevron-right" size={12} color={SUCCESS} />
              </View>
            </View>
            <View style={styles.clientStatsRow}>
              <View style={styles.clientStat}>
                <Text style={styles.clientStatLabel}>Brokerage</Text>
                <Text style={styles.clientStatValue}>{client.brokerage}</Text>
              </View>
              <View style={styles.clientStat}>
                <Text style={styles.clientStatLabel}>Assets</Text>
                <Text style={styles.clientStatValue}>{client.assets}</Text>
              </View>
              <View style={styles.clientStat}>
                <Text style={styles.clientStatLabel}>MT</Text>
                <Text style={styles.clientStatValue}>{client.mt}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      <View style={styles.orb1} pointerEvents="none" />
      <View style={styles.orb2} pointerEvents="none" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <Header />
        <ProfileCard />
        <DashboardOverview />
        <WorkPunchSection />
        <PromotionalBanner />
        <ClientSection />
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════
// 🎨 STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, marginBottom:80, marginHorizontal:-10, },

  orb1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: ROYAL_BLUE,
    opacity: 0.05,
  },
  orb2: {
    position: 'absolute',
    bottom: 100,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: TEAL,
    opacity: 0.04,
  },

  // --- HEADER ---
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    backgroundColor: BG,
  },
  greetingText: { fontSize: 14, color: GRAY, fontWeight: '500' },
  userNameText: {
    fontSize: 24,
    fontWeight: '900',
    color: NAVY,
    marginTop: 2,
    letterSpacing: -0.5,
  },

  // --- PROFILE CARD ---
  profileCardWrapper: { paddingHorizontal: 20, marginBottom: 24 },
  profileCardGradient: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: LIGHT_GRAY,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  cardBorderAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: GOLD,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  avatarSection: { position: 'relative' },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: WHITE,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: SUCCESS,
    borderWidth: 2.5,
    borderColor: WHITE,
  },
  nameSection: { flex: 1, marginLeft: 14 },
  empName: {
    fontSize: 18,
    fontWeight: '800',
    color: NAVY,
    letterSpacing: -0.2,
  },
  empRole: {
    fontSize: 12,
    color: GRAY,
    fontWeight: '600',
    marginTop: 2,
  },
  profileArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: LIGHT_BLUE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  badge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: LIGHT_GRAY,
    borderRadius: 10,
    padding: 8,
    gap: 8,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  badgeIconBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: LIGHT_BLUE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeLabel: {
    fontSize: 8,
    color: GRAY,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  badgeValue: { fontSize: 10, color: NAVY, fontWeight: '800' },

  // --- SECTIONS ---
  sectionContainer: { paddingHorizontal: 20, marginBottom: 24 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: NAVY,
    letterSpacing: 0.5,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: SUCCESS,
  },
  liveText: { fontSize: 9, fontWeight: '900', color: SUCCESS },
  liveBadgeGold: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LIGHT_GOLD,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  liveDotGold: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GOLD,
  },
  liveTextGold: { fontSize: 9, fontWeight: '900', color: '#B45309' },

  // --- DASHBOARD ---
  overviewRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  overviewCard: {
    flex: 1,
    backgroundColor: WHITE,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: LIGHT_GRAY,
    height: 110,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  progressRing: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 6,
    borderColor: ROYAL_BLUE,
    borderRightColor: LIGHT_GRAY,
    borderBottomColor: LIGHT_GRAY,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '-45deg' }],
  },
  progressRingInner: { transform: [{ rotate: '45deg' }] },
  progressValue: { fontSize: 13, fontWeight: '900', color: NAVY },
  overviewIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  overviewLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: NAVY,
    marginTop: 4,
  },
  overviewSub: {
    fontSize: 8,
    color: GRAY,
    marginTop: 2,
    fontWeight: '600',
  },

  financePanel: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  financePanelGradient: { padding: 18 },
  financeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  financeTitleLight: { fontSize: 15, fontWeight: '800', color: WHITE },
  financeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  financeItem: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  financeLabelLight: { fontSize: 10, color: '#94A3B8', fontWeight: '600' },
  financeValueLight: {
    fontSize: 13,
    fontWeight: '800',
    color: WHITE,
    marginTop: 4,
  },

  // --- WORK PUNCH ---
  trackerContainer: { marginBottom: 4, position: 'relative' },
  trackerLine: {
    position: 'absolute',
    left: 15,
    top: 10,
    bottom: 10,
    width: 2,
    borderRadius: 1,
  },
  trackerStep: { flexDirection: 'row', marginBottom: 0 },
  trackerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginTop: 6,
    marginRight: 14,
    zIndex: 2,
    borderWidth: 3,
    borderColor: WHITE,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  trackerContent: {
    flex: 1,
    backgroundColor: WHITE,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: LIGHT_GRAY,
    marginBottom: 18,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  trackerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  trackerTitle: { fontSize: 14, fontWeight: '800', color: NAVY },
  trackerTime: { fontSize: 11, color: GRAY, fontWeight: '600' },
  trackerSub: { fontSize: 11, color: GRAY, marginBottom: 12 },
  trackerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
    gap: 6,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  trackerBtnText: { fontSize: 11, fontWeight: '800', color: WHITE },

  // --- PROMO BANNER ---
  promoCard: {
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: GOLD + '50',
  },
  promoGradient: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    position: 'relative',
    overflow: 'hidden',
    minHeight: 100,
  },
  promoGlow1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: GOLD,
    opacity: 0.14,
  },
  promoGlow2: {
    position: 'absolute',
    bottom: -70,
    left: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: ROYAL_BLUE,
    opacity: 0.1,
  },
  promoLine1: {
    position: 'absolute',
    top: 40,
    left: -20,
    width: 110,
    height: 1,
    backgroundColor: GOLD,
    opacity: 0.2,
    transform: [{ rotate: '-25deg' }],
  },
  promoSparkle: { position: 'absolute' },
  promoTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    zIndex: 2,
  },
  promoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 14,
    backgroundColor: GOLD + '20',
    borderWidth: 1,
    borderColor: GOLD + '60',
  },
  promoBadgeText: {
    fontSize: 8,
    fontWeight: '900',
    color: GOLD,
    letterSpacing: 1.2,
  },
  promoShine: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: GOLD + '15',
    borderWidth: 1,
    borderColor: GOLD + '40',
    justifyContent: 'center',
    alignItems: 'center',
  },
  promoTitleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    marginTop: 2,
  },
  promoTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: WHITE,
    letterSpacing: 4,
    textAlign: 'center',
    textShadowColor: GOLD + 'AA',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  promoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
    paddingHorizontal: 30,
  },
  promoTitleLine: {
    flex: 1,
    height: 1,
    backgroundColor: GOLD,
    opacity: 0.5,
  },
  promoTitleAccent: {
    fontSize: 18,
    fontWeight: '900',
    color: GOLD,
    letterSpacing: 6,
    textAlign: 'center',
    textShadowColor: GOLD,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },

  // --- CLIENT SECTION ---
  viewAllText: { fontSize: 11, color: ROYAL_BLUE, fontWeight: '700' },
  clientCard: {
    width: width * 0.85,
    backgroundColor: WHITE,
    borderRadius: 20,
    padding: 18,
    marginRight: 16,
    borderWidth: 1,
    borderColor: LIGHT_GRAY,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  clientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  clientAvatarRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  clientAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: WHITE,
  },
  clientName: { fontSize: 15, fontWeight: '800', color: NAVY },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: MINT,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  activeText: { fontSize: 10, fontWeight: '800', color: SUCCESS },
  clientStatsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  clientStat: { alignItems: 'center', flex: 1 },
  clientStatLabel: {
    fontSize: 10,
    color: GRAY,
    marginBottom: 6,
    fontWeight: '600',
  },
  clientStatValue: { fontSize: 14, fontWeight: '900', color: NAVY },
});
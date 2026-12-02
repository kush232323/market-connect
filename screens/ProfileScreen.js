// screens/ProfileScreen.js — FULL UPDATED (Investor vs Other role-based)
// ✅ IMAGE FIX: All gallery/profile images normalized via buildImageUrl
// ✅ AVATAR RULE: avatar = profile_photo ONLY (gallery never becomes avatar)
// ✅ DOCUMENT FIX: Name + icon straight from backend (no hardcoded type map)
// ✅ DECLARATION FIX: declaration_text now shown in Overview tab
// ✅ INVESTOR: New "Investment" tab; Registration/Company/Office hidden for investor
// ✅ RUPEE ICON: dollar-sign replaced with currency-inr (₹) in InfoRow
import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Dimensions,
  Easing,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather, MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';

// ═══════════════════════════════════════════
// 🎨 PALETTE
// ═══════════════════════════════════════════
const C = {
  navy: '#0A2540',
  navyDark: '#001F3F',
  navyMid: '#0B4F8A',
  gold: '#C8A951',
  goldSoft: '#FBF3DD',
  goldBorder: '#E8D9A8',
  goldBright: '#FFD97A',
  goldDeep: '#A8893A',
  white: '#FFFFFF',
  bg: '#F8FAFC',
  gray: '#64748B',
  grayLight: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  textDark: '#1E293B',
  textMuted: '#64748B',
  textLight: '#94A3B8',
  success: '#138808',
  successSoft: '#E8F5E9',
  verified: '#0B5ED7',
  verifiedSoft: '#E7F1FF',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',
  purple: '#6D28D9',
  purpleSoft: '#EDE9FE',
  green: '#10B981',
  greenSoft: '#D1FAE5',
  blue: '#2563EB',
  blueSoft: '#EFF6FF',
  orange: '#F97316',
  orangeSoft: '#FFF7ED',
  pink: '#EC4899',
  pinkSoft: '#FCE7F3',
  teal: '#14B8A6',
  tealSoft: '#CCFBF1',
  saffron: '#FF9933',
};

// ✅ INVESTOR ROLE ID
const INVESTOR_ROLE_ID = 'ROLE001';

const { width: SCREEN_WIDTH_INIT } = Dimensions.get('window');
const isTablet = SCREEN_WIDTH_INIT >= 600;
const FALLBACK_IMAGE = 'https://via.placeholder.com/200x200/003366/FFFFFF?text=User';

const MC_ICONS = ['office-building', 'briefcase-account', 'shield-account', 'domain'];

const haptic = (style = 'light') => {
  if (Platform.OS === 'ios') {
    Haptics.impactAsync(
      style === 'heavy'
        ? Haptics.ImpactFeedbackStyle.Heavy
        : style === 'medium'
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light
    ).catch(() => {});
  }
};

const hasValue = (v) => {
  if (v === null || v === undefined) return false;
  if (typeof v === 'string' && v.trim() === '') return false;
  if (
    typeof v === 'string' &&
    (v.trim() === '0' || v.trim() === 'null' || v.trim() === 'undefined')
  )
    return false;
  if (typeof v === 'number' && v === 0) return false;
  return true;
};

// ═══════════════════════════════════════════
// 📄 DOC STATUS MAP
// ═══════════════════════════════════════════
const DOC_STATUS = {
  '1': { label: 'PENDING', color: C.amber, bg: C.amberSoft, icon: 'clock' },
  '2': { label: 'VERIFIED', color: C.white, bg: C.success, icon: 'check' },
  '3': { label: 'REJECTED', color: C.white, bg: C.danger, icon: 'x' },
  '4': { label: 'EXPIRED', color: C.white, bg: C.gray, icon: 'alert-circle' },
};

// ═══════════════════════════════════════════
// 📄 DOC NAME HELPER
// ═══════════════════════════════════════════
const cleanFileName = (raw) => {
  if (!hasValue(raw)) return null;
  const s = String(raw).trim();
  const looksLikeFile = /\.[a-z0-9]{2,5}$/i.test(s) || s.includes('_');
  if (!looksLikeFile) return s;
  return s
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const getDocDisplayName = (doc) => {
  const primary = doc?.document_type_name;
  const secondary = doc?.documents_name;

  if (hasValue(primary)) return cleanFileName(primary) || String(primary);
  if (hasValue(secondary)) return cleanFileName(secondary) || String(secondary);
  return 'Document';
};

// ═══════════════════════════════════════════
// 🌟 DISCOVER PREVIEW CARD
// ═══════════════════════════════════════════
const DiscoverPreviewCard = ({ profile, servicesList }) => {
  return (
    <View style={styles.proCard}>
      <View style={styles.proTop}>
        <View style={styles.proAvatarWrap}>
          <Image source={{ uri: profile.avatar }} style={styles.proAvatar} />
          {profile.verified && (
            <View style={styles.verifiedDot}>
              <MaterialCommunityIcons name="check" size={9} color={C.white} />
            </View>
          )}
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <View style={styles.nameRow}>
            <Text style={styles.proName} numberOfLines={1}>
              {profile.name}
            </Text>
            {profile.verified && (
              <MaterialCommunityIcons
                name="check-decagram"
                size={14}
                color={C.blue}
              />
            )}
          </View>
          {profile.role && (
            <Text style={styles.proCategory} numberOfLines={1}>
              {profile.role}
            </Text>
          )}
          <View style={styles.proMeta}>
            {profile.location && (
              <>
                <Feather name="map-pin" size={10} color={C.gray} />
                <Text style={styles.proMetaText} numberOfLines={1}>
                  {profile.location}
                </Text>
              </>
            )}
            {profile.rating && (
              <>
                <View style={styles.dot} />
                <MaterialCommunityIcons name="star" size={10} color={C.gold} />
                <Text style={styles.proMetaText}>{profile.rating}</Text>
              </>
            )}
            {profile.experience && (
              <>
                <View style={styles.dot} />
                <Feather name="award" size={10} color={C.gray} />
                <Text style={styles.proMetaText} numberOfLines={1}>
                  {profile.experience}
                </Text>
              </>
            )}
          </View>
        </View>
      </View>

      {(profile.about || profile.services) && (
        <Text style={styles.proDesc} numberOfLines={2}>
          {profile.about || profile.services}
        </Text>
      )}

      {profile.verified && (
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

      {servicesList.length > 0 && (
        <View style={styles.serviceTagsRow}>
          {servicesList.slice(0, 3).map((s, i) => (
            <View
              key={i}
              style={[
                styles.serviceTag,
                {
                  backgroundColor: s.bgColor,
                  borderColor: s.color + '50',
                },
              ]}
            >
              <Text style={[styles.serviceTagText, { color: s.color }]}>
                {s.label}
              </Text>
            </View>
          ))}
          {servicesList.length > 3 && (
            <View style={[styles.serviceTag, styles.serviceTagMore]}>
              <Text style={styles.serviceTagMoreText}>
                +{servicesList.length - 3}
              </Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.proActions}>
        <View style={styles.viewBtn}>
          <Text style={styles.viewBtnText}>VIEW PROFILE</Text>
        </View>
        <View style={[styles.connectBtn, { opacity: 0.5 }]}>
          <Feather name="user-plus" size={13} color={C.white} />
          <Text style={styles.connectBtnText}>CONNECT</Text>
        </View>
      </View>
    </View>
  );
};

// ═══════════════════════════════════════════
// 📄 DOCUMENTS TAB
// ═══════════════════════════════════════════
const DocumentsTabContent = ({ documents, onUploadPress }) => {
  const totalDocs = documents?.length || 0;
  const approvedDocs = documents?.filter((d) => d.status === '2').length || 0;
  const pendingDocs = documents?.filter((d) => d.status === '1').length || 0;
  const progressPct = totalDocs > 0 ? (approvedDocs / totalDocs) * 100 : 0;

  if (totalDocs === 0) {
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconCircle, { backgroundColor: C.verified }]}>
            <Feather name="file-text" size={14} color={C.white} />
          </View>
          <Text style={styles.sectionTitle}>My Documents</Text>
        </View>

        <TouchableOpacity
          style={styles.emptyDocBox}
          onPress={() => {
            haptic();
            onUploadPress();
          }}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons
            name="file-upload-outline"
            size={32}
            color={C.verified}
          />
          <Text style={styles.emptyDocTitle}>No documents uploaded</Text>
          <Text style={styles.emptyDocSub}>
            Upload your KYC & registration documents to get verified
          </Text>
          <View style={styles.emptyDocBtn}>
            <Feather name="upload" size={13} color={C.white} />
            <Text style={styles.emptyDocBtnText}>Upload Now</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionIconCircle, { backgroundColor: C.verified }]}>
          <Feather name="file-text" size={14} color={C.white} />
        </View>
        <Text style={styles.sectionTitle}>My Documents</Text>
      </View>

      <View style={styles.docProgressCard}>
        <View style={styles.docProgressHeader}>
          <View>
            <Text style={styles.docProgressTitle}>Verification Progress</Text>
            <Text style={styles.docProgressSub}>
              {approvedDocs} of {totalDocs} documents verified
            </Text>
          </View>
          <View style={styles.docProgressBadge}>
            <Text style={styles.docProgressBadgeText}>
              {Math.round(progressPct)}%
            </Text>
          </View>
        </View>

        <View style={styles.docProgressWrap}>
          <View style={styles.docProgressBg}>
            <View
              style={[
                styles.docProgressFill,
                {
                  width: `${progressPct}%`,
                  backgroundColor: progressPct === 100 ? C.success : C.gold,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.docStatsRow}>
          <View style={styles.docStatItem}>
            <View style={[styles.docStatDot, { backgroundColor: C.success }]} />
            <Text style={styles.docStatText}>{approvedDocs} Verified</Text>
          </View>
          <View style={styles.docStatItem}>
            <View style={[styles.docStatDot, { backgroundColor: C.amber }]} />
            <Text style={styles.docStatText}>{pendingDocs} Pending</Text>
          </View>
          <View style={styles.docStatItem}>
            <View style={[styles.docStatDot, { backgroundColor: C.danger }]} />
            <Text style={styles.docStatText}>
              {totalDocs - approvedDocs - pendingDocs} Other
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.docListTable}>
        {documents.map((doc, idx) => {
          const statusInfo = DOC_STATUS[doc.status] || DOC_STATUS['1'];
          const docName = getDocDisplayName(doc);

          return (
            <View
              key={doc.documents_id || idx}
              style={[
                styles.docItem,
                idx !== documents.length - 1 && styles.docItemBorder,
              ]}
            >
              <View
                style={[
                  styles.docItemIcon,
                  { backgroundColor: statusInfo.bg + '20' },
                ]}
              >
                <MaterialCommunityIcons
                  name="file-document"
                  size={18}
                  color={
                    statusInfo.color === C.white ? C.success : statusInfo.color
                  }
                />
              </View>

              <View style={styles.docItemInfo}>
                <Text style={styles.docItemName} numberOfLines={1}>
                  {docName}
                </Text>
                {hasValue(doc.create_at) ? (
                  <Text style={styles.docItemDate}>
                    Uploaded:{' '}
                    {new Date(doc.create_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Text>
                ) : null}
              </View>

              <View
                style={[
                  styles.docStatusBadge,
                  { backgroundColor: statusInfo.bg },
                ]}
              >
                <Feather
                  name={statusInfo.icon}
                  size={9}
                  color={statusInfo.color}
                />
                <Text
                  style={[styles.docStatusText, { color: statusInfo.color }]}
                >
                  {statusInfo.label}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <TouchableOpacity
        style={styles.addMoreDocsBtn}
        onPress={() => {
          haptic();
          onUploadPress();
        }}
        activeOpacity={0.8}
      >
        <Feather name="plus-circle" size={16} color={C.white} />
        <Text style={styles.addMoreDocsText}>Add More Documents</Text>
      </TouchableOpacity>
    </View>
  );
};

// ═══════════════════════════════════════════
// ✨ TAB BAR
// ═══════════════════════════════════════════
const ProfileTabs = ({ tabs, activeTab, onTabPress }) => {
  const scrollRef = useRef(null);

  useEffect(() => {
    const idx = tabs.findIndex((t) => t.id === activeTab);
    if (scrollRef.current && idx >= 0) {
      scrollRef.current.scrollTo({ x: idx * 100 - 40, animated: true });
    }
  }, [activeTab]);

  return (
    <View style={styles.tabsContainer}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsScrollContent}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const isMCIcon = MC_ICONS.includes(tab.icon);
          const iconColor = isActive ? C.white : C.navy;

          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => {
                haptic();
                onTabPress(tab.id);
              }}
              activeOpacity={0.7}
            >
              {isMCIcon ? (
                <MaterialCommunityIcons
                  name={tab.icon}
                  size={14}
                  color={iconColor}
                />
              ) : (
                <Feather name={tab.icon} size={14} color={iconColor} />
              )}
              <Text
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

// ═══════════════════════════════════════════
// ✨ INFO ROW — supports Feather OR MaterialCommunityIcons
// ═══════════════════════════════════════════
const InfoRow = ({ icon, label, value, iconColor, isLast, rightIcon, iconType }) => {
  if (!hasValue(value)) return null;

  return (
    <View style={[styles.infoRow, !isLast && styles.infoRowBorder]}>
      <View style={styles.infoRowLeft}>
        {iconType === 'material' ? (
          <MaterialCommunityIcons
            name={icon}
            size={16}
            color={iconColor || C.gray}
          />
        ) : (
          <Feather name={icon} size={16} color={iconColor || C.gray} />
        )}
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <View style={styles.infoRowRight}>
        <Text style={styles.infoValue} numberOfLines={2}>
          {value}
        </Text>
        {rightIcon && <Feather name={rightIcon} size={14} color={C.grayLight} />}
      </View>
    </View>
  );
};

// ═══════════════════════════════════════════
// ✨ SERVICE CARD
// ═══════════════════════════════════════════
const ServiceCard = ({ icon, label, color, bgColor }) => (
  <View style={[styles.serviceCard, { backgroundColor: bgColor }]}>
    <View style={styles.serviceCardIcon}>
      <MaterialCommunityIcons name={icon} size={20} color={color} />
    </View>
    <Text style={styles.serviceCardText} numberOfLines={2}>
      {label}
    </Text>
  </View>
);

// ═══════════════════════════════════════════
// ✨ CAREER ITEM
// ═══════════════════════════════════════════
const CareerItem = ({ year, title, subtitle, isLast, onPress }) => (
  <TouchableOpacity
    style={[styles.careerItem, !isLast && styles.careerItemBorder]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={styles.careerDotWrap}>
      <View style={styles.careerDot} />
      {!isLast && <View style={styles.careerLine} />}
    </View>
    <View style={styles.careerContent}>
      {hasValue(year) ? <Text style={styles.careerYear}>{year}</Text> : null}
      {hasValue(title) ? <Text style={styles.careerTitle}>{title}</Text> : null}
      {hasValue(subtitle) ? (
        <Text style={styles.careerSubtitle}>{subtitle}</Text>
      ) : null}
    </View>
    <Feather name="chevron-right" size={16} color={C.grayLight} />
  </TouchableOpacity>
);

// ═══════════════════════════════════════════
// ✨ EMPTY STATE
// ═══════════════════════════════════════════
const EmptyState = ({ icon, title, sub, actionLabel, onAction }) => {
  const isMCIcon = MC_ICONS.includes(icon);

  return (
    <View style={styles.emptyState}>
      {isMCIcon ? (
        <MaterialCommunityIcons name={icon} size={32} color={C.grayLight} />
      ) : (
        <Feather name={icon} size={32} color={C.grayLight} />
      )}
      <Text style={styles.emptyStateTitle}>{title}</Text>
      <Text style={styles.emptyStateSub}>{sub}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity
          style={styles.emptyStateBtn}
          onPress={() => {
            haptic();
            onAction();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.emptyStateBtnText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

// ═══════════════════════════════════════════
// 🌟 DISCOVER PREVIEW TAB CONTENT
// ═══════════════════════════════════════════
const DiscoverPreviewTab = ({ profile, servicesList }) => {
  return (
    <View style={styles.section}>
      <View style={styles.previewHint}>
        <MaterialCommunityIcons name="eye-outline" size={14} color={C.verified} />
        <Text style={styles.previewHintText}>
          This is exactly how other users see your profile on the Discover screen
        </Text>
      </View>

      <DiscoverPreviewCard profile={profile} servicesList={servicesList} />

      <View style={styles.previewFooter}>
        <Feather name="info" size={11} color={C.grayLight} />
        <Text style={styles.previewFooterText}>
          To change how your card looks, edit your profile details
        </Text>
      </View>
    </View>
  );
};

// ═══════════════════════════════════════════
// 🏠 MAIN SCREEN
// ═══════════════════════════════════════════
export default function ProfileScreen({ navigation }) {
  const {
    user,
    logout,
    getConnections,
    getUserGallery,
    fetchUserProfile,
    getUserDocuments,
  } = useAuth();
  const { width: SCREEN_W } = useWindowDimensions();

  const isLarge = SCREEN_W >= 600;
  const CONTENT_W = isLarge ? Math.min(SCREEN_W * 0.92, 900) : SCREEN_W;

  const isInvestor = String(user?.role_id) === INVESTOR_ROLE_ID;

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    connections: 0,
    chats: 0,
    requests: 0,
  });
  const [profileData, setProfileData] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const loadGallery = async () => {
    if (!user?.user_id) {
      setGalleryLoading(false);
      return;
    }
    try {
      setGalleryLoading(true);
      const res = await getUserGallery(user.user_id);
      if (res?.success && Array.isArray(res.photos) && res.photos.length > 0) {
        const normalized = res.photos
          .map((p) => buildImageUrl(p.gallery_photo))
          .filter(Boolean);
        setGalleryImages(normalized);
      } else {
        setGalleryImages([]);
      }
    } catch (e) {
      console.log('❌ Gallery load error:', e);
      setGalleryImages([]);
    } finally {
      setGalleryLoading(false);
    }
  };

  const loadDocuments = async () => {
    if (!user?.user_id) return;
    try {
      const res = await getUserDocuments(user.user_id);
      if (res?.success && Array.isArray(res.documents)) {
        setDocuments(res.documents);
      } else {
        setDocuments([]);
      }
    } catch (e) {
      console.log('❌ Documents load error:', e);
      setDocuments([]);
    }
  };

  const fetchStats = async () => {
    try {
      if (fetchUserProfile && user?.user_id) {
        const profileRes = await fetchUserProfile(user.user_id);
        if (profileRes?.success && profileRes.user) {
          setProfileData(profileRes.user);
        }
      }

      const result = await getConnections();
      if (result?.success) {
        setStats({
          connections: result.accepted?.length || 0,
          chats: result.accepted?.length || 0,
          requests: result.pending?.length || 0,
        });
      }
    } catch (error) {
      console.log('❌ Stats error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    loadGallery();
    loadDocuments();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchStats();
      loadGallery();
      loadDocuments();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleRefresh = () => {
    haptic();
    setRefreshing(true);
    fetchStats();
    loadGallery();
    loadDocuments();
  };

  const handleLogout = () => {
    haptic('heavy');
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  };

  const profile = useMemo(() => {
    const u = profileData || {};
    const locationParts = [u.city_name, u.district_name, u.state_name].filter(
      hasValue
    );
    const location = locationParts.join(', ');

    let avatar = FALLBACK_IMAGE;
    if (hasValue(u.profile_photo)) {
      avatar = buildImageUrl(u.profile_photo);
    } else if (hasValue(user?.image)) {
      avatar = buildImageUrl(user.image);
    }

    return {
      name: hasValue(user?.name) ? user.name : hasValue(u.name) ? u.name : null,
      role: hasValue(u.role_name)
        ? u.role_name
        : hasValue(user?.role_name)
        ? user.role_name
        : null,
      location: hasValue(location) ? location : null,
      cityName: hasValue(u.city_name) ? u.city_name : null,
      stateName: hasValue(u.state_name) ? u.state_name : null,
      districtName: hasValue(u.district_name) ? u.district_name : null,
      verified: user?.is_verified === '2' || u.is_verified === '2',
      experience: hasValue(u.experience) ? u.experience : null,
      clientsServed: hasValue(u.clients_served) ? u.clients_served : null,
      rating: hasValue(u.rating) ? u.rating : null,
      ratingCount: hasValue(u.rating_count) ? u.rating_count : null,
      about: hasValue(u.about) ? u.about : null,
      services: hasValue(u.services) ? u.services : null,
      declarationText: hasValue(u.declaration_text) ? u.declaration_text : null,

      // ✅ Investor-specific
      investorTypeId: hasValue(u.investor_type_id) ? u.investor_type_id : null,
      investorTypeName: hasValue(u.investor_type_name)
        ? u.investor_type_name
        : null,
      investmentExperienceId: hasValue(u.investment_experience_id)
        ? u.investment_experience_id
        : null,
      investmentExperienceName: hasValue(u.investment_experience_name)
        ? u.investment_experience_name
        : null,
      preferredInvestmentAmountId: hasValue(u.preferred_investment_amount_id)
        ? u.preferred_investment_amount_id
        : null,
      preferredInvestmentAmountName: hasValue(u.preferred_investment_amount_name)
        ? u.preferred_investment_amount_name
        : null,
      investorInterestId: hasValue(u.investor_interest_id)
        ? u.investor_interest_id
        : null,
      investorInterestName: hasValue(u.investor_interest_name)
        ? u.investor_interest_name
        : null,

      // ✅ Non-investor fields
      registrationName: hasValue(u.registration_name) ? u.registration_name : null,
      registrationTypeId: hasValue(u.registration_type_id) ? u.registration_type_id : null,
      registrationLicenseNumber: hasValue(u.registration_license_number) ? u.registration_license_number : null,
      registrationNumber: hasValue(u.registration_number) ? u.registration_number : null,
      exchange: hasValue(u.exchange) ? u.exchange : null,
      certificateVerified:
        u.certificate_verified === true || u.certificate_verified === '2',
      companyName: hasValue(u.company_name) ? u.company_name : null,
      designation: hasValue(u.designation) ? u.designation : null,
      website: hasValue(u.website) ? u.website : null,
      officeAddress: hasValue(u.registered_address) ? u.registered_address : null,
      contactNumber: hasValue(u.mobile) ? u.mobile : null,
      email: hasValue(u.email) ? u.email : hasValue(user?.email) ? user.email : null,
      branches: hasValue(u.branches) ? u.branches : null,
      language: hasValue(u.language) ? u.language : null,
      connections: stats.connections || 0,
      avatar,
    };
  }, [user, profileData, stats]);

  const servicesList = useMemo(() => {
    if (
      !hasValue(profileData?.services) ||
      typeof profileData.services !== 'string'
    ) {
      return [];
    }

    const serviceStyles = [
      { icon: 'chart-line', color: C.blue, bgColor: C.blueSoft },
      { icon: 'chart-areaspline', color: C.green, bgColor: C.greenSoft },
      { icon: 'database', color: C.orange, bgColor: C.orangeSoft },
      { icon: 'chart-pie', color: C.purple, bgColor: C.purpleSoft },
      { icon: 'tag', color: C.danger, bgColor: C.dangerSoft },
      { icon: 'chart-timeline-variant', color: C.teal, bgColor: C.tealSoft },
      { icon: 'account-tie', color: C.pink, bgColor: C.pinkSoft },
      { icon: 'magnify', color: C.amber, bgColor: C.amberSoft },
    ];

    return profileData.services
      .split(',')
      .map((s) => s.trim())
      .filter(hasValue)
      .map((label, i) => ({
        ...serviceStyles[i % serviceStyles.length],
        label,
      }));
  }, [profileData]);

  const careerHistory = useMemo(() => {
    if (!hasValue(profileData?.career_history)) return [];
    try {
      const parsed =
        typeof profileData.career_history === 'string'
          ? JSON.parse(profileData.career_history)
          : profileData.career_history;

      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (item) => item && (hasValue(item.year) || hasValue(item.title))
          )
          .map((item) => ({
            year: hasValue(item.year)
              ? item.year
              : hasValue(item.duration)
              ? item.duration
              : null,
            title: hasValue(item.title)
              ? item.title
              : hasValue(item.role)
              ? item.role
              : null,
            subtitle: hasValue(item.subtitle)
              ? item.subtitle
              : hasValue(item.company)
              ? item.company
              : null,
          }));
      }
    } catch (e) {
      console.log('❌ Career parse error:', e);
    }
    return [];
  }, [profileData]);

  const visibleTabs = useMemo(() => {
    const all = [
      { id: 'overview', label: 'Overview', icon: 'home' },
      { id: 'discover', label: 'Preview', icon: 'eye' },
      {
        id: 'career',
        label: 'Career',
        icon: 'briefcase',
        show: careerHistory.length > 0,
      },
      {
        id: 'investor',
        label: 'Investment',
        icon: 'target',
        show:
          isInvestor &&
          (hasValue(profile.investorTypeName) ||
            hasValue(profile.investmentExperienceName) ||
            hasValue(profile.preferredInvestmentAmountName) ||
            hasValue(profile.investorInterestName)),
      },
      {
        id: 'services',
        label: 'Services',
        icon: 'settings',
        show: servicesList.length > 0,
      },
      {
        id: 'registration',
        label: 'Registration',
        icon: 'shield',
        show:
          !isInvestor &&
          (hasValue(profile.registrationName) ||
            hasValue(profile.registrationLicenseNumber) ||
            hasValue(profile.registrationNumber)),
      },
      {
        id: 'company',
        label: 'Company',
        icon: 'office-building',
        show:
          !isInvestor &&
          (hasValue(profile.companyName) ||
            hasValue(profile.designation) ||
            hasValue(profile.website)),
      },
      {
        id: 'office',
        label: 'Office',
        icon: 'map-pin',
        show:
          !isInvestor &&
          (hasValue(profile.officeAddress) ||
            hasValue(profile.contactNumber) ||
            hasValue(profile.email) ||
            hasValue(profile.branches)),
      },
      { id: 'documents', label: 'Documents', icon: 'file-text' },
      { id: 'media', label: 'Media', icon: 'image' },
    ];
    return all.filter((t) => t.show === undefined || t.show);
  }, [careerHistory, servicesList, profile, isInvestor]);

  const renderOverview = () => {
    const hasLeftCol =
      hasValue(profile.about) ||
      hasValue(profile.experience) ||
      hasValue(profile.clientsServed) ||
      profile.connections > 0 ||
      hasValue(profile.language) ||
      hasValue(profile.location) ||
      hasValue(profile.declarationText) ||
      servicesList.length > 0;

    const hasRightCol =
      careerHistory.length > 0 ||
      hasValue(profile.registrationName) ||
      hasValue(profile.registrationLicenseNumber) ||
      hasValue(profile.companyName) ||
      hasValue(profile.officeAddress) ||
      hasValue(profile.branches) ||
      (isInvestor &&
        (hasValue(profile.investorTypeName) ||
          hasValue(profile.investmentExperienceName) ||
          hasValue(profile.preferredInvestmentAmountName) ||
          hasValue(profile.investorInterestName)));

    if (!hasLeftCol && !hasRightCol) {
      return (
        <EmptyState
          icon="user"
          title="Profile Incomplete"
          sub="Add your details to help others know you better"
          actionLabel="Complete Profile"
          onAction={() => navigation.navigate('ProfileSetup')}
        />
      );
    }

    return (
      <View style={styles.twoColumn}>
        {hasLeftCol ? (
          <View style={styles.column}>
            {hasValue(profile.about) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIconCircle}>
                    <Feather name="user" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>About Me</Text>
                </View>
                <Text style={styles.aboutText}>{profile.about}</Text>
              </View>
            ) : null}

            {hasValue(profile.experience) ||
            hasValue(profile.clientsServed) ||
            profile.connections > 0 ||
            hasValue(profile.language) ||
            hasValue(profile.location) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.amber },
                    ]}
                  >
                    <Feather name="info" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Key Information</Text>
                </View>

                <View style={styles.infoTable}>
                  <InfoRow
                    icon="briefcase"
                    label="Experience"
                    value={profile.experience}
                    iconColor={C.navy}
                  />
                  <InfoRow
                    icon="users"
                    label="Clients Served"
                    value={profile.clientsServed}
                    iconColor={C.navy}
                  />
                  <InfoRow
                    icon="user-plus"
                    label="Connections"
                    value={
                      profile.connections > 0
                        ? String(profile.connections)
                        : null
                    }
                    iconColor={C.navy}
                  />
                  <InfoRow
                    icon="globe"
                    label="Language"
                    value={profile.language}
                    iconColor={C.navy}
                  />
                  <InfoRow
                    icon="map-pin"
                    label="Location"
                    value={profile.location}
                    iconColor={C.navy}
                    isLast
                  />
                </View>
              </View>
            ) : null}

            {hasValue(profile.declarationText) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.navy },
                    ]}
                  >
                    <Feather name="file-text" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Declaration</Text>
                </View>
                <View style={styles.declarationBox}>
                  <Text style={styles.declarationText}>
                    {profile.declarationText}
                  </Text>
                </View>
              </View>
            ) : null}

            {servicesList.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.gold },
                    ]}
                  >
                    <Feather name="settings" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Services Offered</Text>
                </View>

                <View style={styles.servicesGrid}>
                  {servicesList.map((service, i) => (
                    <ServiceCard
                      key={i}
                      icon={service.icon}
                      label={service.label}
                      color={service.color}
                      bgColor={service.bgColor}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        ) : null}

        {hasRightCol ? (
          <View style={styles.column}>
            {careerHistory.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.navy },
                    ]}
                  >
                    <Feather name="briefcase" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Career & Experience</Text>
                </View>

                <View style={styles.careerList}>
                  {careerHistory.map((item, i) => (
                    <CareerItem
                      key={i}
                      year={item.year}
                      title={item.title}
                      subtitle={item.subtitle}
                      isLast={i === careerHistory.length - 1}
                      onPress={() => haptic()}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {/* ✅ INVESTOR — Investment details in overview right col */}
            {isInvestor &&
            (hasValue(profile.investorTypeName) ||
              hasValue(profile.investmentExperienceName) ||
              hasValue(profile.preferredInvestmentAmountName) ||
              hasValue(profile.investorInterestName)) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.purple },
                    ]}
                  >
                    <Feather name="target" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Investment Profile</Text>
                </View>

                <View style={styles.infoTable}>
                  <InfoRow
                    icon="user"
                    label="Investor Type"
                    value={profile.investorTypeName}
                    iconColor={C.navy}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="award"
                    label="Experience"
                    value={profile.investmentExperienceName}
                    iconColor={C.navy}
                    rightIcon="chevron-right"
                  />
                  {/* ✅ RUPEE ICON — MaterialCommunityIcons currency-inr */}
                  <InfoRow
                    icon="currency-inr"
                    iconType="material"
                    label="Preferred Amount"
                    value={profile.preferredInvestmentAmountName}
                    iconColor={C.navy}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="target"
                    label="Interest"
                    value={profile.investorInterestName}
                    iconColor={C.navy}
                    rightIcon="chevron-right"
                    isLast
                  />
                </View>
              </View>
            ) : null}

            {/* ✅ NON-INVESTOR — Registration Details */}
            {!isInvestor &&
            (hasValue(profile.registrationName) ||
              hasValue(profile.registrationLicenseNumber) ||
              hasValue(profile.registrationNumber)) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.green },
                    ]}
                  >
                    <Feather name="shield" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Registration Details</Text>
                </View>

                <View style={styles.infoTable}>
                  <InfoRow
                    icon="award"
                    label="Registration Type"
                    value={profile.registrationName}
                    iconColor={C.navy}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="hash"
                    label="License Number"
                    value={profile.registrationLicenseNumber}
                    iconColor={C.navy}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="file-text"
                    label="Registration Number"
                    value={profile.registrationNumber}
                    iconColor={C.navy}
                    rightIcon="chevron-right"
                  />
                  {profile.certificateVerified ? (
                    <InfoRow
                      icon="check-circle"
                      label="Certificate"
                      value="Verified"
                      iconColor={C.green}
                      rightIcon="chevron-right"
                      isLast
                    />
                  ) : null}
                </View>
              </View>
            ) : null}

            {/* ✅ NON-INVESTOR — Company Details */}
            {!isInvestor &&
            (hasValue(profile.companyName) ||
              hasValue(profile.designation) ||
              hasValue(profile.website)) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.orange },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="office-building"
                      size={14}
                      color={C.white}
                    />
                  </View>
                  <Text style={styles.sectionTitle}>Company Details</Text>
                </View>

                <View style={styles.infoTable}>
                  <InfoRow
                    icon="briefcase"
                    label="Company Name"
                    value={profile.companyName}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="award"
                    label="Designation"
                    value={profile.designation}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="globe"
                    label="Website"
                    value={profile.website}
                    rightIcon="chevron-right"
                    isLast
                  />
                </View>
              </View>
            ) : null}

            {/* ✅ NON-INVESTOR — Office Info */}
            {!isInvestor &&
            (hasValue(profile.officeAddress) ||
              hasValue(profile.contactNumber) ||
              hasValue(profile.email)) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.purple },
                    ]}
                  >
                    <Feather name="map-pin" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Office Information</Text>
                </View>

                <View style={styles.infoTable}>
                  <InfoRow
                    icon="home"
                    label="Office Address"
                    value={profile.officeAddress}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="phone"
                    label="Contact Number"
                    value={
                      hasValue(profile.contactNumber)
                        ? `${profile.contactNumber} (Visible after connection)`
                        : null
                    }
                    iconColor={C.green}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="mail"
                    label="Email ID"
                    value={
                      hasValue(profile.email)
                        ? `${profile.email} (Visible after connection)`
                        : null
                    }
                    iconColor={C.green}
                    rightIcon="chevron-right"
                    isLast
                  />
                </View>
              </View>
            ) : null}

            {/* ✅ NON-INVESTOR — Branches */}
            {!isInvestor && hasValue(profile.branches) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.teal },
                    ]}
                  >
                    <Feather name="git-branch" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Branches</Text>
                </View>
                <View style={styles.branchesBox}>
                  <Text style={styles.branchesText}>{profile.branches}</Text>
                </View>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();

      case 'discover':
        return <DiscoverPreviewTab profile={profile} servicesList={servicesList} />;

      case 'career':
        return careerHistory.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View
                style={[styles.sectionIconCircle, { backgroundColor: C.navy }]}
              >
                <Feather name="briefcase" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Career & Experience</Text>
            </View>
            <View style={styles.careerList}>
              {careerHistory.map((item, i) => (
                <CareerItem
                  key={i}
                  year={item.year}
                  title={item.title}
                  subtitle={item.subtitle}
                  isLast={i === careerHistory.length - 1}
                  onPress={() => haptic()}
                />
              ))}
            </View>
          </View>
        ) : (
          <EmptyState
            icon="briefcase"
            title="No Career Information"
            sub="Add your career details from Edit Profile"
            actionLabel="Edit Profile"
            onAction={() => navigation.navigate('ProfileSetup')}
          />
        );

      case 'investor':
        return hasValue(profile.investorTypeName) ||
          hasValue(profile.investmentExperienceName) ||
          hasValue(profile.preferredInvestmentAmountName) ||
          hasValue(profile.investorInterestName) ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View
                style={[styles.sectionIconCircle, { backgroundColor: C.purple }]}
              >
                <Feather name="target" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Investment Profile</Text>
            </View>

            <View style={styles.infoTable}>
              <InfoRow
                icon="user"
                label="Investor Type"
                value={profile.investorTypeName}
                iconColor={C.navy}
                rightIcon="chevron-right"
              />
              <InfoRow
                icon="award"
                label="Investment Experience"
                value={profile.investmentExperienceName}
                iconColor={C.navy}
                rightIcon="chevron-right"
              />
              {/* ✅ RUPEE ICON — currency-inr (₹) */}
              <InfoRow
                icon="currency-inr"
                iconType="material"
                label="Preferred Investment Amount"
                value={profile.preferredInvestmentAmountName}
                iconColor={C.navy}
                rightIcon="chevron-right"
              />
              <InfoRow
                icon="target"
                label="Investor Interest"
                value={profile.investorInterestName}
                iconColor={C.navy}
                rightIcon="chevron-right"
                isLast
              />
            </View>
          </View>
        ) : (
          <EmptyState
            icon="target"
            title="No Investment Info"
            sub="Add your investment preferences from Edit Profile"
            actionLabel="Edit Profile"
            onAction={() => navigation.navigate('ProfileSetup')}
          />
        );

      case 'services':
        return servicesList.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View
                style={[styles.sectionIconCircle, { backgroundColor: C.gold }]}
              >
                <Feather name="settings" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Services Offered</Text>
            </View>
            <View style={styles.servicesGrid}>
              {servicesList.map((service, i) => (
                <ServiceCard
                  key={i}
                  icon={service.icon}
                  label={service.label}
                  color={service.color}
                  bgColor={service.bgColor}
                />
              ))}
            </View>
          </View>
        ) : (
          <EmptyState
            icon="settings"
            title="No Services Added"
            sub="Add your services from Edit Profile"
            actionLabel="Edit Profile"
            onAction={() => navigation.navigate('ProfileSetup')}
          />
        );

      case 'registration':
        return hasValue(profile.registrationName) ||
          hasValue(profile.registrationLicenseNumber) ||
          hasValue(profile.registrationNumber) ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View
                style={[styles.sectionIconCircle, { backgroundColor: C.green }]}
              >
                <Feather name="shield" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Registration Details</Text>
            </View>
            <View style={styles.infoTable}>
              <InfoRow
                icon="award"
                label="Registration Type"
                value={profile.registrationName}
                iconColor={C.navy}
                rightIcon="chevron-right"
              />
              <InfoRow
                icon="hash"
                label="License Number"
                value={profile.registrationLicenseNumber}
                iconColor={C.navy}
                rightIcon="chevron-right"
              />
              <InfoRow
                icon="file-text"
                label="Registration Number"
                value={profile.registrationNumber}
                iconColor={C.navy}
                rightIcon="chevron-right"
              />
              {profile.certificateVerified ? (
                <InfoRow
                  icon="check-circle"
                  label="Certificate"
                  value="Verified"
                  iconColor={C.green}
                  rightIcon="chevron-right"
                  isLast
                />
              ) : null}
            </View>
          </View>
        ) : (
          <EmptyState
            icon="shield"
            title="No Registration Info"
            sub="Add your registration details from Edit Profile"
            actionLabel="Edit Profile"
            onAction={() => navigation.navigate('ProfileSetup')}
          />
        );

      case 'company':
        return hasValue(profile.companyName) ||
          hasValue(profile.designation) ||
          hasValue(profile.website) ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View
                style={[styles.sectionIconCircle, { backgroundColor: C.orange }]}
              >
                <MaterialCommunityIcons
                  name="office-building"
                  size={14}
                  color={C.white}
                />
              </View>
              <Text style={styles.sectionTitle}>Company Details</Text>
            </View>
            <View style={styles.infoTable}>
              <InfoRow
                icon="briefcase"
                label="Company Name"
                value={profile.companyName}
                rightIcon="chevron-right"
              />
              <InfoRow
                icon="award"
                label="Designation"
                value={profile.designation}
                rightIcon="chevron-right"
              />
              <InfoRow
                icon="globe"
                label="Website"
                value={profile.website}
                rightIcon="chevron-right"
                isLast
              />
            </View>
          </View>
        ) : (
          <EmptyState
            icon="office-building"
            title="No Company Info"
            sub="Add your company details from Edit Profile"
            actionLabel="Edit Profile"
            onAction={() => navigation.navigate('ProfileSetup')}
          />
        );

      case 'office':
        return hasValue(profile.officeAddress) ||
          hasValue(profile.contactNumber) ||
          hasValue(profile.email) ||
          hasValue(profile.branches) ? (
          <View>
            {hasValue(profile.officeAddress) ||
            hasValue(profile.contactNumber) ||
            hasValue(profile.email) ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.purple },
                    ]}
                  >
                    <Feather name="map-pin" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Office Information</Text>
                </View>
                <View style={styles.infoTable}>
                  <InfoRow
                    icon="home"
                    label="Office Address"
                    value={profile.officeAddress}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="phone"
                    label="Contact Number"
                    value={
                      hasValue(profile.contactNumber)
                        ? `${profile.contactNumber} (Visible after connection)`
                        : null
                    }
                    iconColor={C.green}
                    rightIcon="chevron-right"
                  />
                  <InfoRow
                    icon="mail"
                    label="Email ID"
                    value={
                      hasValue(profile.email)
                        ? `${profile.email} (Visible after connection)`
                        : null
                    }
                    iconColor={C.green}
                    rightIcon="chevron-right"
                    isLast
                  />
                </View>
              </View>
            ) : null}

            {hasValue(profile.branches) ? (
              <View style={[styles.section, { marginTop: 16 }]}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.sectionIconCircle,
                      { backgroundColor: C.teal },
                    ]}
                  >
                    <Feather name="git-branch" size={14} color={C.white} />
                  </View>
                  <Text style={styles.sectionTitle}>Branches</Text>
                </View>
                <View style={styles.branchesBox}>
                  <Text style={styles.branchesText}>{profile.branches}</Text>
                </View>
              </View>
            ) : null}
          </View>
        ) : (
          <EmptyState
            icon="map-pin"
            title="No Office Info"
            sub="Add your office details from Edit Profile"
            actionLabel="Edit Profile"
            onAction={() => navigation.navigate('ProfileSetup')}
          />
        );

      case 'documents':
        return (
          <DocumentsTabContent
            documents={documents}
            onUploadPress={() => {
              haptic();
              navigation.navigate('DocumentUpload');
            }}
          />
        );

      case 'media':
        return (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View
                style={[styles.sectionIconCircle, { backgroundColor: C.pink }]}
              >
                <Feather name="image" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Media Gallery</Text>
            </View>
            {galleryLoading ? (
              <ActivityIndicator
                size="large"
                color={C.navy}
                style={{ marginTop: 20 }}
              />
            ) : galleryImages.length > 0 ? (
              <View style={styles.mediaGrid}>
                {galleryImages.map((img, i) => (
                  <Image
                    key={i}
                    source={{ uri: img }}
                    style={styles.mediaImage}
                  />
                ))}
              </View>
            ) : (
              <EmptyState
                icon="image"
                title="No Photos Yet"
                sub="Upload photos to your gallery"
                actionLabel="Upload Photo"
                onAction={() => navigation.navigate('ProfileSetup')}
              />
            )}
          </View>
        );

      default:
        return renderOverview();
    }
  };

  if (loading && !profileData) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={C.navy} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 110,
          alignItems: isLarge ? 'center' : 'stretch',
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[C.navy]}
            tintColor={C.navy}
          />
        }
      >
        <Animated.View
          style={[
            isLarge ? { width: CONTENT_W } : { width: '100%' },
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* HEADER CARD */}
          <View style={styles.headerCard}>
            <View style={styles.headerTop}>
              <View style={styles.avatarWrap}>
                <Image
                  source={{ uri: profile.avatar }}
                  style={styles.avatar}
                />
                {profile.verified && (
                  <View style={styles.verifiedBadge}>
                    <MaterialCommunityIcons
                      name="check"
                      size={10}
                      color={C.white}
                    />
                  </View>
                )}
              </View>

              <View style={styles.headerInfo}>
                {hasValue(profile.name) ? (
                  <View style={styles.nameRow}>
                    <Text style={styles.profileName}>{profile.name}</Text>
                    {profile.verified && (
                      <MaterialCommunityIcons
                        name="check-decagram"
                        size={18}
                        color={C.blue}
                      />
                    )}
                  </View>
                ) : null}

                {hasValue(profile.role) ? (
                  <Text style={styles.profileRole}>{profile.role}</Text>
                ) : null}

                {hasValue(profile.location) ? (
                  <View style={styles.locationRow}>
                    <Feather name="map-pin" size={11} color={C.gray} />
                    <Text style={styles.locationText}>{profile.location}</Text>
                  </View>
                ) : null}

                {servicesList.length > 0 ? (
                  <View style={styles.tagsRow}>
                    {servicesList.slice(0, 3).map((s, i) => (
                      <View
                        key={i}
                        style={[
                          styles.tag,
                          {
                            backgroundColor: s.bgColor,
                            borderColor: s.color + '50',
                          },
                        ]}
                      >
                        <Text style={[styles.tagText, { color: s.color }]}>
                          {s.label}
                        </Text>
                      </View>
                    ))}
                    {servicesList.length > 3 ? (
                      <View
                        style={[
                          styles.tag,
                          {
                            backgroundColor: C.borderLight,
                            borderColor: C.border,
                          },
                        ]}
                      >
                        <Text style={[styles.tagText, { color: C.gray }]}>
                          +{servicesList.length - 3}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </View>

            {/* STATS ROW */}
            {hasValue(profile.experience) || hasValue(profile.clientsServed) ? (
              <View style={styles.statsRow}>
                {hasValue(profile.experience) ? (
                  <View style={styles.statItem}>
                    <Feather name="briefcase" size={18} color={C.navy} />
                    <Text style={styles.statValue}>{profile.experience}</Text>
                    <Text style={styles.statLabel}>Experience</Text>
                  </View>
                ) : null}

                {hasValue(profile.experience) &&
                hasValue(profile.clientsServed) ? (
                  <View style={styles.statDivider} />
                ) : null}

                {hasValue(profile.clientsServed) ? (
                  <View style={styles.statItem}>
                    <Feather name="users" size={18} color={C.navy} />
                    <Text style={styles.statValue}>{profile.clientsServed}</Text>
                    <Text style={styles.statLabel}>Clients Served</Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* ACTION BUTTONS */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => {
                  haptic();
                  navigation.navigate('ProfileSetup');
                }}
                activeOpacity={0.85}
              >
                <Feather name="edit-3" size={16} color={C.white} />
                <Text style={styles.editBtnText}>Edit Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.messageBtn}
                onPress={() => {
                  haptic();
                  navigation.navigate('PlansPricing');
                }}
                activeOpacity={0.85}
              >
                <Feather name="star" size={16} color={C.navy} />
                <Text style={styles.messageBtnText}>Premium</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* TABS */}
          <ProfileTabs
            tabs={visibleTabs}
            activeTab={activeTab}
            onTabPress={setActiveTab}
          />

          {/* TAB CONTENT */}
          <View style={styles.tabContent}>{renderTabContent()}</View>

          {/* LOGOUT */}
          <View style={styles.footerActions}>
            <TouchableOpacity
              style={[styles.footerBtn, styles.logoutBtn]}
              onPress={handleLogout}
            >
              <Feather name="log-out" size={16} color={C.danger} />
              <Text style={[styles.footerBtnText, { color: C.danger }]}>
                Logout
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <View style={styles.footerLine} />
            <Text style={styles.footerText}>MARKET CONNECT • v1.0.0</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════
// 🎨 STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  loadingContainer: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: C.gray, fontWeight: '600', fontSize: 13 },

  headerCard: {
    backgroundColor: C.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  avatarWrap: { position: 'relative', width: 80, height: 80 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: C.goldBorder,
    backgroundColor: C.borderLight,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.blue,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: C.white,
  },
  headerInfo: { flex: 1, gap: 3 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  profileName: {
    fontSize: 20,
    fontWeight: '900',
    color: C.textDark,
    letterSpacing: -0.3,
  },
  profileRole: { fontSize: 13, color: C.gray, fontWeight: '600' },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: { fontSize: 11.5, color: C.gray, fontWeight: '600' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  tagText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: C.borderLight,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: { fontSize: 16, fontWeight: '900', color: C.textDark },
  statLabel: {
    fontSize: 9.5,
    color: C.gray,
    fontWeight: '600',
    textAlign: 'center',
  },
  statDivider: { width: 1, height: 30, backgroundColor: C.borderLight },

  actionRow: { flexDirection: 'row', gap: 10, marginTop: 16 },

  editBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: 6,
    backgroundColor: C.navy,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  editBtnText: {
    color: C.white,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  messageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: C.navy,
    backgroundColor: C.white,
  },
  messageBtnText: {
    color: C.navy,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  previewHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.verifiedSoft,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: C.verified,
  },
  previewHintText: {
    flex: 1,
    fontSize: 11.5,
    color: C.verified,
    fontWeight: '700',
    lineHeight: 16,
  },
  previewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.borderLight,
    borderStyle: 'dashed',
  },
  previewFooterText: {
    fontSize: 10.5,
    color: C.grayLight,
    fontWeight: '600',
    fontStyle: 'italic',
  },

  proCard: {
    backgroundColor: C.white,
    borderRadius: 4,
    padding: 14,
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
    letterSpacing: -0.2,
    flexShrink: 1,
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
    color: C.gray,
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
    color: C.gray,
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
  proActions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'stretch',
    marginTop: 10,
  },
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

  serviceTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  serviceTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  serviceTagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  serviceTagMore: {
    backgroundColor: C.borderLight,
    borderColor: C.border,
  },
  serviceTagMoreText: {
    fontSize: 10,
    color: C.gray,
    fontWeight: '800',
  },

  docProgressCard: {
    backgroundColor: C.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 12,
  },
  docProgressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  docProgressTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 0.2,
  },
  docProgressSub: {
    fontSize: 10.5,
    color: C.gray,
    fontWeight: '600',
    marginTop: 2,
  },
  docProgressBadge: {
    backgroundColor: C.goldSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.goldBorder,
  },
  docProgressBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: C.goldDeep,
  },
  docProgressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  docProgressBg: {
    flex: 1,
    height: 6,
    backgroundColor: C.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  docProgressFill: { height: '100%', borderRadius: 3 },
  docStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.borderLight,
  },
  docStatItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  docStatDot: { width: 8, height: 8, borderRadius: 4 },
  docStatText: { fontSize: 10.5, color: C.gray, fontWeight: '700' },

  docListTable: {
    backgroundColor: C.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
    marginBottom: 12,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 10,
  },
  docItemBorder: { borderBottomWidth: 1, borderBottomColor: C.borderLight },
  docItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  docItemInfo: { flex: 1, gap: 2 },
  docItemName: { fontSize: 12.5, fontWeight: '800', color: C.textDark },
  docItemType: { fontSize: 10.5, color: C.gray, fontWeight: '600' },
  docItemDate: { fontSize: 9.5, color: C.grayLight, fontWeight: '600' },
  docStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  docStatusText: { fontSize: 8.5, fontWeight: '900', letterSpacing: 0.4 },

  emptyDocBox: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 16,
    gap: 6,
    backgroundColor: C.verifiedSoft,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.verified + '30',
    borderStyle: 'dashed',
  },
  emptyDocTitle: {
    fontSize: 13.5,
    fontWeight: '900',
    color: C.verified,
    marginTop: 6,
  },
  emptyDocSub: {
    fontSize: 11.5,
    color: C.gray,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 16,
  },
  emptyDocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.verified,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 6,
    marginTop: 8,
  },
  emptyDocBtnText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  addMoreDocsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.verified,
    paddingVertical: 13,
    borderRadius: 8,
    shadowColor: C.verified,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  addMoreDocsText: {
    color: C.white,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.4,
  },

  tabsContainer: {
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    marginTop: 12,
  },
  tabsScrollContent: { paddingHorizontal: 12, paddingVertical: 8, gap: 6 },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: C.borderLight,
  },
  tabItemActive: { backgroundColor: C.navy },
  tabLabel: { fontSize: 11.5, color: C.navy, fontWeight: '700' },
  tabLabelActive: { color: C.white, fontWeight: '900' },

  tabContent: { padding: 12 },

  twoColumn: {
    flexDirection: isTablet ? 'row' : 'column',
    gap: isTablet ? 16 : 0,
  },
  column: { flex: isTablet ? 1 : undefined },

  section: { marginBottom: 16 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 0.2,
  },

  aboutText: {
    fontSize: 13,
    color: C.textDark,
    lineHeight: 20,
    fontWeight: '500',
    backgroundColor: C.white,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },

  declarationBox: {
    backgroundColor: C.white,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.navy,
  },
  declarationText: {
    fontSize: 12.5,
    color: C.textDark,
    lineHeight: 19,
    fontWeight: '500',
    fontStyle: 'italic',
  },

  infoTable: {
    backgroundColor: C.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: C.borderLight },
  infoRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  infoLabel: { fontSize: 12.5, color: C.gray, fontWeight: '600' },
  infoRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  infoValue: {
    fontSize: 12.5,
    color: C.textDark,
    fontWeight: '800',
    textAlign: 'right',
    maxWidth: 200,
  },

  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  serviceCard: {
    width: isTablet ? '23%' : '48%',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    gap: 6,
    minHeight: 80,
    justifyContent: 'center',
  },
  serviceCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceCardText: {
    fontSize: 11,
    color: C.textDark,
    fontWeight: '800',
    textAlign: 'center',
  },

  careerList: {
    backgroundColor: C.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  careerItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  careerItemBorder: { borderBottomWidth: 1, borderBottomColor: C.borderLight },
  careerDotWrap: { alignItems: 'center', paddingTop: 4 },
  careerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: C.gold,
    borderWidth: 2,
    borderColor: C.goldBorder,
  },
  careerLine: { width: 1.5, flex: 1, backgroundColor: C.border, marginTop: 4 },
  careerContent: { flex: 1, gap: 2 },
  careerYear: {
    fontSize: 10.5,
    color: C.gray,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  careerTitle: { fontSize: 13, color: C.textDark, fontWeight: '900' },
  careerSubtitle: {
    fontSize: 11,
    color: C.gray,
    fontWeight: '600',
    marginTop: 1,
  },

  branchesBox: {
    backgroundColor: C.white,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  branchesText: {
    fontSize: 13,
    color: C.textDark,
    fontWeight: '700',
    lineHeight: 20,
  },

  mediaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mediaImage: {
    width: isTablet ? '23%' : '48%',
    height: 120,
    borderRadius: 8,
    backgroundColor: C.borderLight,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 8,
    backgroundColor: C.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    borderStyle: 'dashed',
  },
  emptyStateTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    marginTop: 6,
    letterSpacing: 0.2,
  },
  emptyStateSub: {
    fontSize: 12,
    color: C.gray,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 17,
  },
  emptyStateBtn: {
    marginTop: 10,
    paddingHorizontal: 18,
    paddingVertical: 9,
    backgroundColor: C.navy,
    borderRadius: 6,
  },
  emptyStateBtnText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  footerActions: {
    paddingHorizontal: 12,
    marginTop: 16,
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.white,
  },
  footerBtnText: {
    fontSize: 13,
    color: C.navy,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  logoutBtn: { borderColor: C.dangerSoft, backgroundColor: C.dangerSoft },

  footer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  footerLine: { width: 40, height: 2, backgroundColor: C.gold, marginBottom: 10 },
  footerText: {
    fontSize: 9.5,
    color: C.gray,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
});
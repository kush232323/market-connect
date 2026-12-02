// screens/ProfileDetailsScreen.js — FULL UPDATED (Investor vs Other role-based)
// ✅ IMAGE FIX: All gallery/profile images normalized via buildImageUrl
// ✅ Unverified banner at top of profile card
// ✅ Connect + Message gated when unverified (Alert)
// ✅ NO-PLAN support for Connect
// ✅ Read-only browsing allowed for all tabs
// ✅ Verification alert now shows only "OK" (no Upload Documents CTA)
// ✅ Contact Info (Email/Mobile) gated by is_connected
// ✅ DECLARATION FIX: declaration_text now shown in Overview tab
// ✅ INVESTOR: Shows Investment tab for investor profiles; hides Registration/Company/Office/Branches
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';
import UnverifiedBanner from '../components/UnverifiedBanner';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ✅ INVESTOR ROLE ID
const INVESTOR_ROLE_ID = 'ROLE001';

const C = {
  navy: '#0A2540',
  navyDark: '#001F3F',
  navyMid: '#0B4F8A',
  gold: '#C8A951',
  goldBright: '#FFD97A',
  goldDeep: '#A8893A',
  goldSoft: '#FBF3DD',
  goldBorder: '#E8D9A8',
  white: '#FFFFFF',
  bg: '#F8FAFC',
  gray: '#64748B',
  grayLight: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  textDark: '#1E293B',
  textMuted: '#64748B',
  textLight: '#94A3B8',
  blue: '#2563EB',
  blueSoft: '#EFF6FF',
  green: '#10B981',
  greenSoft: '#D1FAE5',
  orange: '#F97316',
  orangeSoft: '#FFF7ED',
  purple: '#6D28D9',
  purpleSoft: '#EDE9FE',
  red: '#DC2626',
  redSoft: '#FEE2E2',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',
  pink: '#EC4899',
  pinkSoft: '#FCE7F3',
  teal: '#14B8A6',
  tealSoft: '#CCFBF1',
  success: '#138808',
  verified: '#0B5ED7',
};

const FALLBACK_IMAGE =
  'https://via.placeholder.com/300x300/003366/FFFFFF?text=User';

const CONNECTION_STATUS = {
  NONE: 'none',
  PENDING: '1',
  ACCEPTED: '2',
  REJECTED: '3',
  BLOCKED: '4',
};

const MC_ICONS = ['office-building', 'briefcase-account', 'shield-account', 'domain'];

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

const InfoRow = ({ icon, label, value, iconColor, iconBg }) => {
  if (!hasValue(value)) return null;
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoRowLeft}>
        <View
          style={[
            styles.infoRowIcon,
            { backgroundColor: iconBg || C.borderLight },
          ]}
        >
          <Feather name={icon} size={14} color={iconColor || C.navy} />
        </View>
        <Text style={styles.infoRowLabel}>{label}</Text>
      </View>
      <Text style={styles.infoRowValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
};

const ActionCard = ({ icon, iconColor, iconBg, title, subtitle, onPress }) => (
  <TouchableOpacity
    style={styles.actionCard}
    activeOpacity={0.75}
    onPress={onPress}
  >
    <View style={[styles.actionCardIcon, { backgroundColor: iconBg }]}>
      <Feather name={icon} size={18} color={iconColor} />
    </View>
    <View style={styles.actionCardContent}>
      <Text style={styles.actionCardTitle} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={styles.actionCardSubtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    <Feather name="chevron-right" size={18} color={C.grayLight} />
  </TouchableOpacity>
);

export default function ProfileDetailsScreen({ navigation, route }) {
  const { pro } = route.params || {};
  const {
    fetchUserProfile,
    getUserGallery,
    canInteractWith,
    checkConnectionStatus,
    sendConnectionRequest,
    requiresVerification,
  } = useAuth();

  const [profile, setProfile] = useState(pro || null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [loading, setLoading] = useState(!pro);
  const [activeTab, setActiveTab] = useState('overview');
  const [connStatus, setConnStatus] = useState('none');
  const [sendingRequest, setSendingRequest] = useState(false);
  const tabScrollRef = useRef(null);

  const interactionCheck = profile
    ? canInteractWith(profile.user_id)
    : { allowed: false, reason: 'User data not available' };
  const canInteract = interactionCheck.allowed;
  const restrictionReason = interactionCheck.reason;

  // ✅ ROLE CHECK — investor ya nahi
  const isInvestor = String(profile?.role_id) === INVESTOR_ROLE_ID;

  useEffect(() => {
    const loadData = async () => {
      if (!pro?.user_id) {
        setLoading(false);
        setGalleryLoading(false);
        return;
      }

      try {
        const profileRes = await fetchUserProfile(pro.user_id);
        let freshProfile = pro;

        if (profileRes.success) {
          const u = profileRes.user;

          const normalizedAvatar = buildImageUrl(
            u.profile_photo || u.primary_image || pro.avatar
          );

          freshProfile = {
            ...pro,
            ...u,
            name: u.name || pro.name || null,
            category: u.role_name || pro.category || null,
            role_id: u.role_id || pro.role_id || null,
            location:
              [u.city_name, u.district_name, u.state_name]
                .filter(hasValue)
                .join(', ') ||
              pro.location ||
              null,
            verified: u.is_verified === '2',
            experience: u.experience || null,
            about: u.about || null,
            services: u.services || null,
            avatar: normalizedAvatar || FALLBACK_IMAGE,

            // ✅ Investor fields
            investor_type_id: u.investor_type_id || null,
            investor_type_name: u.investor_type_name || null,
            investment_experience_id: u.investment_experience_id || null,
            investment_experience_name: u.investment_experience_name || null,
            preferred_investment_amount_id:
              u.preferred_investment_amount_id || null,
            preferred_investment_amount_name:
              u.preferred_investment_amount_name || null,
            investor_interest_id: u.investor_interest_id || null,
            investor_interest_name: u.investor_interest_name || null,

            // ✅ Non-investor fields
            registration_number: u.registration_number || null,
            registration_name: u.registration_name || null,
            registration_license_number: u.registration_license_number || null,
            registration_details: u.registration_details || null,
            website: u.website || null,
            branches: u.branches || null,
            registered_address: u.registered_address || null,

            total_connections: u.total_connections || 0,
            avg_response_time: u.avg_response_time || null,
            rating: u.rating || null,
            declaration_text: u.declaration_text || null,
            language: u.language || null,
            clients_served: u.clients_served || null,
            company_name: u.company_name || null,
            designation: u.designation || null,
            city_name: u.city_name || null,
            state_name: u.state_name || null,
            district_name: u.district_name || null,
            email: u.email || null,
            mobile: u.mobile || null,
            is_connected: u.is_connected || false,
          };
          setProfile(freshProfile);
        }

        try {
          const galleryRes = await getUserGallery(pro.user_id);
          if (galleryRes.success && galleryRes.photos.length > 0) {
            const urls = galleryRes.photos
              .map((p) => buildImageUrl(p.gallery_photo))
              .filter(Boolean);
            setGalleryImages(urls);
          } else {
            const avatar = freshProfile?.avatar || pro?.avatar;
            setGalleryImages(avatar ? [avatar] : []);
          }
        } catch (e) {
          const avatar = freshProfile?.avatar || pro?.avatar;
          setGalleryImages(avatar ? [avatar] : []);
        } finally {
          setGalleryLoading(false);
        }

        if (checkConnectionStatus) {
          const statusRes = await checkConnectionStatus(pro.user_id);
          if (statusRes?.success) {
            setConnStatus(statusRes.status || 'none');
          }
        }
      } catch (error) {
        console.log('❌ Profile load error:', error);
        setGalleryLoading(false);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pro?.user_id]);

  // ✅ Verification alert helper — OK only, no Upload Documents CTA
  const showVerificationAlert = () => {
    Alert.alert(
      'Verification Required',
      'Your account is pending admin verification. Connect, chat and plan purchase will be enabled once verified.',
      [{ text: 'OK' }]
    );
  };

  const handleMessage = () => {
    if (requiresVerification) {
      showVerificationAlert();
      return;
    }

    if (!canInteract) {
      Alert.alert('Chat Restricted', restrictionReason, [{ text: 'OK' }]);
      return;
    }
    if (connStatus !== CONNECTION_STATUS.ACCEPTED) {
      Alert.alert('Not Connected', 'You need to be connected to send messages.', [
        { text: 'OK' },
      ]);
      return;
    }
    navigation.navigate('ChatRoom', {
      chat: {
        user_id: profile.user_id,
        name: profile.name,
        role: profile.category,
        role_id: profile.role_id,
        avatar: profile.avatar,
        verified: profile.verified,
      },
    });
  };

  // ✅ GATED: Connect with NO PLAN support
  const handleConnect = async () => {
    if (requiresVerification) {
      showVerificationAlert();
      return;
    }

    if (!canInteract) {
      Alert.alert('Connection Restricted', restrictionReason, [{ text: 'OK' }]);
      return;
    }
    if (connStatus === CONNECTION_STATUS.ACCEPTED) {
      navigation.navigate('ChatRoom', {
        chat: {
          user_id: profile.user_id,
          name: profile.name,
          role: profile.category,
          role_id: profile.role_id,
          avatar: profile.avatar,
          verified: profile.verified,
        },
      });
      return;
    }
    if (connStatus === CONNECTION_STATUS.PENDING) {
      Alert.alert('Request Pending', 'Your connection request is already pending.');
      return;
    }
    if (sendingRequest) return;
    setSendingRequest(true);

    try {
      const res = await sendConnectionRequest(
        profile.user_id,
        'Hi, I would like to connect!'
      );
      if (res?.success) {
        setConnStatus(CONNECTION_STATUS.PENDING);
        Alert.alert('Success', 'Connection request sent!');
      } else if (res?.verification_required) {
        showVerificationAlert();
      } else if (res?.no_plan) {
        Alert.alert(
          'Plan Required',
          'Purchase a plan to send connection requests.',
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'View Plans',
              onPress: () =>
                navigation.navigate('ReferEarn', {
                  screen: 'PlansPricing',
                }),
            },
          ]
        );
      } else if (res?.limit_reached) {
        Alert.alert('Limit Reached', res.error || 'Daily connection limit reached.');
      } else if (res?.restriction === 'role_based') {
        Alert.alert('Restricted', res.error || 'Not allowed.');
      } else {
        Alert.alert('Error', res?.error || 'Failed to send request');
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setSendingRequest(false);
    }
  };

  const getConnectLabel = () => {
    if (connStatus === CONNECTION_STATUS.ACCEPTED) return 'Chat Now';
    if (connStatus === CONNECTION_STATUS.PENDING) return 'Pending';
    if (connStatus === CONNECTION_STATUS.REJECTED) return 'Reconnect';
    return 'Connect';
  };

  const serviceTags = useMemo(() => {
    if (!hasValue(profile?.services) || typeof profile.services !== 'string') {
      return [];
    }
    return profile.services
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [profile?.services]);

  const visibleTags = serviceTags.slice(0, 3);
  const extraTagCount = serviceTags.length - 3;

  const tagColors = [
    { bg: C.blueSoft, border: C.blue, text: C.blue },
    { bg: C.orangeSoft, border: C.orange, text: C.orange },
    { bg: C.purpleSoft, border: C.purple, text: C.purple },
  ];

  // ✅ ROLE-BASED TABS
  const visibleTabs = useMemo(() => {
    const all = [
      { id: 'overview', label: 'Overview', icon: 'home' },
      {
        id: 'media',
        label: 'Media',
        icon: 'image',
        show: galleryImages.length > 0,
      },
      {
        id: 'career',
        label: 'Career',
        icon: 'briefcase',
        show: hasValue(profile?.experience),
      },
      // ✅ INVESTOR — Investment tab
      {
        id: 'investor',
        label: 'Investment',
        icon: 'target',
        show:
          isInvestor &&
          (hasValue(profile?.investor_type_name) ||
            hasValue(profile?.investment_experience_name) ||
            hasValue(profile?.preferred_investment_amount_name) ||
            hasValue(profile?.investor_interest_name)),
      },
      {
        id: 'services',
        label: 'Services',
        icon: 'settings',
        show: serviceTags.length > 0,
      },
      // ✅ NON-INVESTOR — Registration tab
      {
        id: 'registration',
        label: 'Registration',
        icon: 'shield',
        show:
          !isInvestor &&
          (hasValue(profile?.registration_name) ||
            hasValue(profile?.registration_number) ||
            hasValue(profile?.registration_license_number)),
      },
      // ✅ NON-INVESTOR — Company tab
      {
        id: 'company',
        label: 'Company',
        icon: 'office-building',
        show:
          !isInvestor &&
          (hasValue(profile?.company_name) || hasValue(profile?.designation)),
      },
      // ✅ NON-INVESTOR — Office tab
      {
        id: 'office',
        label: 'Office',
        icon: 'map-pin',
        show:
          !isInvestor &&
          (hasValue(profile?.registered_address) ||
            hasValue(profile?.website) ||
            hasValue(profile?.location)),
      },
      // ✅ NON-INVESTOR — Branches tab
      {
        id: 'branches',
        label: 'Branches',
        icon: 'git-branch',
        show: !isInvestor && hasValue(profile?.branches),
      },
    ];
    return all.filter((t) => t.show === undefined || t.show);
  }, [profile, serviceTags, galleryImages, isInvestor]);

  useEffect(() => {
    const idx = visibleTabs.findIndex((t) => t.id === activeTab);
    if (tabScrollRef.current && idx >= 0) {
      tabScrollRef.current.scrollTo({ x: idx * 100 - 40, animated: true });
    }
  }, [activeTab, visibleTabs]);

  if (loading || !profile) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={C.navy} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  const renderOverview = () => {
    const keyInfoRows = [];
    if (hasValue(profile.experience)) {
      keyInfoRows.push({
        icon: 'briefcase',
        iconBg: C.blueSoft,
        iconColor: C.blue,
        label: 'Experience',
        value: profile.experience,
      });
    }
    if (hasValue(profile.clients_served)) {
      keyInfoRows.push({
        icon: 'users',
        iconBg: C.greenSoft,
        iconColor: C.green,
        label: 'Clients Served',
        value: profile.clients_served,
      });
    }
    if (hasValue(profile.rating)) {
      keyInfoRows.push({
        icon: 'star',
        iconBg: C.amberSoft,
        iconColor: C.amber,
        label: 'Rating',
        value: profile.rating,
      });
    }
    if (hasValue(profile.avg_response_time)) {
      keyInfoRows.push({
        icon: 'clock',
        iconBg: C.orangeSoft,
        iconColor: C.orange,
        label: 'Response Time',
        value: profile.avg_response_time,
      });
    }
    if (hasValue(profile.language)) {
      keyInfoRows.push({
        icon: 'globe',
        iconBg: C.purpleSoft,
        iconColor: C.purple,
        label: 'Language',
        value: profile.language,
      });
    }
    if (hasValue(profile.location)) {
      keyInfoRows.push({
        icon: 'map-pin',
        iconBg: C.redSoft,
        iconColor: C.red,
        label: 'Location',
        value: profile.location,
      });
    }
    if (hasValue(profile.total_connections)) {
      keyInfoRows.push({
        icon: 'link-2',
        iconBg: C.tealSoft,
        iconColor: C.teal,
        label: 'Connections',
        value: String(profile.total_connections),
      });
    }

    // ✅ INVESTOR — investment rows (overview me bhi dikhenge)
    const investorRows = [];
    if (isInvestor) {
      if (hasValue(profile.investor_type_name)) {
        investorRows.push({
          icon: 'user',
          iconBg: C.purpleSoft,
          iconColor: C.purple,
          label: 'Investor Type',
          value: profile.investor_type_name,
        });
      }
      if (hasValue(profile.investment_experience_name)) {
        investorRows.push({
          icon: 'award',
          iconBg: C.goldSoft,
          iconColor: C.goldDeep,
          label: 'Investment Experience',
          value: profile.investment_experience_name,
        });
      }
      if (hasValue(profile.preferred_investment_amount_name)) {
        investorRows.push({
          icon: 'dollar-sign',
          iconBg: C.greenSoft,
          iconColor: C.green,
          label: 'Preferred Investment Amount',
          value: profile.preferred_investment_amount_name,
        });
      }
      if (hasValue(profile.investor_interest_name)) {
        investorRows.push({
          icon: 'target',
          iconBg: C.blueSoft,
          iconColor: C.blue,
          label: 'Investor Interest',
          value: profile.investor_interest_name,
        });
      }
    }

    return (
      <View style={styles.tabContent}>
        {hasValue(profile.about) && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconCircle, { backgroundColor: C.gold }]}>
                <Feather name="user" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>About Me</Text>
              {profile.verified && (
                <View style={styles.verifiedMiniBadge}>
                  <MaterialCommunityIcons
                    name="shield-check"
                    size={10}
                    color={C.white}
                  />
                  <Text style={styles.verifiedMiniText}>Verified</Text>
                </View>
              )}
            </View>
            <View style={styles.aboutBox}>
              <Text style={styles.aboutText}>{profile.about}</Text>
            </View>
          </View>
        )}

        {/* ✅ DECLARATION SECTION — shown when available */}
        {hasValue(profile.declaration_text) && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconCircle, { backgroundColor: C.navy }]}>
                <Feather name="file-text" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Declaration</Text>
            </View>
            <View style={styles.declarationBox}>
              <Text style={styles.declarationText}>
                {profile.declaration_text}
              </Text>
            </View>
          </View>
        )}

        {/* ✅ INVESTOR — Investment summary in Overview */}
        {isInvestor && investorRows.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconCircle, { backgroundColor: C.purple }]}>
                <Feather name="target" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Investment Profile</Text>
            </View>
            <View style={styles.infoTable}>
              {investorRows.map((row, i) => (
                <InfoRow key={i} {...row} />
              ))}
            </View>
          </View>
        )}

        {serviceTags.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconCircle, { backgroundColor: C.orange }]}>
                <Feather name="settings" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Services Offered</Text>
            </View>
            <View style={styles.servicesGrid}>
              {serviceTags.map((label, i) => (
                <View key={i} style={styles.servicePill}>
                  <Feather name="check-circle" size={12} color={C.green} />
                  <Text style={styles.servicePillText} numberOfLines={1}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {keyInfoRows.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconCircle, { backgroundColor: C.amber }]}>
                <Feather name="info" size={14} color={C.white} />
              </View>
              <Text style={styles.sectionTitle}>Key Information</Text>
            </View>
            <View style={styles.infoTable}>
              {keyInfoRows.map((row, i) => (
                <InfoRow key={i} {...row} />
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconCircle, { backgroundColor: C.blue }]}>
              <Feather name="grid" size={14} color={C.white} />
            </View>
            <Text style={styles.sectionTitle}>Explore Full Profile</Text>
          </View>
          <View style={styles.actionCardsWrap}>
            {hasValue(profile.experience) && (
              <ActionCard
                icon="briefcase"
                iconColor={C.navy}
                iconBg={C.borderLight}
                title="Career & Experience"
                subtitle={profile.experience}
                onPress={() => setActiveTab('career')}
              />
            )}

            {/* ✅ INVESTOR — Investment tab action card */}
            {isInvestor && investorRows.length > 0 && (
              <ActionCard
                icon="target"
                iconColor={C.purple}
                iconBg={C.purpleSoft}
                title="Investment Profile"
                subtitle={profile.investor_type_name || 'View details'}
                onPress={() => setActiveTab('investor')}
              />
            )}

            {/* ✅ NON-INVESTOR action cards */}
            {!isInvestor && hasValue(profile.registration_name) && (
              <ActionCard
                icon="shield"
                iconColor={C.success}
                iconBg={C.greenSoft}
                title="Registration Details"
                subtitle={profile.registration_name}
                onPress={() => setActiveTab('registration')}
              />
            )}
            {!isInvestor &&
              (hasValue(profile.company_name) ||
                hasValue(profile.designation)) && (
                <ActionCard
                  icon="home"
                  iconColor={C.blue}
                  iconBg={C.blueSoft}
                  title="Company Details"
                  subtitle={profile.company_name || profile.designation}
                  onPress={() => setActiveTab('company')}
                />
              )}
            {!isInvestor &&
              (hasValue(profile.registered_address) ||
                hasValue(profile.website)) && (
                <ActionCard
                  icon="map-pin"
                  iconColor={C.purple}
                  iconBg={C.purpleSoft}
                  title="Office Information"
                  subtitle={profile.registered_address || profile.website}
                  onPress={() => setActiveTab('office')}
                />
              )}
            {!isInvestor && hasValue(profile.branches) && (
              <ActionCard
                icon="git-branch"
                iconColor={C.teal}
                iconBg={C.tealSoft}
                title="Branches"
                subtitle={profile.branches}
                onPress={() => setActiveTab('branches')}
              />
            )}

            {galleryImages.length > 0 && (
              <ActionCard
                icon="image"
                iconColor={C.pink}
                iconBg={C.pinkSoft}
                title="Media & Photos"
                subtitle={`${galleryImages.length} photo${galleryImages.length > 1 ? 's' : ''}`}
                onPress={() => setActiveTab('media')}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderMedia = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconCircle, { backgroundColor: C.pink }]}>
            <Feather name="image" size={14} color={C.white} />
          </View>
          <Text style={styles.sectionTitle}>
            Media Gallery ({galleryImages.length})
          </Text>
        </View>

        {galleryLoading ? (
          <View style={styles.mediaLoader}>
            <ActivityIndicator size="small" color={C.navy} />
            <Text style={styles.mediaLoaderText}>Loading photos...</Text>
          </View>
        ) : galleryImages.length > 0 ? (
          <View style={styles.mediaGrid}>
            {galleryImages.map((img, i) => (
              <View key={i} style={styles.mediaImageWrap}>
                <Image
                  source={{ uri: img || FALLBACK_IMAGE }}
                  style={styles.mediaImage}
                  onError={(e) =>
                    console.log(
                      '❌ [PROFILE DETAILS] MEDIA IMAGE ERROR:',
                      img,
                      e.nativeEvent
                    )
                  }
                  onLoad={() =>
                    console.log('✅ [PROFILE DETAILS] MEDIA IMAGE LOADED:', img)
                  }
                />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyTab}>
            <Feather name="image" size={32} color={C.grayLight} />
            <Text style={styles.emptyTabText}>No photos uploaded</Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderCareer = () => {
    const rows = [];
    if (hasValue(profile.experience)) {
      rows.push({
        icon: 'award',
        iconBg: C.goldSoft,
        iconColor: C.goldDeep,
        label: 'Total Experience',
        value: profile.experience,
      });
    }
    if (hasValue(profile.clients_served)) {
      rows.push({
        icon: 'user-check',
        iconBg: C.greenSoft,
        iconColor: C.green,
        label: 'Clients Served',
        value: profile.clients_served,
      });
    }
    if (hasValue(profile.avg_response_time)) {
      rows.push({
        icon: 'zap',
        iconBg: C.amberSoft,
        iconColor: C.amber,
        label: 'Avg Response Time',
        value: profile.avg_response_time,
      });
    }
    if (hasValue(profile.rating)) {
      rows.push({
        icon: 'trending-up',
        iconBg: C.blueSoft,
        iconColor: C.blue,
        label: 'Rating',
        value: profile.rating,
      });
    }

    return (
      <View style={styles.tabContent}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconCircle, { backgroundColor: C.navy }]}>
              <Feather name="briefcase" size={14} color={C.white} />
            </View>
            <Text style={styles.sectionTitle}>Career & Experience</Text>
          </View>
          <View style={styles.infoTable}>
            {rows.map((row, i) => (
              <InfoRow key={i} {...row} />
            ))}
          </View>
        </View>
      </View>
    );
  };

  // ✅ INVESTOR — Investment tab content
  const renderInvestor = () => {
    const rows = [];
    if (hasValue(profile.investor_type_name)) {
      rows.push({
        icon: 'user',
        iconBg: C.purpleSoft,
        iconColor: C.purple,
        label: 'Investor Type',
        value: profile.investor_type_name,
      });
    }
    if (hasValue(profile.investment_experience_name)) {
      rows.push({
        icon: 'award',
        iconBg: C.goldSoft,
        iconColor: C.goldDeep,
        label: 'Investment Experience',
        value: profile.investment_experience_name,
      });
    }
    if (hasValue(profile.preferred_investment_amount_name)) {
      rows.push({
        icon: 'dollar-sign',
        iconBg: C.greenSoft,
        iconColor: C.green,
        label: 'Preferred Investment Amount',
        value: profile.preferred_investment_amount_name,
      });
    }
    if (hasValue(profile.investor_interest_name)) {
      rows.push({
        icon: 'target',
        iconBg: C.blueSoft,
        iconColor: C.blue,
        label: 'Investor Interest',
        value: profile.investor_interest_name,
      });
    }

    return (
      <View style={styles.tabContent}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconCircle, { backgroundColor: C.purple }]}>
              <Feather name="target" size={14} color={C.white} />
            </View>
            <Text style={styles.sectionTitle}>Investment Profile</Text>
          </View>

          {rows.length > 0 ? (
            <View style={styles.infoTable}>
              {rows.map((row, i) => (
                <InfoRow key={i} {...row} />
              ))}
            </View>
          ) : (
            <View style={styles.emptyTab}>
              <Feather name="target" size={32} color={C.grayLight} />
              <Text style={styles.emptyTabText}>No investment details</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderServices = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconCircle, { backgroundColor: C.orange }]}>
            <Feather name="settings" size={14} color={C.white} />
          </View>
          <Text style={styles.sectionTitle}>Services Offered</Text>
        </View>
        {serviceTags.length > 0 ? (
          <View style={styles.servicesGrid}>
            {serviceTags.map((label, i) => (
              <View key={i} style={styles.servicePill}>
                <Feather name="check-circle" size={12} color={C.green} />
                <Text style={styles.servicePillText}>{label}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyTab}>
            <Feather name="settings" size={32} color={C.grayLight} />
            <Text style={styles.emptyTabText}>No services added</Text>
          </View>
        )}
      </View>
    </View>
  );

  // ✅ NON-INVESTOR — Registration tab content
  const renderRegistration = () => {
    const rows = [];
    if (hasValue(profile.registration_name)) {
      rows.push({
        icon: 'award',
        iconBg: C.greenSoft,
        iconColor: C.success,
        label: 'Registration Type',
        value: profile.registration_name,
      });
    }
    if (hasValue(profile.registration_license_number)) {
      rows.push({
        icon: 'hash',
        iconBg: C.blueSoft,
        iconColor: C.blue,
        label: 'License Number',
        value: profile.registration_license_number,
      });
    }
    if (hasValue(profile.registration_number)) {
      rows.push({
        icon: 'file-text',
        iconBg: C.amberSoft,
        iconColor: C.amber,
        label: 'Registration Number',
        value: profile.registration_number,
      });
    }
    if (hasValue(profile.registration_details)) {
      rows.push({
        icon: 'info',
        iconBg: C.purpleSoft,
        iconColor: C.purple,
        label: 'Details',
        value: profile.registration_details,
      });
    }

    return (
      <View style={styles.tabContent}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconCircle, { backgroundColor: C.success }]}>
              <Feather name="shield" size={14} color={C.white} />
            </View>
            <Text style={styles.sectionTitle}>Registration Details</Text>
          </View>
          <View style={styles.infoTable}>
            {rows.map((row, i) => (
              <InfoRow key={i} {...row} />
            ))}
          </View>
        </View>
      </View>
    );
  };

  // ✅ NON-INVESTOR — Company tab content
  const renderCompany = () => {
    const rows = [];
    if (hasValue(profile.company_name)) {
      rows.push({
        icon: 'briefcase',
        iconBg: C.blueSoft,
        iconColor: C.blue,
        label: 'Company Name',
        value: profile.company_name,
      });
    }
    if (hasValue(profile.designation)) {
      rows.push({
        icon: 'award',
        iconBg: C.amberSoft,
        iconColor: C.amber,
        label: 'Designation',
        value: profile.designation,
      });
    }
    if (hasValue(profile.website)) {
      rows.push({
        icon: 'globe',
        iconBg: C.purpleSoft,
        iconColor: C.purple,
        label: 'Website',
        value: profile.website,
      });
    }

    return (
      <View style={styles.tabContent}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconCircle, { backgroundColor: C.orange }]}>
              <MaterialCommunityIcons
                name="office-building"
                size={14}
                color={C.white}
              />
            </View>
            <Text style={styles.sectionTitle}>Company Details</Text>
          </View>
          <View style={styles.infoTable}>
            {rows.map((row, i) => (
              <InfoRow key={i} {...row} />
            ))}
          </View>
        </View>
      </View>
    );
  };

  // ✅ NON-INVESTOR — Office tab content (Contact gated by is_connected)
  const renderOffice = () => {
    const rows = [];
    if (hasValue(profile.registered_address)) {
      rows.push({
        icon: 'home',
        iconBg: C.purpleSoft,
        iconColor: C.purple,
        label: 'Office Address',
        value: profile.registered_address,
      });
    }
    if (hasValue(profile.website)) {
      rows.push({
        icon: 'globe',
        iconBg: C.blueSoft,
        iconColor: C.blue,
        label: 'Website',
        value: profile.website,
      });
    }
    if (hasValue(profile.location)) {
      rows.push({
        icon: 'map-pin',
        iconBg: C.redSoft,
        iconColor: C.red,
        label: 'Location',
        value: profile.location,
      });
    }

    // ✅ Contact Info GATED by `is_connected`
    if (profile.is_connected) {
      if (hasValue(profile.mobile)) {
        rows.push({
          icon: 'phone',
          iconBg: C.greenSoft,
          iconColor: C.green,
          label: 'Mobile Number',
          value: profile.mobile,
        });
      }
      if (hasValue(profile.email)) {
        rows.push({
          icon: 'mail',
          iconBg: C.blueSoft,
          iconColor: C.blue,
          label: 'Email ID',
          value: profile.email,
        });
      }
    }

    return (
      <View style={styles.tabContent}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconCircle, { backgroundColor: C.purple }]}>
              <Feather name="map-pin" size={14} color={C.white} />
            </View>
            <Text style={styles.sectionTitle}>Office Information</Text>
          </View>
          <View style={styles.infoTable}>
            {rows.map((row, i) => (
              <InfoRow key={i} {...row} />
            ))}
          </View>
          {!profile.is_connected && (
            <Text style={styles.gateHintText}>
              * Connect to view contact details.
            </Text>
          )}
        </View>
      </View>
    );
  };

  // ✅ NON-INVESTOR — Branches tab content
  const renderBranches = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconCircle, { backgroundColor: C.teal }]}>
            <Feather name="git-branch" size={14} color={C.white} />
          </View>
          <Text style={styles.sectionTitle}>Branches</Text>
        </View>
        <View style={styles.branchesBox}>
          <Text style={styles.branchesText}>{profile.branches}</Text>
        </View>
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'media':
        return renderMedia();
      case 'career':
        return renderCareer();
      case 'investor':
        return renderInvestor();
      case 'services':
        return renderServices();
      case 'registration':
        return renderRegistration();
      case 'company':
        return renderCompany();
      case 'office':
        return renderOffice();
      case 'branches':
        return renderBranches();
      default:
        return renderOverview();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* ✅ UNVERIFIED BANNER (top) */}
        {requiresVerification && <UnverifiedBanner />}

        {/* ══════ PROFILE CARD ══════ */}
        <View style={styles.idCard}>
          <TouchableOpacity
            style={styles.backBtnInline}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={18} color={C.navy} />
          </TouchableOpacity>

          <View style={styles.profileTopRow}>
            <View style={styles.profileAvatarWrap}>
              <Image
                source={{ uri: profile.avatar || FALLBACK_IMAGE }}
                style={styles.profileAvatar}
                onError={(e) =>
                  console.log(
                    '❌ [PROFILE DETAILS] AVATAR ERROR:',
                    profile.avatar,
                    e.nativeEvent
                  )
                }
                onLoad={() =>
                  console.log(
                    '✅ [PROFILE DETAILS] AVATAR LOADED:',
                    profile.avatar
                  )
                }
              />
              {profile.verified && (
                <View style={styles.verifiedDot}>
                  <MaterialCommunityIcons name="check" size={9} color={C.white} />
                </View>
              )}
            </View>

            <View style={styles.profileInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.profileName} numberOfLines={1}>
                  {profile.name}
                </Text>
                {profile.verified && (
                  <MaterialCommunityIcons
                    name="check-decagram"
                    size={16}
                    color={C.blue}
                  />
                )}
              </View>

              {hasValue(profile.category) ? (
                <Text style={styles.profileRole} numberOfLines={1}>
                  {profile.category}
                </Text>
              ) : null}

              {hasValue(profile.location) ? (
                <View style={styles.locationRow}>
                  <Feather name="map-pin" size={10} color={C.gray} />
                  <Text style={styles.locationText} numberOfLines={1}>
                    {profile.location}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {visibleTags.length > 0 && (
            <View style={styles.tagsRow}>
              {visibleTags.map((tag, i) => {
                const colorSet = tagColors[i % tagColors.length];
                return (
                  <View
                    key={i}
                    style={[
                      styles.tag,
                      {
                        backgroundColor: colorSet.bg,
                        borderColor: colorSet.border,
                      },
                    ]}
                  >
                    <Text style={[styles.tagText, { color: colorSet.text }]}>
                      {tag}
                    </Text>
                  </View>
                );
              })}
              {extraTagCount > 0 && (
                <View style={[styles.tag, styles.tagMore]}>
                  <Text style={styles.tagMoreText}>+{extraTagCount}</Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[
                styles.connectBtn,
                (!canInteract ||
                  connStatus === CONNECTION_STATUS.PENDING ||
                  sendingRequest) && { opacity: 0.5 },
              ]}
              onPress={handleConnect}
              disabled={
                !canInteract ||
                connStatus === CONNECTION_STATUS.PENDING ||
                sendingRequest
              }
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={
                  connStatus === CONNECTION_STATUS.ACCEPTED
                    ? [C.success, C.green]
                    : [C.goldBright, C.gold, C.goldDeep]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.connectBtnGradient}
              >
                {sendingRequest ? (
                  <ActivityIndicator size="small" color={C.white} />
                ) : (
                  <>
                    <Feather
                      name={
                        connStatus === CONNECTION_STATUS.ACCEPTED
                          ? 'message-circle'
                          : connStatus === CONNECTION_STATUS.PENDING
                          ? 'clock'
                          : 'user-plus'
                      }
                      size={14}
                      color={C.white}
                    />
                    <Text style={styles.connectBtnText}>
                      {getConnectLabel()}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.messageBtn,
                (!canInteract ||
                  connStatus !== CONNECTION_STATUS.ACCEPTED) && {
                  opacity: 0.5,
                },
              ]}
              onPress={handleMessage}
              activeOpacity={0.85}
            >
              <Feather name="message-circle" size={14} color={C.navy} />
              <Text style={styles.messageBtnText}>Message</Text>
            </TouchableOpacity>
          </View>

          {!canInteract && hasValue(restrictionReason) && (
            <View style={styles.restrictionBanner}>
              <MaterialCommunityIcons
                name="alert-circle"
                size={14}
                color={C.amber}
              />
              <Text style={styles.restrictionText}>{restrictionReason}</Text>
            </View>
          )}
        </View>

        {/* ══════ TABS ══════ */}
        <View style={styles.tabsContainer}>
          <ScrollView
            ref={tabScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScrollContent}
          >
            {visibleTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const isMCIcon = MC_ICONS.includes(tab.icon);
              const iconColor = isActive ? C.white : C.navy;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.tabItem, isActive && styles.tabItemActive]}
                  onPress={() => setActiveTab(tab.id)}
                  activeOpacity={0.7}
                >
                  {isMCIcon ? (
                    <MaterialCommunityIcons
                      name={tab.icon}
                      size={13}
                      color={iconColor}
                    />
                  ) : (
                    <Feather name={tab.icon} size={13} color={iconColor} />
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

        {/* ══════ TAB CONTENT ══════ */}
        {renderTabContent()}

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            MARKET CONNECT • VERIFIED NETWORK
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  loadingContainer: { justifyContent: 'center', alignItems: 'center' },
  loadingText: {
    marginTop: 12,
    color: C.gray,
    fontWeight: '600',
    fontSize: 13,
  },

  idCard: {
    backgroundColor: C.white,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  backBtnInline: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileAvatarWrap: { position: 'relative' },
  profileAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2.5,
    borderColor: C.goldBorder,
    backgroundColor: C.borderLight,
  },
  verifiedDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.success,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: C.white,
  },
  profileInfo: { flex: 1, gap: 3 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '900',
    color: C.textDark,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  profileRole: {
    fontSize: 12,
    color: C.verified,
    fontWeight: '700',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    fontSize: 11,
    color: C.gray,
    fontWeight: '600',
    flexShrink: 1,
  },

  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  tagMore: {
    backgroundColor: C.borderLight,
    borderColor: C.border,
  },
  tagMoreText: {
    fontSize: 10,
    fontWeight: '800',
    color: C.gray,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  connectBtn: {
    flex: 1.4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  connectBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
  },
  connectBtnText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  messageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: C.navy,
    backgroundColor: C.white,
  },
  messageBtnText: {
    color: C.navy,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  restrictionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: C.amberSoft,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: C.amber,
  },
  restrictionText: {
    flex: 1,
    fontSize: 11,
    color: C.amber,
    fontWeight: '600',
    lineHeight: 15,
  },

  tabsContainer: {
    backgroundColor: C.white,
    marginTop: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  tabsScrollContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: C.borderLight,
  },
  tabItemActive: {
    backgroundColor: C.navy,
  },
  tabLabel: {
    fontSize: 11.5,
    color: C.navy,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: C.white,
    fontWeight: '900',
  },

  tabContent: {
    padding: 12,
  },

  section: {
    marginBottom: 16,
  },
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
    flex: 1,
  },
  verifiedMiniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.success,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  verifiedMiniText: {
    color: C.white,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  aboutBox: {
    backgroundColor: C.white,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  aboutText: {
    fontSize: 13,
    color: C.textDark,
    lineHeight: 20,
    fontWeight: '500',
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
    paddingVertical: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  infoRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  infoRowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoRowLabel: {
    fontSize: 12.5,
    color: C.gray,
    fontWeight: '600',
  },
  infoRowValue: {
    fontSize: 12.5,
    color: C.textDark,
    fontWeight: '800',
    textAlign: 'right',
    flexShrink: 1,
    maxWidth: '55%',
  },

  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  servicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    maxWidth: '100%',
  },
  servicePillText: {
    fontSize: 11.5,
    color: C.textDark,
    fontWeight: '700',
  },

  actionCardsWrap: {
    gap: 8,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  actionCardIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCardContent: {
    flex: 1,
    gap: 2,
  },
  actionCardTitle: {
    fontSize: 12.5,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 0.2,
  },
  actionCardSubtitle: {
    fontSize: 10.5,
    color: C.gray,
    fontWeight: '500',
    lineHeight: 14,
  },

  branchesBox: {
    backgroundColor: C.white,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  branchesText: {
    fontSize: 12.5,
    color: C.textDark,
    fontWeight: '700',
    lineHeight: 19,
  },

  mediaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mediaImageWrap: {
    width: '48%',
    height: 140,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.borderLight,
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  mediaLoader: {
    paddingVertical: 30,
    alignItems: 'center',
    gap: 8,
  },
  mediaLoaderText: {
    fontSize: 11.5,
    color: C.gray,
    fontWeight: '600',
  },

  emptyTab: {
    alignItems: 'center',
    paddingVertical: 30,
    gap: 8,
    backgroundColor: C.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  emptyTabText: {
    fontSize: 12,
    color: C.gray,
    fontWeight: '600',
  },

  gateHintText: {
    marginTop: 8,
    fontSize: 10.5,
    color: C.orange,
    fontStyle: 'italic',
    textAlign: 'center',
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
    color: C.gray,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
});
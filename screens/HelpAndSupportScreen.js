// screens/HelpAndSupportScreen.js — Full contact info visible
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Linking,
  Animated,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_W } = Dimensions.get('window');

// ═══════════════════════════════════════════
// PALETTE — OFFICIAL
// ═══════════════════════════════════════════
const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  navyMid: '#0B4F8A',
  saffron: '#FF9933',
  green: '#138808',
  gold: '#C8A951',
  bg: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF2F7',
  white: '#FFFFFF',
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
  purple: '#6D28D9',
  purpleSoft: '#EDE9FE',
};

const isSmall = SCREEN_W < 360;
const isTablet = SCREEN_W >= 600;
const PAD = isSmall ? 12 : isTablet ? 24 : 16;

// ═══════════════════════════════════════════
// PAGE DIVIDER — No dashed lines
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
// COMPONENT
// ═══════════════════════════════════════════
export default function HelpAndSupportScreen({ navigation }) {
  const { user, getFaqs, getWebsiteData } = useAuth();

  const [faqs, setFaqs] = useState([]);
  const [faqLoading, setFaqLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);

  const [website, setWebsite] = useState(null);
  const [websiteLoading, setWebsiteLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  // ═══════════════════════════════════════════
  // FETCH FAQS
  // ═══════════════════════════════════════════
  const fetchFaqs = async () => {
    setFaqLoading(true);
    try {
      const result = await getFaqs();
      if (result.success) {
        setFaqs(result.faqs || []);
      } else {
        setFaqs([]);
      }
    } catch (error) {
      console.log('❌ FAQs fetch error:', error);
      setFaqs([]);
    } finally {
      setFaqLoading(false);
    }
  };

  // ═══════════════════════════════════════════
  // FETCH WEBSITE DATA
  // ═══════════════════════════════════════════
  const fetchWebsiteData = async () => {
    setWebsiteLoading(true);
    try {
      const result = await getWebsiteData();
      if (result.success && result.website) {
        setWebsite(result.website);
      } else {
        setWebsite(null);
      }
    } catch (error) {
      console.log('❌ Website data fetch error:', error);
      setWebsite(null);
    } finally {
      setWebsiteLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
    fetchWebsiteData();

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

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchFaqs(), fetchWebsiteData()]);
    setRefreshing(false);
  };

  // ═══════════════════════════════════════════
  // FILTER FAQS
  // ═══════════════════════════════════════════
  const filteredFaqs = faqs.filter((faq) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (faq.question && faq.question.toLowerCase().includes(q)) ||
      (faq.answer && faq.answer.toLowerCase().includes(q))
    );
  });

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  // ═══════════════════════════════════════════
  // CONTACT HANDLERS
  // ═══════════════════════════════════════════
  const handleEmail = () => {
    const email = website?.email || 'support@marketconnect.com';
    Linking.openURL(`mailto:${email}`).catch(() =>
      Alert.alert('Error', 'Could not open email app')
    );
  };

  const handleCall = () => {
    const mobile = website?.mobile || '+911234567890';
    Linking.openURL(`tel:${mobile}`).catch(() =>
      Alert.alert('Error', 'Could not open dialer')
    );
  };

  const handleWhatsApp = () => {
    const whatsapp = website?.whatsapp || '911234567890';
    const cleanNumber = whatsapp.replace(/[^0-9]/g, '');
    Linking.openURL(`https://wa.me/${cleanNumber}`).catch(() =>
      Alert.alert('Error', 'Could not open WhatsApp')
    );
  };

  // ✅ FULL values — no truncation
  const emailFull = website?.email || 'support@marketconnect.com';
  const mobileFull = website?.mobile || '+91 12345 67890';
  const whatsappFull = website?.whatsapp || '911234567890';

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* HEADER */}
          <LinearGradient
            colors={[C.navyDark, C.navy, C.navyMid]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBanner}
          >
            <View style={styles.heroRow}>
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => navigation?.goBack()}
                activeOpacity={0.7}
              >
                <Feather name="arrow-left" size={18} color={C.white} />
              </TouchableOpacity>

              <View style={styles.heroTitleWrap}>
                <Text style={styles.heroTitle}>Help & Support</Text>
                <Text style={styles.heroSub}>
                  We're here to help you 24/7
                </Text>
              </View>

              <View style={styles.heroIconCircle}>
                <MaterialCommunityIcons
                  name="lifebuoy"
                  size={22}
                  color={C.gold}
                />
              </View>
            </View>
          </LinearGradient>

          {/* QUICK CONTACT */}
          <PageDivider label="Quick Contact" icon="phone-outline" />

          <View style={[styles.section, { paddingHorizontal: PAD }]}>
            {websiteLoading ? (
              <View style={styles.contactLoadingWrap}>
                <ActivityIndicator size="small" color={C.navy} />
              </View>
            ) : (
              <View style={styles.contactRow}>
                {/* EMAIL */}
                <TouchableOpacity
                  style={styles.contactCard}
                  onPress={handleEmail}
                  activeOpacity={0.85}
                >
                  <View
                    style={[
                      styles.contactIconWrap,
                      { backgroundColor: C.verifiedSoft },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="email-outline"
                      size={22}
                      color={C.verified}
                    />
                  </View>
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactValue}>
                    {emailFull}
                  </Text>
                </TouchableOpacity>

                {/* CALL */}
                <TouchableOpacity
                  style={styles.contactCard}
                  onPress={handleCall}
                  activeOpacity={0.85}
                >
                  <View
                    style={[
                      styles.contactIconWrap,
                      { backgroundColor: C.successSoft },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="phone-outline"
                      size={22}
                      color={C.success}
                    />
                  </View>
                  <Text style={styles.contactLabel}>Call</Text>
                  <Text style={styles.contactValue}>
                    {mobileFull}
                  </Text>
                </TouchableOpacity>

                {/* WHATSAPP */}
                <TouchableOpacity
                  style={styles.contactCard}
                  onPress={handleWhatsApp}
                  activeOpacity={0.85}
                >
                  <View
                    style={[
                      styles.contactIconWrap,
                      { backgroundColor: C.successSoft },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="whatsapp"
                      size={22}
                      color={C.success}
                    />
                  </View>
                  <Text style={styles.contactLabel}>WhatsApp</Text>
                  <Text style={styles.contactValue}>
                    {whatsappFull}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* FAQ SECTION */}
          <PageDivider
            label="Frequently Asked Questions"
            icon="comment-question-outline"
          />

          <View style={[styles.section, { paddingHorizontal: PAD }]}>
            {/* Search Bar */}
            <View style={styles.searchBar}>
              <MaterialCommunityIcons
                name="magnify"
                size={17}
                color={C.textMuted}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search help topics..."
                placeholderTextColor={C.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MaterialCommunityIcons
                    name="close-circle"
                    size={17}
                    color={C.textMuted}
                  />
                </TouchableOpacity>
              )}
            </View>

            {faqLoading ? (
              <View style={styles.faqLoadingWrap}>
                <ActivityIndicator size="large" color={C.navy} />
                <Text style={styles.faqLoadingText}>Loading FAQs...</Text>
              </View>
            ) : filteredFaqs.length === 0 ? (
              <View style={styles.emptyWrap}>
                <MaterialCommunityIcons
                  name="help-circle-outline"
                  size={44}
                  color={C.textMuted}
                />
                <Text style={styles.emptyTitle}>
                  {searchQuery ? 'No results found' : 'No FAQs available'}
                </Text>
                <Text style={styles.emptySub}>
                  {searchQuery
                    ? 'Try different keywords'
                    : 'Please check back later'}
                </Text>
              </View>
            ) : (
              <View style={styles.faqList}>
                {filteredFaqs.map((faq, i) => {
                  const isOpen = expandedFaq === faq.id;
                  const isLast = i === filteredFaqs.length - 1;

                  return (
                    <View
                      key={faq.id || faq.faq_id || i}
                      style={[styles.faqItem, isLast && styles.faqItemLast]}
                    >
                      <TouchableOpacity
                        style={styles.faqQuestionRow}
                        onPress={() => toggleFaq(faq.id)}
                        activeOpacity={0.75}
                      >
                        <View
                          style={[
                            styles.faqNumberBox,
                            isOpen && styles.faqNumberBoxActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.faqNumberText,
                              isOpen && styles.faqNumberTextActive,
                            ]}
                          >
                            {String(i + 1).padStart(2, '0')}
                          </Text>
                        </View>

                        <Text
                          style={[
                            styles.faqQuestion,
                            isOpen && styles.faqQuestionActive,
                          ]}
                          numberOfLines={2}
                        >
                          {faq.question}
                        </Text>

                        <MaterialCommunityIcons
                          name={isOpen ? 'chevron-up' : 'chevron-down'}
                          size={20}
                          color={isOpen ? C.navy : C.textMuted}
                        />
                      </TouchableOpacity>

                      {isOpen && (
                        <View style={styles.faqAnswerWrap}>
                          <View style={styles.faqAnswerBar} />
                          <Text style={styles.faqAnswer}>{faq.answer}</Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <View style={styles.footerLine} />
            <Text style={styles.footerText}>
              {website?.name
                ? website.name.toUpperCase()
                : 'MARKET CONNECT'}{' '}
              • VERIFIED NETWORK
            </Text>
            <Text style={styles.footerVersion}>v1.0.0</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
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

  // ══════ HEADER ══════
  heroBanner: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  heroTitleWrap: { flex: 1 },
  heroTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 0.8,
    lineHeight: 24,
  },
  heroSub: {
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  heroIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: C.gold,
  },

  // ══════ SECTION ══════
  section: { marginTop: 6 },

  // ══════ QUICK CONTACT ══════
  contactLoadingWrap: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  contactRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
    alignItems: 'stretch',
  },
  contactCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 12,
    paddingHorizontal: 6,
    gap: 6,
    minHeight: 120,
    justifyContent: 'flex-start',
  },
  contactIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactLabel: {
    fontSize: 10,
    color: C.navy,
    fontWeight: '900',
    letterSpacing: 0.3,
    marginTop: 2,
  },
  // ✅ Full value now wraps instead of truncating
  contactValue: {
    fontSize: 9.5,
    color: C.textMuted,
    fontWeight: '600',
    textAlign: 'center',
    flexWrap: 'wrap',
    lineHeight: 13,
  },

  // ══════ SEARCH BAR ══════
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    gap: 9,
    borderWidth: 1.5,
    borderColor: C.border,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: C.navy,
    fontWeight: '600',
    paddingVertical: 9,
  },

  // ══════ FAQ ══════
  faqLoadingWrap: {
    paddingVertical: 40,
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.border,
  },
  faqLoadingText: {
    marginTop: 10,
    color: C.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  faqList: {
    backgroundColor: C.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  faqItemLast: { borderBottomWidth: 0 },
  faqQuestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  faqNumberBox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: C.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  faqNumberBoxActive: {
    backgroundColor: C.navy,
    borderColor: C.navy,
  },
  faqNumberText: {
    fontSize: 10.5,
    color: C.navy,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  faqNumberTextActive: { color: C.gold },
  faqQuestion: {
    flex: 1,
    fontSize: 12.5,
    color: C.textPrimary,
    fontWeight: '800',
    lineHeight: 17,
  },
  faqQuestionActive: {
    color: C.navy,
    fontWeight: '900',
  },
  faqAnswerWrap: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingLeft: 54,
  },
  faqAnswerBar: {
    width: 2,
    backgroundColor: C.saffron,
    borderRadius: 1,
  },
  faqAnswer: {
    flex: 1,
    fontSize: 12,
    color: C.textSecondary,
    fontWeight: '500',
    lineHeight: 18,
    textAlign: 'justify',
  },

  // ══════ EMPTY ══════
  emptyWrap: {
    paddingVertical: 40,
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.border,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    marginTop: 10,
  },
  emptySub: {
    fontSize: 11.5,
    color: C.textSecondary,
    marginTop: 4,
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
  },
});
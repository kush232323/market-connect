// screens/AboutUsScreen.js — Back + Text + Icon in SAME Row (ID-based, no slug guessing)
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  Image,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_W } = Dimensions.get('window');

// ═══════════════════════════════════════════
// 🎨 ABOUT US THEME — CREAM & GOLD
// ═══════════════════════════════════════════
const C = {
  headerGrad1: '#8B6914',
  headerGrad2: '#C8A951',
  headerGrad3: '#F4D77E',
  bg: '#FDF9EF',
  bgCard: '#FFFFFF',
  accent: '#C8A951',
  accentDark: '#A8893A',
  accentSoft: '#FDF6E3',
  textPrimary: '#3D2E0F',
  textSecondary: '#7A6A45',
  textMuted: '#B8A880',
  border: '#E8D9A8',
  green: '#138808',
  white: '#FFFFFF',
};

const isSmall = SCREEN_W < 360;
const isTablet = SCREEN_W >= 600;
const PAD = isSmall ? 12 : isTablet ? 24 : 16;

export default function AboutUsScreen({ navigation }) {
  // ✅ ID-based fetcher — no slug dependency
  const { getAboutUsPage } = useAuth();

  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchPage = async () => {
    setLoading(true);
    setError(null);
    try {
      // ✅ Single API call — backend fetches static_page WHERE id = 1
      //    Title automatically `page_menu` se aayega
      //    Agar page_menu NULL ho to backend fallback "About Us" bhejega
      const result = await getAboutUsPage();

      if (result.success && result.page) {
        setPage(result.page);
        console.log(
          '📄 About page loaded | id:', result.page.id,
          '| title:', result.page.page_menu
        );
      } else {
        setError(result.error || 'Failed to load');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPage();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPage();
  };

  const stripHtml = (html) => {
    if (!html) return '';
    return html
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const parseContent = (html) => {
    if (!html) return [];

    let decoded = html
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");

    const parts = [];
    const regex = /<(h[1-6]|p)[^>]*>(.*?)<\/\1>/gi;
    let match;

    while ((match = regex.exec(decoded)) !== null) {
      const tag = match[1].toLowerCase();
      const text = match[2].replace(/<[^>]*>/g, '').trim();

      if (text) {
        parts.push({
          type: tag.startsWith('h') ? 'heading' : 'paragraph',
          text,
        });
      }
    }

    if (parts.length === 0) {
      const plain = stripHtml(decoded);
      if (plain) parts.push({ type: 'paragraph', text: plain });
    }

    return parts;
  };

  const contentParts = page ? parseContent(page.content) : [];

  // Fallback title (agar backend se empty aaye to blank header na dikhe)
  const headerTitle = (page?.page_menu && String(page.page_menu).trim())
    ? page.page_menu
    : 'About Us';

  // ═══════ LOADING ═══════
  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[C.headerGrad1, C.headerGrad2, C.headerGrad3]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerBar}
        >
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation?.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={18} color={C.white} />
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={C.accentDark} />
          <Text style={styles.loaderText}>Loading...</Text>
        </View>
      </View>
    );
  }

  // ═══════ ERROR ═══════
  if (error || !page) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[C.headerGrad1, C.headerGrad2, C.headerGrad3]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerBar}
        >
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation?.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={18} color={C.white} />
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.errorWrap}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={56}
            color={C.textMuted}
          />
          <Text style={styles.errorTitle}>Unable to load page</Text>
          <Text style={styles.errorSub}>
            {error || 'Please try again later'}
          </Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={fetchPage}
            activeOpacity={0.85}
          >
            <Feather name="refresh-cw" size={14} color={C.white} />
            <Text style={styles.retryBtnText}>RETRY</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ═══════ MAIN RENDER ═══════
  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[C.accentDark]}
            tintColor={C.accentDark}
          />
        }
      >
        {/* ✅ HEADER — Back + Text + Icon in SAME ROW */}
        <LinearGradient
          colors={[C.headerGrad1, C.headerGrad2, C.headerGrad3]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          <View style={styles.heroRow}>
            {/* 1️⃣ LEFT — Back button */}
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation?.goBack()}
              activeOpacity={0.7}
            >
              <Feather name="arrow-left" size={18} color={C.white} />
            </TouchableOpacity>

            {/* 2️⃣ MIDDLE — page_menu text (dynamic, DB-driven) */}
            <Text style={styles.heroTitle} numberOfLines={2}>
              {headerTitle}
            </Text>

            {/* 3️⃣ RIGHT — Icon */}
            <View style={styles.heroIconCircle}>
              <MaterialCommunityIcons
                name="office-building"
                size={22}
                color={C.headerGrad1}
              />
            </View>
          </View>
        </LinearGradient>

        {/* CONTENT */}
        <View style={styles.section}>
          <View style={styles.cardTopAccent} />

          {page.media ? (
            <View style={styles.mediaWrap}>
              <Image
                source={{ uri: page.media }}
                style={styles.mediaImage}
                resizeMode="cover"
              />
            </View>
          ) : null}

          <View style={styles.contentBody}>
            {contentParts.length === 0 ? (
              <Text style={styles.paragraph}>
                No content available at this time.
              </Text>
            ) : (
              contentParts.map((part, idx) => (
                <View key={idx}>
                  {part.type === 'heading' ? (
                    <View style={styles.headingRow}>
                      <View style={styles.headingBar} />
                      <Text style={styles.heading}>{part.text}</Text>
                    </View>
                  ) : (
                    <Text style={styles.paragraph}>{part.text}</Text>
                  )}
                </View>
              ))
            )}
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            MARKET CONNECT • VERIFIED NETWORK
          </Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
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

  // ══════ HEADER (LOADING/ERROR) ══════
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: C.accentDark,
  },

  // ══════ HERO BANNER (MAIN) ══════
  heroBanner: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: C.accentDark,
  },

  // ✅ Row: Back | Text | Icon
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  // ✅ Back button
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },

  // ✅ Middle — text (flex: 1 to take remaining space)
  heroTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 0.8,
    textAlign: 'left',
    lineHeight: 24,
  },

  // ✅ Right — icon circle
  heroIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: C.headerGrad1,
  },

  scrollContent: { paddingBottom: 40 },

  // ══════ CONTENT ══════
  section: {
    marginTop: 16,
    marginHorizontal: 16,
  },

  mediaWrap: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  mediaImage: { width: '100%', height: 160 },

  contentBody: { padding: 16, paddingTop: 18 },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    marginBottom: 8,
  },
  headingBar: {
    width: 3,
    height: 16,
    backgroundColor: C.accent,
    borderRadius: 1,
  },
  heading: {
    fontSize: 15,
    fontWeight: '900',
    color: C.textPrimary,
    letterSpacing: 0.3,
    flex: 1,
  },
  paragraph: {
    fontSize: 13,
    color: C.textPrimary,
    lineHeight: 21,
    fontWeight: '500',
    marginBottom: 10,
    textAlign: 'justify',
  },

  // ══════ LOADER ══════
  loaderWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: {
    marginTop: 12,
    color: C.textSecondary,
    fontWeight: '600',
    fontSize: 12,
  },

  // ══════ ERROR ══════
  errorWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: C.textPrimary,
    marginTop: 16,
  },
  errorSub: {
    fontSize: 12,
    color: C.textSecondary,
    marginTop: 6,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.accentDark,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 6,
    marginTop: 18,
  },
  retryBtnText: {
    fontSize: 11,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.8,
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
    backgroundColor: C.accent,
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
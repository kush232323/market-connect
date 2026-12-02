// screens/UpiPaymentScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl, IMAGE_BASE_URL } from '../config/api';

const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  gold: '#C8A951',
  goldSoft: '#FDF6E3',
  goldBorder: '#E8D9A8',
  green: '#138808',
  greenSoft: '#E8F5E9',
  red: '#B91C1C',
  redSoft: '#FEE2E2',
  bg: '#F0F2F5',
  white: '#FFFFFF',
  text: '#1A2B3C',
  textSub: '#5A6B7B',
  textMuted: '#8B9AAB',
  border: '#D0D7DE',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
};

// ═══════════════════════════════════════════
// 🖼️ SMART URL RESOLVER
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

  // Handle localhost
  if (/^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?/i.test(p)) {
    const pathPart = p.replace(/^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?/i, '');
    const filename = pathPart.split('/').pop();
    if (!filename || !hasFileExtension(filename)) return null;
    return `${IMAGE_BASE_URL}/${encodeURIComponent(filename)}`;
  }

  // Handle other full URLs
  if (/^https?:\/\//i.test(p)) {
    if (!hasFileExtension(p)) return null;
    return p;
  }

  // Default builder
  try {
    const built = buildImageUrl(p);
    if (built && /^https?:\/\//i.test(built)) return built;
  } catch (e) {}

  if (hasFileExtension(p)) return `${APP_UPLOADS_ROOT}/${p}`;
  return null;
};

export default function UpiPaymentScreen({ navigation, route }) {
  const {
    getUpiQr,
    submitTopupRequest,
    getTopupRequests,
    requiresVerification,
  } = useAuth();
  const suggestedAmount = route?.params?.amount || 500;

  const [qr, setQr] = useState(null);
  const [amount, setAmount] = useState(String(suggestedAmount));
  const [utr, setUtr] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [recentRequests, setRecentRequests] = useState([]);

  const fetchQr = useCallback(async () => {
    const res = await getUpiQr();
    if (res.success && res.upi_qr) {
      setQr(res.upi_qr);
    }
    setLoading(false);
  }, [getUpiQr]);

  const fetchRecentRequests = useCallback(async () => {
    try {
      const res = await getTopupRequests();
      if (res.success) {
        setRecentRequests((res.requests || []).slice(0, 3));
      }
    } catch (e) {}
  }, [getTopupRequests]);

  useEffect(() => {
    fetchQr();
    fetchRecentRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const unsub = navigation.addListener('focus', () => {
      fetchRecentRequests();
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation]);

  const pickScreenshot = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Permission needed',
          'Gallery permission required to upload screenshot'
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });
      if (!result.canceled && result.assets?.[0]) {
        setScreenshot(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Error', 'Could not open gallery');
    }
  };

  const handleCopyUpi = async () => {
    if (!qr?.upi_id) return;
    await Clipboard.setStringAsync(qr.upi_id);
    Alert.alert('Copied!', 'UPI ID copied to clipboard');
  };

  const handleSubmit = async () => {
    if (requiresVerification) {
      Alert.alert(
        'Verification Required',
        'Your account is pending admin verification. Top-up will be enabled once verified.',
        [{ text: 'OK' }]
      );
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      return Alert.alert('Error', 'Enter a valid amount');
    }
    if (!utr || utr.trim().length < 6) {
      return Alert.alert(
        'Error',
        'Enter a valid UTR / Transaction ID (min 6 characters)'
      );
    }
    if (!screenshot) {
      return Alert.alert('Error', 'Upload payment screenshot');
    }

    setSubmitting(true);
    const res = await submitTopupRequest(
      parseFloat(amount),
      utr.trim(),
      screenshot
    );
    setSubmitting(false);

    if (res.success) {
      setUtr('');
      setScreenshot(null);
      setAmount('');
      fetchRecentRequests();

      Alert.alert(
        'Request Submitted 🎉',
        'Admin will verify within 24 hours. Your wallet will be credited after approval.',
        [
          { text: 'OK', onPress: () => navigation.goBack() },
          { text: 'View History', onPress: () => navigation.replace('TopupHistory') },
        ]
      );
    } else {
      Alert.alert('Failed', res.error || 'Please try again');
    }
  };

  const goToHistory = () => {
    navigation.navigate('TopupHistory');
  };



  const formatAmount = (v) => {
    const n = parseFloat(v) || 0;
    return n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={C.navy} />
        <Text style={styles.loaderText}>Loading UPI details...</Text>
      </View>
    );
  }

  const resolvedQrUri = resolveImageUrl(qr?.qr_image);

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={20} color="#FFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>UPI PAYMENT</Text>
          <Text style={styles.headerSub}>Scan · Pay · Upload Proof</Text>
        </View>
        <TouchableOpacity
          onPress={goToHistory}
          style={styles.headerHistoryBtn}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="history" size={20} color={C.gold} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
     

        {/* STEP 1 */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>STEP 1 — SCAN & PAY</Text>

          {resolvedQrUri ? (
            <View style={styles.qrWrap}>
              <Image
                source={{ uri: resolvedQrUri }}
                style={styles.qrImage}
                resizeMode="contain"
              />
            </View>
          ) : (
            <View style={styles.qrMissing}>
              <MaterialCommunityIcons name="qrcode-remove" size={44} color={C.red} />
              <Text style={styles.qrMissingText}>
                {qr?.qr_image
                  ? 'QR URL invalid. Please contact admin.'
                  : 'QR not configured yet. Contact admin.'}
              </Text>
            </View>
          )}

          {qr?.upi_id && (
            <TouchableOpacity
              style={styles.upiRow}
              onPress={handleCopyUpi}
              activeOpacity={0.75}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.upiLabel}>UPI ID — TAP TO COPY</Text>
                <Text style={styles.upiValue} numberOfLines={1}>
                  {qr.upi_id}
                </Text>
              </View>
              <View style={styles.copyIconWrap}>
                <Feather name="copy" size={14} color={C.navy} />
              </View>
            </TouchableOpacity>
          )}

          <View style={styles.instructionsBox}>
            <Feather name="info" size={14} color={C.warning} />
            <Text style={styles.instructionsText}>
              {qr?.instructions ||
                'Scan QR, pay the amount, save screenshot & UTR number, then submit below.'}
            </Text>
          </View>
        </View>

        {/* STEP 2 */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>STEP 2 — SUBMIT PROOF</Text>

          <Text style={styles.label}>Amount Paid (₹)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            placeholder="500"
            placeholderTextColor={C.textMuted}
          />

          <Text style={styles.label}>UTR / Transaction ID</Text>
          <TextInput
            style={styles.input}
            value={utr}
            onChangeText={setUtr}
            placeholder="e.g. 123456789012"
            placeholderTextColor={C.textMuted}
            autoCapitalize="characters"
          />

          <Text style={styles.label}>Payment Screenshot</Text>
          <TouchableOpacity
            style={styles.uploadBtn}
            onPress={pickScreenshot}
            activeOpacity={0.8}
          >
            {screenshot ? (
              <Image source={{ uri: screenshot }} style={styles.preview} />
            ) : (
              <>
                <Feather name="upload" size={22} color={C.navy} />
                <Text style={styles.uploadText}>Tap to upload screenshot</Text>
                <Text style={styles.uploadHint}>JPG · PNG · max 15MB</Text>
              </>
            )}
          </TouchableOpacity>

          {screenshot && (
            <TouchableOpacity
              onPress={() => setScreenshot(null)}
              style={styles.removeBtn}
              activeOpacity={0.7}
            >
              <Feather name="trash-2" size={12} color={C.red} />
              <Text style={styles.removeText}>Remove & choose another</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* SUBMIT */}
        <TouchableOpacity
          style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.85}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Feather name="check-circle" size={16} color="#FFF" />
              <Text style={styles.submitText}>SUBMIT FOR APPROVAL</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.historyBtn}
          onPress={goToHistory}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="history" size={15} color={C.navy} />
          <Text style={styles.historyBtnText}>VIEW TOP-UP HISTORY</Text>
        </TouchableOpacity>

        <View style={styles.footerNote}>
          <MaterialCommunityIcons name="shield-check" size={14} color={C.green} />
          <Text style={styles.footerNoteText}>
            Admin verifies within 24 hours. Wallet credited after approval.
          </Text>
        </View>

        <View style={styles.footerNote2}>
          <Feather name="clock" size={12} color={C.textMuted} />
          <Text style={styles.footerNote2Text}>
            Track approval status anytime in "Top-up History"
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg , marginBottom:70},
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.bg },
  loaderText: { marginTop: 10, color: C.textSub, fontSize: 12, fontWeight: '600' },

  header: {
    backgroundColor: C.navyDark,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerHistoryBtn: {
    width: 36, height: 36, borderRadius: 6,
    backgroundColor: 'rgba(200,169,81,0.15)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(200,169,81,0.35)',
  },
  headerTitle: { fontSize: 14, fontWeight: '900', color: '#FFF', letterSpacing: 1.2 },
  headerSub: {
    fontSize: 10.5, color: 'rgba(255,255,255,0.7)',
    fontWeight: '600', marginTop: 2, letterSpacing: 0.4,
  },

  recentCard: {
    backgroundColor: C.white,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.goldBorder,
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F5',
    borderStyle: 'dashed',
    marginBottom: 4,
  },
  recentTitle: { fontSize: 10.5, fontWeight: '900', color: C.navy, letterSpacing: 0.8 },
  recentViewAll: { fontSize: 10.5, fontWeight: '900', color: C.navy, letterSpacing: 0.3 },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F7F9FB',
  },
  recentAmount: { fontSize: 13, fontWeight: '900', color: C.navy, letterSpacing: -0.2 },
  recentUtr: { fontSize: 9.5, fontWeight: '600', color: C.textMuted, marginTop: 2 },
  recentStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 10,
  },
  recentStatusText: { fontSize: 8.5, fontWeight: '900', letterSpacing: 0.4 },

  card: {
    backgroundColor: C.white,
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 1.2,
    marginBottom: 14,
  },

  qrWrap: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FAFBFC',
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: C.goldBorder,
  },
  qrImage: { width: 220, height: 220 },
  qrMissing: { alignItems: 'center', padding: 30 },
  qrMissingText: {
    fontSize: 12,
    color: C.red,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },

  upiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    padding: 12,
    backgroundColor: C.goldSoft,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.goldBorder,
  },
  upiLabel: {
    fontSize: 9.5,
    color: C.textSub,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  upiValue: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  copyIconWrap: {
    width: 30, height: 30, borderRadius: 6, backgroundColor: '#FFF',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: C.goldBorder,
  },

  instructionsBox: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    padding: 10,
    backgroundColor: C.warningSoft,
    borderRadius: 6,
  },
  instructionsText: {
    flex: 1, fontSize: 11, color: C.warning,
    fontWeight: '600', lineHeight: 16,
  },

  label: {
    fontSize: 11, fontWeight: '800', color: C.navy,
    letterSpacing: 0.4, marginBottom: 6, marginTop: 12,
  },
  input: {
    borderWidth: 1.5, borderColor: C.border, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 11,
    fontSize: 14, fontWeight: '700', color: C.text, backgroundColor: '#FAFBFC',
  },

  uploadBtn: {
    borderWidth: 2, borderStyle: 'dashed', borderColor: C.goldBorder,
    borderRadius: 8, padding: 20, alignItems: 'center', gap: 8,
    backgroundColor: C.goldSoft,
  },
  uploadText: { fontSize: 12, color: C.navy, fontWeight: '700' },
  uploadHint: { fontSize: 10, color: C.textMuted, fontWeight: '600' },
  preview: { width: '100%', height: 160, borderRadius: 6 },
  removeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, marginTop: 8, padding: 6,
  },
  removeText: { fontSize: 11, color: C.red, fontWeight: '700' },

  submitBtn: {
    backgroundColor: C.navy, borderRadius: 10,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    gap: 8, paddingVertical: 16, marginTop: 6,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  submitText: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 1 },

  historyBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, backgroundColor: C.goldSoft, borderWidth: 1.5,
    borderColor: C.goldBorder, paddingVertical: 12, borderRadius: 10, marginTop: 10,
  },
  historyBtnText: { fontSize: 11.5, fontWeight: '900', color: C.navy, letterSpacing: 0.7 },

  footerNote: {
    flexDirection: 'row', gap: 6, justifyContent: 'center',
    alignItems: 'center', marginTop: 16,
  },
  footerNoteText: { fontSize: 10.5, color: C.textSub, fontWeight: '600' },
  footerNote2: {
    flexDirection: 'row', gap: 6, justifyContent: 'center',
    alignItems: 'center', marginTop: 8,
  },
  footerNote2Text: { fontSize: 10, color: C.textMuted, fontWeight: '600' },
});
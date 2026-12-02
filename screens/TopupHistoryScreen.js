// screens/TopupHistoryScreen.js — User's UPI Top-up Requests + Approval Status
// ✅ Payment screenshot ab APP KE ANDAR modal me open hota hai (browser nahi)
// ✅ IMAGE FIX: Smart URL Resolver for screenshots
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
  Modal,
  Dimensions,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl, IMAGE_BASE_URL } from '../config/api';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const PAD = SCREEN_W < 360 ? 10 : 14;

const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  gold: '#C8A951',
  goldSoft: '#FDF6E3',
  goldBorder: '#E8D9A8',
  green: '#138808',
  greenSoft: '#E8F5E9',
  greenBright: '#22C55E',
  red: '#B91C1C',
  redSoft: '#FEE2E2',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
  bg: '#F0F2F5',
  surface: '#FFFFFF',
  text: '#1A2B3C',
  textSub: '#5A6B7B',
  textMuted: '#8B9AAB',
  border: '#D0D7DE',
  borderGold: '#E8D9A8',
};

const STATUS_META = {
  '1': {
    label: 'PENDING',
    icon: 'clock-outline',
    bg: C.amberSoft,
    fg: C.amber,
    border: 'rgba(180,83,9,0.3)',
  },
  '2': {
    label: 'APPROVED',
    icon: 'check-decagram',
    bg: C.greenSoft,
    fg: C.green,
    border: 'rgba(19,136,8,0.35)',
  },
  '3': {
    label: 'REJECTED',
    icon: 'close-circle',
    bg: C.redSoft,
    fg: C.red,
    border: 'rgba(185,28,28,0.3)',
  },
};

const formatDate = (raw) => {
  if (!raw) return '—';
  try {
    const d = new Date(raw.replace(' ', 'T'));
    if (isNaN(d.getTime())) return raw;
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return raw;
  }
};

const formatAmount = (v) => {
  const n = parseFloat(v) || 0;
  return n.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
};

// ═══════════════════════════════════════════
// 🖼️ SMART URL RESOLVER & FALLBACK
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

  // Handle localhost from dev server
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
  } catch(e) {}
  
  if (hasFileExtension(p)) return `${APP_UPLOADS_ROOT}/${p}`;
  return null;
};

// ✅ Dedicated component for screenshot thumb
const SmartScreenshotThumb = ({ uri, onPress }) => {
  const [error, setError] = useState(false);
  const resolved = resolveImageUrl(uri);

  if (!resolved || error) {
    return (
      <View style={[styles.screenshotThumb, { justifyContent: 'center', alignItems: 'center', backgroundColor: C.surfaceMuted }]}>
        <Feather name="image" size={16} color={C.textMuted} />
      </View>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Image
        source={{ uri: resolved }}
        style={styles.screenshotThumb}
        resizeMode="cover"
        onError={() => setError(true)}
      />
    </TouchableOpacity>
  );
};

// ═══════════════════════════════════════════
// 🖼️ IMAGE PREVIEW MODAL (in-app viewer)
// ═══════════════════════════════════════════
const ImagePreviewModal = ({ visible, imageUrl, title, onClose }) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoading, setImgLoading] = useState(true);

  useEffect(() => {
    if (visible) {
      setImgError(false);
      setImgLoading(true);
    }
  }, [visible, imageUrl]);

  const resolved = resolveImageUrl(imageUrl);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle} numberOfLines={1}>
            {title || 'Payment Screenshot'}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.modalClose}>
            <Feather name="x" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.modalImageWrap}>
          {!resolved ? (
            <View style={{ alignItems: 'center' }}>
              <MaterialCommunityIcons
                name="file-question-outline"
                size={72}
                color="rgba(255,255,255,0.5)"
              />
              <Text style={{ color: 'rgba(255,255,255,0.7)', marginTop: 12 }}>
                No preview available
              </Text>
            </View>
          ) : imgError ? (
            <View style={{ alignItems: 'center', padding: 24 }}>
              <MaterialCommunityIcons
                name="image-broken-variant"
                size={72}
                color={C.amber}
              />
              <Text
                style={{
                  color: '#FFF',
                  marginTop: 16,
                  fontSize: 15,
                  fontWeight: '700',
                  textAlign: 'center',
                }}
              >
                Image could not be loaded
              </Text>
              <Text
                style={{
                  color: 'rgba(255,255,255,0.65)',
                  marginTop: 8,
                  fontSize: 11,
                  textAlign: 'center',
                  lineHeight: 16,
                }}
              >
                The file does not exist on the server or the path is
                incorrect.{'\n'}
                Please contact support if this persists.
              </Text>
            </View>
          ) : (
            <>
              {imgLoading && (
                <View style={styles.modalImageLoader}>
                  <ActivityIndicator size="large" color={C.gold} />
                  <Text
                    style={{
                      color: '#FFF',
                      marginTop: 12,
                      fontSize: 12,
                      fontWeight: '600',
                    }}
                  >
                    Loading image...
                  </Text>
                </View>
              )}
              <Image
                source={{ uri: resolved }}
                style={styles.modalImage}
                resizeMode="contain"
                onLoad={() => {
                  setImgLoading(false);
                  setImgError(false);
                }}
                onError={() => {
                  setImgLoading(false);
                  setImgError(true);
                }}
              />
            </>
          )}
        </View>

        <TouchableOpacity style={styles.modalBtn} onPress={onClose}>
          <Text style={styles.modalBtnText}>Close</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

// ═══════════════════════════════════════════
// MAIN SCREEN
// ═══════════════════════════════════════════
export default function TopupHistoryScreen({ navigation }) {
  const { getTopupRequests } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [requests, setRequests] = useState([]);
  const [preview, setPreview] = useState({
    visible: false,
    url: null,
    title: '',
  });

  const fetchAll = useCallback(async () => {
    try {
      const res = await getTopupRequests();
      if (res.success) setRequests(res.requests || []);
    } catch (e) {
      console.log('❌ topup fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getTopupRequests]);

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const unsub = navigation.addListener('focus', () => {
      fetchAll();
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAll();
  };

  // ✅ In-app image preview
  const openScreenshot = (url) => {
    if (!url) return;
    setPreview({
      visible: true,
      url,
      title: 'Payment Screenshot',
    });
  };

  // Stats
  const pendingCount = requests.filter((r) => r.status === '1').length;
  const approvedSum = requests
    .filter((r) => r.status === '2')
    .reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);

  if (loading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={C.navy} />
        <Text style={styles.loaderText}>Loading top-up history...</Text>
      </View>
    );
  }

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
          <Text style={styles.headerTitle}>TOP-UP HISTORY</Text>
          <Text style={styles.headerSub}>
            Track your UPI top-up approvals
          </Text>
        </View>
        <MaterialCommunityIcons
          name="receipt-text-clock-outline"
          size={22}
          color={C.gold}
        />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: PAD, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[C.navy]}
            tintColor={C.navy}
          />
        }
      >
 

        {/* EMPTY STATE */}
        {requests.length === 0 && (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconWrap}>
              <MaterialCommunityIcons
                name="receipt-text-remove-outline"
                size={46}
                color={C.navy}
              />
            </View>
            <Text style={styles.emptyTitle}>NO TOP-UPS YET</Text>
            <Text style={styles.emptySub}>
              Add money via UPI to top-up your wallet
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => navigation.navigate('UpiPayment', { amount: 500 })}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons
                name="qrcode-scan"
                size={14}
                color="#FFF"
              />
              <Text style={styles.emptyBtnText}>ADD MONEY VIA UPI</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* LIST */}
        {requests.map((req) => {
          const meta = STATUS_META[req.status] || STATUS_META['1'];
          return (
            <View key={req.topup_id || req.id} style={styles.card}>
              {/* CARD HEADER */}
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardAmount}>
                    ₹{formatAmount(req.amount)}
                  </Text>
                  <Text style={styles.cardId} numberOfLines={1}>
                    {req.topup_id}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor: meta.bg,
                      borderColor: meta.border,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={meta.icon}
                    size={11}
                    color={meta.fg}
                  />
                  <Text style={[styles.statusText, { color: meta.fg }]}>
                    {meta.label}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* ROW: UTR */}
              <View style={styles.row}>
                <Text style={styles.rowLabel}>UTR / Transaction ID</Text>
                <Text style={styles.rowValue} numberOfLines={1}>
                  {req.utr_number || '—'}
                </Text>
              </View>

              {/* ROW: Submitted At */}
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Submitted</Text>
                <Text style={styles.rowValue}>{formatDate(req.created_at)}</Text>
              </View>

              {/* ROW: Approved at (only if approved/rejected) */}
              {req.approved_at && (
                <View style={styles.row}>
                  <Text style={styles.rowLabel}>
                    {req.status === '2' ? 'Approved' : 'Reviewed'}
                  </Text>
                  <Text style={styles.rowValue}>
                    {formatDate(req.approved_at)}
                  </Text>
                </View>
              )}

              {/* ✅ SCREENSHOT — tap opens IN-APP modal */}
              {req.screenshot && (
                <View style={styles.screenshotRow}>
                  <SmartScreenshotThumb
                    uri={req.screenshot}
                    onPress={() => openScreenshot(req.screenshot)}
                  />
                  <TouchableOpacity
                    style={{ flex: 1 }}
                    onPress={() => openScreenshot(req.screenshot)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.screenshotLabel}>
                      Payment Screenshot
                    </Text>
                    <Text style={styles.screenshotHint}>
                      Tap to view full image
                    </Text>
                  </TouchableOpacity>
                  <Feather name="maximize-2" size={14} color={C.navy} />
                </View>
              )}

              {/* ADMIN REMARK */}
              {req.admin_remark ? (
                <View
                  style={[
                    styles.remarkBox,
                    req.status === '3' && styles.remarkBoxRejected,
                  ]}
                >
                  <Feather
                    name={req.status === '3' ? 'alert-circle' : 'info'}
                    size={12}
                    color={req.status === '3' ? C.red : C.amber}
                  />
                  <Text
                    style={[
                      styles.remarkText,
                      req.status === '3' && { color: C.red },
                    ]}
                  >
                    {req.admin_remark}
                  </Text>
                </View>
              ) : null}

              {/* STATUS HELPER (PENDING) */}
              {req.status === '1' && (
                <View style={styles.pendingHelper}>
                  <Feather name="clock" size={11} color={C.amber} />
                  <Text style={styles.pendingHelperText}>
                    Admin will verify within 24 hours
                  </Text>
                </View>
              )}
            </View>
          );
        })}

        {/* BOTTOM CTA */}
        {requests.length > 0 && (
          <TouchableOpacity
            style={styles.bottomBtn}
            onPress={() => navigation.navigate('UpiPayment', { amount: 500 })}
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons
              name="qrcode-scan"
              size={14}
              color="#FFF"
            />
            <Text style={styles.bottomBtnText}>ADD ANOTHER TOP-UP</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* ✅ IN-APP IMAGE PREVIEW MODAL */}
      <ImagePreviewModal
        visible={preview.visible}
        imageUrl={preview.url}
        title={preview.title}
        onClose={() => setPreview({ visible: false, url: null, title: '' })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.bg,
  },
  loaderText: {
    marginTop: 10,
    color: C.textSub,
    fontSize: 12,
    fontWeight: '600',
  },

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
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 1.2,
  },
  headerSub: {
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
    marginTop: 2,
  },

  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 4,
  },
  summaryIconBoxAmber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.amberSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  summaryIconBoxGreen: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.greenSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.4,
  },
  summaryLabel: {
    fontSize: 9,
    color: C.textSub,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
    backgroundColor: C.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.goldSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.goldBorder,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 1.2,
  },
  emptySub: {
    fontSize: 11.5,
    color: C.textSub,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.green,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 8,
    marginTop: 18,
  },
  emptyBtnText: {
    color: '#FFF',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  card: {
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardAmount: {
    fontSize: 20,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.4,
  },
  cardId: {
    fontSize: 10,
    color: C.textMuted,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 12,
    borderStyle: 'dashed',
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 5,
  },
  rowLabel: {
    fontSize: 11,
    color: C.textSub,
    fontWeight: '700',
  },
  rowValue: {
    fontSize: 11.5,
    color: C.text,
    fontWeight: '800',
    flexShrink: 1,
    textAlign: 'right',
  },

  screenshotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    padding: 8,
    backgroundColor: '#FAFBFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  screenshotThumb: {
    width: 42,
    height: 42,
    borderRadius: 6,
    backgroundColor: C.goldSoft,
  },
  screenshotLabel: {
    fontSize: 11.5,
    color: C.navy,
    fontWeight: '800',
  },
  screenshotHint: {
    fontSize: 10,
    color: C.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },

  remarkBox: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'flex-start',
    marginTop: 10,
    padding: 10,
    borderRadius: 6,
    backgroundColor: C.amberSoft,
  },
  remarkBoxRejected: {
    backgroundColor: C.redSoft,
  },
  remarkText: {
    flex: 1,
    fontSize: 11,
    color: C.amber,
    fontWeight: '600',
    lineHeight: 16,
  },

  pendingHelper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
    borderStyle: 'dashed',
  },
  pendingHelperText: {
    fontSize: 10.5,
    color: C.amber,
    fontWeight: '700',
  },

  bottomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.navy,
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 8,
  },
  bottomBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // ═══════════════════════════════════════════
  // ✅ MODAL STYLES (in-app image viewer)
  // ═══════════════════════════════════════════
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 30,
    paddingHorizontal: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalImageWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalImageLoader: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImage: {
    width: SCREEN_W - 32,
    height: SCREEN_H * 0.72,
  },
  modalBtn: {
    backgroundColor: C.gold,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    paddingHorizontal: 24,
    minWidth: 140,
    alignSelf: 'center',
  },
  modalBtnText: {
    fontWeight: '900',
    color: C.navy,
    fontSize: 14,
  },
});
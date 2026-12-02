// screens/DocumentUploadScreen.js — COMPLETE WITH PDF BROWSER SUPPORT
// ✅ Images → WebP via expo-image-manipulator
// ✅ PDFs → picked via expo-document-picker
// ✅ PDFs open in browser via Linking.openURL()
// ✅ Status normalization (int 2 / string '2' both handled)
// ✅ Pull-to-refresh + Header refresh + Focus auto-refresh
// ✅ Image preview with error handling + fallback
// ✅ SMART URL RESOLVER — handles localhost, subfolders, missing extensions
// ✅ IMAGE CROP — built-in crop UI with 3:4 document aspect
// ⚠️ UPLOAD LIMITS: Images auto-converted to WebP | PDFs max 15MB
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  Image,
  Modal,
  Dimensions,
  RefreshControl,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as ImageManipulator from 'expo-image-manipulator'; // 👈 YE MISSING THA
import { useAuth } from '../context/AuthContext';
import { buildImageUrl, IMAGE_BASE_URL } from '../config/api';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// ⚠️ UPLOAD LIMITS
const MAX_PDF_SIZE_MB = 15;
const IMAGE_RESIZE_WIDTH = 1600;
const IMAGE_COMPRESS_QUALITY = 0.78;

const C = {
  deepNavy: '#031B44',
  navy: '#0A2540',
  royalBlue: '#2563EB',
  gold: '#D4AF37',
  white: '#FFFFFF',
  bg: '#F8FAFC',
  gray: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  successSoft: '#D1FAE5',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',
  red: '#EF4444',
  redSoft: '#FEE2E2',
};

// ═══════════════════════════════════════════
// 🖼️ SMART FILE URL RESOLVER
// ═══════════════════════════════════════════
const APP_DOMAIN = 'https://keshavastocktrading.com';
const APP_UPLOADS_ROOT = `${APP_DOMAIN}/app/uploads`;

const hasFileExtension = (str) => {
  if (!str) return false;
  return /\.(jpe?g|png|webp|gif|bmp|pdf)$/i.test(String(str).split('?')[0]);
};

const buildSmartFileUrl = (raw) => {
  if (!raw) return null;
  const p = String(raw).trim();
  if (!p) return null;
  if (p.startsWith('data:') || p.startsWith('file:')) return p;

  if (/^https?:\/\//i.test(p)) return p;
  if (p.startsWith('/app/uploads/')) return `${APP_DOMAIN}${p}`;
  if (p.startsWith('app/uploads/')) return `${APP_DOMAIN}/${p}`;
  if (p.startsWith('/uploads/')) {
    return `${APP_UPLOADS_ROOT}${p.replace('/uploads', '')}`;
  }
  if (p.startsWith('uploads/')) {
    return `${APP_UPLOADS_ROOT}/${p.replace(/^uploads\/?/, '')}`;
  }
  const cleaned = p.replace(/^\/+/, '');
  return `${APP_UPLOADS_ROOT}/${cleaned}`;
};

const resolveFileUrl = (fileUrl, rawFileName) => {
  if (fileUrl) {
    const f = String(fileUrl).trim();

    if (/^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?/i.test(f)) {
      const pathPart = f.replace(
        /^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?/i,
        ''
      );
      const filename = pathPart.split('/').pop();
      if (!filename || !hasFileExtension(filename)) return null;
      return `${IMAGE_BASE_URL}/${encodeURIComponent(filename)}`;
    }

    if (/^https?:\/\//i.test(f)) {
      const filename = f.split('?')[0].split('/').pop();
      if (!filename || !hasFileExtension(filename)) return null;
      return f;
    }

    if (hasFileExtension(f)) {
      return buildSmartFileUrl(f);
    }
  }

  if (rawFileName) {
    const raw = String(rawFileName).trim();
    if (raw && hasFileExtension(raw)) {
      const hasSubfolder =
        /\/[^/]+\/[^/]+$/.test(raw.split('?')[0].split('#')[0]) &&
        !raw.includes('/app/uploads/') &&
        !raw.includes('/uploads/');
      if (hasSubfolder) return buildSmartFileUrl(raw);
      try {
        const fromApi = buildImageUrl(raw);
        if (fromApi && /^https?:\/\//i.test(fromApi)) return fromApi;
      } catch (e) {
        // fall through
      }
      return buildSmartFileUrl(raw);
    }
  }

  return null;
};

const normalizeFileUrl = (fileUrl, rawFileName) =>
  resolveFileUrl(fileUrl, rawFileName);

// ═══════════════════════════════════════════
// ✅ HELPERS
// ═══════════════════════════════════════════
const normalizeStatus = (s) => {
  if (s === null || s === undefined) return null;
  return String(s).trim();
};

const openInBrowser = async (url) => {
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert(
        'Cannot Open File',
        'This file cannot be opened. Please upload again or contact admin.',
        [{ text: 'OK' }]
      );
      return false;
    }
    await Linking.openURL(url);
    return true;
  } catch (err) {
    Alert.alert(
      'Error',
      'There was a problem opening the file. Please check your internet connection.',
      [{ text: 'OK' }]
    );
    return false;
  }
};

// ═══════════════════════════════════════════
// HEADER
// ═══════════════════════════════════════════
const ScreenHeader = ({
  uploadedCount,
  totalCount,
  progressPct,
  onBack,
  onRefresh,
  refreshing,
}) => (
  <LinearGradient
    colors={[C.deepNavy, C.navy]}
    style={styles.header}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
  >
    <View style={styles.headerTop}>
      {onBack && (
        <TouchableOpacity
          style={styles.backBtn}
          onPress={onBack}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="arrow-left" size={20} color={C.white} />
        </TouchableOpacity>
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.headerTitle}>Upload Documents</Text>
        <Text style={styles.headerSub}>For verification</Text>
      </View>
      {onRefresh && (
        <TouchableOpacity
          style={styles.headerRefreshBtn}
          onPress={onRefresh}
          disabled={refreshing}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {refreshing ? (
            <ActivityIndicator size="small" color={C.gold} />
          ) : (
            <Feather name="refresh-cw" size={18} color={C.gold} />
          )}
        </TouchableOpacity>
      )}
      <View style={styles.countPill}>
        <Text style={styles.countPillText}>
          {uploadedCount}/{totalCount}
        </Text>
      </View>
    </View>
    <View style={styles.progressBarBg}>
      <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
    </View>
  </LinearGradient>
);

// ═══════════════════════════════════════════
// STATUS BADGE
// ═══════════════════════════════════════════
const StatusBadge = ({ status }) => {
  const normalized = normalizeStatus(status);
  const config = {
    '1': { color: C.amber, bg: C.amberSoft, text: 'PENDING', icon: 'clock' },
    '2': { color: C.success, bg: C.successSoft, text: 'APPROVED', icon: 'check-circle' },
    '3': { color: C.red, bg: C.redSoft, text: 'REJECTED', icon: 'close-circle' },
    '4': { color: C.gray, bg: '#E5E7EB', text: 'EXPIRED', icon: 'alert-circle' },
  };
  const c = config[normalized] || config['1'];
  return (
    <View style={[styles.statusBadge, { backgroundColor: c.bg }]}>
      <MaterialCommunityIcons name={c.icon} size={9} color={c.color} />
      <Text style={[styles.statusBadgeText, { color: c.color }]}>{c.text}</Text>
    </View>
  );
};

// ═══════════════════════════════════════════
// DOCUMENT CARD
// ═══════════════════════════════════════════
const DocumentCard = ({
  docType,
  uploaded,
  isUploading,
  onPress,
  onView,
  disabled,
}) => {
  const isDone = !!uploaded;
  const status = normalizeStatus(uploaded?.status);
  const isApproved = status === '2';
  const isRejected = status === '3';
  const canChange = isDone && !isApproved;

  const finalUrl = normalizeFileUrl(
    uploaded?.file_url,
    uploaded?.documents_name
  );

  const hasValidFile = !!finalUrl;

  const isPdf =
    (finalUrl || '').toLowerCase().endsWith('.pdf') ||
    (uploaded?.documents_name || '').toLowerCase().endsWith('.pdf');

  if (__DEV__ && isDone) {
    console.log(
      '📎 [DOC]',
      docType.document_type_name,
      '| raw file_url =', uploaded?.file_url,
      '| finalUrl =', finalUrl,
      '| valid =', hasValidFile,
      '| isPdf =', isPdf
    );
  }

  const handleThumbTap = () => {
    if (!hasValidFile) {
      Alert.alert(
        'File Not Available',
        'This document\'s file could not be found on the server. Please re-upload it.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Re-upload',
            onPress: onPress,
          },
        ]
      );
      return;
    }
    if (isPdf) {
      openInBrowser(finalUrl);
    } else {
      onView({ ...uploaded, _finalUrl: finalUrl });
    }
  };

  const renderThumb = () => {
    if (isDone && hasValidFile && !isPdf) {
      return (
        <TouchableOpacity
          style={styles.thumbWrap}
          onPress={handleThumbTap}
          activeOpacity={0.85}
        >
          <Image
            source={{ uri: finalUrl }}
            style={styles.thumbImg}
            resizeMode="cover"
            onError={(e) =>
              console.log(
                '❌ [DOC-IMG-ERR]',
                docType.document_type_name,
                '| uri =', finalUrl,
                '| event =', e?.nativeEvent
              )
            }
            onLoad={() =>
              console.log(
                '✅ [DOC-IMG-OK]',
                docType.document_type_name,
                '| uri =', finalUrl
              )
            }
          />
          <View style={styles.thumbEye}>
            <Feather name="eye" size={12} color={C.white} />
          </View>
        </TouchableOpacity>
      );
    }
    if (isDone && hasValidFile && isPdf) {
      return (
        <TouchableOpacity
          style={[styles.docIconBox, { backgroundColor: C.redSoft }]}
          onPress={handleThumbTap}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="file-pdf-box" size={26} color={C.red} />
          <View style={styles.pdfOpenBadge}>
            <Feather name="external-link" size={8} color={C.white} />
          </View>
        </TouchableOpacity>
      );
    }
    return (
      <View
        style={[
          styles.docIconBox,
          isDone && { backgroundColor: C.amberSoft },
        ]}
      >
        <MaterialCommunityIcons
          name={isDone ? 'file-alert' : 'file-document'}
          size={22}
          color={isDone ? C.amber : C.royalBlue}
        />
      </View>
    );
  };

  const subText = (() => {
    if (!isDone) return 'Tap to upload';
    if (!hasValidFile) return 'File missing — tap to re-upload';
    if (isApproved) return 'Approved — locked';
    if (isRejected) return 'Rejected — tap to re-upload';
    return 'Pending — tap to change';
  })();

  const renderRightIcon = () => {
    if (isUploading) {
      return <ActivityIndicator color={C.royalBlue} size="small" />;
    }
    if (!isDone) {
      return (
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={onPress}
          disabled={disabled}
        >
          <Feather name="upload" size={16} color={C.white} />
        </TouchableOpacity>
      );
    }
    if (!hasValidFile) {
      return (
        <TouchableOpacity onPress={onPress} disabled={disabled}>
          <MaterialCommunityIcons
            name="alert-circle"
            size={22}
            color={C.amber}
          />
        </TouchableOpacity>
      );
    }
    if (isApproved) {
      return (
        <MaterialCommunityIcons name="lock" size={20} color={C.success} />
      );
    }
    if (isRejected) {
      return (
        <MaterialCommunityIcons name="alert-circle" size={22} color={C.red} />
      );
    }
    return (
      <MaterialCommunityIcons name="check-circle" size={24} color={C.amber} />
    );
  };

  return (
    <View style={[styles.docCard, isDone && styles.docCardDone]}>
      {renderThumb()}

      <View style={styles.docInfo}>
        <Text style={styles.docName} numberOfLines={1}>
          {docType.document_type_name}
        </Text>
        <Text style={styles.docSub}>{subText}</Text>
        {isDone && hasValidFile && <StatusBadge status={status} />}

        {isDone && (
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.actionChip}
              onPress={handleThumbTap}
              activeOpacity={0.85}
            >
              <Feather
                name={isPdf ? 'external-link' : 'eye'}
                size={12}
                color={hasValidFile ? C.royalBlue : C.amber}
              />
              <Text
                style={[
                  styles.actionChipText,
                  !hasValidFile && { color: C.amber },
                ]}
              >
                {hasValidFile ? (isPdf ? 'Open' : 'View') : 'Missing'}
              </Text>
            </TouchableOpacity>
            {canChange && (
              <TouchableOpacity
                style={[styles.actionChip, styles.actionChipGold]}
                onPress={onPress}
                activeOpacity={0.85}
                disabled={disabled}
              >
                <Feather name="refresh-cw" size={12} color={C.navy} />
                <Text style={[styles.actionChipText, { color: C.navy }]}>
                  Change
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      <View style={styles.docAction}>{renderRightIcon()}</View>
    </View>
  );
};

// ═══════════════════════════════════════════
// IMAGE PREVIEW MODAL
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
            {title || 'Document'}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.modalClose}>
            <Feather name="x" size={22} color={C.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.modalImageWrap}>
          {!imageUrl ? (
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
                  color: C.white,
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
                The file does not exist on the server or the path is incorrect.{'\n'}
                Please upload again and try.
              </Text>

              <TouchableOpacity
                style={[styles.modalBtn, { marginTop: 20, minWidth: 180 }]}
                onPress={() => openInBrowser(imageUrl)}
              >
                <Text style={styles.modalBtnText}>Open in Browser</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {imgLoading && (
                <View style={styles.modalImageLoader}>
                  <ActivityIndicator size="large" color={C.gold} />
                  <Text
                    style={{
                      color: C.white,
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
                source={{ uri: imageUrl }}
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
// BOTTOM BAR
// ═══════════════════════════════════════════
const BottomBar = ({ allDone, nextDoc, uploading, onUpload }) => {
  if (allDone) {
    return (
      <View style={[styles.stickyBar, styles.allDoneBar]}>
        <MaterialCommunityIcons name="check-decagram" size={22} color={C.success} />
        <Text style={styles.allDoneText}>
          All documents uploaded! Waiting for verification.
        </Text>
      </View>
    );
  }
  if (!nextDoc) return null;
  return (
    <View style={styles.stickyBar}>
      <View style={styles.stickyLeft}>
        <View style={styles.stickyIconCircle}>
          <MaterialCommunityIcons name="file-upload-outline" size={18} color={C.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.stickyLabel}>NEXT</Text>
          <Text style={styles.stickyDocName} numberOfLines={1}>
            {nextDoc.document_type_name}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.stickyBtn, uploading && { opacity: 0.6 }]}
        activeOpacity={0.85}
        onPress={onUpload}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color={C.navy} size="small" />
        ) : (
          <>
            <Feather name="upload-cloud" size={15} color={C.navy} />
            <Text style={styles.stickyBtnText}>Upload</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

// ═══════════════════════════════════════════
// MAIN SCREEN
// ═══════════════════════════════════════════
export default function DocumentUploadScreen({ navigation }) {
  const { user, getDocumentTypes, uploadDocument, getUserDocuments } = useAuth();

  const [documentTypes, setDocumentTypes] = useState([]);
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadingDocId, setUploadingDocId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [preview, setPreview] = useState({ visible: false, url: null, title: '' });

  const fetchAll = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const typesResult = await getDocumentTypes();
      if (typesResult.success) setDocumentTypes(typesResult.documentTypes);

      if (user?.user_id) {
        const docsResult = await getUserDocuments(user.user_id);
        if (docsResult.success) {
          if (__DEV__ && docsResult.documents?.length) {
            console.log(
              '📋 [DOCS-FETCH] sample:',
              JSON.stringify(docsResult.documents[0], null, 2)
            );
          }
          setUploadedDocs(docsResult.documents);
        }
      }
    } catch (error) {
      // silent fail — user sees previous data
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchAll();
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation?.addListener?.('focus', () => {
      fetchAll(true);
    });
    return unsubscribe;
  }, [navigation]);

  const handlePullRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAll(true);
    setRefreshing(false);
  }, []);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchAll(true);
    setRefreshing(false);
  };

  const getUploadedDoc = (id) =>
    uploadedDocs.find((d) => d.document_type_id === id);

  const isUploaded = (id) => !!getUploadedDoc(id);

  const isPending = (id) => {
    const doc = getUploadedDoc(id);
    if (!doc) return true;
    const url = normalizeFileUrl(doc.file_url, doc.documents_name);
    return !url;
  };

  const nextPendingDoc = useMemo(
    () => documentTypes.find((dt) => isPending(dt.document_type_id)),
    [documentTypes, uploadedDocs]
  );

  const uploadedCount = uploadedDocs.filter((d) =>
    normalizeFileUrl(d.file_url, d.documents_name)
  ).length;
  const totalCount = documentTypes.length;
  const allDone = totalCount > 0 && uploadedCount === totalCount;
  const progressPct = totalCount > 0 ? (uploadedCount / totalCount) * 100 : 0;

  const handleView = async (doc) => {
    const url =
      doc?._finalUrl || normalizeFileUrl(doc?.file_url, doc?.documents_name);

    if (!url) {
      Alert.alert('Error', 'File URL not available');
      return;
    }

    const isPdf = url.toLowerCase().endsWith('.pdf');

    if (isPdf) {
      await openInBrowser(url);
      return;
    }

    setPreview({
      visible: true,
      url,
      title: doc?.document_type_name || doc?.documents_name || 'Document',
    });
  };

  const handlePickDocument = async (docType) => {
    const existing = getUploadedDoc(docType.document_type_id);
    if (existing) {
      const existingStatus = normalizeStatus(existing.status);
      const existingUrl = normalizeFileUrl(
        existing.file_url,
        existing.documents_name
      );

      if (!existingUrl) {
        Alert.alert(
          'File Missing',
          'The uploaded file could not be found. Please re-upload this document.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Re-upload', onPress: () => showFileTypeChooser(docType) },
          ]
        );
        return;
      }

      if (existingStatus === '2') {
        Alert.alert(
          'Locked',
          'This document is already approved and cannot be changed. Please contact admin if needed.'
        );
        return;
      }
      Alert.alert(
        existingStatus === '3' ? 'Re-upload Document' : 'Change Document',
        existingStatus === '3'
          ? 'Your document was rejected. Upload a new one?'
          : 'Changing this will reset status to Pending for re-verification. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue', onPress: () => showFileTypeChooser(docType) },
        ]
      );
      return;
    }
    showFileTypeChooser(docType);
  };

  const showFileTypeChooser = (docType) => {
    Alert.alert(
      'Choose File Type',
      `Upload an image or PDF`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: '📷 Image', onPress: () => pickImage(docType) },
        { text: '📄 PDF', onPress: () => pickPdf(docType) },
      ]
    );
  };

  // ═══════════════════════════════════════════
  // ✅ IMAGE PICK — WITH BUILT-IN CROP
  // ═══════════════════════════════════════════
  const pickImage = async (docType) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Gallery access required');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
      allowsEditing: true,       // ✅ CROP ENABLE
      aspect: [3, 4],            // ✅ Document portrait ratio (A4-ish)
      exif: false,
    });

    if (result.canceled || !result.assets?.length) return;

    const asset = result.assets[0]; // ✅ asset.uri ab CROPPED hai
    setUploading(true);
    setUploadingDocId(docType.document_type_id);

    try {
      // Crop already done by picker. Just resize + convert to WebP
      const optimized = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: IMAGE_RESIZE_WIDTH } }],
        {
          compress: IMAGE_COMPRESS_QUALITY,
          format: ImageManipulator.SaveFormat.WEBP,
        }
      );

      const formData = new FormData();
      formData.append('document', {
        uri: optimized.uri,
        type: 'image/webp',
        name: `doc_${Date.now()}.webp`,
      });
      formData.append('user_id', user.user_id);
      formData.append('role_id', user.role_id);
      formData.append('document_type_id', docType.document_type_id);
      formData.append('documents_name', docType.document_type_name);

      const uploadResult = await uploadDocument(formData);
      if (uploadResult.success) {
        Alert.alert(
          '✅ Success',
          uploadResult.action === 'updated'
            ? `${docType.document_type_name} updated! Awaiting re-verification.`
            : `${docType.document_type_name} uploaded!`
        );
        await fetchAll(true);
      } else {
        Alert.alert('Error', uploadResult.error || 'Upload failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setUploading(false);
      setUploadingDocId(null);
    }
  };

  const pickPdf = async (docType) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      const sizeMB = (asset.size || 0) / (1024 * 1024);
      if (sizeMB > MAX_PDF_SIZE_MB) {
        Alert.alert(
          'Too Large',
          `PDF is ${sizeMB.toFixed(1)}MB. Max ${MAX_PDF_SIZE_MB}MB allowed.`
        );
        return;
      }

      setUploading(true);
      setUploadingDocId(docType.document_type_id);

      const formData = new FormData();
      formData.append('document', {
        uri: asset.uri,
        type: 'application/pdf',
        name: asset.name || `doc_${Date.now()}.pdf`,
      });
      formData.append('user_id', user.user_id);
      formData.append('role_id', user.role_id);
      formData.append('document_type_id', docType.document_type_id);
      formData.append('documents_name', docType.document_type_name);

      const uploadResult = await uploadDocument(formData);
      if (uploadResult.success) {
        Alert.alert(
          '✅ Success',
          uploadResult.action === 'updated'
            ? `${docType.document_type_name} updated! Awaiting re-verification.`
            : `${docType.document_type_name} uploaded!`
        );
        await fetchAll(true);
      } else {
        Alert.alert('Error', uploadResult.error || 'Upload failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick PDF');
    } finally {
      setUploading(false);
      setUploadingDocId(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={C.royalBlue} />
        <Text style={styles.loaderText}>Loading documents...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollArea}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handlePullRefresh}
            colors={[C.royalBlue, C.gold]}
            tintColor={C.royalBlue}
            title="Refreshing documents..."
            titleColor={C.gray}
          />
        }
      >
        <ScreenHeader
          uploadedCount={uploadedCount}
          totalCount={totalCount}
          progressPct={progressPct}
          onBack={() => navigation?.goBack?.()}
          onRefresh={handleManualRefresh}
          refreshing={refreshing}
        />

        <View style={styles.listWrap}>
          <Text style={styles.uploadLimitText}>
            📌 File size must not exceed 1 MB — whether PDF or photo
          </Text>

          {documentTypes.map((docType) => {
            const uploaded = getUploadedDoc(docType.document_type_id);
            const isThisUploading = uploadingDocId === docType.document_type_id;
            return (
              <DocumentCard
                key={docType.document_type_id}
                docType={docType}
                uploaded={uploaded}
                isUploading={isThisUploading}
                onPress={() => handlePickDocument(docType)}
                onView={handleView}
                disabled={uploading}
              />
            );
          })}

          <View style={styles.infoBox}>
            <MaterialCommunityIcons name="information" size={16} color={C.royalBlue} />
            <Text style={styles.infoText}>
              Documents will be verified by Admin. Upload clear images or PDFs.
              Images are cropped and auto-converted to WebP. PDFs open in your browser (max {MAX_PDF_SIZE_MB}MB).
              Verification takes 24-48 hours. Pull down or tap refresh icon to check latest status.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.bottomRefreshBtn}
            onPress={handleManualRefresh}
            disabled={refreshing}
            activeOpacity={0.8}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color={C.royalBlue} />
            ) : (
              <Feather name="refresh-cw" size={14} color={C.royalBlue} />
            )}
            <Text style={styles.bottomRefreshText}>
              {refreshing ? 'REFRESHING...' : 'REFRESH STATUS'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomBar
        allDone={allDone}
        nextDoc={nextPendingDoc}
        uploading={uploading}
        onUpload={() => handlePickDocument(nextPendingDoc)}
      />

      <ImagePreviewModal
        visible={preview.visible}
        imageUrl={preview.url}
        title={preview.title}
        onClose={() => setPreview({ visible: false, url: null, title: '' })}
      />
    </View>
  );
}

// ═══════════════════════════════════════════
// STYLES — unchanged
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  loaderWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.bg },
  loaderText: { marginTop: 12, color: C.gray, fontWeight: '600' },
  scrollArea: { flex: 1 },
  scrollContent: { paddingBottom: 50 },

  header: {
    paddingTop: Platform.OS === 'ios' ? 52 : 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '900', color: C.white, letterSpacing: 0.2 },
  headerSub: { fontSize: 11, color: '#94A3B8', marginTop: 1, fontWeight: '500' },
  headerRefreshBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(212,175,55,0.15)',
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)',
    justifyContent: 'center', alignItems: 'center',
  },
  countPill: {
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
    backgroundColor: 'rgba(212,175,55,0.18)',
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)',
  },
  countPillText: { fontSize: 11, fontWeight: '900', color: C.gold },
  progressBarBg: {
    height: 4, backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2, overflow: 'hidden', marginTop: 14,
  },
  progressBarFill: { height: '100%', backgroundColor: C.gold, borderRadius: 2 },

  listWrap: { padding: 16 },

  uploadLimitText: {
    fontSize: 11,
    color: C.red,
    fontWeight: '800',
    marginBottom: 10,
    lineHeight: 15,
  },

  docCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.white, borderRadius: 14,
    padding: 12, marginBottom: 10,
    borderWidth: 1, borderColor: C.border, gap: 12,
  },
  docCardDone: { borderColor: C.successSoft, backgroundColor: '#F0FDF4' },
  docIconBox: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  thumbWrap: {
    width: 52, height: 52, borderRadius: 12,
    overflow: 'hidden', backgroundColor: '#E2E8F0',
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbEye: {
    position: 'absolute', right: 3, bottom: 3,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: 'rgba(3,27,68,0.75)',
    justifyContent: 'center', alignItems: 'center',
  },
  pdfOpenBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: C.royalBlue,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: C.white,
  },
  docInfo: { flex: 1 },
  docName: { fontSize: 13.5, fontWeight: '800', color: C.navy },
  docSub: { fontSize: 10.5, color: C.gray, marginTop: 1, fontWeight: '500' },
  docAction: { width: 36, alignItems: 'center' },
  uploadBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: C.royalBlue,
    justifyContent: 'center', alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    alignSelf: 'flex-start',
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 5, marginTop: 5,
  },
  statusBadgeText: { fontSize: 8, fontWeight: '900', letterSpacing: 0.4 },
  actionsRow: { flexDirection: 'row', gap: 6, marginTop: 6 },
  actionChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 8, backgroundColor: '#EFF6FF',
    borderWidth: 1, borderColor: '#BFDBFE',
  },
  actionChipGold: { backgroundColor: C.amberSoft, borderColor: '#FCD34D' },
  actionChipText: { fontSize: 10.5, fontWeight: '800', color: C.royalBlue },

  infoBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#EFF6FF', padding: 12,
    borderRadius: 10, marginTop: 8, marginBottom: 12,
  },
  infoText: { flex: 1, fontSize: 11, color: C.royalBlue, fontWeight: '600', lineHeight: 15 },

  bottomRefreshBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1.5, borderColor: C.royalBlue,
    backgroundColor: C.white, borderStyle: 'dashed',
  },
  bottomRefreshText: {
    fontSize: 12, fontWeight: '900', color: C.royalBlue, letterSpacing: 0.5,
  },

  stickyBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border,
    paddingHorizontal: 14, paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 26 : 14,
    gap: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06, shadowRadius: 10, elevation: 10,
  },
  stickyLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  stickyIconCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: C.royalBlue,
    justifyContent: 'center', alignItems: 'center',
  },
  stickyLabel: { fontSize: 8.5, fontWeight: '900', color: C.gray, letterSpacing: 1 },
  stickyDocName: { fontSize: 13, fontWeight: '800', color: C.navy, marginTop: 1 },
  stickyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: C.gold, paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 10, minWidth: 100, justifyContent: 'center',
  },
  stickyBtnText: { fontSize: 12.5, fontWeight: '900', color: C.navy },
  allDoneBar: {
    backgroundColor: C.successSoft, borderTopColor: C.success, justifyContent: 'center',
  },
  allDoneText: { fontSize: 12, fontWeight: '800', color: C.success, marginLeft: 8, flex: 1 },

  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.92)',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 30, paddingHorizontal: 16,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 12,
  },
  modalTitle: { color: C.white, fontSize: 15, fontWeight: '800', flex: 1 },
  modalClose: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  modalImageWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalImageLoader: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImage: { width: SCREEN_W - 32, height: SCREEN_H * 0.72 },
  modalBtn: {
    backgroundColor: C.gold, paddingVertical: 12, borderRadius: 12,
    alignItems: 'center', marginTop: 12, paddingHorizontal: 24,
    minWidth: 140,
    alignSelf: 'center',
  },
  modalBtnText: { fontWeight: '900', color: C.navy, fontSize: 14 },
});
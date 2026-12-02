// context/AuthContext.js — FULL UPDATED (WebP + OTP Forgot Password + UPI QR Topup + Investor Masters)
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { io } from 'socket.io-client';
import * as ImageManipulator from 'expo-image-manipulator';
import api, { API_BASE_URL, SOCKET_BASE_URL } from '../config/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const STORAGE_KEYS = {
  USER: 'user_data',
  SESSION_ID: 'session_id',
  USER_TYPE: 'user_type',
};

const INVESTOR_ROLE_ID = 'ROLE001';
let LOCAL_PROFESSIONALS_CACHE = [];

// ═══════════════════════════════════════════
// 🖼️ CLIENT-SIDE IMAGE OPTIMIZER
// ═══════════════════════════════════════════
const optimizeImage = async (uri, { maxWidth = 1600, quality = 0.78 } = {}) => {
  try {
    const resized = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: maxWidth } }],
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.WEBP,
      }
    );

    return {
      uri: resized.uri,
      fileName: `img_${Date.now()}.webp`,
      mimeType: 'image/webp',
      width: resized.width,
      height: resized.height,
    };
  } catch (err) {
    console.log('❌ optimizeImage failed, using original:', err.message);
    return {
      uri,
      fileName: `img_${Date.now()}.jpg`,
      mimeType: 'image/jpeg',
    };
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState(null);
  const [wallet, setWallet] = useState(null);

  const [requiresVerification, setRequiresVerification] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [notifCount, setNotifCount] = useState(0);

  const socketRef = useRef(null);
  const userRef = useRef(null);
  const sessionRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    sessionRef.current = sessionId;
  }, [sessionId]);

  const saveToStorage = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.log('❌ Storage save error:', error);
    }
  };

  const getFromStorage = async (key) => {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      return null;
    }
  };

  const removeFromStorage = async (key) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {}
  };

  const clearStorage = async () => {
    await removeFromStorage(STORAGE_KEYS.USER);
    await removeFromStorage(STORAGE_KEYS.SESSION_ID);
    await removeFromStorage(STORAGE_KEYS.USER_TYPE);
  };

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const savedUser = await getFromStorage(STORAGE_KEYS.USER);
        const savedSessionId = await getFromStorage(STORAGE_KEYS.SESSION_ID);
        const savedUserType = await getFromStorage(STORAGE_KEYS.USER_TYPE);

        if (savedUser && savedSessionId && savedUserType) {
          setUser(savedUser);
          setSessionId(savedSessionId);
          setUserType(savedUserType);
          api.defaults.headers.common['Authorization'] = savedSessionId;

          try {
            const response = await api.get('/check-session', {
              headers: { Authorization: savedSessionId },
            });
            if (response.data.valid) {
              setUser(response.data.user);
              setUserType(response.data.userType);

              const reqVer =
                response.data.requires_verification === true ||
                response.data.user?.is_verified_bool === false;
              setRequiresVerification(reqVer);
              setVerificationStatus(
                response.data.verification_status ||
                  response.data.user?.is_verified ||
                  null
              );

              await saveToStorage(STORAGE_KEYS.USER, response.data.user);
              await saveToStorage(STORAGE_KEYS.USER_TYPE, response.data.userType);
            } else {
              await clearStorage();
              setUser(null);
              setSessionId(null);
              setUserType(null);
              setRequiresVerification(false);
              setVerificationStatus(null);
              delete api.defaults.headers.common['Authorization'];
            }
          } catch (e) {
            if (e.response?.status === 401) {
              console.log('🔐 Session expired (401) — logging out');
              await clearStorage();
              setUser(null);
              setSessionId(null);
              setUserType(null);
              setRequiresVerification(false);
              setVerificationStatus(null);
              delete api.defaults.headers.common['Authorization'];
            } else {
              console.log('⚠️ Network error, using cached session:', e.message);
            }
          }
        }
      } catch (error) {
        console.log('❌ Auth check error:', error);
      } finally {
        setLoading(false);
      }
    };
    checkAuthStatus();
  }, []);

  useEffect(() => {
    if (!user?.user_id || !sessionId) {
      if (socketRef.current) {
        try {
          socketRef.current.removeAllListeners();
          socketRef.current.disconnect();
        } catch (e) {}
        socketRef.current = null;
        setSocket(null);
      }
      return;
    }

    if (
      socketRef.current &&
      socketRef.current.connected &&
      socketRef.current.userId === user.user_id
    ) {
      if (!socket || socket !== socketRef.current) setSocket(socketRef.current);
      return;
    }

    if (
      socketRef.current &&
      !socketRef.current.connected &&
      socketRef.current.userId === user.user_id
    ) {
      socketRef.current.connect();
      setSocket(socketRef.current);
      return;
    }

    if (socketRef.current) {
      try {
        socketRef.current.removeAllListeners();
        socketRef.current.disconnect();
      } catch (e) {}
      socketRef.current = null;
    }

    const newSocket = io(SOCKET_BASE_URL, {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      path: '/keshava/socket.io/',
    });

    newSocket.userId = user.user_id;
    socketRef.current = newSocket;

    newSocket.on('connect', () => {
      console.log('✅ [AUTH] Socket CONNECTED:', newSocket.id);
      newSocket.emit('user_online', user.user_id);
      setSocket(newSocket);
    });

    newSocket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') {
        setTimeout(() => {
          try {
            newSocket.connect();
          } catch (e) {}
        }, 1500);
      }
    });

    newSocket.on('connect_error', (error) => {
      console.log('❌ [AUTH] connect_error:', error.message);
    });

    newSocket.on('reconnect', (attemptNumber) => {
      newSocket.emit('user_online', user.user_id);
      setSocket(newSocket);
    });

    newSocket.on('online_users_list', (data) => {
      if (data?.onlineUsers && Array.isArray(data.onlineUsers)) {
        setOnlineUsers(Array.from(new Set(data.onlineUsers)));
      }
    });

    newSocket.on('user_status', (data) => {
      setOnlineUsers((prev) => {
        if (data.is_online) {
          return prev.includes(data.user_id) ? prev : [...prev, data.user_id];
        } else {
          return prev.filter((id) => id !== data.user_id);
        }
      });
    });

    newSocket.on('wallet_updated', (data) => {
      setWallet((prev) => ({
        ...prev,
        balance: data.balance ?? prev?.balance ?? 0,
        total_earned: data.total_earned ?? prev?.total_earned ?? 0,
        total_withdrawn: data.total_withdrawn ?? prev?.total_withdrawn ?? 0,
      }));
    });

    newSocket.on('new_message', (data) => {
      if (data?.receiver_id === user.user_id) {
        setNotifCount((prev) => prev + 1);
      }
    });

    newSocket.on('new_connection_request', () => {
      setNotifCount((prev) => prev + 1);
    });

    setSocket(newSocket);

    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.user_id, sessionId]);

  useEffect(() => {
    const { AppState } = require('react-native');
    const sub = AppState.addEventListener('change', (nextState) => {
      if (
        nextState === 'active' &&
        socketRef.current &&
        !socketRef.current.connected
      ) {
        try {
          socketRef.current.connect();
          setSocket(socketRef.current);
        } catch (e) {}
      }
    });
    return () => sub?.remove?.();
  }, []);

  const disconnectSocket = () => {
    if (socketRef.current) {
      try {
        socketRef.current.removeAllListeners();
        socketRef.current.disconnect();
      } catch (e) {}
      socketRef.current = null;
      setSocket(null);
    }
  };

  const login = async (userId, password) => {
    try {
      setLoading(true);
      const response = await api.post('/login', {
        user_id: userId.trim(),
        password,
      });

      if (response.data.success) {
        const userData = response.data.user;
        const newSessionId = response.data.sessionId;
        const roleName = response.data.userType;

        const reqVer = response.data.requires_verification === true;
        const verStatus =
          response.data.verification_status || userData.is_verified;

        setUser(userData);
        setSessionId(newSessionId);
        setUserType(roleName);
        setRequiresVerification(reqVer);
        setVerificationStatus(verStatus);

        api.defaults.headers.common['Authorization'] = newSessionId;

        await Promise.all([
          saveToStorage(STORAGE_KEYS.USER, userData),
          saveToStorage(STORAGE_KEYS.SESSION_ID, newSessionId),
          saveToStorage(STORAGE_KEYS.USER_TYPE, roleName),
        ]);

        return {
          success: true,
          user: userData,
          userType: roleName,
          requires_verification: reqVer,
          verification_status: verStatus,
          message: response.data.message,
        };
      }

      return { success: false, error: 'Login failed' };
    } catch (error) {
      const msg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Login failed. Please try again.';
      return {
        success: false,
        error: msg,
        verification_status: error.response?.data?.verification_status,
      };
    } finally {
      setLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════
  // 🔐 FORGOT PASSWORD — OTP FLOW
  // ═══════════════════════════════════════════════════════════

  const sendResetOTP = async (identifier) => {
    try {
      console.log('🌐 API Call: /forgot-password/send-otp with', identifier);
      const response = await api.post('/forgot-password/send-otp', {
        identifier: identifier.trim(),
      });
      console.log('✅ API Response (send-otp):', response.data);
      return {
        success: true,
        message: response.data.message,
        otp_id: response.data.otp_id,
        masked_email: response.data.masked_email,
        expires_in_minutes: response.data.expires_in_minutes,
        user_id: response.data.user_id,
      };
    } catch (error) {
      console.log(
        '❌ API Error (send-otp):',
        error.response?.data || error.message
      );
      const data = error.response?.data || {};
      return {
        success: false,
        error: data.error || 'Failed to send OTP',
        retry_after: data.retry_after,
      };
    }
  };

  const verifyResetOTP = async (otpId, otpCode) => {
    try {
      console.log('🌐 API Call: /forgot-password/verify-otp with', {
        otpId,
        otpCode,
      });
      const response = await api.post('/forgot-password/verify-otp', {
        otp_id: otpId,
        otp_code: otpCode,
      });
      console.log('✅ API Response (verify-otp):', response.data);
      return {
        success: true,
        message: response.data.message,
      };
    } catch (error) {
      console.log(
        '❌ API Error (verify-otp):',
        error.response?.data || error.message
      );
      const data = error.response?.data || {};
      return {
        success: false,
        error: data.error || 'Failed to verify OTP',
        attempts_remaining: data.attempts_remaining,
        expired: data.expired || false,
      };
    }
  };

  const resetPasswordWithOTP = async (otpId, newPassword) => {
    try {
      console.log('🌐 API Call: /forgot-password/reset with', { otpId });
      const response = await api.post('/forgot-password/reset', {
        otp_id: otpId,
        new_password: newPassword,
      });
      console.log('✅ API Response (reset):', response.data);
      return {
        success: true,
        message: response.data.message || 'Password reset successful',
      };
    } catch (error) {
      console.log(
        '❌ API Error (reset):',
        error.response?.data || error.message
      );
      const data = error.response?.data || {};
      return {
        success: false,
        error: data.error || 'Failed to reset password',
        expired: data.expired || false,
      };
    }
  };

  const refreshVerification = async () => {
    try {
      const savedSessionId = sessionRef.current || sessionId;
      if (!savedSessionId) return { success: false };

      const response = await api.get('/check-session', {
        headers: { Authorization: savedSessionId },
      });
      if (response.data.valid) {
        const reqVer =
          response.data.requires_verification === true ||
          response.data.user?.is_verified_bool === false;
        setRequiresVerification(reqVer);
        setVerificationStatus(
          response.data.verification_status ||
            response.data.user?.is_verified ||
            null
        );
        if (response.data.user) {
          setUser(response.data.user);
          await saveToStorage(STORAGE_KEYS.USER, response.data.user);
        }
        return {
          success: true,
          requires_verification: reqVer,
          verification_status: response.data.verification_status,
        };
      }
      return { success: false };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);

      const payload = {
        role_id: userData.role_id,
        name: userData.name,
        email: userData.email,
        mobile: userData.mobile,
        password: userData.password,
        profile_photo: userData.profile_photo || null,
        gallery_photos: userData.gallery_photos || [],
        city_name: userData.city_name || null,
        state_id: userData.state_id || null,
        district_id: userData.district_id || null,
        registration_type_id: userData.registration_type_id || null,
        registration_license_number:
          userData.registration_license_number || null,
        referral_code_used: userData.referral_code_used || null,
        terms_accepted: userData.terms_accepted || '0',
        privacy_accepted: userData.privacy_accepted || '0',
        company_id: userData.company_id || null,
      };

      const response = await api.post('/register', payload);

      if (response.data.success) {
        const { user_id, referral_code, sessionId: newSess, user: newUser } =
          response.data;

        if (newSess && newUser) {
          setUser(newUser);
          setSessionId(newSess);
          setUserType(newUser.role_name || 'Member');
          setRequiresVerification(true);

          api.defaults.headers.common['Authorization'] = newSess;

          await Promise.all([
            saveToStorage(STORAGE_KEYS.USER, newUser),
            saveToStorage(STORAGE_KEYS.SESSION_ID, newSess),
            saveToStorage(
              STORAGE_KEYS.USER_TYPE,
              newUser.role_name || 'Member'
            ),
          ]);
        }

        return {
          success: true,
          message: response.data.message,
          user_id,
          referral_code,
        };
      }
      return { success: false, error: 'Registration failed' };
    } catch (error) {
      const msg = error.response?.data?.error || 'Registration failed';
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/logout', {}, { headers: { Authorization: sessionId } });
    } catch (e) {
      console.log('Logout API error:', e.message);
    }

    disconnectSocket();

    setUser(null);
    setSessionId(null);
    setUserType(null);
    setOnlineUsers([]);
    setWallet(null);
    setRequiresVerification(false);
    setVerificationStatus(null);
    setNotifCount(0);
    delete api.defaults.headers.common['Authorization'];
    await clearStorage();
  };

  const getRoles = async () => {
    try {
      const response = await api.get('/roles');
      return { success: true, roles: response.data.roles || [] };
    } catch (error) {
      return { success: false, error: error.response?.data?.error, roles: [] };
    }
  };

  const getDocumentTypes = async () => {
    try {
      const response = await api.get('/document-types');
      return {
        success: true,
        documentTypes: response.data.documentTypes || [],
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        documentTypes: [],
      };
    }
  };

  const getCompanyTypes = async () => {
    try {
      const response = await api.get('/company-types');
      return { success: true, companyTypes: response.data.companyTypes || [] };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        companyTypes: [],
      };
    }
  };

  const getRegistrationTypes = async () => {
    try {
      const response = await api.get('/registration-types');
      return {
        success: true,
        registrationTypes: response.data.registrationTypes || [],
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        registrationTypes: [],
      };
    }
  };

  // ═══════════════════════════════════════════════════════════
  // ✅ INVESTOR MASTER METHODS (NEW)
  // ═══════════════════════════════════════════════════════════

  const getInvestorTypes = async () => {
    try {
      const response = await api.get('/investor-types');
      return {
        success: true,
        investorTypes: response.data.investorTypes || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        investorTypes: [],
        count: 0,
      };
    }
  };

  const getInvestmentExperiences = async () => {
    try {
      const response = await api.get('/investment-experiences');
      return {
        success: true,
        investmentExperiences: response.data.investmentExperiences || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        investmentExperiences: [],
        count: 0,
      };
    }
  };

  const getPreferredInvestmentAmounts = async () => {
    try {
      const response = await api.get('/preferred-investment-amounts');
      return {
        success: true,
        preferredInvestmentAmounts:
          response.data.preferredInvestmentAmounts || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        preferredInvestmentAmounts: [],
        count: 0,
      };
    }
  };

  const getInvestorInterests = async () => {
    try {
      const response = await api.get('/investor-interests');
      return {
        success: true,
        investorInterests: response.data.investorInterests || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        investorInterests: [],
        count: 0,
      };
    }
  };

  // ═══════════════════════════════════════════════════════════

  const getStates = async () => {
    try {
      const response = await api.get('/states');
      return { success: true, states: response.data.states || [] };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        states: [],
      };
    }
  };

  const getDistricts = async (stateId) => {
    try {
      const response = await api.get(`/districts/${stateId}`);
      return { success: true, districts: response.data.districts || [] };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        districts: [],
      };
    }
  };

  const getCategories = async () => {
    try {
      const response = await api.get('/categories', {
        headers: { Authorization: sessionId },
      });
      return { success: true, categories: response.data.categories || [] };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        categories: [],
      };
    }
  };

  const getProfessionals = async (category = null, search = null) => {
    try {
      const params = {};
      if (category && category !== 'All') params.category = category;
      if (search) params.search = search;

      const response = await api.get('/professionals', {
        headers: { Authorization: sessionId },
        params,
      });

      const professionals = response.data.professionals || [];
      LOCAL_PROFESSIONALS_CACHE = professionals;

      return {
        success: true,
        professionals,
        count: response.data.count || 0,
        viewerIsInvestor: response.data.viewer_is_investor || false,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        professionals: [],
      };
    }
  };

  const fetchUserProfile = async (userId) => {
    try {
      const response = await api.get(`/user/${userId}`, {
        headers: { Authorization: sessionId },
      });
      return { success: true, user: response.data.user };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'User not found',
      };
    }
  };

  const updateUserDetails = async (details) => {
    try {
      const response = await api.post('/user-details', details, {
        headers: { Authorization: sessionId },
      });
      return { success: true, message: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const uploadDocument = async (formData) => {
    try {
      const response = await api.post('/upload-document', formData, {
        headers: { Authorization: sessionId },
        transformRequest: (data) => data,
      });
      return {
        success: true,
        message: response.data.message,
        document_id: response.data.document_id,
        file_name: response.data.file_name,
        file_url: response.data.file_url || null,
        action: response.data.action || 'created',
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        code: error.response?.data?.code || null,
      };
    }
  };

  const getUserDocuments = async (userId) => {
    try {
      const response = await api.get(`/user-documents/${userId}`, {
        headers: { Authorization: sessionId },
      });
      return { success: true, documents: response.data.documents || [] };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        documents: [],
      };
    }
  };

  const uploadProfilePhoto = async (
    userId,
    fileUri,
    fileName = 'profile.jpg'
  ) => {
    try {
      const optimized = await optimizeImage(fileUri, {
        maxWidth: 800,
        quality: 0.8,
      });

      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('photo', {
        uri: optimized.uri,
        name: optimized.fileName,
        type: optimized.mimeType,
      });

      const response = await api.post('/user/profile-photo/upload', formData, {
        headers: { Authorization: sessionId },
        transformRequest: (data) => data,
      });

      if (response.data.profile_photo) {
        setUser((prev) =>
          prev ? { ...prev, image: response.data.profile_photo } : prev
        );
      }

      return {
        success: true,
        message: response.data.message,
        profile_photo: response.data.profile_photo,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const deleteProfilePhoto = async (userId) => {
    try {
      const response = await api.post(
        '/user/profile-photo/delete',
        { user_id: userId },
        { headers: { Authorization: sessionId } }
      );

      setUser((prev) => (prev ? { ...prev, image: null } : prev));

      return { success: true, message: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const getUserGallery = async (userId) => {
    try {
      const response = await api.get(`/user-gallery/${userId}`);
      return {
        success: true,
        photos: response.data.photos || [],
        count: response.data.count || 0,
        primary_image: response.data.primary_image || null,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        photos: [],
        primary_image: null,
      };
    }
  };

  const uploadGalleryPhoto = async (userId, fileUri, fileName = 'photo.jpg') => {
    try {
      const optimized = await optimizeImage(fileUri, {
        maxWidth: 1600,
        quality: 0.78,
      });

      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('photo', {
        uri: optimized.uri,
        name: optimized.fileName,
        type: optimized.mimeType,
      });

      const response = await api.post('/user-gallery/upload', formData, {
        headers: { Authorization: sessionId },
        transformRequest: (data) => data,
      });

      return {
        success: true,
        message: response.data.message,
        user_gallery_id: response.data.user_gallery_id,
        gallery_photo: response.data.gallery_photo,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const addGalleryPhoto = async (userId, galleryPhotoUrl) => {
    try {
      const response = await api.post(
        '/user-gallery/add',
        { user_id: userId, gallery_photo: galleryPhotoUrl },
        { headers: { Authorization: sessionId } }
      );
      return {
        success: true,
        message: response.data.message,
        user_gallery_id: response.data.user_gallery_id,
        gallery_photo: response.data.gallery_photo,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const setGalleryPrimary = async (userId, userGalleryId) => {
    try {
      const response = await api.post(
        '/user-gallery/set-primary',
        { user_id: userId, user_gallery_id: userGalleryId },
        { headers: { Authorization: sessionId } }
      );

      if (response.data.profile_photo) {
        setUser((prev) =>
          prev ? { ...prev, image: response.data.profile_photo } : prev
        );
      }

      return {
        success: true,
        message: response.data.message,
        profile_photo: response.data.profile_photo,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const deleteGalleryPhoto = async (userId, userGalleryId) => {
    try {
      const response = await api.post(
        '/user-gallery/delete',
        { user_id: userId, user_gallery_id: userGalleryId },
        { headers: { Authorization: sessionId } }
      );
      return { success: true, message: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const sendConnectionRequest = async (receiverId, message = '') => {
    try {
      const response = await api.post(
        '/connection/send',
        { receiver_id: receiverId, message },
        { headers: { Authorization: sessionId } }
      );
      return {
        success: true,
        message: response.data.message,
        connection_id: response.data.connection_id,
        usage: response.data.usage,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        restriction: error.response?.data?.restriction,
        limit_reached: error.response?.data?.limit_reached,
        no_plan: error.response?.data?.no_plan || false,
        verification_required: error.response?.data?.verification_required,
        daily_count: error.response?.data?.daily_count,
        daily_limit: error.response?.data?.daily_limit,
        monthly_count: error.response?.data?.monthly_count,
        monthly_limit: error.response?.data?.monthly_limit,
      };
    }
  };

  const getConnections = async () => {
    try {
      const response = await api.get('/connections', {
        headers: { Authorization: sessionId },
      });
      return {
        success: true,
        pending: response.data.pending || [],
        sent: response.data.sent || [],
        accepted: response.data.accepted || [],
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        pending: [],
        sent: [],
        accepted: [],
      };
    }
  };

  const acceptConnection = async (connectionId) => {
    try {
      const response = await api.post(
        '/connection/accept',
        { connection_id: connectionId },
        { headers: { Authorization: sessionId } }
      );
      return { success: true, message: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const rejectConnection = async (connectionId) => {
    try {
      const response = await api.post(
        '/connection/reject',
        { connection_id: connectionId },
        { headers: { Authorization: sessionId } }
      );
      return { success: true, message: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const cancelConnection = async (connectionId) => {
    try {
      const response = await api.post(
        '/connection/cancel',
        { connection_id: connectionId },
        { headers: { Authorization: sessionId } }
      );
      return {
        success: true,
        message: response.data.message,
        usage: response.data.usage,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const disconnectConnection = async (connectionId) => {
    try {
      const response = await api.post(
        '/connection/disconnect',
        { connection_id: connectionId },
        { headers: { Authorization: sessionId } }
      );
      return {
        success: true,
        message: response.data.message,
        usage: response.data.usage,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const checkConnectionStatus = async (otherUserId) => {
    try {
      const response = await api.get(`/connection/status/${otherUserId}`, {
        headers: { Authorization: sessionId },
      });
      return {
        success: true,
        status: response.data.status,
        connection: response.data.connection,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        status: 'none',
      };
    }
  };

  const isInvestorUser = () => userRef.current?.role_id === INVESTOR_ROLE_ID;

  const isOtherUserInvestor = (otherUserId) => {
    const otherUser = LOCAL_PROFESSIONALS_CACHE.find(
      (p) => p.user_id === otherUserId
    );
    return otherUser?.role_id === INVESTOR_ROLE_ID;
  };

  const canInteractWith = (otherUserId) => {
    const currentUser = userRef.current;
    if (!currentUser?.user_id) {
      return { allowed: false, reason: 'Not authenticated' };
    }
    if (currentUser.user_id === otherUserId) {
      return { allowed: false, reason: 'Cannot interact with yourself' };
    }

    const meInvestor = currentUser.role_id === INVESTOR_ROLE_ID;
    const themInvestor = isOtherUserInvestor(otherUserId);

    if (meInvestor) return { allowed: true };
    if (themInvestor) return { allowed: true };

    return {
      allowed: false,
      reason:
        'Only Investor can interact with all roles. You can only interact with Investor.',
    };
  };

  const canChatWith = canInteractWith;

  const sendMessage = async (receiverId, message, messageType = 'text') => {
    const chatCheck = canInteractWith(receiverId);
    if (!chatCheck.allowed) {
      return { success: false, error: chatCheck.reason };
    }

    const currentUser = userRef.current;
    const messageId = 'MSG' + Date.now() + Math.floor(Math.random() * 10000);

    const messageData = {
      message_id: messageId,
      sender_id: currentUser?.user_id,
      receiver_id: receiverId,
      message,
      message_type: messageType,
      is_read: '0',
      status: 'sent',
      created_at: new Date().toISOString(),
    };

    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('send_message', {
        sender_id: currentUser?.user_id,
        receiver_id: receiverId,
        message,
        message_type: messageType,
      });

      return {
        success: true,
        data: messageData,
        message_id: messageId,
      };
    }

    try {
      const response = await api.post(
        '/chat/send',
        { receiver_id: receiverId, message, message_type: messageType },
        { headers: { Authorization: sessionRef.current } }
      );
      return {
        success: true,
        data: response.data.data,
        message_id: response.data.message_id,
        usage: response.data.usage,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        restriction: error.response?.data?.restriction,
        limit_reached: error.response?.data?.limit_reached,
        no_plan: error.response?.data?.no_plan || false,
        verification_required: error.response?.data?.verification_required,
        daily_count: error.response?.data?.daily_count,
        daily_limit: error.response?.data?.daily_limit,
        monthly_count: error.response?.data?.monthly_count,
        monthly_limit: error.response?.data?.monthly_limit,
      };
    }
  };

  const getChatHistoryFn = async (otherUserId) => {
    try {
      const response = await api.get(`/chat/history/${otherUserId}`, {
        headers: { Authorization: sessionRef.current },
      });
      return { success: true, messages: response.data.messages || [] };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        messages: [],
      };
    }
  };

  const getChatList = async () => {
    try {
      const response = await api.get('/chat/list', {
        headers: { Authorization: sessionRef.current },
      });
      return { success: true, chats: response.data.chats || [] };
    } catch (error) {
      return { success: false, error: error.response?.data?.error, chats: [] };
    }
  };

  const sendTyping = (receiverId, isTyping) => {
    const currentUser = userRef.current;
    if (
      socketRef.current &&
      socketRef.current.connected &&
      currentUser?.user_id
    ) {
      socketRef.current.emit('typing', {
        sender_id: currentUser.user_id,
        receiver_id: receiverId,
        is_typing: isTyping,
      });
    }
  };

  const markAsRead = async (senderId) => {
    const currentUser = userRef.current;
    if (
      socketRef.current &&
      socketRef.current.connected &&
      currentUser?.user_id
    ) {
      socketRef.current.emit('mark_read', {
        sender_id: senderId,
        receiver_id: currentUser.user_id,
      });
    }
    try {
      await api.post(
        '/chat/mark-read',
        { sender_id: senderId },
        { headers: { Authorization: sessionRef.current } }
      );
      setTimeout(() => {
        getNotificationsInternal();
      }, 400);
    } catch (error) {
      console.log('Mark read error:', error.message);
    }
  };

  const getUnreadCount = async () => {
    try {
      const response = await api.get('/chat/unread-count', {
        headers: { Authorization: sessionRef.current },
      });
      return { success: true, count: response.data.count || 0 };
    } catch (error) {
      return { success: false, error: error.response?.data?.error, count: 0 };
    }
  };

  const fetchOnlineUsers = async () => {
    try {
      const response = await api.get('/online-users', {
        headers: { Authorization: sessionRef.current },
      });
      setOnlineUsers(response.data.onlineUsers || []);
      return { success: true, onlineUsers: response.data.onlineUsers || [] };
    } catch (error) {
      return { success: false, onlineUsers: [] };
    }
  };

  const getNotificationsInternal = async (options = {}) => {
    try {
      const { mark_read = false, date_filter = 'all' } = options;
      const params = { date_filter };
      if (mark_read) params.mark_read = '1';

      const response = await api.get('/notifications', {
        headers: { Authorization: sessionRef.current },
        params,
      });
      const data = response.data;
      setNotifCount(data.count || 0);
      return {
        success: true,
        count: data.count || 0,
        request_count: data.request_count || 0,
        message_count: data.message_count || 0,
        accepted_count: data.accepted_count || 0,
        requests: data.requests || [],
        messages: data.messages || [],
        accepted: data.accepted || [],
        items: data.items || [],
        date_filter: data.date_filter || date_filter,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        count: 0,
        requests: [],
        messages: [],
        accepted: [],
        items: [],
      };
    }
  };

  const getNotifications = getNotificationsInternal;

  const markAllNotificationsRead = async () => {
    try {
      setNotifCount(0);
      await getNotificationsInternal({ mark_read: true });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const clearNotifCount = () => setNotifCount(0);

  const refreshNotifCount = async () => {
    const res = await getNotificationsInternal();
    return res;
  };

  const clearChat = async (userId) => {
    try {
      const response = await api.post(
        '/chat/clear',
        { user_id: userId },
        { headers: { Authorization: sessionRef.current } }
      );
      return {
        success: true,
        message: response.data.message,
        deleted_count: response.data.deleted_count,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const blockUser = async (userId) => {
    try {
      const response = await api.post(
        '/user/block',
        { user_id: userId },
        { headers: { Authorization: sessionRef.current } }
      );
      return { success: true, message: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const unblockUser = async (userId) => {
    try {
      const response = await api.post(
        '/user/unblock',
        { user_id: userId },
        { headers: { Authorization: sessionRef.current } }
      );
      return { success: true, message: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const reportUser = async (userId, reason, description = '') => {
    try {
      const response = await api.post(
        '/user/report',
        { user_id: userId, reason, description },
        { headers: { Authorization: sessionRef.current } }
      );
      return {
        success: true,
        message: response.data.message,
        report_id: response.data.report_id,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const checkBlockStatus = async (userId) => {
    try {
      const response = await api.get(`/user/block-status/${userId}`, {
        headers: { Authorization: sessionRef.current },
      });
      return {
        success: true,
        is_blocked: response.data.is_blocked || false,
        i_blocked: response.data.i_blocked || false,
        they_blocked_me: response.data.they_blocked_me || false,
      };
    } catch (error) {
      return {
        success: false,
        is_blocked: false,
        i_blocked: false,
        they_blocked_me: false,
      };
    }
  };

  const getMessageUsage = async () => {
    try {
      const response = await api.get('/message-usage', {
        headers: { Authorization: sessionRef.current },
      });
      return { success: true, usage: response.data.usage };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        usage: null,
      };
    }
  };

  const getConnectionUsage = async () => {
    try {
      const response = await api.get('/connection-usage', {
        headers: { Authorization: sessionRef.current },
      });
      return { success: true, usage: response.data.usage };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        usage: null,
      };
    }
  };

  const getReferralInfo = async () => {
    try {
      const response = await api.get('/referral/info', {
        headers: { Authorization: sessionRef.current },
      });
      if (response.data.wallet) setWallet(response.data.wallet);
      return {
        success: true,
        referral_code: response.data.referral_code,
        wallet: response.data.wallet,
        total_referrals: response.data.total_referrals,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const getReferralList = async () => {
    try {
      const response = await api.get('/referral/list', {
        headers: { Authorization: sessionRef.current },
      });
      return {
        success: true,
        referrals: response.data.referrals || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        referrals: [],
      };
    }
  };

  const getWalletTransactions = async () => {
    try {
      const response = await api.get('/wallet/transactions', {
        headers: { Authorization: sessionRef.current },
      });
      return {
        success: true,
        transactions: response.data.transactions || [],
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        transactions: [],
      };
    }
  };

  const getWalletBalance = async () => {
    try {
      const response = await api.get('/wallet/balance', {
        headers: { Authorization: sessionRef.current },
      });
      if (response.data.wallet) setWallet(response.data.wallet);
      return { success: true, wallet: response.data.wallet };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        wallet: null,
      };
    }
  };

  const purchaseWithWallet = async (planId) => {
    try {
      const response = await api.post(
        '/subscription/purchase-with-wallet',
        { plan_id: planId },
        { headers: { Authorization: sessionRef.current } }
      );
      if (typeof response.data.new_wallet_balance === 'number') {
        setWallet((prev) => ({
          ...prev,
          balance: response.data.new_wallet_balance,
        }));
      }
      return {
        success: true,
        message: response.data.message,
        subscription_id: response.data.subscription_id,
        plan: response.data.plan,
        amount_paid: response.data.amount_paid,
        new_wallet_balance: response.data.new_wallet_balance,
        payment_method: response.data.payment_method,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        verification_required: error.response?.data?.verification_required,
        wallet_balance: error.response?.data?.wallet_balance,
        required: error.response?.data?.required,
        shortfall: error.response?.data?.shortfall,
      };
    }
  };

  const topupWalletRazorpay = async (amount, razorpayPaymentId) => {
    try {
      const response = await api.post(
        '/wallet/topup-razorpay',
        { amount, razorpay_payment_id: razorpayPaymentId },
        { headers: { Authorization: sessionRef.current } }
      );
      if (typeof response.data.new_balance === 'number') {
        setWallet((prev) => ({
          ...prev,
          balance: response.data.new_balance,
        }));
      }
      return {
        success: true,
        message: response.data.message,
        new_balance: response.data.new_balance,
        amount_added: response.data.amount_added,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        verification_required: error.response?.data?.verification_required,
      };
    }
  };

  // ═══════════════════════════════════════════════════════════
  // 💳 UPI QR TOPUP FLOW (Manual Payment + Admin Approval)
  // ═══════════════════════════════════════════════════════════

  const getUpiQr = async () => {
    try {
      const response = await api.get('/upi-qr', {
        headers: { Authorization: sessionRef.current },
      });
      return {
        success: true,
        upi_qr: response.data.upi_qr || null,
        message: response.data.message || null,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to load UPI QR',
        upi_qr: null,
      };
    }
  };

  const submitTopupRequest = async (amount, utrNumber, screenshotUri) => {
    try {
      const optimized = await optimizeImage(screenshotUri, {
        maxWidth: 1200,
        quality: 0.75,
      });

      const formData = new FormData();
      formData.append('amount', String(amount));
      formData.append('utr_number', utrNumber);
      formData.append('screenshot', {
        uri: optimized.uri,
        name: optimized.fileName,
        type: optimized.mimeType,
      });

      const response = await api.post('/wallet/topup-request', formData, {
        headers: { Authorization: sessionRef.current },
        transformRequest: (data) => data,
      });

      return {
        success: true,
        message: response.data.message,
        topup_id: response.data.topup_id,
        amount: response.data.amount,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to submit request',
        verification_required: error.response?.data?.verification_required,
      };
    }
  };

  const getTopupRequests = async () => {
    try {
      const response = await api.get('/wallet/topup-requests', {
        headers: { Authorization: sessionRef.current },
      });
      return {
        success: true,
        requests: response.data.requests || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        requests: [],
        count: 0,
      };
    }
  };

  const getTopupRequestById = async (topupId) => {
    try {
      const all = await getTopupRequests();
      if (!all.success) return { success: false, request: null };
      const found = (all.requests || []).find((r) => r.topup_id === topupId);
      return { success: true, request: found || null };
    } catch (error) {
      return { success: false, error: error.message, request: null };
    }
  };

  // ═══════════════════════════════════════════════════════════

  const validateReferralCode = async (code) => {
    try {
      const response = await api.get(`/referral/validate/${code}`);
      return {
        success: response.data.success,
        valid: response.data.valid,
        referrer: response.data.referrer,
        message: response.data.message,
        error: response.data.error,
      };
    } catch (error) {
      return {
        success: false,
        valid: false,
        error: error.response?.data?.error || 'Validation failed',
      };
    }
  };

  const getActiveReward = async () => {
    try {
      const response = await api.get('/referral-reward');
      return { success: true, reward: response.data.reward };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const getAllRewards = async () => {
    try {
      const response = await api.get('/referral-rewards');
      return { success: true, rewards: response.data.rewards || [] };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        rewards: [],
      };
    }
  };

  const getSubscriptionPlans = async (roleId = null) => {
    try {
      const params = {};
      if (roleId) params.role_id = roleId;
      const response = await api.get('/subscription-plans', { params });
      return { success: true, plans: response.data.plans || [] };
    } catch (error) {
      return { success: false, error: error.response?.data?.error, plans: [] };
    }
  };

  const getMySubscription = async () => {
    try {
      const response = await api.get('/my-subscription', {
        headers: { Authorization: sessionRef.current },
      });
      return {
        success: true,
        has_subscription: response.data.has_subscription,
        subscription: response.data.subscription,
      };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  };

  const createSubscription = async (planId, paymentId = null) => {
    try {
      const response = await api.post(
        '/create-subscription',
        { plan_id: planId, payment_id: paymentId },
        { headers: { Authorization: sessionRef.current } }
      );
      return {
        success: true,
        message: response.data.message,
        subscription_id: response.data.subscription_id,
        plan: response.data.plan,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        verification_required: error.response?.data?.verification_required,
      };
    }
  };

  const getAnnouncements = async (type = null, priority = null) => {
    try {
      const params = {};
      if (type) params.type = type;
      if (priority) params.priority = priority;

      const response = await api.get('/announcements', { params });
      return {
        success: true,
        announcements: response.data.announcements || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        announcements: [],
      };
    }
  };

  const getStaticPages = async () => {
    try {
      const response = await api.get('/static-pages');
      return {
        success: true,
        pages: response.data.pages || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        pages: [],
      };
    }
  };

  const getStaticPageBySlug = async (slug) => {
    try {
      const response = await api.get(`/static-page/${slug}`);
      return { success: true, page: response.data.page };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Page not found',
        page: null,
      };
    }
  };

  const getAboutUsPage = async () => {
    try {
      const response = await api.get('/about-us');
      return { success: true, page: response.data.page };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to load About Us',
        page: null,
      };
    }
  };

  const getPrivacyPolicyPage = async () => {
    try {
      const response = await api.get('/privacy-policy');
      return { success: true, page: response.data.page };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to load Privacy Policy',
        page: null,
      };
    }
  };

  const getTermsConditionsPage = async () => {
    try {
      const response = await api.get('/terms-conditions');
      return { success: true, page: response.data.page };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to load Terms',
        page: null,
      };
    }
  };

  const getVerifiedByMarketConnectPage = async () => {
    try {
      const response = await api.get('/verified-by-market-connect');
      return { success: true, page: response.data.page };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.error ||
          'Failed to load Verified by Market Connect',
        page: null,
      };
    }
  };

  const getFaqs = async (search = null) => {
    try {
      const params = {};
      if (search) params.search = search;
      const response = await api.get('/faqs', { params });
      return {
        success: true,
        faqs: response.data.faqs || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        faqs: [],
      };
    }
  };

  const getFaqById = async (faqId) => {
    try {
      const response = await api.get(`/faq/${faqId}`);
      return { success: true, faq: response.data.faq };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        faq: null,
      };
    }
  };

  const getWebsiteData = async (domain = null) => {
    try {
      const params = {};
      if (domain) params.domain = domain;
      const response = await api.get('/website-data', { params });
      return { success: true, website: response.data.website };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error,
        website: null,
      };
    }
  };

  const value = useMemo(
    () => ({
      user,
      userType,
      sessionId,
      loading,
      socket,
      onlineUsers,
      wallet,

      requiresVerification,
      verificationStatus,
      refreshVerification,

      notifCount,
      setNotifCount,
      getNotifications,
      clearNotifCount,
      refreshNotifCount,
      markAllNotificationsRead,

      login,
      sendResetOTP,
      verifyResetOTP,
      resetPasswordWithOTP,
      register,
      logout,

      fetchUserProfile,
      updateUserDetails,

      getRoles,
      getDocumentTypes,
      getCompanyTypes,
      getCategories,
      getStates,
      getDistricts,
      getRegistrationTypes,

      // ✅ Investor masters (NEW)
      getInvestorTypes,
      getInvestmentExperiences,
      getPreferredInvestmentAmounts,
      getInvestorInterests,

      uploadDocument,
      getUserDocuments,

      uploadProfilePhoto,
      deleteProfilePhoto,

      getUserGallery,
      uploadGalleryPhoto,
      addGalleryPhoto,
      setGalleryPrimary,
      deleteGalleryPhoto,

      getProfessionals,

      sendConnectionRequest,
      getConnections,
      acceptConnection,
      rejectConnection,
      cancelConnection,
      disconnectConnection,
      checkConnectionStatus,

      sendMessage,
      getChatHistory: getChatHistoryFn,
      getChatList,
      sendTyping,
      markAsRead,
      getUnreadCount,
      fetchOnlineUsers,

      clearChat,
      blockUser,
      unblockUser,
      reportUser,
      checkBlockStatus,

      getMessageUsage,
      getConnectionUsage,

      getReferralInfo,
      getReferralList,
      getWalletTransactions,
      getWalletBalance,
      purchaseWithWallet,
      topupWalletRazorpay,

      // 💳 UPI QR topup flow
      getUpiQr,
      submitTopupRequest,
      getTopupRequests,
      getTopupRequestById,

      validateReferralCode,
      getActiveReward,
      getAllRewards,

      getSubscriptionPlans,
      getMySubscription,
      createSubscription,

      getAnnouncements,

      getStaticPages,
      getStaticPageBySlug,
      getAboutUsPage,
      getPrivacyPolicyPage,
      getTermsConditionsPage,
      getVerifiedByMarketConnectPage,

      getFaqs,
      getFaqById,

      getWebsiteData,

      isAuthenticated: !!user,
      isVerified: !requiresVerification && !!user,
      isEmployee: userType === 'employee',
      isClient: userType === 'client',

      isInvestor: user?.role_id === INVESTOR_ROLE_ID,
      isInvestorUser,
      isOtherUserInvestor,
      canInteractWith,
      canChatWith,
    }),
    [
      user,
      userType,
      sessionId,
      loading,
      onlineUsers,
      socket,
      wallet,
      requiresVerification,
      verificationStatus,
      notifCount,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
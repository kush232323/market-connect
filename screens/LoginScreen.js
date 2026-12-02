// screens/LoginScreen.js — Logo + OTP Forgot Password (Keyboard Fixed)
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Keyboard,
  Animated,
  Easing,
  Dimensions,
  ScrollView,
  Platform,
  Image,
  Modal,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardStickyView } from 'react-native-keyboard-controller'; // ✅ ADDED
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('screen');

const C = {
  bg: '#FFFFFF',
  bgSoft: '#F8FAFC',
  deepBlueStart: '#0A2540',
  deepBlueMid: '#1E3A8A',
  deepBlueEnd: '#2563EB',
  blueLight: '#3B82F6',
  blueSoft: '#EFF6FF',
  blueFocus: '#1E3A8A',
  gold: '#F59E0B',
  red: '#EF4444',
  success: '#10B981',
  text: '#0F172A',
  textSec: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  shadow: 'rgba(10, 37, 64, 0.25)',
};

export default function LoginScreen({ navigation }) {
  const {
    login,
    loading,
    sendResetOTP,
    verifyResetOTP,
    resetPasswordWithOTP,
  } = useAuth();
  const insets = useSafeAreaInsets();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  // ✅ Forgot password modal state (OTP FLOW)
  const [forgotVisible, setForgotVisible] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [forgotShowPwd, setForgotShowPwd] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotOtpId, setForgotOtpId] = useState(null);
  const [forgotMaskedEmail, setForgotMaskedEmail] = useState('');
  const [forgotResendTimer, setForgotResendTimer] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const logoFloat = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const brandAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const input1Anim = useRef(new Animated.Value(0)).current;
  const input2Anim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(0)).current;

  const userGlow = useRef(new Animated.Value(0)).current;
  const passGlow = useRef(new Animated.Value(0)).current;

  // Scroll ref for modal
  const scrollViewRef = useRef(null);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    const cascade = [
      { anim: brandAnim, delay: 100 },
      { anim: titleAnim, delay: 250 },
      { anim: input1Anim, delay: 400 },
      { anim: input2Anim, delay: 550 },
      { anim: buttonAnim, delay: 700 },
      { anim: footerAnim, delay: 850 },
    ];

    cascade.forEach(({ anim, delay }) => {
      Animated.timing(anim, {
        toValue: 1,
        duration: 600,
        delay,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }).start();
    });

    Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, {
          toValue: 1.08,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(logoFloat, {
          toValue: -8,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(logoFloat, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Resend timer countdown
  useEffect(() => {
    if (forgotResendTimer <= 0) return;
    const t = setInterval(() => {
      setForgotResendTimer((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [forgotResendTimer]);

  const handleFocus = (field) => {
    setFocusedField(field);
    const glowAnim = field === 'userId' ? userGlow : passGlow;
    Animated.timing(glowAnim, {
      toValue: 1,
      duration: 250,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = (field) => {
    setFocusedField(null);
    const glowAnim = field === 'userId' ? userGlow : passGlow;
    Animated.timing(glowAnim, {
      toValue: 0,
      duration: 250,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  };

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const handleLogin = async () => {
    Keyboard.dismiss();

    if (!userId.trim()) {
      return Alert.alert(
        'Error',
        'Please enter your Mobile no.'
      );
    }
    if (password.length < 6) {
      return Alert.alert('Error', 'Password must be at least 6 characters');
    }

    setIsLoading(true);

    try {
      const result = await login(userId.trim(), password);
      console.log('📥 Login result:', result);

      if (result.success) {
        if (result.requires_verification) {
          console.log('⏳ Login success but unverified — routing to PendingVerification');
          navigation.replace('PendingVerification');
        } else {
          console.log('✅ Login success, navigating to Drawer');
          navigation.replace('Drawer');
        }
      } else {
        Alert.alert('Login Failed', result.error || 'Invalid credentials', [
          { text: 'OK' },
        ]);
      }
    } catch (error) {
      console.log('❌ Login exception:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════
  // 🔐 FORGOT PASSWORD — OTP FLOW HANDLERS
  // ═══════════════════════════════════════════════════════════

  const openForgotModal = () => {
    setForgotVisible(true);
    setForgotStep(1);
    setForgotIdentifier('');
    setForgotOtp('');
    setForgotNewPassword('');
    setForgotConfirmPassword('');
    setForgotOtpId(null);
    setForgotMaskedEmail('');
    setForgotShowPwd(false);
    setForgotResendTimer(0);
  };

  const closeForgotModal = () => {
    if (forgotLoading) return;
    Keyboard.dismiss();
    setForgotVisible(false);
  };

  const handleSendOTP = async () => {
    if (!forgotIdentifier.trim()) {
      return Alert.alert('Error', 'Enter your Mobile no.');
    }

    setForgotLoading(true);
    try {
      const res = await sendResetOTP(forgotIdentifier.trim());

      if (res.success) {
        setForgotOtpId(res.otp_id);
        setForgotMaskedEmail(res.masked_email || '');
        setForgotStep(2);
        setForgotOtp('');
        setForgotResendTimer(60);
        Alert.alert(
          '✅ OTP Sent',
          `We sent a 6-digit code to ${
            res.masked_email || 'your email'
          }. It expires in 1 minutes.`
        );
      } else {
        Alert.alert('Failed', res.error || 'Could not send OTP');
      }
    } catch (e) {
      console.log("❌ handleSendOTP Catch Error:", e);
      Alert.alert('Error', e.message || 'Something went wrong');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!forgotOtp || forgotOtp.length !== 6) {
      return Alert.alert('Error', 'Enter the 6-digit OTP');
    }
    if (!forgotOtpId) {
      return Alert.alert('Error', 'Session expired. Please request a new OTP.');
    }

    setForgotLoading(true);
    try {
      const res = await verifyResetOTP(forgotOtpId, forgotOtp);

      if (res.success) {
        setForgotStep(3);
        setForgotNewPassword('');
        setForgotConfirmPassword('');
      } else {
        if (res.expired) {
          Alert.alert(
            'OTP Expired',
            'Your OTP has expired. Please request a new one.',
            [{ text: 'OK', onPress: () => setForgotStep(1) }]
          );
        } else {
          Alert.alert('Verification Failed', res.error || 'Invalid OTP');
        }
      }
    } catch (e) {
      console.log("❌ handleVerifyOTP Catch Error:", e);
      Alert.alert('Error', e.message || 'Something went wrong');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPasswordFinal = async () => {
    if (forgotNewPassword.length < 6) {
      return Alert.alert('Error', 'Password must be at least 6 characters');
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      return Alert.alert('Error', 'Passwords do not match');
    }
    if (!forgotOtpId) {
      return Alert.alert('Error', 'Session expired. Please start again.');
    }

    setForgotLoading(true);
    try {
      console.log("Sending reset request with OTP_ID:", forgotOtpId);
      const res = await resetPasswordWithOTP(forgotOtpId, forgotNewPassword);
      console.log("Reset Response:", res);

      if (res.success) {
        Alert.alert(
          '✅ Password Reset',
          res.message || 'Password reset successfully. Please login.',
          [
            {
              text: 'OK',
              onPress: () => {
                const savedId = forgotIdentifier.trim();
                setForgotVisible(false);
                setForgotStep(1);
                setForgotIdentifier('');
                setForgotOtp('');
                setForgotNewPassword('');
                setForgotConfirmPassword('');
                setForgotOtpId(null);
                setUserId(savedId);
              },
            },
          ]
        );
      } else {
        Alert.alert('Reset Failed', res.error || 'Please try again');
        if (res.expired) setForgotStep(1);
      }
    } catch (e) {
      console.log("❌ handleResetPasswordFinal Catch Error:", e);
      Alert.alert('Error', e.message || 'Something went wrong');
    } finally {
      setForgotLoading(false);
    }
  };

  const entranceStyle = (anim) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
        }),
      },
    ],
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FFFFFF', '#F8FAFC', '#EFF6FF']}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* LOGO */}
          <Animated.View style={[styles.brandSection, entranceStyle(brandAnim)]}>
            <Animated.View
              style={{
                transform: [{ scale: logoScale }, { translateY: logoFloat }],
              }}
            >
              <Image
                source={require('../assets/logo.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </Animated.View>
          </Animated.View>

          {/* TITLE */}
          <Animated.View style={[styles.titleSection, entranceStyle(titleAnim)]}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Sign in with Mobile no.
            </Text>
          </Animated.View>

          {/* FORM */}
          <View style={styles.formSection}>
            {/* USER ID */}
            <Animated.View style={[styles.fieldGroup, entranceStyle(input1Anim)]}>
              <Text style={styles.label}>MOBILE NO.</Text>
              <Animated.View
                style={[
                  styles.inputWrap,
                  focusedField === 'userId' && styles.inputWrapFocused,
                  {
                    transform: [
                      {
                        scale: userGlow.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.015],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.iconLeft}>
                  <MaterialCommunityIcons
                    name="account-circle-outline"
                    size={20}
                    color={
                      focusedField === 'userId' ? C.deepBlueMid : C.textMuted
                    }
                  />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Enter  Mobile no."
                  placeholderTextColor={C.textMuted}
                  value={userId}
                  onChangeText={setUserId}
                  autoCapitalize="none"
                  editable={!isLoading}
                  onFocus={() => handleFocus('userId')}
                  onBlur={() => handleBlur('userId')}
                  returnKeyType="next"
                />
              </Animated.View>
            </Animated.View>

            {/* PASSWORD */}
            <Animated.View style={[styles.fieldGroup, entranceStyle(input2Anim)]}>
              <Text style={styles.label}>PASSWORD</Text>
              <Animated.View
                style={[
                  styles.inputWrap,
                  focusedField === 'password' && styles.inputWrapFocused,
                  {
                    transform: [
                      {
                        scale: passGlow.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.015],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.iconLeft}>
                  <MaterialCommunityIcons
                    name="shield-key-outline"
                    size={20}
                    color={
                      focusedField === 'password' ? C.deepBlueMid : C.textMuted
                    }
                  />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Enter Password"
                  placeholderTextColor={C.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                  onFocus={() => handleFocus('password')}
                  onBlur={() => handleBlur('password')}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.iconRight}
                >
                  <MaterialCommunityIcons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={C.textSec}
                  />
                </TouchableOpacity>
              </Animated.View>

              {/* FORGOT PASSWORD LINK */}
              <TouchableOpacity
                style={styles.forgotLink}
                onPress={openForgotModal}
                activeOpacity={0.7}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* LOGIN BUTTON */}
            <Animated.View
              style={[
                { transform: [{ scale: buttonScale }] },
                entranceStyle(buttonAnim),
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.loginBtn,
                  (isLoading || loading) && { opacity: 0.6 },
                ]}
                onPress={handleLogin}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={isLoading || loading}
                activeOpacity={1}
              >
                <LinearGradient
                  colors={[C.deepBlueStart, C.deepBlueMid, C.deepBlueEnd]}
                  style={styles.loginGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  locations={[0, 0.5, 1]}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <MaterialCommunityIcons
                        name="chart-line"
                        size={18}
                        color="#fff"
                      />
                      <Text style={styles.loginText}>SECURE SIGN IN</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* REGISTER LINK */}
            <Animated.View style={entranceStyle(footerAnim)}>
              <TouchableOpacity
                style={styles.registerLink}
                onPress={() => navigation.navigate('Register')}
              >
                <Text style={styles.registerText}>
                  Don't have an account?{' '}
                  <Text style={styles.registerTextBold}>Register</Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* FOOTER */}
          <Animated.View style={[styles.footer, entranceStyle(footerAnim)]}>
            <View style={styles.footerLine} />
            <Text style={styles.footerText}>Secure • Trusted • Verified</Text>
            <View style={styles.footerLine} />
          </Animated.View>
        </Animated.View>
      </ScrollView>

      {/* ═══════════ FORGOT PASSWORD MODAL — OTP 3 STEPS ═══════════ */}
      <Modal
        visible={forgotVisible}
        transparent
        animationType="slide"
        onRequestClose={closeForgotModal}
      >
        <KeyboardStickyView offset={{ closed: 0, opened: 0 }} style={{ flex: 1 }}>
          <Pressable style={styles.modalOverlay} onPress={closeForgotModal}>
            <Pressable
              style={[
                styles.forgotCard,
                { paddingBottom: Math.max(insets.bottom + 20, 24) },
              ]}
              onPress={() => {}}
            >
              {/* Scrollview to prevent input overlap */}
              <ScrollView
                ref={scrollViewRef}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                bounces={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                {/* HEADER */}
                <View style={styles.forgotHeaderRow}>
                  <View style={styles.forgotIconBox}>
                    <Feather name="lock" size={20} color={C.deepBlueMid} />
                  </View>
                  <Text style={styles.forgotTitle}>
                    {forgotStep === 1 && 'Reset Password'}
                    {forgotStep === 2 && 'Verify OTP'}
                    {forgotStep === 3 && 'Set New Password'}
                  </Text>
                  <TouchableOpacity
                    onPress={closeForgotModal}
                    style={styles.forgotCloseBtn}
                    disabled={forgotLoading}
                  >
                    <Feather name="x" size={18} color={C.textSec} />
                  </TouchableOpacity>
                </View>

                {/* STEP INDICATOR */}
                <View style={styles.stepIndicatorRow}>
                  {[1, 2, 3].map((s) => (
                    <View key={s} style={styles.stepDotWrapper}>
                      <View
                        style={[
                          styles.stepDot,
                          forgotStep >= s && styles.stepDotActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.stepDotText,
                            forgotStep >= s && styles.stepDotTextActive,
                          ]}
                        >
                          {s}
                        </Text>
                      </View>
                      {s < 3 && (
                        <View
                          style={[
                            styles.stepLine,
                            forgotStep > s && styles.stepLineActive,
                          ]}
                        />
                      )}
                    </View>
                  ))}
                </View>

                {/* ───────────── STEP 1: IDENTIFIER ───────────── */}
                {forgotStep === 1 && (
                  <>
                    <Text style={styles.forgotSub}>
                      Enter your Mobile no. We'll send a 6-digit OTP
                      to your registered email.
                    </Text>

                    <Text style={styles.forgotLabel}>MOBILE NO.</Text>
                    <View style={styles.forgotInputWrap}>
                      <Feather name="user" size={16} color={C.textMuted} />
                      <TextInput
                        style={styles.forgotInput}
                        placeholder="Enter identifier"
                        placeholderTextColor={C.textMuted}
                        value={forgotIdentifier}
                        onChangeText={setForgotIdentifier}
                        autoCapitalize="none"
                        editable={!forgotLoading}
                        autoFocus
                      />
                    </View>

                    <View style={styles.forgotBtnRow}>
                      <TouchableOpacity
                        style={styles.forgotCancelBtn}
                        onPress={closeForgotModal}
                        activeOpacity={0.8}
                        disabled={forgotLoading}
                      >
                        <Text style={styles.forgotCancelText}>CANCEL</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{ flex: 1.5 }}
                        onPress={handleSendOTP}
                        disabled={forgotLoading}
                        activeOpacity={0.85}
                      >
                        <LinearGradient
                          colors={[C.deepBlueStart, C.deepBlueMid, C.deepBlueEnd]}
                          style={styles.forgotSubmitBtn}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                        >
                          {forgotLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
                          ) : (
                            <>
                              <Feather name="send" size={14} color="#fff" />
                              <Text style={styles.forgotSubmitText}>SEND OTP</Text>
                            </>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </>
                )}

                {/* ───────────── STEP 2: OTP ───────────── */}
                {forgotStep === 2 && (
                  <>
                    <Text style={styles.forgotSub}>
                      Enter the 6-digit OTP sent to{' '}
                      <Text style={{ fontWeight: '800', color: C.deepBlueMid }}>
                        {forgotMaskedEmail || 'your email'}
                      </Text>
                    </Text>

                    <Text style={styles.forgotLabel}>6-DIGIT OTP</Text>
                    <View style={styles.forgotInputWrap}>
                      <Feather name="key" size={16} color={C.textMuted} />
                      <TextInput
                        style={[
                          styles.forgotInput,
                          {
                            fontSize: 20,
                            letterSpacing: 8,
                            fontWeight: '900',
                            textAlign: 'center',
                          },
                        ]}
                        placeholder="------"
                        placeholderTextColor={C.textMuted}
                        value={forgotOtp}
                        onChangeText={(t) =>
                          setForgotOtp(t.replace(/[^0-9]/g, ''))
                        }
                        keyboardType="number-pad"
                        maxLength={6}
                        editable={!forgotLoading}
                        autoFocus
                      />
                    </View>

                    <TouchableOpacity
                      onPress={handleSendOTP}
                      disabled={forgotLoading || forgotResendTimer > 0}
                      style={{
                        alignSelf: 'flex-end',
                        marginTop: 4,
                        marginBottom: 4,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '800',
                          color:
                            forgotResendTimer > 0 ? C.textMuted : C.deepBlueMid,
                        }}
                      >
                        {forgotResendTimer > 0
                          ? `Resend OTP in ${forgotResendTimer}s`
                          : 'Resend OTP'}
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.forgotBtnRow}>
                      <TouchableOpacity
                        style={styles.forgotCancelBtn}
                        onPress={() => setForgotStep(1)}
                        activeOpacity={0.8}
                        disabled={forgotLoading}
                      >
                        <Text style={styles.forgotCancelText}>BACK</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{ flex: 1.5 }}
                        onPress={handleVerifyOTP}
                        disabled={forgotLoading}
                        activeOpacity={0.85}
                      >
                        <LinearGradient
                          colors={[C.deepBlueStart, C.deepBlueMid, C.deepBlueEnd]}
                          style={styles.forgotSubmitBtn}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                        >
                          {forgotLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
                          ) : (
                            <>
                              <Feather name="check-circle" size={14} color="#fff" />
                              <Text style={styles.forgotSubmitText}>VERIFY OTP</Text>
                            </>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </>
                )}

                {/* ───────────── STEP 3: NEW PASSWORD ───────────── */}
                {forgotStep === 3 && (
                  <>
                    <Text style={styles.forgotSub}>
                      ✅ OTP verified. Now set your new password.
                    </Text>

                    <Text style={styles.forgotLabel}>NEW PASSWORD</Text>
                    <View style={styles.forgotInputWrap}>
                      <Feather name="lock" size={16} color={C.textMuted} />
                      <TextInput
                        style={styles.forgotInput}
                        placeholder="Min 6 characters"
                        placeholderTextColor={C.textMuted}
                        value={forgotNewPassword}
                        onChangeText={setForgotNewPassword}
                        secureTextEntry={!forgotShowPwd}
                        editable={!forgotLoading}
                        autoFocus
                      />
                      <TouchableOpacity
                        onPress={() => setForgotShowPwd(!forgotShowPwd)}
                      >
                        <Feather
                          name={forgotShowPwd ? 'eye-off' : 'eye'}
                          size={16}
                          color={C.textSec}
                        />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.forgotLabel}>CONFIRM NEW PASSWORD</Text>
                    <View style={styles.forgotInputWrap}>
                      <Feather name="lock" size={16} color={C.textMuted} />
                      <TextInput
                        style={styles.forgotInput}
                        placeholder="Re-enter password"
                        placeholderTextColor={C.textMuted}
                        value={forgotConfirmPassword}
                        onChangeText={setForgotConfirmPassword}
                        secureTextEntry={!forgotShowPwd}
                        editable={!forgotLoading}
                      />
                    </View>

                    <View style={styles.forgotBtnRow}>
                      <TouchableOpacity
                        style={styles.forgotCancelBtn}
                        onPress={closeForgotModal}
                        activeOpacity={0.8}
                        disabled={forgotLoading}
                      >
                        <Text style={styles.forgotCancelText}>CANCEL</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{ flex: 1.5 }}
                        onPress={handleResetPasswordFinal}
                        disabled={forgotLoading}
                        activeOpacity={0.85}
                      >
                        <LinearGradient
                          colors={[C.deepBlueStart, C.deepBlueMid, C.deepBlueEnd]}
                          style={styles.forgotSubmitBtn}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                        >
                          {forgotLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
                          ) : (
                            <>
                              <Feather name="check" size={14} color="#fff" />
                              <Text style={styles.forgotSubmitText}>
                                RESET PASSWORD
                              </Text>
                            </>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardStickyView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 20,
    paddingBottom: 40,
  },
  content: { width: '100%' },

  brandSection: { alignItems: 'center', marginBottom: 40 },
  logoImage: { width: 150, height: 150 },

  titleSection: { marginBottom: 32 },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: C.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: C.textSec,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },

  formSection: { marginBottom: 24 },
  fieldGroup: { marginBottom: 18 },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: C.textMuted,
    letterSpacing: 1.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    paddingHorizontal: 16,
    height: 58,
  },
  inputWrapFocused: {
    borderColor: C.deepBlueMid,
    backgroundColor: C.blueSoft,
    shadowColor: C.deepBlueStart,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },

  iconLeft: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconRight: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: C.text,
    fontWeight: '500',
    paddingVertical: 0,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },

  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  forgotText: {
    fontSize: 12,
    color: C.deepBlueMid,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  loginBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
    shadowColor: C.deepBlueStart,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 60,
    borderRadius: 16,
  },
  loginText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },

  registerLink: { marginTop: 24, alignItems: 'center' },
  registerText: {
    fontSize: 13,
    color: C.textSec,
    fontWeight: '500',
  },
  registerTextBold: {
    color: C.deepBlueMid,
    fontWeight: '900',
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 10,
  },
  footerLine: { flex: 1, height: 1, backgroundColor: C.border },
  footerText: {
    fontSize: 10,
    color: C.textMuted,
    fontWeight: '600',
    letterSpacing: 1,
  },

  // ═══════════ FORGOT PASSWORD MODAL STYLES ═══════════
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  forgotCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 22,
    maxHeight: '85%', // Prevents exceeding screen
  },
  forgotHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  forgotIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.blueSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.deepBlueMid + '30',
  },
  forgotTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    color: C.text,
    letterSpacing: -0.3,
  },
  forgotCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  forgotSub: {
    fontSize: 12.5,
    color: C.textSec,
    fontWeight: '500',
    lineHeight: 17,
    marginBottom: 18,
  },
  forgotLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: C.textMuted,
    letterSpacing: 1.4,
    marginBottom: 6,
    marginLeft: 2,
    marginTop: 8,
  },
  forgotInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 8,
  },
  forgotInput: {
    flex: 1,
    fontSize: 14,
    color: C.text,
    fontWeight: '500',
    paddingVertical: 0,
  },
  forgotBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  forgotCancelBtn: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  forgotCancelText: {
    fontSize: 12,
    color: C.textSec,
    fontWeight: '900',
    letterSpacing: 1,
  },
  forgotSubmitBtn: {
    height: 50,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  forgotSubmitText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
  },

  // Step indicator styles
  stepIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    marginTop: 4,
    paddingHorizontal: 20,
  },
  stepDotWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: C.deepBlueMid,
    borderColor: C.deepBlueMid,
  },
  stepDotText: {
    fontSize: 11,
    fontWeight: '900',
    color: C.textMuted,
  },
  stepDotTextActive: {
    color: '#FFFFFF',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: C.border,
    marginHorizontal: 6,
  },
  stepLineActive: {
    backgroundColor: C.deepBlueMid,
  },
});
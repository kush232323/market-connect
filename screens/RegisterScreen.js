// screens/RegisterScreen.js
// ✅ After registration → Auto Login → route to Home (via StackNavigation)
import React, { useState, useEffect, useRef } from 'react';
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
  Image,
  Dimensions,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const isSmallDevice = SCREEN_WIDTH < 360;
const isTablet = SCREEN_WIDTH >= 600;

const scale = (size) => (SCREEN_WIDTH / 375) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;
const fontScale = (size) => {
  const newSize = scale(size);
  return Math.max(size * 0.85, Math.min(newSize, size * 1.4));
};

const C = {
  bg: '#F8FAFC',
  bgSoft: '#F1F5F9',
  white: '#FFFFFF',
  deepBlueStart: '#0A2540',
  deepBlueMid: '#1E3A8A',
  deepBlueEnd: '#2563EB',
  deepBlueSoft: '#EFF6FF',
  deepBlueFocus: '#1E3A8A',
  gold: '#F59E0B',
  goldSoft: '#FEF3C7',
  purple: '#7C3AED',
  purpleSoft: '#EDE9FE',
  red: '#EF4444',
  redSoft: '#FEE2E2',
  success: '#10B981',
  successSoft: '#D1FAE5',
  text: '#0F172A',
  textSec: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  borderSoft: '#F1F5F9',
  shadow: 'rgba(10, 37, 64, 0.08)',
  shadowDeep: 'rgba(10, 37, 64, 0.15)',
};

const COMPANY_ROLE_NAME = 'Financial Market Company';

export default function RegisterScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { register, getRoles, validateReferralCode } = useAuth();

  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [companyId, setCompanyId] = useState('');

  const [referralCode, setReferralCode] = useState('');
  const [referralStatus, setReferralStatus] = useState(null);
  const [referrerName, setReferrerName] = useState('');

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const isCompanyRole = selectedRole?.role_name === COMPANY_ROLE_NAME;

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const checkScale1 = useRef(new Animated.Value(1)).current;
  const checkScale2 = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.back(1.05)),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, {
          toValue: 1.05,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.97,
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

  const animateCheck = (anim) => {
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1.2,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(anim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    const fetchRoles = async () => {
      const result = await getRoles();
      if (result.success) {
        setRoles(result.roles);
      }
    };
    fetchRoles();
  }, []);

  useEffect(() => {
    if (!isCompanyRole && companyId) {
      setCompanyId('');
    }
  }, [isCompanyRole]);

  useEffect(() => {
    if (!referralCode.trim()) {
      setReferralStatus(null);
      setReferrerName('');
      return;
    }

    setReferralStatus('checking');

    const timer = setTimeout(async () => {
      const result = await validateReferralCode(referralCode.trim());

      if (result.success && result.valid) {
        setReferralStatus('valid');
        setReferrerName(result.referrer?.name || 'User');
      } else {
        setReferralStatus('invalid');
        setReferrerName('');
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [referralCode]);

  const openTerms = () => navigation.navigate('TermsAndCondition');
  const openPrivacy = () => navigation.navigate('PrivacyPolicy');

  const handleRegister = async () => {
    Keyboard.dismiss();

    if (!selectedRole) return Alert.alert('Error', 'Please select a role');
    if (!name.trim()) return Alert.alert('Error', 'Name is required');
    if (!email.trim()) return Alert.alert('Error', 'Email is required');
    if (!mobile.trim()) return Alert.alert('Error', 'Mobile is required');
    if (password.length < 6)
      return Alert.alert('Error', 'Password minimum 6 characters');
    if (password !== confirmPassword)
      return Alert.alert('Error', 'Passwords do not match');

    if (isCompanyRole && !companyId.trim()) {
      return Alert.alert(
        'Company ID Required',
        'Please enter your Company ID for this role.'
      );
    }

    if (referralCode.trim() && referralStatus === 'invalid') {
      return Alert.alert(
        'Invalid Referral Code',
        'Please enter a valid referral code or clear the field'
      );
    }

    if (!termsAccepted) {
      return Alert.alert(
        'Terms & Conditions Required',
        'Please accept the Terms and Conditions to continue.'
      );
    }

    if (!privacyAccepted) {
      return Alert.alert(
        'Privacy Policy Required',
        'Please accept the Privacy Policy to continue.'
      );
    }

    setIsLoading(true);

    try {
      const payload = {
        role_id: selectedRole.role_id,
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        password: password,
        referral_code_used: referralCode.trim() || null,
        company_id: isCompanyRole ? companyId.trim() : null,
        terms_accepted: termsAccepted ? '1' : '0',
        privacy_accepted: privacyAccepted ? '1' : '0',
      };

      const result = await register(payload);

      if (result.success) {
        Alert.alert(
          'Registration Successful! 🎉',
          `Your User ID: ${result.user_id}\n` +
            `Your Referral Code: ${result.referral_code}\n\n` +
            `Welcome to Market Connect!`,
          [
            {
              text: 'Go to Home',
              onPress: () => {
                // ✅ User Auto Login ho chuka hai AuthContext me.
                // navigation.reset se StackNavigation check karega isAuthenticated aur Home (Drawer) render karega.
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                });
              },
            },
          ]
        );
      } else {
        Alert.alert('Registration Failed', result.error || 'Try again');
      }
    } catch (error) {
      console.log('❌ Register error:', error);
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const renderReferralStatus = () => {
    if (referralStatus === 'checking') {
      return (
        <View style={styles.statusRow}>
          <ActivityIndicator size="small" color={C.gold} />
          <Text style={styles.statusTextChecking}>Validating...</Text>
        </View>
      );
    }
    if (referralStatus === 'valid') {
      return (
        <View style={styles.statusRow}>
          <Feather name="check-circle" size={14} color={C.success} />
          <Text style={styles.statusTextValid}>
            Referred by {referrerName} — You'll earn rewards!
          </Text>
        </View>
      );
    }
    if (referralStatus === 'invalid') {
      return (
        <View style={styles.statusRow}>
          <Feather name="x-circle" size={14} color={C.red} />
          <Text style={styles.statusTextInvalid}>Invalid referral code</Text>
        </View>
      );
    }
    return null;
  };

  const renderInput = ({
    label,
    icon,
    iconLib = 'Feather',
    value,
    onChangeText,
    placeholder,
    keyboardType,
    autoCapitalize,
    secureTextEntry,
    rightIcon,
    onRightIconPress,
    fieldKey,
    extraStyle,
    maxLength,
    statusType,
  }) => {
    const IconComponent =
      iconLib === 'MaterialCommunityIcons' ? MaterialCommunityIcons : Feather;
    const isFocused = focusedField === fieldKey;
    const iconColor = isFocused ? C.deepBlueMid : C.textMuted;

    return (
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>{label}</Text>
        <View
          style={[
            styles.inputWrap,
            isFocused && styles.inputWrapFocused,
            statusType === 'valid' && styles.inputWrapValid,
            statusType === 'invalid' && styles.inputWrapInvalid,
            extraStyle,
          ]}
        >
          <IconComponent name={icon} size={18} color={iconColor} />
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor={C.textMuted}
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize || 'sentences'}
            secureTextEntry={secureTextEntry}
            editable={!isLoading}
            maxLength={maxLength}
            onFocus={() => setFocusedField(fieldKey)}
            onBlur={() => setFocusedField(null)}
          />
          {rightIcon && (
            <TouchableOpacity onPress={onRightIconPress}>
              <Feather name={rightIcon} size={18} color={C.textSec} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FFFFFF', '#F8FAFC', '#EFF6FF']}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 10, 30),
            paddingBottom: Math.max(insets.bottom + 40, 60),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={moderateScale(20)}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Feather name="arrow-left" size={22} color={C.deepBlueMid} />
            </TouchableOpacity>

            <View style={styles.logoSection}>
              <Animated.View style={{ transform: [{ scale: logoScale }] }}>
                <View style={styles.logoWrap}>
                  <Image
                    source={require('../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="cover"
                  />
                </View>
              </Animated.View>
            </View>

            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join Market Connect</Text>
          </View>

          {/* ROLE SELECTION */}
          <View style={styles.section}>
            <Text style={styles.label}>SELECT ROLE *</Text>
            <View style={styles.rolesWrap}>
              {roles.map((role) => {
                const isActive = selectedRole?.role_id === role.role_id;
                return (
                  <TouchableOpacity
                    key={role.role_id}
                    style={[styles.roleChip, isActive && styles.roleChipActive]}
                    onPress={() => setSelectedRole(role)}
                    activeOpacity={0.8}
                  >
                    {isActive && (
                      <Feather
                        name="check"
                        size={12}
                        color={C.deepBlueMid}
                        style={{ marginRight: 4 }}
                      />
                    )}
                    <Text
                      style={[
                        styles.roleChipText,
                        isActive && styles.roleChipTextActive,
                      ]}
                    >
                      {role.role_name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* PERSONAL DETAILS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PERSONAL DETAILS</Text>

            {renderInput({
              label: 'FULL NAME *',
              icon: 'user',
              value: name,
              onChangeText: setName,
              placeholder: 'Enter your name',
              fieldKey: 'name',
            })}

            {renderInput({
              label: 'EMAIL *',
              icon: 'mail',
              value: email,
              onChangeText: setEmail,
              placeholder: 'Enter your email',
              keyboardType: 'email-address',
              autoCapitalize: 'none',
              fieldKey: 'email',
            })}

            {renderInput({
              label: 'MOBILE *',
              icon: 'phone',
              value: mobile,
              onChangeText: setMobile,
              placeholder: 'Enter your mobile',
              keyboardType: 'phone-pad',
              fieldKey: 'mobile',
            })}
          </View>

          {/* COMPANY DETAILS */}
          {isCompanyRole && (
            <View style={styles.section}>
              <View style={styles.companyHeader}>
                <View style={styles.companyIconBadge}>
                  <Feather name="briefcase" size={12} color={C.purple} />
                </View>
                <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>
                  COMPANY DETAILS
                </Text>
                <View style={styles.requiredBadge}>
                  <Text style={styles.requiredBadgeText}>REQUIRED</Text>
                </View>
              </View>

              {renderInput({
                label: 'COMPANY ID *',
                icon: 'hash',
                value: companyId,
                onChangeText: setCompanyId,
                placeholder: 'Enter your Company ID (e.g. CMP12345)',
                autoCapitalize: 'characters',
                fieldKey: 'companyId',
                maxLength: 20,
              })}

              <View style={styles.companyHintRow}>
                <Feather name="info" size={12} color={C.textMuted} />
                <Text style={styles.companyHintText}>
                  Company ID is provided by your organization admin. Contact
                  support if you don't have one.
                </Text>
              </View>
            </View>
          )}

          {/* SECURITY */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>SECURITY</Text>

            {renderInput({
              label: 'PASSWORD *',
              icon: 'lock',
              value: password,
              onChangeText: setPassword,
              placeholder: 'Enter password (min 6 chars)',
              secureTextEntry: !showPassword,
              rightIcon: showPassword ? 'eye-off' : 'eye',
              onRightIconPress: () => setShowPassword(!showPassword),
              fieldKey: 'password',
            })}

            {renderInput({
              label: 'CONFIRM PASSWORD *',
              icon: 'lock',
              value: confirmPassword,
              onChangeText: setConfirmPassword,
              placeholder: 'Re-enter your password',
              secureTextEntry: !showConfirmPassword,
              rightIcon: showConfirmPassword ? 'eye-off' : 'eye',
              onRightIconPress: () =>
                setShowConfirmPassword(!showConfirmPassword),
              fieldKey: 'confirmPassword',
              statusType: passwordsMatch
                ? 'valid'
                : passwordsMismatch
                ? 'invalid'
                : null,
            })}

            {confirmPassword.length > 0 && (
              <View style={styles.statusRow}>
                {passwordsMatch ? (
                  <>
                    <Feather name="check-circle" size={14} color={C.success} />
                    <Text style={styles.statusTextValid}>Passwords match</Text>
                  </>
                ) : (
                  <>
                    <Feather name="x-circle" size={14} color={C.red} />
                    <Text style={styles.statusTextInvalid}>
                      Passwords do not match
                    </Text>
                  </>
                )}
              </View>
            )}
          </View>

          {/* REFERRAL */}
          <View style={styles.section}>
            <View style={styles.referralHeader}>
              <View style={styles.referralIconBadge}>
                <Feather name="gift" size={12} color={C.gold} />
              </View>
              <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>
                REFERRAL CODE
              </Text>
              <View style={styles.optionalBadge}>
                <Text style={styles.optionalText}>OPTIONAL</Text>
              </View>
            </View>

            <View
              style={[
                styles.inputWrap,
                focusedField === 'referral' && styles.inputWrapFocused,
                referralStatus === 'valid' && styles.inputWrapValid,
                referralStatus === 'invalid' && styles.inputWrapInvalid,
              ]}
            >
              <MaterialCommunityIcons
                name="ticket-percent"
                size={18}
                color={C.gold}
              />
              <TextInput
                style={styles.input}
                placeholder="Enter referral code (if any)"
                placeholderTextColor={C.textMuted}
                value={referralCode}
                onChangeText={(text) => setReferralCode(text.toUpperCase())}
                autoCapitalize="characters"
                editable={!isLoading}
                maxLength={20}
                onFocus={() => setFocusedField('referral')}
                onBlur={() => setFocusedField(null)}
              />
              {referralStatus === 'valid' && (
                <Feather name="check-circle" size={20} color={C.success} />
              )}
              {referralStatus === 'invalid' && (
                <Feather name="x-circle" size={20} color={C.red} />
              )}
            </View>

            {renderReferralStatus()}
          </View>

          {/* LEGAL AGREEMENTS */}
          <View style={styles.section}>
            <View style={styles.legalHeader}>
              <View style={styles.legalIconBadge}>
                <Feather name="shield" size={12} color={C.deepBlueMid} />
              </View>
              <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>
                LEGAL AGREEMENTS
              </Text>
              <View style={styles.requiredBadgeBlue}>
                <Text style={styles.requiredBadgeBlueText}>REQUIRED</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.checkboxRow,
                termsAccepted && styles.checkboxRowActive,
              ]}
              activeOpacity={0.8}
              onPress={() => {
                setTermsAccepted(!termsAccepted);
                animateCheck(checkScale1);
              }}
            >
              <Animated.View
                style={[
                  styles.checkbox,
                  termsAccepted && styles.checkboxChecked,
                  { transform: [{ scale: checkScale1 }] },
                ]}
              >
                {termsAccepted && (
                  <Feather name="check" size={14} color={C.white} />
                )}
              </Animated.View>
              <View style={styles.checkboxTextWrap}>
                <Text style={styles.checkboxText}>
                  I agree to the{' '}
                  <Text
                    style={styles.checkboxLink}
                    onPress={(e) => {
                      e.stopPropagation?.();
                      openTerms();
                    }}
                  >
                    Terms & Conditions
                  </Text>
                </Text>
                <Text style={styles.checkboxSubText}>
                  Read our terms of service and platform rules
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={C.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.checkboxRow,
                privacyAccepted && styles.checkboxRowActive,
              ]}
              activeOpacity={0.8}
              onPress={() => {
                setPrivacyAccepted(!privacyAccepted);
                animateCheck(checkScale2);
              }}
            >
              <Animated.View
                style={[
                  styles.checkbox,
                  privacyAccepted && styles.checkboxCheckedGreen,
                  { transform: [{ scale: checkScale2 }] },
                ]}
              >
                {privacyAccepted && (
                  <Feather name="check" size={14} color={C.white} />
                )}
              </Animated.View>
              <View style={styles.checkboxTextWrap}>
                <Text style={styles.checkboxText}>
                  I agree to the{' '}
                  <Text
                    style={[styles.checkboxLink, { color: C.success }]}
                    onPress={(e) => {
                      e.stopPropagation?.();
                      openPrivacy();
                    }}
                  >
                    Privacy Policy
                  </Text>
                </Text>
                <Text style={styles.checkboxSubText}>
                  Learn how we protect and use your data
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={C.textMuted} />
            </TouchableOpacity>

            <View style={styles.legalNoteRow}>
              <Feather name="info" size={11} color={C.textMuted} />
              <Text style={styles.legalNoteText}>
                Both agreements are mandatory to create your account.
              </Text>
            </View>
          </View>

          {/* REGISTER BUTTON */}
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              style={[
                styles.registerBtn,
                (isLoading ||
                  !selectedRole ||
                  !termsAccepted ||
                  !privacyAccepted) && { opacity: 0.6 },
              ]}
              onPress={handleRegister}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              disabled={
                isLoading || !selectedRole || !termsAccepted || !privacyAccepted
              }
              activeOpacity={1}
            >
              <LinearGradient
                colors={[C.deepBlueStart, C.deepBlueMid, C.deepBlueEnd]}
                style={styles.registerGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                locations={[0, 0.5, 1]}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <MaterialCommunityIcons
                      name="account-plus"
                      size={18}
                      color="#fff"
                    />
                    <Text style={styles.registerText}>CREATE ACCOUNT</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* LOGIN LINK */}
          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginText}>
              Already have an account?{' '}
              <Text style={styles.loginTextBold}>Login</Text>
            </Text>
          </TouchableOpacity>

          {/* FOOTER */}
          <View style={styles.footer}>
            <View style={styles.footerLine} />
            <Text style={styles.footerText}>Secure • Trusted • Verified</Text>
            <View style={styles.footerLine} />
          </View>
        </Animated.View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: moderateScale(12) },

  header: { marginBottom: moderateScale(28) },
  backBtn: {
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: 14,
    backgroundColor: C.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: moderateScale(20),
    borderWidth: 1.5,
    borderColor: C.border,
    shadowColor: C.shadowDeep,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },

  logoSection: { alignItems: 'center', marginBottom: moderateScale(20) },
  logoWrap: {
    width: isTablet ? 110 : moderateScale(88),
    height: isTablet ? 110 : moderateScale(88),
    borderRadius: 24,
    backgroundColor: C.white,
    padding: 4,
    borderWidth: 2,
    borderColor: C.deepBlueSoft,
    shadowColor: C.deepBlueStart,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  logo: { width: '100%', height: '100%', borderRadius: 20 },

  title: {
    fontSize: fontScale(isSmallDevice ? 26 : 30),
    fontWeight: '900',
    color: C.text,
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontScale(13),
    color: C.textSec,
    fontWeight: '500',
    marginTop: 6,
    textAlign: 'center',
  },

  section: { marginBottom: moderateScale(24) },
  sectionTitle: {
    fontSize: fontScale(11),
    fontWeight: '800',
    color: C.deepBlueMid,
    letterSpacing: 1.8,
    marginBottom: moderateScale(14),
    marginLeft: 4,
  },

  label: {
    fontSize: fontScale(10),
    fontWeight: '800',
    color: C.textMuted,
    letterSpacing: 1.5,
    marginBottom: moderateScale(8),
    marginLeft: 4,
  },

  rolesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8),
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(10),
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.white,
  },
  roleChipActive: {
    borderColor: C.deepBlueMid,
    backgroundColor: C.deepBlueSoft,
    shadowColor: C.shadowDeep,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  roleChipText: {
    fontSize: fontScale(12.5),
    color: C.textSec,
    fontWeight: '700',
  },
  roleChipTextActive: { color: C.deepBlueMid },

  fieldGroup: { marginBottom: moderateScale(16) },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    paddingHorizontal: moderateScale(16),
    height: isTablet ? 64 : moderateScale(58),
    gap: moderateScale(12),
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  inputWrapFocused: {
    borderColor: C.deepBlueFocus,
    backgroundColor: C.deepBlueSoft,
    shadowColor: C.shadowDeep,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
  },
  inputWrapValid: {
    borderColor: C.success,
    backgroundColor: C.successSoft,
  },
  inputWrapInvalid: {
    borderColor: C.red,
    backgroundColor: C.redSoft,
  },
  input: {
    flex: 1,
    fontSize: fontScale(15),
    color: C.text,
    fontWeight: '500',
    paddingVertical: 0,
  },

  referralHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(14),
    gap: moderateScale(8),
  },
  referralIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: C.goldSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionalBadge: {
    backgroundColor: C.bgSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.border,
  },
  optionalText: {
    fontSize: 8,
    fontWeight: '800',
    color: C.textMuted,
    letterSpacing: 1,
  },

  companyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(14),
    gap: moderateScale(8),
  },
  companyIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: C.purpleSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  requiredBadge: {
    backgroundColor: C.purpleSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.purple + '40',
  },
  requiredBadgeText: {
    fontSize: 8,
    fontWeight: '900',
    color: C.purple,
    letterSpacing: 1,
  },
  companyHintRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: moderateScale(8),
    marginLeft: 4,
    paddingRight: 8,
  },
  companyHintText: {
    flex: 1,
    fontSize: fontScale(10.5),
    color: C.textMuted,
    fontWeight: '500',
    lineHeight: 15,
  },

  legalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(14),
    gap: moderateScale(8),
  },
  legalIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: C.deepBlueSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  requiredBadgeBlue: {
    backgroundColor: C.deepBlueSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.deepBlueMid + '40',
  },
  requiredBadgeBlueText: {
    fontSize: 8,
    fontWeight: '900',
    color: C.deepBlueMid,
    letterSpacing: 1,
  },

  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(12),
    marginBottom: moderateScale(10),
    gap: moderateScale(12),
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  checkboxRowActive: {
    borderColor: C.success,
    backgroundColor: C.successSoft,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: C.border,
    backgroundColor: C.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: C.deepBlueMid,
    borderColor: C.deepBlueMid,
  },
  checkboxCheckedGreen: {
    backgroundColor: C.success,
    borderColor: C.success,
  },
  checkboxTextWrap: { flex: 1 },
  checkboxText: {
    fontSize: fontScale(12.5),
    color: C.text,
    fontWeight: '600',
    lineHeight: 17,
  },
  checkboxLink: {
    color: C.deepBlueMid,
    fontWeight: '900',
    textDecorationLine: 'underline',
  },
  checkboxSubText: {
    fontSize: fontScale(10),
    color: C.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  legalNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: moderateScale(4),
    marginLeft: 4,
    paddingRight: 8,
  },
  legalNoteText: {
    flex: 1,
    fontSize: fontScale(10),
    color: C.textMuted,
    fontWeight: '500',
    fontStyle: 'italic',
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: moderateScale(8),
    marginLeft: 4,
  },
  statusTextChecking: {
    fontSize: fontScale(11),
    color: C.gold,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  statusTextValid: {
    fontSize: fontScale(11),
    color: C.success,
    fontWeight: '700',
  },
  statusTextInvalid: {
    fontSize: fontScale(11),
    color: C.red,
    fontWeight: '700',
  },

  registerBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: moderateScale(8),
    shadowColor: C.deepBlueStart,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  registerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(10),
    height: isTablet ? 68 : moderateScale(60),
    borderRadius: 16,
  },
  registerText: {
    color: '#FFFFFF',
    fontSize: fontScale(14),
    fontWeight: '900',
    letterSpacing: 2,
  },

  loginLink: { marginTop: moderateScale(24), alignItems: 'center' },
  loginText: {
    fontSize: fontScale(13),
    color: C.textSec,
    fontWeight: '500',
  },
  loginTextBold: { color: C.deepBlueMid, fontWeight: '900' },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(28),
    gap: moderateScale(10),
  },
  footerLine: { flex: 1, height: 1, backgroundColor: C.border },
  footerText: {
    fontSize: fontScale(10),
    color: C.textMuted,
    fontWeight: '600',
    letterSpacing: 1,
  },
});
// screens/PaymentScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  Platform,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_W } = Dimensions.get('window');
const isSmall = SCREEN_W < 360;

const C = {
  navy: '#0A2540',
  deepNavy: '#031B44',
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
};

const PAYMENT_METHODS = [
  {
    id: 'upi',
    name: 'UPI',
    icon: 'qrcode-scan',
    desc: 'GPay, PhonePe, Paytm',
  },
  {
    id: 'card',
    name: 'Credit / Debit Card',
    icon: 'credit-card',
    desc: 'Visa, Mastercard, RuPay',
  },
  {
    id: 'netbanking',
    name: 'Net Banking',
    icon: 'bank',
    desc: 'All major banks',
  },
  {
    id: 'wallet',
    name: 'Wallet',
    icon: 'wallet',
    desc: 'Paytm, Amazon Pay',
  },
];

export default function PaymentScreen({ navigation, route }) {
  const { createSubscription } = useAuth();

  const { plan, onSuccess } = route.params || {
    plan: {
      plan_id: 'PLAN001',
      plan_name: 'Professional',
      amount: 499,
      duration_days: 30,
      features: [],
    },
  };

  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [isProcessing, setIsProcessing] = useState(false);

  // ✅ Amount Calculation
  const planAmount = parseFloat(plan?.amount) || 0;
  const gst = Math.round(planAmount * 0.18);
  const total = planAmount + gst;

  // ✅ Period Text
  const periodText =
    plan?.duration_days === 30
      ? '/month'
      : plan?.duration_days === 365
      ? '/year'
      : `/${plan?.duration_days || 30} days`;

  // ═══════════════════════════════════════════
  // ✅ HANDLE PAYMENT
  // ═══════════════════════════════════════════
  const handlePay = async () => {
    setIsProcessing(true);

    try {
      // Payment Simulation
      await new Promise((resolve) => setTimeout(resolve, 2500));

      const paymentId = 'PAY_' + Date.now();
      const result = await createSubscription(plan.plan_id, paymentId);

      if (result.success) {
        Alert.alert(
          'Payment Successful! 🎉',
          `Your ${plan.plan_name} plan is now active.`,
          [
            {
              text: 'OK',
              onPress: () => {
                if (onSuccess) onSuccess();
                navigation.navigate('Profile');
              },
            },
          ]
        );
      } else {
        Alert.alert('Payment Failed', result.error || 'Try again');
      }
    } catch (error) {
      console.log('❌ Payment error:', error);
      Alert.alert('Error', 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
     

      {/* ═══════════════════════════════════════ */}
      {/* HEADER - Single Row */}
      {/* ═══════════════════════════════════════ */}
      <LinearGradient
        colors={[C.deepNavy, C.navy]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={20} color={C.white} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Payment
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            Complete your subscription
          </Text>
        </View>

        <View style={styles.headerSpacer} />
      </LinearGradient>

      {/* ═══════════════════════════════════════ */}
      {/* SCROLL CONTENT */}
      {/* ═══════════════════════════════════════ */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ORDER SUMMARY */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>

          <View style={styles.summaryCard}>
            {/* Plan Header */}
            <View style={styles.planHeader}>
              <View style={styles.planIconBox}>
                <MaterialCommunityIcons
                  name="crown"
                  size={isSmall ? 18 : 22}
                  color={C.gold}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.planName} numberOfLines={1}>
                  {plan?.plan_name || 'Plan'}
                </Text>
                <Text style={styles.planPeriod} numberOfLines={1}>
                  {periodText}
                </Text>
              </View>
              <Text style={styles.planPrice}>₹{planAmount}</Text>
            </View>

            <View style={styles.divider} />

            {/* Breakdown */}
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Plan Amount</Text>
              <Text style={styles.breakdownValue}>₹{planAmount}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>GST (18%)</Text>
              <Text style={styles.breakdownValue}>₹{gst}</Text>
            </View>

            <View style={styles.divider} />

            {/* Total */}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₹{total}</Text>
            </View>
          </View>
        </View>

        {/* PAYMENT METHODS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>

          <View style={styles.methodsWrap}>
            {PAYMENT_METHODS.map((method) => {
              const isSelected = selectedMethod === method.id;
              return (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.methodCard,
                    isSelected && styles.methodCardSelected,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setSelectedMethod(method.id)}
                >
                  <View
                    style={[
                      styles.methodIconBox,
                      isSelected && styles.methodIconBoxSelected,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={method.icon}
                      size={isSmall ? 18 : 20}
                      color={isSelected ? C.royalBlue : C.gray}
                    />
                  </View>

                  <View style={styles.methodInfo}>
                    <Text
                      style={styles.methodName}
                      numberOfLines={1}
                    >
                      {method.name}
                    </Text>
                    <Text
                      style={styles.methodDesc}
                      numberOfLines={1}
                    >
                      {method.desc}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radioOuter,
                      isSelected && styles.radioOuterSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ✅ PAY NOW BUTTON (In Scroll) */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[
              styles.payBtn,
              isProcessing && styles.payBtnDisabled,
            ]}
            onPress={handlePay}
            disabled={isProcessing}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[C.royalBlue, '#1D4ED8']}
              style={styles.payGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {isProcessing ? (
                <>
                  <ActivityIndicator color={C.white} size="small" />
                  <Text style={styles.payBtnText}>Processing...</Text>
                </>
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="lock"
                    size={16}
                    color={C.white}
                  />
                  <Text style={styles.payBtnText}>
                    Pay ₹{total}
                  </Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* Security Note */}
          <View style={styles.securityRow}>
            <MaterialCommunityIcons
              name="shield-check"
              size={13}
              color={C.success}
            />
            <Text style={styles.securityText}>
              100% Secure Payment
            </Text>
          </View>
        </View>

        {/* Extra padding */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════
// 🎨 STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, marginBottom:100},

  // ═══ HEADER - Single Row ═══
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop:  10,
    paddingBottom: 10,
    paddingHorizontal: 16,
    gap: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: C.white,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 11,
    color: '#CBD5E1',
    fontWeight: '500',
    marginTop: 2,
  },
  headerSpacer: {
    width: 40,
  },

  // ═══ SCROLL ═══
  scrollContent: { paddingBottom: 20 },

  // ═══ SECTION ═══
  section: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: C.navy,
    marginBottom: 12,
    letterSpacing: -0.2,
  },

  // ═══ SUMMARY CARD ═══
  summaryCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: isSmall ? 14 : 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planIconBox: {
    width: isSmall ? 40 : 46,
    height: isSmall ? 40 : 46,
    borderRadius: 14,
    backgroundColor: C.amberSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  planName: {
    fontSize: isSmall ? 14 : 15,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.2,
  },
  planPeriod: {
    fontSize: 11,
    color: C.gray,
    fontWeight: '600',
    marginTop: 2,
  },
  planPrice: {
    fontSize: isSmall ? 16 : 18,
    fontWeight: '900',
    color: C.royalBlue,
    letterSpacing: -0.3,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 14,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  breakdownLabel: {
    fontSize: 13,
    color: C.gray,
    fontWeight: '600',
  },
  breakdownValue: {
    fontSize: 13,
    color: C.navy,
    fontWeight: '700',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: isSmall ? 14 : 15,
    fontWeight: '900',
    color: C.navy,
  },
  totalValue: {
    fontSize: isSmall ? 18 : 20,
    fontWeight: '900',
    color: C.royalBlue,
    letterSpacing: -0.5,
  },

  // ═══ PAYMENT METHODS ═══
  methodsWrap: {
    gap: 10,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    padding: isSmall ? 12 : 14,
    borderWidth: 1.5,
    borderColor: C.border,
    gap: 12,
  },
  methodCardSelected: {
    borderColor: C.royalBlue,
    backgroundColor: '#F0F7FF',
  },
  methodIconBox: {
    width: isSmall ? 40 : 44,
    height: isSmall ? 40 : 44,
    borderRadius: 12,
    backgroundColor: C.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  methodIconBoxSelected: {
    backgroundColor: '#DBEAFE',
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: isSmall ? 13 : 14,
    fontWeight: '800',
    color: C.navy,
    letterSpacing: -0.1,
  },
  methodDesc: {
    fontSize: 11,
    color: C.gray,
    fontWeight: '600',
    marginTop: 2,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: C.royalBlue,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: C.royalBlue,
  },

  // ═══ PAY BUTTON (In Scroll) ═══
  payBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: C.royalBlue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  payBtnDisabled: {
    opacity: 0.7,
  },
  payGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  payBtnText: {
    fontSize: isSmall ? 14 : 15,
    color: C.white,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  // ═══ SECURITY ═══
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
  },
  securityText: {
    fontSize: 11,
    color: C.gray,
    fontWeight: '600',
  },
});
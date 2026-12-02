// screens/PlansPricingScreen.js — Full Recharge & Plans + Success Modal
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_W } = Dimensions.get('window');
const isSmall = SCREEN_W < 360;
const PAD = isSmall ? 10 : 14;

const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  navyLight: '#0A4A7A',
  saffron: '#FF9933',
  green: '#138808',
  greenBright: '#22C55E',
  greenSoft: '#E8F5E9',
  gold: '#C8A951',
  goldDark: '#A88B3D',
  goldBright: '#F0C75E',
  goldSoft: '#FDF6E3',
  bg: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF2F7',
  surfaceCream: '#FBF8F1',
  textPrimary: '#1A2B3C',
  textSecondary: '#5A6B7B',
  textMuted: '#8B9AAB',
  border: '#D0D7DE',
  borderGold: '#E8D9A8',
  success: '#138808',
  successSoft: '#E8F5E9',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  onNavy: '#FFFFFF',
  onNavyMuted: 'rgba(255,255,255,0.6)',
};

const PageDivider = ({ label }) => (
  <View style={styles.pageDivider}>
    <View style={styles.pageDividerLine} />
    {label && (
      <View style={styles.pageDividerLabel}>
        <MaterialCommunityIcons
          name="rhombus-medium"
          size={8}
          color={C.gold}
        />
        <Text style={styles.pageDividerText}>{label}</Text>
        <MaterialCommunityIcons
          name="rhombus-medium"
          size={8}
          color={C.gold}
        />
      </View>
    )}
    <View style={styles.pageDividerLine} />
  </View>
);

export default function PlansPricingScreen({ navigation, route }) {
  const {
    getSubscriptionPlans,
    getWalletBalance,
    purchaseWithWallet,
    getMySubscription,
  } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [plans, setPlans] = useState([]);
  const [wallet, setWallet] = useState({ balance: 0, total_earned: 0 });
  const [currentPlan, setCurrentPlan] = useState(null);
  const [processingPlanId, setProcessingPlanId] = useState(null);

  // 🆕 Success modal state
  const [successModal, setSuccessModal] = useState({
    visible: false,
    plan: null,
    newBalance: 0,
    subscriptionId: null,
  });

  const fetchAll = useCallback(async () => {
    try {
      const [plansRes, walletRes, subRes] = await Promise.all([
        getSubscriptionPlans(),
        getWalletBalance(),
        getMySubscription(),
      ]);

      if (plansRes.success) setPlans(plansRes.plans || []);
      if (walletRes.success && walletRes.wallet) setWallet(walletRes.wallet);
      if (subRes.success && subRes.has_subscription)
        setCurrentPlan(subRes.subscription);
    } catch (error) {
      console.log('❌ Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getSubscriptionPlans, getWalletBalance, getMySubscription]);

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

  // ═══════════════════════════════════════════
  // ✅ PAY WITH WALLET
  // ═══════════════════════════════════════════
  const handlePayWithWallet = (plan) => {
    const planAmount = parseFloat(plan.amount) || 0;

    if (wallet.balance < planAmount) {
      const shortfall = planAmount - wallet.balance;
      Alert.alert(
        'Insufficient Wallet Balance',
        `You need ₹${shortfall} more.\n\nWallet: ₹${wallet.balance}\nPlan: ₹${planAmount}\n\nAdd money via UPI to continue?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Add Money',
            onPress: () =>
              navigation.navigate('UpiPayment', { amount: shortfall }),
          },
        ]
      );
      return;
    }

    Alert.alert(
      'Confirm Payment',
      `Pay ₹${planAmount} from wallet for ${plan.plan_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Pay Now',
          onPress: () => processWalletPayment(plan),
        },
      ]
    );
  };

  const processWalletPayment = async (plan) => {
    setProcessingPlanId(plan.plan_id);
    try {
      const result = await purchaseWithWallet(plan.plan_id);

      if (result.success) {
        // ✅ Show success modal instead of plain alert
        setSuccessModal({
          visible: true,
          plan: result.plan || {
            name: plan.plan_name,
            amount: plan.amount,
            duration: plan.duration_days,
            msg_limit_per_day: plan.msg_limit_per_day,
            msg_limit_per_month: plan.msg_limit_per_month,
            conn_limit_per_day: plan.conn_limit_per_day,
            conn_limit_per_month: plan.conn_limit_per_month,
          },
          newBalance: result.new_wallet_balance || 0,
          subscriptionId: result.subscription_id || null,
        });

        // Refresh in background
        fetchAll();
      } else {
        Alert.alert(
          'Payment Failed',
          result.error || 'Could not process payment'
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setProcessingPlanId(null);
    }
  };

  const handleUpiTopup = (suggestedAmount = 500) => {
    navigation.navigate('UpiPayment', { amount: suggestedAmount });
  };

  const closeSuccessModal = (goBack = false) => {
    setSuccessModal({
      visible: false,
      plan: null,
      newBalance: 0,
      subscriptionId: null,
    });
    if (goBack) {
      navigation.goBack();
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={C.navy} />
        <Text style={styles.loaderText}>Loading plans...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[C.navy]}
            tintColor={C.navy}
          />
        }
      >
        {/* TRICOLOR STRIPE */}
        <View style={styles.bannerStripe}>
          <View style={[styles.stripe, { backgroundColor: C.saffron }]} />
          <View style={[styles.stripe, { backgroundColor: C.surface }]} />
          <View style={[styles.stripe, { backgroundColor: C.green }]} />
        </View>

        {/* HEADER */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={18} color={C.onNavy} />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <MaterialCommunityIcons
              name="credit-card-clock-outline"
              size={16}
              color={C.gold}
            />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.headerTitle}>RECHARGE NOW</Text>
              <Text style={styles.headerSub}>
                Upgrade plan via wallet balance
              </Text>
            </View>
          </View>
        </View>

        {/* WALLET BALANCE CARD */}
        <View style={styles.section}>
          <View style={styles.walletCard}>
            <View style={styles.walletCardTop}>
              <View style={styles.walletIconWrap}>
                <MaterialCommunityIcons
                  name="wallet"
                  size={20}
                  color={C.goldBright}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.walletLabel}>WALLET BALANCE</Text>
                <Text style={styles.walletValue}>₹{wallet.balance}</Text>
              </View>
              <View style={styles.walletBadge}>
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={10}
                  color={C.greenBright}
                />
                <Text style={styles.walletBadgeText}>ACTIVE</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.addMoneyBtn}
              onPress={() => handleUpiTopup(500)}
              activeOpacity={0.85}
            >
              <Feather name="plus-circle" size={14} color={C.navy} />
              <Text style={styles.addMoneyText}>ADD MONEY VIA UPI</Text>
            </TouchableOpacity>
          </View>
        </View>

        <PageDivider label="Available Plans" />

        {/* PLANS LIST */}
        <View style={styles.section}>
          {plans.length === 0 ? (
            <View style={styles.emptyWrap}>
              <MaterialCommunityIcons
                name="package-variant-closed"
                size={42}
                color={C.navy}
              />
              <Text style={styles.emptyTitle}>NO PLANS AVAILABLE</Text>
              <Text style={styles.emptySub}>Please try again later</Text>
            </View>
          ) : (
            plans.map((plan) => {
              const planAmount = parseFloat(plan.amount) || 0;
              const canPayWithWallet = wallet.balance >= planAmount;
              const isCurrentPlan = currentPlan?.plan_id === plan.plan_id;
              const isProcessing = processingPlanId === plan.plan_id;

              return (
                <View key={plan.plan_id} style={styles.planCard}>
                  {/* Plan Header */}
                  <View style={styles.planHeader}>
                    <View style={styles.planIconBox}>
                      <MaterialCommunityIcons
                        name="crown"
                        size={20}
                        color={C.gold}
                      />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <View style={styles.planNameRow}>
                        <Text style={styles.planName} numberOfLines={1}>
                          {plan.plan_name}
                        </Text>
                        {isCurrentPlan && (
                          <View style={styles.currentBadge}>
                            <Text style={styles.currentBadgeText}>
                              CURRENT
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.planDuration}>
                        {plan.duration_days} days validity
                      </Text>
                    </View>
                  </View>

                  {/* Price */}
                  <View style={styles.priceRow}>
                    <View>
                      <Text style={styles.priceValue}>₹{planAmount}</Text>
                      <Text style={styles.priceLabel}>
                        for {plan.duration_days} days
                      </Text>
                    </View>
                    <View style={styles.limitsBox}>
                      <View style={styles.limitRow}>
                        <Feather
                          name="message-square"
                          size={11}
                          color={C.navy}
                        />
                        <Text style={styles.limitText}>
                          {plan.msg_limit_per_day > 0
                            ? `${plan.msg_limit_per_day}/day`
                            : 'Unlimited'}{' '}
                          msgs
                        </Text>
                      </View>
                      <View style={styles.limitRow}>
                        <Feather
                          name="user-plus"
                          size={11}
                          color={C.navy}
                        />
                        <Text style={styles.limitText}>
                          {plan.conn_limit_per_day > 0
                            ? `${plan.conn_limit_per_day}/day`
                            : 'Unlimited'}{' '}
                          connects
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Features */}
                  {plan.features && plan.features.length > 0 && (
                    <View style={styles.featuresBox}>
                      {plan.features.map((feat, idx) => (
                        <View key={idx} style={styles.featureRow}>
                          <Feather
                            name="check-circle"
                            size={11}
                            color={C.green}
                          />
                          <Text style={styles.featureText}>{feat}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* SINGLE ACTION — PAY WITH WALLET */}
                  <TouchableOpacity
                    style={[
                      styles.payWalletBtn,
                      !canPayWithWallet && styles.payWalletBtnDisabled,
                      isProcessing && { opacity: 0.6 },
                    ]}
                    onPress={() => handlePayWithWallet(plan)}
                    disabled={isProcessing}
                    activeOpacity={0.85}
                  >
                    {isProcessing ? (
                      <ActivityIndicator size="small" color={C.onNavy} />
                    ) : (
                      <>
                        <MaterialCommunityIcons
                          name="wallet"
                          size={14}
                          color={C.onNavy}
                        />
                        <Text style={styles.payWalletText}>
                          {canPayWithWallet
                            ? `PAY ₹${planAmount} WITH WALLET`
                            : `ADD ₹${planAmount - wallet.balance} & PAY`}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>

                  {!canPayWithWallet && (
                    <View style={styles.shortfallHint}>
                      <Feather name="info" size={11} color={C.warning} />
                      <Text style={styles.shortfallText}>
                        Need ₹{planAmount - wallet.balance} more in wallet —
                        tap above to add money via UPI
                      </Text>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>

        {/* INFO SECTION */}
        <PageDivider label="How It Works" />

        <View style={styles.section}>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <Feather name="gift" size={14} color={C.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>EARN FROM REFERRALS</Text>
                <Text style={styles.infoDesc}>
                  Invite friends & earn wallet rewards
                </Text>
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <MaterialCommunityIcons
                  name="qrcode-scan"
                  size={14}
                  color={C.green}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>TOP-UP VIA UPI</Text>
                <Text style={styles.infoDesc}>
                  Scan QR · Pay · Upload screenshot for approval
                </Text>
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <MaterialCommunityIcons
                  name="wallet"
                  size={14}
                  color={C.green}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>PAY WITH WALLET</Text>
                <Text style={styles.infoDesc}>
                  All plans purchased using wallet balance only
                </Text>
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <Feather name="zap" size={14} color={C.navy} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>INSTANT ACTIVATION</Text>
                <Text style={styles.infoDesc}>
                  Plan activates immediately after wallet payment
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            MARKET CONNECT • VERIFIED NETWORK
          </Text>
          <Text style={styles.footerVersion}>VERSION 1.0.0</Text>
        </View>
      </ScrollView>

      {/* ═══════════════════════════════════════════ */}
      {/* 🎉 SUCCESS MODAL — Purchase Confirmation */}
      {/* ═══════════════════════════════════════════ */}
      <Modal
        visible={successModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => closeSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Success Icon */}
            <View style={styles.successIconOuter}>
              <View style={styles.successIconInner}>
                <MaterialCommunityIcons
                  name="check-bold"
                  size={38}
                  color={C.onNavy}
                />
              </View>
            </View>

            <Text style={styles.modalTitle}>PLAN ACTIVATED!</Text>
            <Text style={styles.modalSub}>
              Your plan is now live. Enjoy all premium features.
            </Text>

            {/* Plan Details */}
            <View style={styles.modalPlanCard}>
              <View style={styles.modalPlanHeader}>
                <View style={styles.modalPlanIconWrap}>
                  <MaterialCommunityIcons
                    name="crown"
                    size={18}
                    color={C.gold}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.modalPlanName}>
                    {successModal.plan?.name || 'Plan'}
                  </Text>
                  <Text style={styles.modalPlanSub}>
                    {successModal.plan?.duration || 30} days validity
                  </Text>
                </View>
                <Text style={styles.modalPlanAmount}>
                  ₹{successModal.plan?.amount || 0}
                </Text>
              </View>

              <View style={styles.modalDivider} />

              {/* Limits */}
              <View style={styles.modalLimitsRow}>
                <View style={styles.modalLimitItem}>
                  <Feather
                    name="message-square"
                    size={12}
                    color={C.navy}
                  />
                  <Text style={styles.modalLimitText}>
                    {successModal.plan?.msg_limit_per_day > 0
                      ? `${successModal.plan.msg_limit_per_day}/day`
                      : 'Unlimited'}{' '}
                    msgs
                  </Text>
                </View>
                <View style={styles.modalLimitItem}>
                  <Feather
                    name="user-plus"
                    size={12}
                    color={C.navy}
                  />
                  <Text style={styles.modalLimitText}>
                    {successModal.plan?.conn_limit_per_day > 0
                      ? `${successModal.plan.conn_limit_per_day}/day`
                      : 'Unlimited'}{' '}
                    connects
                  </Text>
                </View>
              </View>
            </View>

            {/* Wallet Balance */}
            <View style={styles.modalBalanceBox}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalBalanceLabel}>
                  REMAINING WALLET BALANCE
                </Text>
                <Text style={styles.modalBalanceValue}>
                  ₹{successModal.newBalance}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="wallet"
                size={26}
                color={C.gold}
              />
            </View>

            {/* Subscription ID */}
            {successModal.subscriptionId && (
              <View style={styles.modalSubIdBox}>
                <Text style={styles.modalSubIdLabel}>SUBSCRIPTION ID</Text>
                <Text style={styles.modalSubIdValue}>
                  {successModal.subscriptionId}
                </Text>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalSecondaryBtn}
                onPress={() => closeSuccessModal(false)}
                activeOpacity={0.85}
              >
                <Feather name="layers" size={13} color={C.navy} />
                <Text style={styles.modalSecondaryText}>VIEW PLANS</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalPrimaryBtn}
                onPress={() => closeSuccessModal(true)}
                activeOpacity={0.85}
              >
                <Feather name="check" size={14} color={C.onNavy} />
                <Text style={styles.modalPrimaryText}>DONE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    color: C.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },

  bannerStripe: {
    flexDirection: 'row',
    height: 4,
    backgroundColor: C.surface,
  },
  stripe: { flex: 1 },

  headerBar: {
    backgroundColor: C.navyDark,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 3,
    borderBottomColor: C.gold,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.onNavy,
    letterSpacing: 1.2,
  },
  headerSub: {
    fontSize: 10,
    color: C.onNavyMuted,
    fontWeight: '600',
    marginTop: 2,
  },

  section: { paddingHorizontal: PAD, marginTop: 16 },

  pageDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAD,
    marginTop: 22,
    marginBottom: 4,
    gap: 10,
  },
  pageDividerLine: { flex: 1, height: 1, backgroundColor: C.border },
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

  walletCard: {
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.borderGold,
    overflow: 'hidden',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  walletCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: C.navy,
  },
  walletIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(200,169,81,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(200,169,81,0.4)',
  },
  walletLabel: {
    fontSize: 9.5,
    color: C.onNavyMuted,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  walletValue: {
    fontSize: 24,
    fontWeight: '900',
    color: C.onNavy,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  walletBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(34,197,94,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.4)',
  },
  walletBadgeText: {
    fontSize: 8.5,
    color: C.greenBright,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  addMoneyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.gold,
    paddingVertical: 14,
  },
  addMoneyText: {
    fontSize: 11.5,
    color: C.navy,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  planCard: {
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  planIconBox: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: C.goldSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.borderGold,
  },
  planNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  planName: {
    fontSize: 15,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  currentBadge: {
    backgroundColor: C.greenSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(19,136,8,0.3)',
  },
  currentBadgeText: {
    fontSize: 8,
    color: C.green,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  planDuration: {
    fontSize: 11,
    color: C.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
    borderStyle: 'dashed',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  priceValue: {
    fontSize: 26,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.8,
  },
  priceLabel: {
    fontSize: 10.5,
    color: C.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  limitsBox: {
    alignItems: 'flex-end',
    gap: 6,
  },
  limitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  limitText: {
    fontSize: 10.5,
    color: C.navy,
    fontWeight: '700',
  },

  featuresBox: {
    gap: 6,
    paddingVertical: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 11.5,
    color: C.textSecondary,
    fontWeight: '600',
    flex: 1,
  },

  payWalletBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 6,
    backgroundColor: C.navy,
    marginTop: 4,
  },
  payWalletBtnDisabled: {
    backgroundColor: C.navyLight,
    opacity: 0.9,
  },
  payWalletText: {
    fontSize: 12,
    color: C.onNavy,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  shortfallHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: C.warningSoft,
    borderRadius: 4,
  },
  shortfallText: {
    flex: 1,
    fontSize: 10.5,
    color: C.warning,
    fontWeight: '700',
    lineHeight: 15,
  },

  emptyWrap: {
    paddingVertical: 60,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    marginTop: 12,
    letterSpacing: 1.2,
  },
  emptySub: {
    fontSize: 12,
    color: C.textSecondary,
    fontWeight: '600',
  },

  infoCard: {
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  infoIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: C.surfaceCream,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.borderGold,
  },
  infoTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 0.5,
  },
  infoDesc: {
    fontSize: 11,
    color: C.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
  infoDivider: {
    height: 1,
    backgroundColor: C.border,
    marginHorizontal: 14,
    borderStyle: 'dashed',
  },

  footer: {
    alignItems: 'center',
    marginTop: 32,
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
    letterSpacing: 0.5,
  },

  // ═══════════════════════════════════════════
  // 🎉 SUCCESS MODAL STYLES
  // ═══════════════════════════════════════════
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,15,40,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: C.gold,
    shadowColor: C.gold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 20,
  },

  successIconOuter: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: C.greenSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -60,
    marginBottom: 14,
    borderWidth: 4,
    borderColor: C.surface,
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  successIconInner: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: C.green,
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  modalSub: {
    fontSize: 12,
    color: C.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 17,
  },

  modalPlanCard: {
    width: '100%',
    backgroundColor: C.surfaceCream,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: C.borderGold,
    marginBottom: 12,
  },
  modalPlanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalPlanIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: C.goldSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.borderGold,
  },
  modalPlanName: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.1,
  },
  modalPlanSub: {
    fontSize: 10.5,
    color: C.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  modalPlanAmount: {
    fontSize: 16,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.3,
  },
  modalDivider: {
    height: 1,
    backgroundColor: C.borderGold,
    marginVertical: 10,
    borderStyle: 'dashed',
  },
  modalLimitsRow: {
    flexDirection: 'row',
    gap: 14,
  },
  modalLimitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  modalLimitText: {
    fontSize: 10.5,
    color: C.navy,
    fontWeight: '700',
  },

  modalBalanceBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.navy,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  modalBalanceLabel: {
    fontSize: 9.5,
    color: C.onNavyMuted,
    fontWeight: '900',
    letterSpacing: 1,
  },
  modalBalanceValue: {
    fontSize: 22,
    fontWeight: '900',
    color: C.goldBright,
    letterSpacing: -0.4,
    marginTop: 2,
  },

  modalSubIdBox: {
    width: '100%',
    backgroundColor: C.surfaceMuted,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    alignItems: 'center',
  },
  modalSubIdLabel: {
    fontSize: 8.5,
    color: C.textSub,
    fontWeight: '900',
    letterSpacing: 1,
  },
  modalSubIdValue: {
    fontSize: 11.5,
    color: C.navy,
    fontWeight: '800',
    fontFamily: 'monospace',
    marginTop: 3,
    letterSpacing: 0.5,
  },

  modalActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  modalSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.navy,
    paddingVertical: 12,
    borderRadius: 8,
  },
  modalSecondaryText: {
    fontSize: 11,
    color: C.navy,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  modalPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.green,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  modalPrimaryText: {
    fontSize: 11,
    color: C.onNavy,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
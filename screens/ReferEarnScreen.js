// screens/ReferEarnScreen.js — ULTRA PRO MAX (2 Buttons: Recharge + UPI Topup)
// ✅ Unverified banner at top (after tricolor stripe)
// ✅ SHARE gated (unverified → Verification Required alert)
// ✅ RECHARGE NOW gated → PlansPricing
// ✅ ADD MONEY VIA UPI gated → UpiPayment screen
// ✅ COPY code allowed (safe action)
// ✅ Read-only browsing of wallet / rewards / stats / history all allowed
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useAuth } from '../context/AuthContext';
import UnverifiedBanner from '../components/UnverifiedBanner';

const { width: SCREEN_W } = Dimensions.get('window');
const isSmall = SCREEN_W < 360;
const PAD = isSmall ? 8 : 10;

const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  navyLight: '#0A4A7A',
  saffron: '#FF9933',
  saffronSoft: '#FFF4E6',
  green: '#138808',
  greenSoft: '#E8F5E9',
  gold: '#C8A951',
  goldDark: '#A88B3D',
  goldSoft: '#FDF6E3',
  goldBright: '#F0C75E',
  bg: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceAlt: '#FAFBFC',
  surfaceMuted: '#EDF2F7',
  surfaceCream: '#FBF8F1',
  textPrimary: '#1A2B3C',
  textSecondary: '#5A6B7B',
  textMuted: '#8B9AAB',
  border: '#D0D7DE',
  borderDark: '#B0BCC7',
  borderGold: '#E8D9A8',
  verified: '#0B5ED7',
  verifiedSoft: '#E7F1FF',
  success: '#138808',
  successSoft: '#E8F5E9',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  onNavyMuted: 'rgba(255,255,255,0.6)',
  onNavy: '#FFFFFF',
};

const SectionHeader = ({ label, rightSlot }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionBar} />
    <Text style={styles.sectionTitle}>{label}</Text>
    {rightSlot}
  </View>
);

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

const InfoRow = ({ label, value, valueColor, isLast }) => (
  <View style={[styles.infoRow, isLast && styles.lastRow]}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text
      style={[styles.infoValue, valueColor && { color: valueColor }]}
      numberOfLines={1}
    >
      {value}
    </Text>
  </View>
);

export default function ReferEarnScreen({ navigation }) {
  const {
    user,
    getReferralInfo,
    getReferralList,
    getAllRewards,
    requiresVerification,
  } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [wallet, setWallet] = useState({
    total_earned: 0,
    total_withdrawn: 0,
    balance: 0,
  });
  const [totalReferrals, setTotalReferrals] = useState(0);
  const [referrals, setReferrals] = useState([]);
  const [allRewards, setAllRewards] = useState([]);
  const [selectedRewardId, setSelectedRewardId] = useState(null);

  const selectedReward = useMemo(() => {
    if (!allRewards || allRewards.length === 0) return null;
    if (selectedRewardId) {
      const found = allRewards.find((r) => r.reward_id === selectedRewardId);
      if (found) return found;
    }
    return allRewards[0];
  }, [allRewards, selectedRewardId]);

  const fetchData = useCallback(async () => {
    try {
      const infoResult = await getReferralInfo();
      if (infoResult.success) {
        setReferralCode(infoResult.referral_code || '');
        setWallet(
          infoResult.wallet || {
            total_earned: 0,
            total_withdrawn: 0,
            balance: 0,
          }
        );
        setTotalReferrals(infoResult.total_referrals || 0);
      }

      const listResult = await getReferralList();
      if (listResult.success) {
        setReferrals(listResult.referrals || []);
      }

      const rewardsResult = await getAllRewards();

      if (rewardsResult.success && rewardsResult.rewards.length > 0) {
        setAllRewards(rewardsResult.rewards);

        setSelectedRewardId((prev) => {
          if (prev) {
            const stillExists = rewardsResult.rewards.some(
              (r) => r.reward_id === prev
            );
            if (stillExists) return prev;
          }
          return rewardsResult.rewards[0]?.reward_id || null;
        });
      }
    } catch (error) {
      console.log('❌ Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getReferralInfo, getReferralList, getAllRewards]);

  useEffect(() => {
    setLoading(true);
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchData();
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ✅ Verification alert helper — OK only
  const showVerificationAlert = () => {
    Alert.alert(
      'Verification Required',
      'Your account is pending admin verification. Sharing referrals, recharge and plan purchase will be enabled once verified.',
      [{ text: 'OK' }]
    );
  };

  // Copy is safe → not gated
  const handleCopy = async () => {
    if (!referralCode) return;
    await Clipboard.setStringAsync(referralCode);
    Alert.alert('Copied!', 'Referral code copied to clipboard');
  };

  // ✅ GATED: Share — unverified users blocked
  const handleShare = async () => {
    if (requiresVerification) {
      showVerificationAlert();
      return;
    }

    try {
      const activeReward = selectedReward || allRewards[0] || null;

      const rewardAmountText = activeReward?.reward_amount ?? 50;
      const shareTitle = activeReward?.share_title || 'Join Market Connect';

      const mainTemplate = activeReward?.share_message_template;
      const appendTemplate = activeReward?.share_append_message;

      let mainPart = '';
      if (mainTemplate && String(mainTemplate).trim().length > 0) {
        mainPart = String(mainTemplate)
          .replace(/\{CODE\}/g, referralCode || '')
          .replace(/\{AMOUNT\}/g, String(rewardAmountText));
      }

      let appendPart = '';
      if (appendTemplate && String(appendTemplate).trim().length > 0) {
        appendPart = String(appendTemplate)
          .replace(/\{CODE\}/g, referralCode || '')
          .replace(/\{AMOUNT\}/g, String(rewardAmountText));
      } else {
        appendPart =
          `Join Market Connect using my referral code: ${referralCode}\n\n` +
          `Download now and connect with verified financial professionals!\n\n` +
          `Earn ₹${rewardAmountText} for each successful referral! 🎁`;
      }

      let message;
      if (mainPart && appendPart) {
        message = `${mainPart}\n\n${appendPart}`;
      } else if (mainPart) {
        message = mainPart;
      } else if (appendPart) {
        message = appendPart;
      } else {
        message = 'Join Market Connect!';
      }

      await Share.share({
        message,
        title: shareTitle,
      });
    } catch (error) {
      console.log('❌ Share error:', error);
    }
  };

  // ✅ GATED: Recharge Now → PlansPricing
  const handleRechargeNow = () => {
    if (requiresVerification) {
      showVerificationAlert();
      return;
    }
    navigation.navigate('PlansPricing');
  };

  // ✅ GATED: Add Money via UPI → UpiPayment screen
  const handleAddMoneyUpi = () => {
    if (requiresVerification) {
      showVerificationAlert();
      return;
    }
    navigation.navigate('UpiPayment', { amount: 500 });
  };

  if (loading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={C.navy} />
        <Text style={styles.loaderText}>Loading...</Text>
      </View>
    );
  }

  const rewardAmount =
    selectedReward?.reward_amount ?? allRewards[0]?.reward_amount ?? 50;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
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

        {/* UNVERIFIED BANNER */}
        {requiresVerification && <UnverifiedBanner />}

        {/* HEADER BAR */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={18} color={C.onNavy} />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <MaterialCommunityIcons name="gift" size={16} color={C.gold} />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.headerTitle}>REFER & EARN</Text>
              <Text style={styles.headerSub}>
                Invite friends · Earn rewards
              </Text>
            </View>
          </View>
        </View>

        {/* WALLET SUMMARY — 2 BUTTONS */}
        <View style={styles.section}>
          <SectionHeader label="WALLET BALANCE" />

          <View style={styles.walletCard}>
            <View style={styles.walletTopAccent} />

            <View style={styles.balanceHero}>
              <View style={styles.balanceHeroLeft}>
                <View style={styles.balanceLabelRow}>
                  <MaterialCommunityIcons
                    name="wallet"
                    size={12}
                    color={C.goldDark}
                  />
                  <Text style={styles.balanceLabel}>AVAILABLE BALANCE</Text>
                </View>
                <Text style={styles.balanceValue}>₹{wallet.balance}</Text>
                <Text style={styles.balanceSubtext}>
                  Use this balance to recharge & upgrade plans
                </Text>
              </View>
              <View style={styles.balanceBadge}>
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={10}
                  color={C.success}
                />
                <Text style={styles.balanceBadgeText}>ACTIVE</Text>
              </View>
            </View>

            {/* ✅ 2-BUTTON ACTION ROW */}
            <View style={styles.actionRow}>
              {/* RECHARGE NOW → PlansPricing */}
              <TouchableOpacity
                style={styles.rechargeBtn}
                onPress={handleRechargeNow}
                activeOpacity={0.85}
              >
                <Feather name="zap" size={13} color={C.goldBright} />
                <Text style={styles.rechargeBtnText}>RECHARGE NOW</Text>
              </TouchableOpacity>

              {/* ADD MONEY VIA UPI → UpiPayment */}
              <TouchableOpacity
                style={styles.upiBtn}
                onPress={handleAddMoneyUpi}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons
                  name="qrcode-scan"
                  size={14}
                  color={C.onNavy}
                />
                <Text style={styles.upiBtnText}>ADD MONEY VIA UPI</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <PageDivider label="Your Code" />

        {/* REFERRAL CODE */}
        <View style={styles.section}>
          <View style={styles.codeCard}>
            <View style={styles.codeHeader}>
              <View style={styles.codeHeaderLeft}>
                <View style={styles.codeHeaderIconWrap}>
                  <MaterialCommunityIcons
                    name="ticket-percent"
                    size={14}
                    color={C.goldBright}
                  />
                </View>
                <Text style={styles.codeHeaderText}>
                  YOUR REFERRAL CODE
                </Text>
              </View>
              <View style={styles.codeHeaderBadge}>
                <Text style={styles.codeHeaderBadgeText}>UNIQUE</Text>
              </View>
            </View>

            <View style={styles.codeBody}>
              <View style={styles.codeValueWrap}>
                <Text style={styles.codeValue} numberOfLines={1}>
                  {referralCode || '...'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.copyBtn}
                onPress={handleCopy}
                activeOpacity={0.85}
              >
                <Feather name="copy" size={12} color={C.navy} />
                <Text style={styles.copyText}>COPY</Text>
              </TouchableOpacity>
            </View>

            {/* SHARE BUTTON — gated */}
            <TouchableOpacity
              style={styles.shareBtn}
              onPress={handleShare}
              activeOpacity={0.85}
            >
              <View style={styles.shareBtnInner}>
                <Feather name="share-2" size={14} color={C.onNavy} />
                <Text style={styles.shareText}>SHARE WITH FRIENDS</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {allRewards.length > 0 && <PageDivider label="Rewards" />}

        {/* AVAILABLE REWARDS */}
        {allRewards.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              label="AVAILABLE REWARDS"
              rightSlot={
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{allRewards.length}</Text>
                </View>
              }
            />

            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.th, { flex: 1 }]}>REWARD</Text>
                <Text style={[styles.th, { width: 70, textAlign: 'right' }]}>
                  AMOUNT
                </Text>
              </View>

              {allRewards.map((reward, index) => {
                const isSelected =
                  selectedReward?.reward_id === reward.reward_id;
                const amount = parseFloat(reward.reward_amount) || 0;
                const isLast = index === allRewards.length - 1;

                return (
                  <TouchableOpacity
                    key={reward.reward_id}
                    style={[
                      styles.rewardRow,
                      isSelected && styles.rewardRowActive,
                      isLast && styles.lastRow,
                    ]}
                    onPress={() => setSelectedRewardId(reward.reward_id)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        isSelected && styles.checkboxActive,
                      ]}
                    >
                      {isSelected && (
                        <Feather name="check" size={11} color={C.onNavy} />
                      )}
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.rewardName,
                          isSelected && styles.rewardNameActive,
                        ]}
                        numberOfLines={1}
                      >
                        {reward.reward_name}
                      </Text>
                      <Text style={styles.rewardCode} numberOfLines={1}>
                        {reward.reward_code}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.rewardAmount,
                        isSelected && styles.rewardAmountActive,
                      ]}
                    >
                      ₹{amount}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <PageDivider label="Statistics" />

        {/* STATISTICS */}
        <View style={styles.section}>
          <View style={styles.statsTable}>
            <View style={styles.statCell}>
              <MaterialCommunityIcons
                name="account-group"
                size={16}
                color={C.navy}
              />
              <Text style={styles.statCellValue}>{totalReferrals}</Text>
              <Text style={styles.statCellLabel}>TOTAL REFERRALS</Text>
            </View>

            <View style={styles.statCellDivider} />

            <View style={styles.statCell}>
              <MaterialCommunityIcons
                name="cash-multiple"
                size={16}
                color={C.success}
              />
              <Text style={[styles.statCellValue, { color: C.success }]}>
                ₹{wallet.balance}
              </Text>
              <Text style={styles.statCellLabel}>WALLET BALANCE</Text>
            </View>
          </View>
        </View>

        {referrals.length > 0 && <PageDivider label="Referral History" />}

        {/* REFERRALS LIST */}
        {referrals.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              label="YOUR REFERRALS"
              rightSlot={
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{referrals.length}</Text>
                </View>
              }
            />

            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.th, { flex: 1 }]}>NAME</Text>
                <Text style={[styles.th, { width: 60 }]}>DATE</Text>
                <Text style={[styles.th, { width: 60, textAlign: 'right' }]}>
                  REWARD
                </Text>
              </View>

              {referrals.map((item, index) => {
                const isLast = index === referrals.length - 1;
                return (
                  <View
                    key={item.referral_id || index}
                    style={[styles.referralRow, isLast && styles.lastRow]}
                  >
                    <View style={styles.referralNameCell}>
                      <View style={styles.avatarSmall}>
                        <Text style={styles.avatarSmallText}>
                          {(item.referred_name || 'U')
                            .charAt(0)
                            .toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.referralName} numberOfLines={1}>
                        {item.referred_name || 'User'}
                      </Text>
                    </View>

                    <Text style={styles.referralDate}>
                      {new Date(item.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>

                    <Text style={styles.referralReward}>
                      +₹{item.reward_amount || 0}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <PageDivider label="Process" />

        {/* HOW IT WORKS */}
        <View style={styles.section}>
          <View style={styles.howTable}>
            <View style={styles.howRow}>
              <View style={styles.howStepBox}>
                <Text style={styles.howStepNum}>01</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.howTitle}>SHARE YOUR CODE</Text>
                <Text style={styles.howDesc}>
                  Send your referral code to friends
                </Text>
              </View>
            </View>

            <View style={styles.howDivider} />

            <View style={styles.howRow}>
              <View style={styles.howStepBox}>
                <Text style={styles.howStepNum}>02</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.howTitle}>FRIEND REGISTERS</Text>
                <Text style={styles.howDesc}>
                  They sign up using your code
                </Text>
              </View>
            </View>

            <View style={styles.howDivider} />

            <View style={styles.howRow}>
              <View style={styles.howStepBox}>
                <Text style={styles.howStepNum}>03</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.howTitle}>EARN ₹{rewardAmount}</Text>
                <Text style={styles.howDesc}>
                  Use wallet balance for recharge & upgrades
                </Text>
              </View>
            </View>
          </View>
        </View>

        <PageDivider label="Details" />

        {/* REWARD INFO */}
        <View style={styles.section}>
          <SectionHeader label="REWARD INFO" />

          <View style={styles.table}>
            <InfoRow label="Per Referral" value={`₹${rewardAmount}`} />
            <View style={styles.infoDivider} />
            <InfoRow
              label="Selected Reward"
              value={selectedReward?.reward_name || 'Default'}
            />
            <View style={styles.infoDivider} />
            <InfoRow
              label="Usage"
              value="Recharge & Plan Upgrade"
              valueColor={C.success}
            />
            <View style={styles.infoDivider} />
            <InfoRow
              label="Processing Time"
              value="Instant"
              valueColor={C.success}
              isLast
            />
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, marginBottom: 90 },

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
    letterSpacing: 0.3,
  },

  section: { paddingHorizontal: PAD, marginTop: 14 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  sectionBar: {
    width: 4,
    height: 16,
    backgroundColor: C.saffron,
    borderRadius: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 1,
    flex: 1,
  },
  countBadge: {
    backgroundColor: C.navy,
    minWidth: 22,
    height: 20,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  countText: {
    fontSize: 10,
    color: C.onNavy,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  pageDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAD,
    marginTop: 20,
    marginBottom: 4,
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

  walletCard: {
    backgroundColor: C.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.borderGold,
    overflow: 'hidden',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  walletTopAccent: {
    height: 3,
    backgroundColor: C.gold,
  },
  balanceHero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 22,
    backgroundColor: C.surfaceCream,
  },
  balanceHeroLeft: { flex: 1 },
  balanceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  balanceLabel: {
    fontSize: 9.5,
    color: C.goldDark,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  balanceValue: {
    fontSize: 34,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.8,
    marginTop: 6,
  },
  balanceSubtext: {
    fontSize: 10.5,
    color: C.textSecondary,
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 0.2,
  },
  balanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.greenSoft,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(19,136,8,0.35)',
  },
  balanceBadgeText: {
    fontSize: 8.5,
    color: C.success,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // ✅ NEW: 2-button action row
  actionRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: C.goldDark,
  },
  rechargeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    backgroundColor: C.navy,
    borderRightWidth: 1,
    borderRightColor: 'rgba(200,169,81,0.3)',
  },
  rechargeBtnText: {
    color: C.goldBright,
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  upiBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    backgroundColor: C.green,
  },
  upiBtnText: {
    color: C.onNavy,
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  codeCard: {
    backgroundColor: C.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.borderGold,
    overflow: 'hidden',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  codeHeader: {
    backgroundColor: C.navy,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: C.gold,
  },
  codeHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codeHeaderIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: 'rgba(200,169,81,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(200,169,81,0.3)',
  },
  codeHeaderText: {
    fontSize: 10,
    color: C.onNavy,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  codeHeaderBadge: {
    backgroundColor: C.gold,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 3,
  },
  codeHeaderBadgeText: {
    fontSize: 8,
    color: C.navy,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  codeBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 18,
    gap: 10,
    backgroundColor: C.surfaceCream,
    borderBottomWidth: 1,
    borderBottomColor: C.borderGold,
    borderStyle: 'dashed',
  },
  codeValueWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codeValue: {
    flex: 1,
    fontSize: isSmall ? 18 : 22,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 3,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.goldSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.borderGold,
  },
  copyText: {
    color: C.goldDark,
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  shareBtn: {
    backgroundColor: C.green,
  },
  shareBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  shareText: {
    color: C.onNavy,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  table: {
    backgroundColor: C.surface,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  th: {
    fontSize: 10,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 0.8,
  },
  lastRow: { borderBottomWidth: 0 },

  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.surface,
  },
  rewardRowActive: {
    backgroundColor: C.verifiedSoft,
    borderLeftWidth: 3,
    borderLeftColor: C.verified,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: C.textMuted,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.surface,
  },
  checkboxActive: {
    backgroundColor: C.navy,
    borderColor: C.navy,
  },
  rewardName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: C.textPrimary,
  },
  rewardNameActive: {
    color: C.verified,
    fontWeight: '900',
  },
  rewardCode: {
    fontSize: 10,
    color: C.textSecondary,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  rewardAmount: {
    fontSize: 14,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.2,
  },
  rewardAmountActive: {
    color: C.verified,
  },

  statsTable: {
    flexDirection: 'row',
    backgroundColor: C.surface,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    gap: 6,
  },
  statCellDivider: {
    width: 1,
    backgroundColor: C.border,
  },
  statCellValue: {
    fontSize: 20,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: -0.4,
  },
  statCellLabel: {
    fontSize: 9,
    color: C.textSecondary,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  referralRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    borderStyle: 'dashed',
  },
  referralNameCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  avatarSmall: {
    width: 30,
    height: 30,
    borderRadius: 4,
    backgroundColor: C.navy,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.navyDark,
  },
  avatarSmallText: {
    fontSize: 12,
    fontWeight: '900',
    color: C.onNavy,
  },
  referralName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: C.textPrimary,
    flex: 1,
  },
  referralDate: {
    width: 60,
    fontSize: 10.5,
    color: C.textSecondary,
    fontWeight: '600',
  },
  referralReward: {
    width: 60,
    fontSize: 12,
    fontWeight: '900',
    color: C.success,
    textAlign: 'right',
  },

  howTable: {
    backgroundColor: C.surface,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.saffron,
    overflow: 'hidden',
  },
  howRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  howStepBox: {
    width: 40,
    height: 40,
    borderRadius: 4,
    backgroundColor: C.navy,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.gold,
  },
  howStepNum: {
    fontSize: 14,
    fontWeight: '900',
    color: C.gold,
    letterSpacing: 0.5,
  },
  howDivider: {
    height: 1,
    backgroundColor: C.border,
    borderStyle: 'dashed',
    marginHorizontal: 14,
  },
  howTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: C.navy,
    letterSpacing: 0.5,
  },
  howDesc: {
    fontSize: 11,
    color: C.textSecondary,
    fontWeight: '500',
    marginTop: 3,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  infoDivider: {
    height: 1,
    backgroundColor: C.border,
    borderStyle: 'dashed',
  },
  infoLabel: {
    fontSize: 12,
    color: C.textSecondary,
    fontWeight: '700',
  },
  infoValue: {
    fontSize: 13,
    color: C.navy,
    fontWeight: '900',
    flexShrink: 1,
    textAlign: 'right',
  },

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
    letterSpacing: 0.5,
  },
});
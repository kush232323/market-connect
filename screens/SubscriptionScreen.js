// // screens/SubscriptionScreen.js — CLEAN BLUE THEME
// import React, { useState, useEffect, useCallback } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   RefreshControl,
//   Alert,
//   StatusBar,
//   Platform,
// } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient';
// import { MaterialCommunityIcons, Feather, Ionicons } from '@expo/vector-icons';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useAuth } from '../context/AuthContext';

// const C = {
//   navy: '#0A2540',
//   deepNavy: '#031B44',
//   royalBlue: '#2563EB',
//   royalBlueDark: '#1D4ED8',
//   gold: '#D4AF37',
//   goldSoft: '#FBF3D5',
//   white: '#FFFFFF',
//   bg: '#F4F7FB',
//   gray: '#64748B',
//   grayLight: '#94A3B8',
//   border: '#E2E8F0',
//   success: '#10B981',
//   successDark: '#059669',
//   successSoft: '#D1FAE5',
//   cardShadow: 'rgba(15, 23, 42, 0.08)',
// };

// // ✅ SAB COLORS BLUE — no gray/purple/yellow
// const PLAN_COLORS = {
//   Basic: '#2563EB',
//   Professional: '#2563EB',
//   Premium: '#2563EB',
//   'Premium Investor': '#2563EB',
//   'Educator Premium': '#2563EB',
// };

// export default function SubscriptionScreen({ navigation }) {
//   const insets = useSafeAreaInsets();
//   const {
//     user,
//     getSubscriptionPlans,
//     getMySubscription,
//     createSubscription,
//   } = useAuth();

//   const [plans, setPlans] = useState([]);
//   const [currentSub, setCurrentSub] = useState(null);
//   const [selectedPlan, setSelectedPlan] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   const fetchData = useCallback(async () => {
//     try {
//       const roleId = user?.role_id;
//       const [plansResult, subResult] = await Promise.all([
//         getSubscriptionPlans(roleId),
//         getMySubscription(),
//       ]);

//       if (plansResult.success) {
//         const list = plansResult.plans || [];
//         setPlans(list);

//         const popular = list.find((p) => p.plan_name === 'Professional');
//         setSelectedPlan((prev) => {
//           if (prev && list.some((p) => p.plan_id === prev.plan_id)) return prev;
//           return popular || list[0] || null;
//         });
//       }

//       if (subResult.success && subResult.has_subscription) {
//         setCurrentSub(subResult.subscription);
//       } else {
//         setCurrentSub(null);
//       }
//     } catch (e) {
//       console.log('Fetch error:', e);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [user?.role_id, getSubscriptionPlans, getMySubscription]);

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   useEffect(() => {
//     const unsub = navigation.addListener('focus', fetchData);
//     return unsub;
//   }, [navigation, fetchData]);

//   const handleRefresh = () => {
//     setRefreshing(true);
//     fetchData();
//   };

//   const handleSubscribe = async () => {
//     if (!selectedPlan) {
//       Alert.alert('Select a plan', 'Please choose a plan to continue.');
//       return;
//     }

//     if (
//       currentSub &&
//       (currentSub.plan_id === selectedPlan.plan_id ||
//         currentSub.plan_name === selectedPlan.plan_name)
//     ) {
//       Alert.alert('Already active', 'You are already on this plan.');
//       return;
//     }

//     if (selectedPlan.amount === 0) {
//       Alert.alert('Activate Free Plan', 'This plan is free. Activate now?', [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Activate',
//           onPress: async () => {
//             setSubmitting(true);
//             try {
//               const result = await createSubscription(selectedPlan.plan_id);
//               if (result.success) {
//                 Alert.alert('Success', 'Free plan activated!', [
//                   { text: 'OK', onPress: fetchData },
//                 ]);
//               } else {
//                 Alert.alert('Error', result.error || 'Something went wrong.');
//               }
//             } finally {
//               setSubmitting(false);
//             }
//           },
//         },
//       ]);
//       return;
//     }

//     navigation.navigate('Payment', {
//       plan: selectedPlan,
//       onSuccess: fetchData,
//     });
//   };

//   const formatPrice = (plan) => {
//     if (!plan) return '';
//     if (plan.amount === 0) return 'Free';
//     return `₹${plan.amount}/${plan.duration_days === 30 ? 'mo' : 'yr'}`;
//   };

//   // ─── Clean Plan Card ────────────────────────────────────────
//   const renderPlan = (plan) => {
//     const isSelected = selectedPlan?.plan_id === plan.plan_id;
//     const planColor = PLAN_COLORS[plan.plan_name] || C.royalBlue;
//     const isPopular = plan.plan_name === 'Professional';
//     const isFree = plan.amount === 0;
//     const isCurrent =
//       currentSub &&
//       (currentSub.plan_id === plan.plan_id ||
//         currentSub.plan_name === plan.plan_name);

//     return (
//       <TouchableOpacity
//         key={plan.plan_id}
//         activeOpacity={0.9}
//         onPress={() => setSelectedPlan(plan)}
//         style={[
//           styles.planCard,
//           isSelected && {
//             borderColor: planColor,
//             borderWidth: 2.5,
//             shadowColor: planColor,
//             shadowOpacity: 0.18,
//             elevation: 8,
//           },
//         ]}
//       >
//         {/* ✅ NO top accent line — removed */}

//         {/* Badges — ✅ blue only, no yellow */}
//         <View style={styles.badgeRow}>
//           {isPopular && (
//             <LinearGradient
//               colors={[C.royalBlue, C.royalBlueDark]}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 0 }}
//               style={styles.badge}
//             >
//               <MaterialCommunityIcons name="star" size={11} color="#fff" />
//               <Text style={styles.badgeText}>MOST POPULAR</Text>
//             </LinearGradient>
//           )}
//           {isCurrent && (
//             <View style={[styles.badge, { backgroundColor: C.success }]}>
//               <MaterialCommunityIcons name="check-bold" size={11} color="#fff" />
//               <Text style={styles.badgeText}>CURRENT</Text>
//             </View>
//           )}
//           {isFree && !isCurrent && (
//             <View style={[styles.badge, { backgroundColor: C.success }]}>
//               <Text style={styles.badgeText}>FREE FOREVER</Text>
//             </View>
//           )}
//         </View>

//         {/* Name + Radio */}
//         <View style={styles.planHead}>
//           <Text style={[styles.planName, { color: C.navy }]} numberOfLines={1}>
//             {plan.plan_name}
//           </Text>
//           <View
//             style={[
//               styles.radioOuter,
//               isSelected && { borderColor: planColor, borderWidth: 2.5 },
//             ]}
//           >
//             {isSelected && (
//               <View style={[styles.radioInner, { backgroundColor: planColor }]} />
//             )}
//           </View>
//         </View>

//         {/* Price */}
//         <View style={styles.priceBlock}>
//           <Text
//             style={[
//               styles.planPrice,
//               { color: isSelected ? planColor : C.navy },
//             ]}
//           >
//             {isFree ? 'Free' : `₹${plan.amount}`}
//           </Text>
//           {!isFree && (
//             <Text style={styles.planPeriod}>
//               /{plan.duration_days === 30 ? 'month' : 'year'}
//             </Text>
//           )}
//         </View>

//         {/* Features */}
//         <View style={styles.featuresList}>
//           {(plan.features || []).slice(0, 5).map((f, i) => (
//             <View key={i} style={styles.featureRow}>
//               <View style={styles.checkCircle}>
//                 <MaterialCommunityIcons
//                   name="check"
//                   size={12}
//                   color={C.success}
//                 />
//               </View>
//               <Text style={styles.featureText} numberOfLines={2}>
//                 {f}
//               </Text>
//             </View>
//           ))}
//           {(plan.features?.length || 0) > 5 && (
//             <Text style={[styles.moreFeatures, { color: C.royalBlue }]}>
//               +{plan.features.length - 5} more features
//             </Text>
//           )}
//         </View>

//         {/* Select pill */}
//         <View
//           style={[
//             styles.selectPill,
//             {
//               backgroundColor: isSelected ? planColor : '#F8FAFC',
//               borderColor: isSelected ? planColor : C.border,
//             },
//           ]}
//         >
//           <Text
//             style={[
//               styles.selectPillText,
//               { color: isSelected ? '#fff' : C.gray },
//             ]}
//           >
//             {isSelected ? 'Selected' : 'Select Plan'}
//           </Text>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Loading ────────────────────────────────────────────────
//   if (loading) {
//     return (
//       <View style={[styles.loaderWrap, { paddingTop: insets.top }]}>
//         <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
//         <View style={styles.loaderCard}>
//           <ActivityIndicator size="large" color={C.royalBlue} />
//           <Text style={styles.loaderText}>Loading premium plans…</Text>
//         </View>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

//       {/* Soft top gradient wash */}
//       <LinearGradient
//         colors={['#EEF4FF', C.bg]}
//         style={styles.topWash}
//         pointerEvents="none"
//       />

//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={[
//           styles.scrollContent,
//           { paddingBottom: 110 + insets.bottom },
//         ]}
//         refreshControl={
//           <RefreshControl
//             refreshing={refreshing}
//             onRefresh={handleRefresh}
//             colors={[C.royalBlue]}
//             tintColor={C.royalBlue}
//           />
//         }
//       >
//         {/* Header */}
//         <View style={styles.header}>
//           <Text style={styles.headerTitle}>Choose your plan</Text>
//           <Text style={styles.headerSubtitle}>
//             Unlock the full power of your account
//           </Text>
//         </View>

//         {/* Current Plan Banner */}
//         {currentSub && (
//           <View style={styles.currentBanner}>
//             <LinearGradient
//               colors={['#ECFDF5', '#D1FAE5']}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={styles.currentGradient}
//             >
//               <View style={styles.currentIcon}>
//                 <MaterialCommunityIcons
//                   name="shield-check"
//                   size={24}
//                   color={C.success}
//                 />
//               </View>
//               <View style={{ flex: 1 }}>
//                 <Text style={styles.currentLabel}>Your current plan</Text>
//                 <Text style={styles.currentName}>
//                   {currentSub.plan_name || 'Active Plan'}
//                 </Text>
//                 {(currentSub.end_date || currentSub.expires_at) && (
//                   <Text style={styles.currentDate}>
//                     Renews / ends{' '}
//                     {new Date(
//                       currentSub.end_date || currentSub.expires_at
//                     ).toLocaleDateString('en-IN', {
//                       day: 'numeric',
//                       month: 'short',
//                       year: 'numeric',
//                     })}
//                   </Text>
//                 )}
//               </View>
//               <View style={styles.currentCheck}>
//                 <Ionicons name="checkmark-circle" size={22} color={C.success} />
//               </View>
//             </LinearGradient>
//           </View>
//         )}

//         {/* Section title */}
//         <View style={styles.sectionHeader}>
//           <Text style={styles.sectionTitle}>Available plans</Text>
//           <View style={styles.countPill}>
//             <Text style={styles.sectionCount}>
//               {plans.length} {plans.length === 1 ? 'option' : 'options'}
//             </Text>
//           </View>
//         </View>

//         {/* Plans list */}
//         <View style={styles.plansWrap}>
//           {plans.length === 0 ? (
//             <View style={styles.emptyWrap}>
//               <View style={styles.emptyIcon}>
//                 <MaterialCommunityIcons
//                   name="package-variant-closed"
//                   size={42}
//                   color={C.grayLight}
//                 />
//               </View>
//               <Text style={styles.emptyTitle}>No plans available</Text>
//               <Text style={styles.emptySub}>
//                 We couldn’t find plans for your role right now.{'\n'}
//                 Pull to refresh or try again later.
//               </Text>
//               <TouchableOpacity
//                 style={styles.retryBtn}
//                 onPress={handleRefresh}
//                 activeOpacity={0.85}
//               >
//                 <LinearGradient
//                   colors={[C.royalBlue, C.royalBlueDark]}
//                   style={styles.retryGradient}
//                 >
//                   <Text style={styles.retryBtnText}>Retry</Text>
//                 </LinearGradient>
//               </TouchableOpacity>
//             </View>
//           ) : (
//             plans.map(renderPlan)
//           )}
//         </View>

//         {/* ── Selected Plan + Subscribe CTA ───────────────────── */}
//         {selectedPlan && (
//           <View style={styles.subscribeCard}>
//             <View style={styles.selectedInfo}>
//               <View>
//                 <Text style={styles.selectedLabel}>Selected plan</Text>
//                 <Text style={styles.selectedName}>{selectedPlan.plan_name}</Text>
//                 <Text style={styles.selectedAmount}>
//                   {formatPrice(selectedPlan)}
//                 </Text>
//               </View>
//               <View style={styles.selectedIconBox}>
//                 <MaterialCommunityIcons
//                   name="check-decagram"
//                   size={26}
//                   color={C.royalBlue}
//                 />
//               </View>
//             </View>

//             <View style={styles.divider} />

//             <TouchableOpacity
//               style={[styles.subscribeBtn, submitting && { opacity: 0.7 }]}
//               onPress={handleSubscribe}
//               disabled={submitting}
//               activeOpacity={0.9}
//             >
//               <LinearGradient
//                 colors={
//                   selectedPlan.amount === 0
//                     ? [C.success, C.successDark]
//                     : [C.royalBlue, C.royalBlueDark]
//                 }
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 1, y: 0 }}
//                 style={styles.subscribeGradient}
//               >
//                 {submitting ? (
//                   <ActivityIndicator color="#fff" />
//                 ) : (
//                   <>
//                     <MaterialCommunityIcons
//                       name={
//                         selectedPlan.amount === 0 ? 'check-circle' : 'lock-open-variant'
//                       }
//                       size={18}
//                       color="#fff"
//                     />
//                     <Text style={styles.subscribeText}>
//                       {selectedPlan.amount === 0
//                         ? 'Activate Free Plan'
//                         : 'Continue to Payment'}
//                     </Text>
//                   </>
//                 )}
//               </LinearGradient>
//             </TouchableOpacity>

//             <View style={styles.trustNote}>
//               <MaterialCommunityIcons
//                 name="shield-check"
//                 size={14}
//                 color={C.success}
//               />
//               <Text style={styles.trustText}>
//                 Secure payments · Cancel anytime
//               </Text>
//             </View>
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// }

// // ═══════════════════════════════════════════════════════════════
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: C.bg,
//   },
//   topWash: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 220,
//   },

//   // Loader
//   loaderWrap: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: C.bg,
//   },
//   loaderCard: {
//     backgroundColor: '#fff',
//     paddingVertical: 32,
//     paddingHorizontal: 40,
//     borderRadius: 24,
//     alignItems: 'center',
//     shadowColor: C.cardShadow,
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 1,
//     shadowRadius: 20,
//     elevation: 6,
//   },
//   loaderText: {
//     marginTop: 16,
//     color: C.gray,
//     fontWeight: '600',
//     fontSize: 15,
//   },

//   // Scroll
//   scrollContent: {
//     paddingTop: 12,
//   },

//   // Header
//   header: {
//     paddingHorizontal: 22,
//     marginBottom: 18,
//   },
//   headerTitle: {
//     fontSize: 28,
//     fontWeight: '900',
//     color: C.navy,
//     letterSpacing: -0.8,
//   },
//   headerSubtitle: {
//     fontSize: 14,
//     color: C.gray,
//     marginTop: 4,
//     fontWeight: '500',
//   },

//   // Current plan
//   currentBanner: {
//     marginHorizontal: 20,
//     marginBottom: 22,
//     borderRadius: 20,
//     overflow: 'hidden',
//     shadowColor: 'rgba(16,185,129,0.25)',
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 1,
//     shadowRadius: 12,
//     elevation: 4,
//   },
//   currentGradient: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 16,
//     gap: 14,
//   },
//   currentIcon: {
//     width: 48,
//     height: 48,
//     borderRadius: 14,
//     backgroundColor: '#fff',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   currentLabel: {
//     fontSize: 11,
//     fontWeight: '800',
//     color: C.successDark,
//     letterSpacing: 0.4,
//     textTransform: 'uppercase',
//   },
//   currentName: {
//     fontSize: 17,
//     fontWeight: '800',
//     color: C.navy,
//     marginTop: 2,
//   },
//   currentDate: {
//     fontSize: 12,
//     color: C.gray,
//     marginTop: 3,
//     fontWeight: '500',
//   },
//   currentCheck: {
//     marginLeft: 4,
//   },

//   // Section
//   sectionHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 22,
//     marginBottom: 14,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: '800',
//     color: C.navy,
//   },
//   countPill: {
//     backgroundColor: '#E0E7FF',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 20,
//   },
//   sectionCount: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: C.royalBlue,
//   },

//   // Plans
//   plansWrap: {
//     paddingHorizontal: 20,
//     gap: 16,
//   },
//   planCard: {
//     backgroundColor: '#fff',
//     borderRadius: 24,
//     padding: 20,
//     borderWidth: 1.5,
//     borderColor: C.border,
//     shadowColor: C.cardShadow,
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 1,
//     shadowRadius: 14,
//     elevation: 3,
//     overflow: 'hidden',
//   },
//   // ✅ selectedAccent REMOVED — no top bar

//   badgeRow: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//     marginBottom: 12,
//     minHeight: 24,
//   },
//   badge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 4,
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 10,
//   },
//   badgeText: {
//     fontSize: 10,
//     fontWeight: '800',
//     color: '#fff',
//     letterSpacing: 0.5,
//   },
//   planHead: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 6,
//   },
//   planName: {
//     fontSize: 20,
//     fontWeight: '800',
//     letterSpacing: -0.5,
//     flex: 1,
//     marginRight: 12,
//   },
//   radioOuter: {
//     width: 26,
//     height: 26,
//     borderRadius: 13,
//     borderWidth: 2,
//     borderColor: C.border,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   radioInner: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//   },
//   priceBlock: {
//     flexDirection: 'row',
//     alignItems: 'flex-end',
//     marginBottom: 16,
//   },
//   planPrice: {
//     fontSize: 32,
//     fontWeight: '900',
//     letterSpacing: -1.2,
//   },
//   planPeriod: {
//     fontSize: 14,
//     color: C.gray,
//     fontWeight: '600',
//     marginLeft: 4,
//     marginBottom: 6,
//   },
//   featuresList: {
//     marginBottom: 16,
//     gap: 10,
//   },
//   featureRow: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     gap: 10,
//   },
//   checkCircle: {
//     width: 20,
//     height: 20,
//     borderRadius: 10,
//     backgroundColor: C.successSoft,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginTop: 1,
//   },
//   featureText: {
//     fontSize: 13.5,
//     color: C.navy,
//     fontWeight: '500',
//     flex: 1,
//     lineHeight: 19,
//   },
//   moreFeatures: {
//     fontSize: 13,
//     fontWeight: '700',
//     marginTop: 2,
//   },
//   selectPill: {
//     alignSelf: 'flex-start',
//     paddingHorizontal: 16,
//     paddingVertical: 9,
//     borderRadius: 12,
//     borderWidth: 1.5,
//   },
//   selectPillText: {
//     fontSize: 13,
//     fontWeight: '800',
//   },

//   // Empty
//   emptyWrap: {
//     alignItems: 'center',
//     paddingVertical: 56,
//     paddingHorizontal: 28,
//     backgroundColor: '#fff',
//     borderRadius: 24,
//     borderWidth: 1,
//     borderColor: C.border,
//   },
//   emptyIcon: {
//     width: 88,
//     height: 88,
//     borderRadius: 28,
//     backgroundColor: '#F8FAFC',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 18,
//     borderWidth: 1,
//     borderColor: C.border,
//   },
//   emptyTitle: {
//     fontSize: 18,
//     fontWeight: '800',
//     color: C.navy,
//   },
//   emptySub: {
//     fontSize: 13.5,
//     color: C.gray,
//     textAlign: 'center',
//     marginTop: 8,
//     lineHeight: 21,
//   },
//   retryBtn: {
//     marginTop: 22,
//     borderRadius: 14,
//     overflow: 'hidden',
//   },
//   retryGradient: {
//     paddingHorizontal: 28,
//     paddingVertical: 12,
//   },
//   retryBtnText: {
//     color: '#fff',
//     fontWeight: '800',
//     fontSize: 14,
//   },

//   // Subscribe card
//   subscribeCard: {
//     marginHorizontal: 20,
//     marginTop: 24,
//     backgroundColor: '#fff',
//     borderRadius: 24,
//     padding: 22,
//     borderWidth: 1,
//     borderColor: C.border,
//     shadowColor: C.cardShadow,
//     shadowOffset: { width: 0, height: 10 },
//     shadowOpacity: 1,
//     shadowRadius: 20,
//     elevation: 6,
//   },
//   selectedInfo: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   selectedLabel: {
//     fontSize: 12,
//     color: C.gray,
//     fontWeight: '700',
//     letterSpacing: 0.3,
//     textTransform: 'uppercase',
//   },
//   selectedName: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: C.navy,
//     marginTop: 2,
//   },
//   selectedAmount: {
//     fontSize: 26,
//     fontWeight: '900',
//     color: C.navy,
//     marginTop: 4,
//     letterSpacing: -0.6,
//   },
//   selectedIconBox: {
//     width: 54,
//     height: 54,
//     borderRadius: 18,
//     backgroundColor: '#EFF6FF',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   divider: {
//     height: 1,
//     backgroundColor: C.border,
//     marginVertical: 18,
//   },
//   subscribeBtn: {
//     borderRadius: 16,
//     overflow: 'hidden',
//   },
//   subscribeGradient: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 10,
//     paddingVertical: 17,
//   },
//   subscribeText: {
//     fontSize: 16,
//     color: '#fff',
//     fontWeight: '800',
//     letterSpacing: 0.3,
//   },
//   trustNote: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 6,
//     marginTop: 16,
//   },
//   trustText: {
//     fontSize: 12,
//     color: C.gray,
//     fontWeight: '600',
//   },
// });
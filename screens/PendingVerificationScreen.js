// // screens/PendingVerificationScreen.js — NEW
// // ✅ Shown after login when account is not yet verified
// // ✅ User can: check status, upload docs, logout, contact support
// import React, { useEffect, useRef, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   Animated,
//   Easing,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   Linking,
// } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient';
// import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useAuth } from '../context/AuthContext';

// const C = {
//   navy: '#0A2540',
//   navyMid: '#1E3A8A',
//   navyEnd: '#2563EB',
//   navySoft: '#EFF6FF',
//   gold: '#C8A951',
//   goldSoft: '#FBF3DD',
//   goldBorder: '#E8D9A8',
//   green: '#10B981',
//   greenSoft: '#D1FAE5',
//   amber: '#F59E0B',
//   amberSoft: '#FEF3C7',
//   red: '#EF4444',
//   redSoft: '#FEE2E2',
//   white: '#FFFFFF',
//   bg: '#F8FAFC',
//   textDark: '#0F172A',
//   textSec: '#64748B',
//   textMuted: '#94A3B8',
//   border: '#E2E8F0',
// };

// // Status map from backend
// const STATUS_CONFIG = {
//   '1': {
//     label: 'PENDING VERIFICATION',
//     sub: 'Your account is being reviewed by admin',
//     color: C.amber,
//     bg: C.amberSoft,
//     icon: 'clock-outline',
//   },
//   '3': {
//     label: 'REJECTED',
//     sub: 'Your account was rejected. Contact support.',
//     color: C.red,
//     bg: C.redSoft,
//     icon: 'close-circle-outline',
//   },
//   '4': {
//     label: 'SUSPENDED',
//     sub: 'Your account is suspended. Contact support.',
//     color: C.red,
//     bg: C.redSoft,
//     icon: 'alert-octagon-outline',
//   },
// };

// export default function PendingVerificationScreen({ navigation }) {
//   const insets = useSafeAreaInsets();
//   const {
//     user,
//     logout,
//     refreshVerification,
//     verificationStatus,
//     requiresVerification,
//     getUserDocuments,
//   } = useAuth();

//   const [checking, setChecking] = useState(false);
//   const [documents, setDocuments] = useState([]);
//   const [docsLoading, setDocsLoading] = useState(false);

//   const pulseAnim = useRef(new Animated.Value(1)).current;
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(30)).current;
//   const ringAnim = useRef(new Animated.Value(0)).current;

//   const statusKey = verificationStatus || '1';
//   const statusCfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG['1'];

//   useEffect(() => {
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 600,
//         useNativeDriver: true,
//       }),
//       Animated.timing(slideAnim, {
//         toValue: 0,
//         duration: 600,
//         easing: Easing.out(Easing.cubic),
//         useNativeDriver: true,
//       }),
//     ]).start();

//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulseAnim, {
//           toValue: 0.4,
//           duration: 1000,
//           useNativeDriver: true,
//         }),
//         Animated.timing(pulseAnim, {
//           toValue: 1,
//           duration: 1000,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();

//     Animated.loop(
//       Animated.timing(ringAnim, {
//         toValue: 1,
//         duration: 8000,
//         easing: Easing.linear,
//         useNativeDriver: true,
//       })
//     ).start();
//   }, []);

//   // Auto-check every 15 seconds
//   useEffect(() => {
//     const timer = setInterval(async () => {
//       const res = await refreshVerification();
//       if (res.success && !res.requires_verification) {
//         // ✅ Just got verified → jump to drawer
//         Alert.alert(
//           'Account Verified! 🎉',
//           'Your account has been approved. Welcome to Market Connect!',
//           [
//             {
//               text: 'Continue',
//               onPress: () => navigation.replace('Drawer'),
//             },
//           ]
//         );
//       }
//     }, 15000);

//     return () => clearInterval(timer);
//   }, []);

//   // Load documents on mount
//   useEffect(() => {
//     loadDocs();
//   }, []);

//   const loadDocs = async () => {
//     if (!user?.user_id) return;
//     setDocsLoading(true);
//     try {
//       const res = await getUserDocuments(user.user_id);
//       if (res?.success && Array.isArray(res.documents)) {
//         setDocuments(res.documents);
//       }
//     } catch (e) {
//       console.log('❌ Docs load error:', e);
//     } finally {
//       setDocsLoading(false);
//     }
//   };

//   const handleCheckStatus = async () => {
//     setChecking(true);
//     try {
//       const res = await refreshVerification();
//       if (res.success) {
//         if (!res.requires_verification) {
//           Alert.alert(
//             'Verified! 🎉',
//             'Your account is now verified. Redirecting...',
//             [
//               {
//                 text: 'Continue',
//                 onPress: () => navigation.replace('Drawer'),
//               },
//             ]
//           );
//         } else {
//           Alert.alert(
//             'Still Pending',
//             'Your account is still under review. Please check back later.'
//           );
//         }
//       } else {
//         Alert.alert('Error', 'Could not check status. Try again.');
//       }
//     } finally {
//       setChecking(false);
//     }
//   };

//   const handleLogout = () => {
//     Alert.alert('Logout', 'Are you sure you want to logout?', [
//       { text: 'Cancel', style: 'cancel' },
//       {
//         text: 'Logout',
//         style: 'destructive',
//         onPress: async () => {
//           await logout();
//           navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
//         },
//       },
//     ]);
//   };

//   const handleUploadDocs = () => {
//     navigation.navigate('DocumentUpload');
//   };

//   const handleContactSupport = () => {
//     Alert.alert(
//       'Contact Support',
//       'Reach out to us at:\n\n📧 support@marketconnect.com\n📱 +91 98765 43210',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Email',
//           onPress: () =>
//             Linking.openURL(
//               'mailto:support@marketconnect.com?subject=Verification%20Query'
//             ).catch(() => {}),
//         },
//       ]
//     );
//   };

//   const ringRotate = ringAnim.interpolate({
//     inputRange: [0, 1],
//     outputRange: ['0deg', '360deg'],
//   });

//   const totalDocs = documents.length;
//   const approvedDocs = documents.filter((d) => d.status === '2').length;
//   const pendingDocs = documents.filter((d) => d.status === '1').length;

//   return (
//     <View style={styles.container}>
//       <LinearGradient
//         colors={['#FFFFFF', '#F8FAFC', '#EFF6FF']}
//         style={StyleSheet.absoluteFill}
//       />

//       <ScrollView
//         contentContainerStyle={[
//           styles.scrollContent,
//           {
//             paddingTop: Math.max(insets.top + 30, 50),
//             paddingBottom: Math.max(insets.bottom + 30, 40),
//           },
//         ]}
//         showsVerticalScrollIndicator={false}
//       >
//         <Animated.View
//           style={{
//             opacity: fadeAnim,
//             transform: [{ translateY: slideAnim }],
//           }}
//         >
//           {/* ICON + PULSE */}
//           <View style={styles.iconSection}>
//             <Animated.View
//               style={[
//                 styles.ringOuter,
//                 {
//                   opacity: pulseAnim,
//                   transform: [{ rotate: ringRotate }],
//                 },
//               ]}
//             >
//               <View style={styles.ringDot1} />
//               <View style={styles.ringDot2} />
//               <View style={styles.ringDot3} />
//             </Animated.View>

//             <View
//               style={[styles.iconCircle, { backgroundColor: statusCfg.bg }]}
//             >
//               <MaterialCommunityIcons
//                 name="shield-account"
//                 size={52}
//                 color={statusCfg.color}
//               />
//             </View>

//             <View
//               style={[styles.statusPill, { backgroundColor: statusCfg.bg }]}
//             >
//               <Animated.View
//                 style={[
//                   styles.statusDot,
//                   {
//                     backgroundColor: statusCfg.color,
//                     opacity: pulseAnim,
//                   },
//                 ]}
//               />
//               <Text style={[styles.statusPillText, { color: statusCfg.color }]}>
//                 {statusCfg.label}
//               </Text>
//             </View>
//           </View>

//           {/* TITLE */}
//           <Text style={styles.title}>Verification in Progress</Text>
//           <Text style={styles.subtitle}>{statusCfg.sub}</Text>

//           {/* USER INFO CARD */}
//           {user && (
//             <View style={styles.userCard}>
//               <View style={styles.userRow}>
//                 <View style={styles.userIconBox}>
//                   <Feather name="user" size={16} color={C.navyMid} />
//                 </View>
//                 <View style={{ flex: 1 }}>
//                   <Text style={styles.userLabel}>ACCOUNT</Text>
//                   <Text style={styles.userValue} numberOfLines={1}>
//                     {user.name || 'User'}
//                   </Text>
//                 </View>
//               </View>

//               <View style={styles.userDivider} />

//               <View style={styles.userRow}>
//                 <View style={styles.userIconBox}>
//                   <MaterialCommunityIcons
//                     name="identifier"
//                     size={16}
//                     color={C.navyMid}
//                   />
//                 </View>
//                 <View style={{ flex: 1 }}>
//                   <Text style={styles.userLabel}>USER ID</Text>
//                   <Text style={styles.userValue} numberOfLines={1}>
//                     {user.user_id}
//                   </Text>
//                 </View>
//               </View>

//               {user.role_name && (
//                 <>
//                   <View style={styles.userDivider} />
//                   <View style={styles.userRow}>
//                     <View style={styles.userIconBox}>
//                       <Feather name="briefcase" size={16} color={C.navyMid} />
//                     </View>
//                     <View style={{ flex: 1 }}>
//                       <Text style={styles.userLabel}>ROLE</Text>
//                       <Text style={styles.userValue} numberOfLines={1}>
//                         {user.role_name}
//                       </Text>
//                     </View>
//                   </View>
//                 </>
//               )}
//             </View>
//           )}

//           {/* STEPS */}
//           <View style={styles.stepsCard}>
//             <Text style={styles.stepsTitle}>WHAT'S NEXT</Text>

//             <View style={styles.stepRow}>
//               <View style={[styles.stepIcon, { backgroundColor: C.greenSoft }]}>
//                 <Feather name="check" size={13} color={C.green} />
//               </View>
//               <View style={{ flex: 1 }}>
//                 <Text style={styles.stepTitle}>Registration Complete</Text>
//                 <Text style={styles.stepSub}>
//                   Your account has been created successfully
//                 </Text>
//               </View>
//             </View>

//             <View style={styles.stepConnector} />

//             <View style={styles.stepRow}>
//               <View style={[styles.stepIcon, { backgroundColor: C.amberSoft }]}>
//                 <Feather name="clock" size={13} color={C.amber} />
//               </View>
//               <View style={{ flex: 1 }}>
//                 <Text style={styles.stepTitle}>Admin Review</Text>
//                 <Text style={styles.stepSub}>
//                   Our team is verifying your details (usually 24-48 hrs)
//                 </Text>
//               </View>
//             </View>

//             <View style={styles.stepConnector} />

//             <View style={styles.stepRow}>
//               <View
//                 style={[
//                   styles.stepIcon,
//                   { backgroundColor: C.navySoft, opacity: 0.5 },
//                 ]}
//               >
//                 <Feather name="unlock" size={13} color={C.navyMid} />
//               </View>
//               <View style={{ flex: 1 }}>
//                 <Text style={[styles.stepTitle, { color: C.textMuted }]}>
//                   Full Access Unlocked
//                 </Text>
//                 <Text style={styles.stepSub}>
//                   Chat, connect & subscribe once verified
//                 </Text>
//               </View>
//             </View>
//           </View>

//           {/* DOCUMENTS STATUS */}
//           {!docsLoading && totalDocs > 0 && (
//             <View style={styles.docsCard}>
//               <View style={styles.docsHeader}>
//                 <Feather name="file-text" size={14} color={C.navyMid} />
//                 <Text style={styles.docsTitle}>YOUR DOCUMENTS</Text>
//               </View>
//               <View style={styles.docsStatsRow}>
//                 <View style={styles.docsStat}>
//                   <Text style={styles.docsStatValue}>{totalDocs}</Text>
//                   <Text style={styles.docsStatLabel}>TOTAL</Text>
//                 </View>
//                 <View style={styles.docsStatDivider} />
//                 <View style={styles.docsStat}>
//                   <Text style={[styles.docsStatValue, { color: C.green }]}>
//                     {approvedDocs}
//                   </Text>
//                   <Text style={styles.docsStatLabel}>VERIFIED</Text>
//                 </View>
//                 <View style={styles.docsStatDivider} />
//                 <View style={styles.docsStat}>
//                   <Text style={[styles.docsStatValue, { color: C.amber }]}>
//                     {pendingDocs}
//                   </Text>
//                   <Text style={styles.docsStatLabel}>PENDING</Text>
//                 </View>
//               </View>
//             </View>
//           )}

//           {/* ACTIONS */}
//           <View style={styles.actions}>
//             <TouchableOpacity
//               style={styles.primaryBtn}
//               onPress={handleCheckStatus}
//               disabled={checking}
//               activeOpacity={0.85}
//             >
//               <LinearGradient
//                 colors={[C.navy, C.navyMid, C.navyEnd]}
//                 style={styles.primaryBtnGradient}
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 1, y: 0 }}
//               >
//                 {checking ? (
//                   <ActivityIndicator color="#fff" size="small" />
//                 ) : (
//                   <>
//                     <Feather name="refresh-cw" size={15} color="#fff" />
//                     <Text style={styles.primaryBtnText}>CHECK STATUS</Text>
//                   </>
//                 )}
//               </LinearGradient>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.secondaryBtn}
//               onPress={handleUploadDocs}
//               activeOpacity={0.85}
//             >
//               <Feather name="upload" size={15} color={C.navyMid} />
//               <Text style={styles.secondaryBtnText}>UPLOAD DOCUMENTS</Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.secondaryBtn}
//               onPress={handleContactSupport}
//               activeOpacity={0.85}
//             >
//               <Feather name="headphones" size={15} color={C.navyMid} />
//               <Text style={styles.secondaryBtnText}>CONTACT SUPPORT</Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.logoutBtn}
//               onPress={handleLogout}
//               activeOpacity={0.85}
//             >
//               <Feather name="log-out" size={15} color={C.red} />
//               <Text style={styles.logoutBtnText}>LOGOUT</Text>
//             </TouchableOpacity>
//           </View>

//           <Text style={styles.footNote}>
//             You'll be notified once your account is approved.
//           </Text>
//         </Animated.View>
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: C.bg },
//   scrollContent: {
//     flexGrow: 1,
//     paddingHorizontal: 22,
//   },

//   iconSection: {
//     alignItems: 'center',
//     marginBottom: 24,
//     position: 'relative',
//   },
//   ringOuter: {
//     position: 'absolute',
//     top: -20,
//     width: 180,
//     height: 180,
//     borderRadius: 90,
//     borderWidth: 1.5,
//     borderColor: C.gold + '60',
//     borderStyle: 'dashed',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   ringDot1: {
//     position: 'absolute',
//     top: -3,
//     width: 7,
//     height: 7,
//     borderRadius: 4,
//     backgroundColor: C.gold,
//   },
//   ringDot2: {
//     position: 'absolute',
//     bottom: -3,
//     width: 6,
//     height: 6,
//     borderRadius: 3,
//     backgroundColor: C.gold,
//   },
//   ringDot3: {
//     position: 'absolute',
//     right: -3,
//     width: 5,
//     height: 5,
//     borderRadius: 3,
//     backgroundColor: C.gold,
//   },

//   iconCircle: {
//     width: 118,
//     height: 118,
//     borderRadius: 59,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 3,
//     borderColor: C.white,
//     shadowColor: C.navy,
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.2,
//     shadowRadius: 14,
//     elevation: 6,
//   },

//   statusPill: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 7,
//     paddingHorizontal: 14,
//     paddingVertical: 7,
//     borderRadius: 20,
//     marginTop: 16,
//     borderWidth: 1.5,
//     borderColor: C.goldBorder,
//   },
//   statusDot: {
//     width: 7,
//     height: 7,
//     borderRadius: 4,
//   },
//   statusPillText: {
//     fontSize: 10.5,
//     fontWeight: '900',
//     letterSpacing: 1.2,
//   },

//   title: {
//     fontSize: 24,
//     fontWeight: '900',
//     color: C.textDark,
//     textAlign: 'center',
//     letterSpacing: -0.5,
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontSize: 13,
//     color: C.textSec,
//     textAlign: 'center',
//     lineHeight: 19,
//     fontWeight: '500',
//     marginBottom: 28,
//     paddingHorizontal: 10,
//   },

//   userCard: {
//     backgroundColor: C.white,
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: C.border,
//     padding: 16,
//     marginBottom: 18,
//     shadowColor: C.navy,
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.06,
//     shadowRadius: 8,
//     elevation: 2,
//   },
//   userRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   userIconBox: {
//     width: 36,
//     height: 36,
//     borderRadius: 10,
//     backgroundColor: C.navySoft,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   userLabel: {
//     fontSize: 9,
//     color: C.textMuted,
//     fontWeight: '800',
//     letterSpacing: 1.2,
//     marginBottom: 2,
//   },
//   userValue: {
//     fontSize: 13.5,
//     color: C.textDark,
//     fontWeight: '800',
//     letterSpacing: -0.1,
//   },
//   userDivider: {
//     height: 1,
//     backgroundColor: C.border,
//     marginVertical: 10,
//     marginLeft: 48,
//   },

//   stepsCard: {
//     backgroundColor: C.white,
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: C.border,
//     padding: 16,
//     marginBottom: 18,
//     shadowColor: C.navy,
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.06,
//     shadowRadius: 8,
//     elevation: 2,
//   },
//   stepsTitle: {
//     fontSize: 10,
//     color: C.navyMid,
//     fontWeight: '900',
//     letterSpacing: 1.5,
//     marginBottom: 14,
//   },
//   stepRow: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     gap: 12,
//   },
//   stepIcon: {
//     width: 26,
//     height: 26,
//     borderRadius: 13,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginTop: 1,
//   },
//   stepTitle: {
//     fontSize: 13,
//     color: C.textDark,
//     fontWeight: '800',
//     marginBottom: 2,
//   },
//   stepSub: {
//     fontSize: 11,
//     color: C.textSec,
//     fontWeight: '500',
//     lineHeight: 15,
//   },
//   stepConnector: {
//     width: 2,
//     height: 16,
//     backgroundColor: C.border,
//     marginLeft: 12,
//     marginVertical: 4,
//   },

//   docsCard: {
//     backgroundColor: C.white,
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: C.border,
//     padding: 16,
//     marginBottom: 20,
//   },
//   docsHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     marginBottom: 12,
//   },
//   docsTitle: {
//     fontSize: 10.5,
//     color: C.navyMid,
//     fontWeight: '900',
//     letterSpacing: 1.3,
//   },
//   docsStatsRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   docsStat: {
//     flex: 1,
//     alignItems: 'center',
//     gap: 3,
//   },
//   docsStatValue: {
//     fontSize: 20,
//     fontWeight: '900',
//     color: C.textDark,
//     letterSpacing: -0.5,
//   },
//   docsStatLabel: {
//     fontSize: 8.5,
//     color: C.textMuted,
//     fontWeight: '800',
//     letterSpacing: 1,
//   },
//   docsStatDivider: {
//     width: 1,
//     height: 32,
//     backgroundColor: C.border,
//   },

//   actions: { gap: 10, marginTop: 4 },
//   primaryBtn: {
//     borderRadius: 14,
//     overflow: 'hidden',
//     shadowColor: C.navy,
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.28,
//     shadowRadius: 12,
//     elevation: 6,
//   },
//   primaryBtnGradient: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 9,
//     height: 54,
//     borderRadius: 14,
//   },
//   primaryBtnText: {
//     color: '#fff',
//     fontSize: 12.5,
//     fontWeight: '900',
//     letterSpacing: 1.4,
//   },
//   secondaryBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 9,
//     height: 50,
//     borderRadius: 14,
//     backgroundColor: C.white,
//     borderWidth: 1.5,
//     borderColor: C.border,
//   },
//   secondaryBtnText: {
//     fontSize: 12,
//     color: C.navyMid,
//     fontWeight: '900',
//     letterSpacing: 1.2,
//   },
//   logoutBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 9,
//     height: 50,
//     borderRadius: 14,
//     backgroundColor: C.redSoft,
//     borderWidth: 1.5,
//     borderColor: C.red + '40',
//     marginTop: 4,
//   },
//   logoutBtnText: {
//     fontSize: 12,
//     color: C.red,
//     fontWeight: '900',
//     letterSpacing: 1.2,
//   },

//   footNote: {
//     fontSize: 11,
//     color: C.textMuted,
//     fontWeight: '500',
//     textAlign: 'center',
//     marginTop: 24,
//     fontStyle: 'italic',
//     paddingHorizontal: 20,
//     lineHeight: 16,
//   },
// });
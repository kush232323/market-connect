// // components/Announcement.js — PREMIUM SHARE BAZAAR (Default Icon Fallback)
// import React, { useEffect, useRef, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Animated,
//   TouchableOpacity,
//   Easing,
//   ActivityIndicator,
//   Dimensions,
// } from 'react-native';
// import { MaterialCommunityIcons } from '@expo/vector-icons';
// import { LinearGradient } from 'expo-linear-gradient';
// import { useNavigation } from '@react-navigation/native';
// import { useAuth } from '../context/AuthContext';

// const { width: SCREEN_W } = Dimensions.get('window');

// const C = {
//   navy: '#003366',
//   navyDark: '#001F3F',
//   navyMid: '#0B4F8A',
//   gold: '#C8A951',
//   goldBright: '#FFD700',
//   goldSoft: '#F4D77E',
//   white: '#FFFFFF',
//   bg: '#F0F2F5',
// };

// // ═══════════════════════════════════════════════════════════
// // ✅ DEFAULT ICON (Agar type match nahi ho toh yeh use hoga)
// // ═══════════════════════════════════════════════════════════
// const DEFAULT_ICON = 'bullhorn-variant';
// const DEFAULT_LABEL = 'UPDATE';
// const DEFAULT_COLOR = '#FBBF24';

// const TYPE_CONFIG = {
//   bull: { icon: 'trending-up', label: 'BULLISH', color: '#4ADE80' },
//   bear: { icon: 'trending-down', label: 'BEARISH', color: '#F87171' },
//   alert: { icon: 'alert-circle', label: 'ALERT', color: '#FBBF24' },
//   tip: { icon: 'lightbulb-on', label: 'TIP', color: '#60A5FA' },
//   ipo: { icon: 'rocket-launch', label: 'IPO', color: '#C4B5FD' },
//   earnings: { icon: 'chart-bar', label: 'RESULTS', color: '#FCD34D' },
//   '1': { icon: 'trending-up', label: 'BULLISH', color: '#4ADE80' },
//   '2': { icon: 'trending-down', label: 'BEARISH', color: '#F87171' },
//   '3': { icon: 'alert-circle', label: 'ALERT', color: '#FBBF24' },
//   '4': { icon: 'lightbulb-on', label: 'TIP', color: '#60A5FA' },
//   '5': { icon: 'rocket-launch', label: 'IPO', color: '#C4B5FD' },
//   '6': { icon: 'chart-bar', label: 'RESULTS', color: '#FCD34D' },
// };

// // ✅ SAFE CONFIG — Default fallback ke saath
// const getConfig = (type) => {
//   const found = TYPE_CONFIG[type];
//   if (found) return found;
//   return {
//     icon: DEFAULT_ICON,
//     label: DEFAULT_LABEL,
//     color: DEFAULT_COLOR,
//   };
// };

// // ✅ SAFE ICON NAME — MaterialCommunityIcons me exist karta hai ya nahi
// const VALID_ICONS = new Set([
//   'trending-up',
//   'trending-down',
//   'alert-circle',
//   'lightbulb-on',
//   'rocket-launch',
//   'chart-bar',
//   'bullhorn-variant',
//   'bullhorn-outline',
//   'information-outline',
//   'bell-outline',
//   'newspaper-variant-outline',
// ]);

// const getSafeIcon = (iconName) => {
//   if (!iconName) return DEFAULT_ICON;
//   if (VALID_ICONS.has(iconName)) return iconName;
//   return DEFAULT_ICON;
// };

// export default function Announcement({
//   title = 'MARKET UPDATES',
//   data = null,
//   onPress,
//   autoPlay = true,
//   interval = 4500,
// }) {
//   const { getAnnouncements } = useAuth();
//   const navigation = useNavigation();

//   const [announcements, setAnnouncements] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [index, setIndex] = useState(0);

//   const fadeAnim = useRef(new Animated.Value(1)).current;
//   const slideAnim = useRef(new Animated.Value(0)).current;
//   const glowAnim = useRef(new Animated.Value(0.4)).current;
//   const pulseAnim = useRef(new Animated.Value(1)).current;
//   const timerRef = useRef(null);

//   // ═══════════════════════════════════════════
//   // FETCH
//   // ═══════════════════════════════════════════
//   useEffect(() => {
//     let cancelled = false;

//     if (data && Array.isArray(data)) {
//       setAnnouncements(data);
//       setLoading(false);
//       setIndex(0);
//       return;
//     }

//     (async () => {
//       setLoading(true);
//       try {
//         const result = await getAnnouncements();
//         if (!cancelled) {
//           setAnnouncements(result.success ? result.announcements : []);
//           setIndex(0);
//         }
//       } catch (e) {
//         console.log('❌ Announcement fetch error:', e);
//         if (!cancelled) setAnnouncements([]);
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [data]);

//   // ═══════════════════════════════════════════
//   // LIVE DOT GLOW
//   // ═══════════════════════════════════════════
//   useEffect(() => {
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(glowAnim, {
//           toValue: 1,
//           duration: 800,
//           useNativeDriver: true,
//         }),
//         Animated.timing(glowAnim, {
//           toValue: 0.4,
//           duration: 800,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();

//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulseAnim, {
//           toValue: 1.15,
//           duration: 900,
//           useNativeDriver: true,
//         }),
//         Animated.timing(pulseAnim, {
//           toValue: 1,
//           duration: 900,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   }, []);

//   // ═══════════════════════════════════════════
//   // AUTO ROTATE
//   // ═══════════════════════════════════════════
//   useEffect(() => {
//     if (!autoPlay || announcements.length <= 1) return;

//     timerRef.current = setInterval(() => {
//       Animated.parallel([
//         Animated.timing(fadeAnim, {
//           toValue: 0,
//           duration: 250,
//           useNativeDriver: true,
//         }),
//         Animated.timing(slideAnim, {
//           toValue: -25,
//           duration: 250,
//           useNativeDriver: true,
//         }),
//       ]).start(() => {
//         setIndex((prev) => (prev + 1) % announcements.length);
//         slideAnim.setValue(25);

//         Animated.parallel([
//           Animated.timing(fadeAnim, {
//             toValue: 1,
//             duration: 300,
//             easing: Easing.out(Easing.ease),
//             useNativeDriver: true,
//           }),
//           Animated.timing(slideAnim, {
//             toValue: 0,
//             duration: 300,
//             easing: Easing.out(Easing.ease),
//             useNativeDriver: true,
//           }),
//         ]).start();
//       });
//     }, interval);

//     return () => {
//       if (timerRef.current) clearInterval(timerRef.current);
//     };
//   }, [autoPlay, interval, announcements.length]);

//   const current = announcements[index];

//   // ✅ SAFE CONFIG + SAFE ICON
//   const config = getConfig(current?.type);
//   const safeIcon = getSafeIcon(config.icon);

//   const handlePress = () => {
//     if (onPress) {
//       onPress(current);
//     } else {
//       try {
//         navigation.navigate('AnnouncementScreen');
//       } catch (e) {
//         console.log('❌ Navigation error:', e.message);
//       }
//     }
//   };

//   const isEmpty = !loading && announcements.length === 0;

//   return (
//     <View style={styles.container}>
//       {/* ═══ TITLE BAR ═══ */}
//       <View style={styles.titleBar}>
//         <View style={styles.titleLeft}>
//           <LinearGradient
//             colors={['#FFD700', '#C8A951', '#8B6914']}
//             start={{ x: 0, y: 0 }}
//             end={{ x: 1, y: 1 }}
//             style={styles.titleIconWrap}
//           >
//             <MaterialCommunityIcons
//               name="bullhorn-variant"
//               size={16}
//               color={C.navyDark}
//             />
//           </LinearGradient>
//           <View>
//             <Text style={styles.titleText}>{title}</Text>
//           </View>
//         </View>

//         <View style={styles.livePill}>
//           <Animated.View style={[styles.liveDotPulse, { opacity: glowAnim }]} />
//           <View style={styles.liveDotSolid} />
//           <Text style={styles.liveText}>LIVE</Text>
//         </View>
//       </View>

//       {/* ═══ MAIN TICKER CARD ═══ */}
//       <TouchableOpacity
//         activeOpacity={0.85}
//         onPress={handlePress}
//         style={styles.tickerWrap}
//       >
//         <LinearGradient
//           colors={['#001F3F', '#003366', '#001F3F']}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={StyleSheet.absoluteFillObject}
//         />

//         <View style={styles.cornerGlow1} />
//         <View style={styles.cornerGlow2} />

//         <View style={styles.tickerRow}>
//           <Animated.View
//             style={[
//               styles.iconCircleOuter,
//               { transform: [{ scale: loading || isEmpty ? 1 : pulseAnim }] },
//             ]}
//           >
//             <LinearGradient
//               colors={['#FFD700', '#C8A951', '#8B6914']}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={styles.iconCircleInner}
//             >
//               {loading ? (
//                 <ActivityIndicator size="small" color={C.navyDark} />
//               ) : isEmpty ? (
//                 <MaterialCommunityIcons
//                   name="bullhorn-outline"
//                   size={20}
//                   color={C.navyDark}
//                 />
//               ) : (
//                 <MaterialCommunityIcons
//                   name={safeIcon}
//                   size={20}
//                   color={C.navyDark}
//                 />
//               )}
//             </LinearGradient>
//           </Animated.View>

//           <View style={styles.divider} />

//           <View style={styles.tickerContent}>
//             {loading ? (
//               <Text style={styles.loadingText}>Loading announcements...</Text>
//             ) : isEmpty ? (
//               <Text style={styles.emptyText}>No announcements available</Text>
//             ) : (
//               <>
//                 <View style={styles.tickerMetaRow}>
//                   <View
//                     style={[
//                       styles.typeChip,
//                       { backgroundColor: config.color + '30' },
//                     ]}
//                   >
//                     <View
//                       style={[
//                         styles.typeChipDot,
//                         { backgroundColor: config.color },
//                       ]}
//                     />
//                     <Text
//                       style={[styles.typeChipText, { color: config.color }]}
//                     >
//                       {config.label}
//                     </Text>
//                   </View>
//                   <Text style={styles.tickerMetaTime}>
//                     {new Date().toLocaleTimeString([], {
//                       hour: '2-digit',
//                       minute: '2-digit',
//                     })}
//                   </Text>
//                 </View>

//                 <Animated.Text
//                   style={[
//                     styles.tickerText,
//                     {
//                       opacity: fadeAnim,
//                       transform: [{ translateX: slideAnim }],
//                     },
//                   ]}
//                   numberOfLines={2}
//                 >
//                   {current?.text}
//                 </Animated.Text>
//               </>
//             )}
//           </View>

//           {!loading && !isEmpty && (
//             <View style={styles.arrowWrap}>
//               <MaterialCommunityIcons
//                 name="chevron-right"
//                 size={22}
//                 color={C.goldBright}
//               />
//             </View>
//           )}
//         </View>

//         {!loading && !isEmpty && announcements.length > 1 && (
//           <View style={styles.progressTrack}>
//             <LinearGradient
//               colors={['#8B6914', '#FFD700', '#C8A951']}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 0 }}
//               style={[
//                 styles.progressBar,
//                 { width: `${((index + 1) / announcements.length) * 100}%` },
//               ]}
//             />
//           </View>
//         )}
//       </TouchableOpacity>

//       {/* ═══ DOT INDICATORS ═══ */}
//       {!loading && !isEmpty && announcements.length > 1 && (
//         <View style={styles.dotsRow}>
//           {announcements.map((_, i) => (
//             <TouchableOpacity
//               key={i}
//               onPress={() => setIndex(i)}
//               activeOpacity={0.7}
//             >
//               <View
//                 style={[
//                   styles.dot,
//                   i === index ? styles.dotActive : styles.dotInactive,
//                 ]}
//               />
//             </TouchableOpacity>
//           ))}
//         </View>
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     marginVertical: 4,
//   },

//   // TITLE BAR
//   titleBar: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 12,
//     paddingHorizontal: 4,
//   },
//   titleLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//     flex: 1,
//   },
//   titleIconWrap: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#FFD700',
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.5,
//     shadowRadius: 6,
//     elevation: 5,
//   },
//   titleText: {
//     fontSize: 13,
//     color: C.navy,
//     fontWeight: '900',
//     letterSpacing: 1.6,
//   },
//   titleSub: {
//     fontSize: 10,
//     color: '#8B9AAB',
//     fontWeight: '600',
//     letterSpacing: 0.3,
//     marginTop: 2,
//   },
//   livePill: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//     backgroundColor: '#FEE2E2',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 5,
//     borderWidth: 1,
//     borderColor: '#FECACA',
//     position: 'relative',
//   },
//   liveDotPulse: {
//     position: 'absolute',
//     left: 10,
//     width: 10,
//     height: 10,
//     borderRadius: 5,
//     backgroundColor: '#EF4444',
//   },
//   liveDotSolid: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     backgroundColor: '#EF4444',
//     borderWidth: 1.5,
//     borderColor: C.white,
//   },
//   liveText: {
//     fontSize: 10,
//     color: '#B91C1C',
//     fontWeight: '900',
//     letterSpacing: 1.2,
//   },

//   // MAIN TICKER
//   tickerWrap: {
//     borderRadius: 10,
//     paddingHorizontal: 14,
//     paddingVertical: 14,
//     minHeight: 92,
//     overflow: 'hidden',
//     shadowColor: C.navyDark,
//     shadowOffset: { width: 0, height: 5 },
//     shadowOpacity: 0.35,
//     shadowRadius: 12,
//     elevation: 7,
//     position: 'relative',
//   },
//   cornerGlow1: {
//     position: 'absolute',
//     top: -30,
//     right: -30,
//     width: 100,
//     height: 100,
//     borderRadius: 50,
//     backgroundColor: 'rgba(255,215,0,0.08)',
//   },
//   cornerGlow2: {
//     position: 'absolute',
//     bottom: -40,
//     left: -40,
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     backgroundColor: 'rgba(255,215,0,0.05)',
//   },
//   tickerRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   iconCircleOuter: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     padding: 2,
//     backgroundColor: 'rgba(255,215,0,0.25)',
//     borderWidth: 1,
//     borderColor: 'rgba(255,215,0,0.4)',
//   },
//   iconCircleInner: {
//     flex: 1,
//     borderRadius: 22,
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#FFD700',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.6,
//     shadowRadius: 6,
//     elevation: 4,
//   },
//   divider: {
//     width: 1.5,
//     height: 44,
//     backgroundColor: 'rgba(200,169,81,0.35)',
//     borderRadius: 1,
//   },
//   tickerContent: {
//     flex: 1,
//     justifyContent: 'center',
//     minHeight: 44,
//   },
//   tickerMetaRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 7,
//   },
//   tickerMetaTime: {
//     fontSize: 9.5,
//     color: 'rgba(255,215,0,0.55)',
//     fontWeight: '700',
//     letterSpacing: 0.5,
//   },
//   typeChip: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 5,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 4,
//   },
//   typeChipDot: {
//     width: 5,
//     height: 5,
//     borderRadius: 3,
//   },
//   typeChipText: {
//     fontSize: 9.5,
//     fontWeight: '900',
//     letterSpacing: 1.1,
//   },
//   tickerText: {
//     fontSize: 13.5,
//     color: C.goldBright,
//     fontWeight: '700',
//     letterSpacing: 0.2,
//     lineHeight: 19,
//   },
//   loadingText: {
//     fontSize: 13,
//     color: 'rgba(255,215,0,0.6)',
//     fontWeight: '600',
//     fontStyle: 'italic',
//   },
//   emptyText: {
//     fontSize: 13,
//     color: 'rgba(255,215,0,0.45)',
//     fontWeight: '600',
//     fontStyle: 'italic',
//   },
//   arrowWrap: {
//     width: 34,
//     height: 34,
//     borderRadius: 17,
//     backgroundColor: 'rgba(200,169,81,0.18)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: 'rgba(200,169,81,0.35)',
//   },
//   progressTrack: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     height: 3,
//     backgroundColor: 'rgba(200,169,81,0.15)',
//     overflow: 'hidden',
//   },
//   progressBar: {
//     height: '100%',
//   },
//   dotsRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 6,
//     marginTop: 12,
//   },
//   dot: {
//     borderRadius: 3,
//   },
//   dotActive: {
//     width: 20,
//     height: 6,
//     backgroundColor: C.gold,
//   },
//   dotInactive: {
//     width: 6,
//     height: 6,
//     backgroundColor: '#CBD5E1',
//   },
// });
// // screens/SplashScreen.js — WHITE BACKGROUND + ONLY ICON (3 sec)
// import React, { useEffect, useRef } from 'react';
// import {
//   View,
//   Image,
//   StyleSheet,
//   StatusBar,
//   Animated,
// } from 'react-native';

// const SplashScreen = ({ navigation, onFinish }) => {
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(0.9)).current;

//   useEffect(() => {
//     // Entrance animation
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 800,
//         useNativeDriver: true,
//       }),
//       Animated.spring(scaleAnim, {
//         toValue: 1,
//         tension: 20,
//         friction: 6,
//         useNativeDriver: true,
//       }),
//     ]).start();

//     // ⏱️ 3 seconds tak splash dikhao, phir finish
//     const timer = setTimeout(() => {
//       if (onFinish) {
//         onFinish();
//       } else if (navigation) {
//         navigation.replace('Login');
//       }
//     }, 3000); // ✅ exactly 3 seconds

//     return () => clearTimeout(timer);
//   }, [fadeAnim, scaleAnim, navigation, onFinish]);

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

//       <Animated.View
//         style={[
//           styles.iconWrap,
//           {
//             opacity: fadeAnim,
//             transform: [{ scale: scaleAnim }],
//           },
//         ]}
//       >
//         <Image
//           source={require('../assets/icon.png')}
//           style={styles.icon}
//           resizeMode="contain"
//         />
//       </Animated.View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   iconWrap: {
//     width: 160,
//     height: 160,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   icon: {
//     width: 200,
//     height: 200,
//   },
// });

// export default SplashScreen;
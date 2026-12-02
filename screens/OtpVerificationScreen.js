// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TextInput,
//   TouchableOpacity,
//   Alert,
// } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient';
// import Button from '../components/Button';

// export default function OtpVerificationScreen({ route, navigation }) {
//   const { phoneNumber } = route.params;
//   const [otp, setOtp] = useState(['', '', '', '', '', '']);
//   const [timer, setTimer] = useState(30);
//   const [isLoading, setIsLoading] = useState(false);
//   const inputs = useRef([]);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       setTimer((prev) => {
//         if (prev <= 1) {
//           clearInterval(interval);
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);
//     return () => clearInterval(interval);
//   }, []);

//   const handleVerifyOTP = async () => {
//     const otpString = otp.join('');
//     if (otpString.length !== 6) {
//       Alert.alert('Error', 'Please enter the complete OTP');
//       return;
//     }

//     setIsLoading(true);
//     setTimeout(() => {
//       setIsLoading(false);
//       navigation.replace('RoleSelection');
//     }, 1000);
//   };

//   const handleResendOTP = () => {
//     setTimer(30);
//     Alert.alert('Success', 'OTP resent successfully');
//   };

//   const handleOtpChange = (text, index) => {
//     const newOtp = [...otp];
//     newOtp[index] = text;
//     setOtp(newOtp);

//     if (text && index < 5) {
//       inputs.current[index + 1].focus();
//     }
//   };

//   return (
//     <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
//       <View style={styles.content}>
//         <Text style={styles.title}>Market Connect</Text>
//         <Text style={styles.subtitle}>Enter OTP</Text>
//         <Text style={styles.phoneText}>
//           We have sent OTP to {phoneNumber}
//         </Text>

//         <View style={styles.otpContainer}>
//           {otp.map((digit, index) => (
//             <TextInput
//               key={index}
//               ref={(ref) => (inputs.current[index] = ref)}
//               style={styles.otpInput}
//               value={digit}
//               onChangeText={(text) => handleOtpChange(text, index)}
//               keyboardType="number-pad"
//               maxLength={1}
//               placeholder="-"
//               placeholderTextColor="rgba(255,255,255,0.5)"
//             />
//           ))}
//         </View>

//         <Button
//           title="Verify OTP"
//           onPress={handleVerifyOTP}
//           loading={isLoading}
//           gradient
//           style={styles.button}
//         />

//         <TouchableOpacity
//           onPress={handleResendOTP}
//           disabled={timer > 0}
//           style={styles.resendContainer}
//         >
//           <Text style={[styles.resendText, timer > 0 && styles.disabledText]}>
//             {timer > 0 ? `Resend OTP in 00:${timer.toString().padStart(2, '0')}` : 'Resend OTP'}
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </LinearGradient>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   content: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingHorizontal: 24,
//   },
//   title: {
//     fontSize: 32,
//     fontWeight: 'bold',
//     color: '#fff',
//     marginBottom: 40,
//   },
//   subtitle: {
//     fontSize: 24,
//     fontWeight: '600',
//     color: '#fff',
//     marginBottom: 10,
//   },
//   phoneText: {
//     fontSize: 14,
//     color: 'rgba(255,255,255,0.9)',
//     marginBottom: 30,
//   },
//   otpContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     width: '100%',
//     marginBottom: 30,
//   },
//   otpInput: {
//     width: 50,
//     height: 50,
//     backgroundColor: 'rgba(255,255,255,0.2)',
//     borderRadius: 10,
//     textAlign: 'center',
//     fontSize: 24,
//     color: '#fff',
//   },
//   button: {
//     width: '100%',
//     marginBottom: 20,
//   },
//   resendContainer: {
//     padding: 10,
//   },
//   resendText: {
//     color: '#fff',
//     fontSize: 14,
//   },
//   disabledText: {
//     opacity: 0.5,
//   },
// });
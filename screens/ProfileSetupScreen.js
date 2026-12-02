// // screens/ProfileSetupScreen.js — PROFILE PHOTO (single) + GALLERY (multi)
// // ✅ profile_photo = single avatar (users.profile_photo) — edit/delete
// // ✅ gallery_photo = multi media (user_gallery) — add/delete only
// // 🔍 DEBUG VERSION — har image source console mein log hota hai
// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   TextInput,
//   Image,
//   Alert,
//   ActivityIndicator,
//   useWindowDimensions,
//   Animated,
//   Easing,
//   Platform,
//   Modal,
//   FlatList,
// } from 'react-native';
// import * as ImagePicker from 'expo-image-picker';
// import * as Haptics from 'expo-haptics';
// import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
// import { LinearGradient } from 'expo-linear-gradient';
// import { useAuth } from '../context/AuthContext';
// import { buildImageUrl } from '../config/api';

// const C = {
//   navy: '#0A2540',
//   navyDark: '#001F3F',
//   navyDeep: '#0F172A',
//   gold: '#C8A951',
//   goldBright: '#FFD97A',
//   blue: '#2563EB',
//   blueSoft: '#EFF6FF',
//   green: '#10B981',
//   orange: '#F97316',
//   purple: '#6D28D9',
//   red: '#DC2626',
//   bg: '#F1F5F9',
//   white: '#FFFFFF',
//   surfaceAlt: '#F8FAFC',
//   border: '#E2E8F0',
//   borderLight: '#F1F5F9',
//   textDark: '#1E293B',
//   textMuted: '#64748B',
//   textLight: '#94A3B8',
// };

// // 🔍 DEBUG: ek hi jagah se logging
// const DBG = (tag, ...args) => {
//   console.log(`🔍 [PROFILE-DEBUG][${tag}]`, ...args);
// };

// const haptic = (style = 'light') => {
//   if (Platform.OS === 'ios') {
//     Haptics.impactAsync(
//       style === 'heavy'
//         ? Haptics.ImpactFeedbackStyle.Heavy
//         : style === 'medium'
//         ? Haptics.ImpactFeedbackStyle.Medium
//         : Haptics.ImpactFeedbackStyle.Light
//     ).catch(() => {});
//   }
// };

// const safeValue = (v) => (v === null || v === undefined ? '' : String(v));

// const SectionNumber = ({ num }) => (
//   <View style={styles.sectionNum}>
//     <Text style={styles.sectionNumText}>{num}</Text>
//   </View>
// );

// const PreviewCard = ({
//   user,
//   primaryPhoto,
//   about,
//   services,
//   experience,
//   cityName,
//   stateName,
//   districtName,
// }) => {
//   const previewTags = services
//     ? services.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4)
//     : [];

//   const totalServices = services
//     ? services.split(',').filter((s) => s.trim()).length
//     : 0;

//   const locationText =
//     [cityName, districtName, stateName].filter(Boolean).join(', ') || null;

//   // 🔍 DEBUG: preview avatar URL
//   DBG('PREVIEW', 'primaryPhoto =', primaryPhoto);

//   return (
//     <View style={styles.previewCard}>
//       <LinearGradient colors={[C.navyDeep, C.navy]} style={styles.previewHeader}>
//         <MaterialCommunityIcons name="account-check" size={16} color={C.gold} />
//         <Text style={styles.previewHeaderText}>HOW YOUR PROFILE WILL APPEAR</Text>
//       </LinearGradient>

//       <View style={styles.previewBody}>
//         <View style={styles.previewAvatarRow}>
//           <View style={styles.previewAvatarWrap}>
//             {primaryPhoto ? (
//               <Image
//                 source={{ uri: primaryPhoto }}
//                 style={styles.previewAvatar}
//                 onError={(e) =>
//                   DBG('PREVIEW-IMG-ERR', primaryPhoto, e?.nativeEvent)
//                 }
//                 onLoad={() => DBG('PREVIEW-IMG-OK', primaryPhoto)}
//               />
//             ) : (
//               <MaterialCommunityIcons name="account" size={32} color={C.textLight} />
//             )}
//           </View>
//           <View style={{ flex: 1 }}>
//             <View style={styles.previewNameRow}>
//               <Text style={styles.previewName} numberOfLines={1}>
//                 {user?.name || 'Your Name'}
//               </Text>
//               <MaterialCommunityIcons name="check-decagram" size={16} color={C.blue} />
//             </View>
//             {user?.role_name ? (
//               <Text style={styles.previewRole}>{user.role_name}</Text>
//             ) : null}
//             {locationText ? (
//               <View style={styles.previewLocationRow}>
//                 <Feather name="map-pin" size={10} color={C.textMuted} />
//                 <Text style={styles.previewLocation} numberOfLines={1}>
//                   {locationText}
//                 </Text>
//               </View>
//             ) : null}
//           </View>
//         </View>

//         {about ? (
//           <Text style={styles.previewAbout} numberOfLines={3}>
//             {about}
//           </Text>
//         ) : null}

//         {previewTags.length > 0 ? (
//           <View style={styles.previewTagsRow}>
//             {previewTags.map((tag, i) => (
//               <View key={i} style={[styles.previewTag, { backgroundColor: C.blue }]}>
//                 <Text style={styles.previewTagText}>{tag}</Text>
//               </View>
//             ))}
//             {totalServices > 4 ? (
//               <View style={[styles.previewTag, { backgroundColor: C.textMuted }]}>
//                 <Text style={styles.previewTagText}>+{totalServices - 4}</Text>
//               </View>
//             ) : null}
//           </View>
//         ) : null}

//         {experience ? (
//           <View style={styles.previewStats}>
//             <View style={styles.previewStatItem}>
//               <MaterialCommunityIcons name="briefcase" size={14} color={C.gold} />
//               <View>
//                 <Text style={styles.previewStatLabel}>Experience</Text>
//                 <Text style={styles.previewStatValue}>{experience}</Text>
//               </View>
//             </View>
//           </View>
//         ) : null}
//       </View>
//     </View>
//   );
// };

// const DropdownField = ({
//   label,
//   placeholder,
//   value,
//   valueLabel,
//   options,
//   onSelect,
//   icon,
//   loading,
//   disabled,
// }) => {
//   const [open, setOpen] = useState(false);

//   return (
//     <View style={styles.fieldGroup}>
//       <Text style={styles.label}>{label}</Text>

//       <TouchableOpacity
//         style={[styles.inputWrap, disabled && { opacity: 0.5 }]}
//         onPress={() => {
//           if (disabled) return;
//           haptic();
//           setOpen(true);
//         }}
//         activeOpacity={0.7}
//         disabled={disabled}
//       >
//         <Feather name={icon} size={15} color={C.textMuted} />
//         <Text
//           style={[
//             styles.input,
//             !valueLabel && { color: C.textLight, fontWeight: '500' },
//           ]}
//           numberOfLines={1}
//         >
//           {valueLabel || placeholder}
//         </Text>
//         {loading ? (
//           <ActivityIndicator size="small" color={C.blue} />
//         ) : (
//           <Feather name="chevron-down" size={15} color={C.textMuted} />
//         )}
//       </TouchableOpacity>

//       <Modal
//         visible={open}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setOpen(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>{label}</Text>
//               <TouchableOpacity
//                 onPress={() => {
//                   haptic();
//                   setOpen(false);
//                 }}
//               >
//                 <Feather name="x" size={20} color={C.navy} />
//               </TouchableOpacity>
//             </View>
//             {options.length === 0 ? (
//               <View style={styles.modalEmpty}>
//                 <Text style={styles.modalEmptyText}>No options available</Text>
//               </View>
//             ) : (
//               <FlatList
//                 data={options}
//                 keyExtractor={(item, idx) => String(item.value ?? idx)}
//                 renderItem={({ item }) => {
//                   const isSelected = item.value === value;
//                   return (
//                     <TouchableOpacity
//                       style={[
//                         styles.modalItem,
//                         isSelected && styles.modalItemSelected,
//                       ]}
//                       onPress={() => {
//                         haptic();
//                         onSelect(item.value, item.label);
//                         setOpen(false);
//                       }}
//                     >
//                       <Text
//                         style={[
//                           styles.modalItemText,
//                           isSelected && styles.modalItemTextSelected,
//                         ]}
//                       >
//                         {item.label}
//                       </Text>
//                       {isSelected && (
//                         <Feather name="check" size={16} color={C.blue} />
//                       )}
//                     </TouchableOpacity>
//                   );
//                 }}
//               />
//             )}
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// export default function ProfileSetupScreen({ navigation }) {
//   const insets = useSafeAreaInsets();
//   const { width } = useWindowDimensions();
//   const isTablet = width >= 900;

//   const {
//     user,
//     updateUserDetails,
//     getUserGallery,
//     uploadGalleryPhoto,
//     deleteGalleryPhoto,
//     uploadProfilePhoto,
//     deleteProfilePhoto,
//     fetchUserProfile,
//     getStates,
//     getDistricts,
//     getRegistrationTypes,
//   } = useAuth();

//   // DB FIELDS
//   const [cityName, setCityName] = useState('');
//   const [stateId, setStateId] = useState('');
//   const [stateName, setStateName] = useState('');
//   const [districtId, setDistrictId] = useState('');
//   const [districtName, setDistrictName] = useState('');
//   const [registrationTypeId, setRegistrationTypeId] = useState('');
//   const [registrationName, setRegistrationName] = useState('');
//   const [registrationLicenseNumber, setRegistrationLicenseNumber] = useState('');

//   const [registeredAddress, setRegisteredAddress] = useState('');
//   const [website, setWebsite] = useState('');
//   const [services, setServices] = useState('');
//   const [about, setAbout] = useState('');
//   const [branches, setBranches] = useState('');
//   const [registrationDetails, setRegistrationDetails] = useState('');
//   const [registrationNumber, setRegistrationNumber] = useState('');
//   const [experience, setExperience] = useState('');
//   const [avgResponseTime, setAvgResponseTime] = useState('');
//   const [declarationText, setDeclarationText] = useState('');
//   const [logo, setLogo] = useState('');

//   // MASTER DROPDOWNS
//   const [states, setStates] = useState([]);
//   const [districts, setDistricts] = useState([]);
//   const [registrationTypes, setRegistrationTypes] = useState([]);
//   const [statesLoading, setStatesLoading] = useState(false);
//   const [districtsLoading, setDistrictsLoading] = useState(false);
//   const [regTypesLoading, setRegTypesLoading] = useState(false);

//   // ✅ PROFILE PHOTO (single — users.profile_photo)
//   const [profilePhoto, setProfilePhoto] = useState(null);
//   const [profilePhotoRaw, setProfilePhotoRaw] = useState(null); // 🔍 debug ke liye raw DB value
//   const [profilePhotoLoading, setProfilePhotoLoading] = useState(false);

//   // ✅ GALLERY (multi — user_gallery)
//   const [gallery, setGallery] = useState([]);
//   const [galleryLoading, setGalleryLoading] = useState(false);
//   const [uploadingIndex, setUploadingIndex] = useState(null);

//   const [saving, setSaving] = useState(false);
//   const [focusedField, setFocusedField] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const headerAnim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     Animated.timing(headerAnim, {
//       toValue: 1,
//       duration: 500,
//       easing: Easing.out(Easing.cubic),
//       useNativeDriver: true,
//     }).start();
//   }, []);

//   const loadStates = async () => {
//     try {
//       setStatesLoading(true);
//       const res = await getStates();
//       if (res?.success && Array.isArray(res.states)) {
//         setStates(
//           res.states.map((s) => ({
//             value: String(s.state_id),
//             label: s.state_name,
//           }))
//         );
//       }
//     } catch (e) {
//       console.log('❌ States load error:', e);
//     } finally {
//       setStatesLoading(false);
//     }
//   };

//   const loadDistricts = async (sid) => {
//     if (!sid) {
//       setDistricts([]);
//       return;
//     }
//     try {
//       setDistrictsLoading(true);
//       const res = await getDistricts(sid);
//       if (res?.success && Array.isArray(res.districts)) {
//         setDistricts(
//           res.districts.map((d) => ({
//             value: String(d.district_id),
//             label: d.district_name,
//           }))
//         );
//       } else {
//         setDistricts([]);
//       }
//     } catch (e) {
//       console.log('❌ Districts load error:', e);
//       setDistricts([]);
//     } finally {
//       setDistrictsLoading(false);
//     }
//   };

//   const loadRegistrationTypes = async () => {
//     try {
//       setRegTypesLoading(true);
//       const res = await getRegistrationTypes();
//       if (res?.success && Array.isArray(res.registrationTypes)) {
//         setRegistrationTypes(
//           res.registrationTypes.map((r) => ({
//             value: r.registration_type_id,
//             label: r.registration_name,
//           }))
//         );
//       }
//     } catch (e) {
//       console.log('❌ Registration types load error:', e);
//     } finally {
//       setRegTypesLoading(false);
//     }
//   };

//   // ═══════════════════════════════════════════
//   // 🔍 LOAD DATA (with full debug)
//   // ═══════════════════════════════════════════
//   useEffect(() => {
//     const loadData = async () => {
//       DBG('LOAD-START', 'user_id =', user?.user_id);

//       if (!user?.user_id) {
//         DBG('LOAD-ABORT', 'no user_id');
//         setLoading(false);
//         return;
//       }

//       loadStates();
//       loadRegistrationTypes();

//       try {
//         setLoading(true);
//         const profileRes = await fetchUserProfile(user.user_id);
//         DBG('PROFILE-RESPONSE', JSON.stringify(profileRes, null, 2));

//         if (profileRes?.success && profileRes.user) {
//           const u = profileRes.user;

//           setCityName(safeValue(u.city_name));
//           setStateId(safeValue(u.state_id));
//           setStateName(safeValue(u.state_name));
//           setDistrictId(safeValue(u.district_id));
//           setDistrictName(safeValue(u.district_name));

//           setRegistrationTypeId(safeValue(u.registration_type_id));
//           setRegistrationName(safeValue(u.registration_name));
//           setRegistrationLicenseNumber(
//             safeValue(u.registration_license_number)
//           );

//           setRegisteredAddress(safeValue(u.registered_address));
//           setWebsite(safeValue(u.website));
//           setServices(safeValue(u.services));
//           setAbout(safeValue(u.about));
//           setBranches(safeValue(u.branches));
//           setRegistrationDetails(safeValue(u.registration_details));
//           setRegistrationNumber(safeValue(u.registration_number));
//           setExperience(safeValue(u.experience));
//           setAvgResponseTime(safeValue(u.avg_response_time));
//           setDeclarationText(safeValue(u.declaration_text));
//           setLogo(safeValue(u.logo));

//           // 🔍 PROFILE PHOTO DEBUG
//           DBG('PROFILE-PHOTO-RAW-FROM-DB', u.profile_photo);
//           setProfilePhotoRaw(u.profile_photo || null);

//           if (u.profile_photo) {
//             let fullUrl;
//             try {
//               fullUrl = buildImageUrl(u.profile_photo);
//             } catch (err) {
//               DBG('PROFILE-PHOTO-BUILD-ERR', err);
//               fullUrl = null;
//             }
//             DBG('PROFILE-PHOTO-URL', 'raw →', u.profile_photo, '| full →', fullUrl);
//             setProfilePhoto(fullUrl);
//           } else {
//             DBG('PROFILE-PHOTO', 'no photo in DB → null');
//             setProfilePhoto(null);
//           }

//           if (u.state_id) {
//             await loadDistricts(u.state_id);
//           }
//         } else {
//           DBG('PROFILE-NO-USER', profileRes);
//         }
//       } catch (e) {
//         console.log('❌ Profile load error:', e);
//         DBG('PROFILE-LOAD-ERR', e);
//       }

//       // 🔍 GALLERY DEBUG
//       setGalleryLoading(true);
//       try {
//         const res = await getUserGallery(user.user_id);
//         DBG('GALLERY-RESPONSE', JSON.stringify(res, null, 2));

//         if (res?.success) {
//           const rawPhotos = res.photos || [];
//           DBG('GALLERY-COUNT', rawPhotos.length);

//           const mapped = rawPhotos.map((p, idx) => {
//             let fullUrl = null;
//             try {
//               fullUrl = buildImageUrl(p.gallery_photo);
//             } catch (err) {
//               DBG(`GALLERY-BUILD-ERR-${idx}`, err);
//             }
//             DBG(
//               `GALLERY-ITEM-${idx}`,
//               'id =', p.user_gallery_id,
//               '| raw =', p.gallery_photo,
//               '| full =', fullUrl
//             );
//             return { ...p, gallery_photo: fullUrl };
//           });

//           setGallery(mapped);
//         } else {
//           DBG('GALLERY-FAIL', res);
//         }
//       } catch (e) {
//         console.log('❌ Gallery load error:', e);
//         DBG('GALLERY-LOAD-ERR', e);
//       } finally {
//         setGalleryLoading(false);
//       }

//       setLoading(false);
//       DBG('LOAD-DONE');
//     };

//     loadData();
//   }, [user?.user_id]);

//   // ═══════════════════════════════════════════
//   // ✅ PROFILE PHOTO — single
//   // ═══════════════════════════════════════════
//   const pickProfilePhoto = async () => {
//     haptic();
//     try {
//       const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
//       if (status !== 'granted') {
//         return Alert.alert('Permission needed', 'Gallery access required.');
//       }

//       const result = await ImagePicker.launchImageLibraryAsync({
//         mediaTypes: ImagePicker.MediaTypeOptions.Images,
//         allowsMultipleSelection: false,
//         quality: 0.85,
//         allowsEditing: true,
//         aspect: [1, 1],
//       });

//       if (result.canceled || !result.assets?.length) {
//         DBG('PROFILE-PICK-CANCELLED');
//         return;
//       }

//       const asset = result.assets[0];
//       DBG('PROFILE-PICK-ASSET', {
//         uri: asset.uri,
//         fileName: asset.fileName,
//         mimeType: asset.mimeType,
//         width: asset.width,
//         height: asset.height,
//       });

//       setProfilePhotoLoading(true);

//       const res = await uploadProfilePhoto(
//         user.user_id,
//         asset.uri,
//         asset.fileName || `profile_${Date.now()}.jpg`
//       );

//       DBG('PROFILE-UPLOAD-RESPONSE', JSON.stringify(res, null, 2));

//       if (res.success) {
//         const fullUrl = buildImageUrl(res.profile_photo);
//         DBG(
//           'PROFILE-UPLOAD-OK',
//           'raw =', res.profile_photo,
//           '| full =', fullUrl
//         );
//         setProfilePhoto(fullUrl);
//         setProfilePhotoRaw(res.profile_photo);
//         haptic('medium');
//       } else {
//         Alert.alert('Error', res.error || 'Upload failed');
//       }
//     } catch (error) {
//       DBG('PROFILE-PICK-ERR', error);
//       Alert.alert('Error', 'Something went wrong');
//     } finally {
//       setProfilePhotoLoading(false);
//     }
//   };

//   const handleDeleteProfilePhoto = () => {
//     Alert.alert(
//       'Remove Profile Photo?',
//       'This will remove your profile avatar. You can upload a new one anytime.',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Remove',
//           style: 'destructive',
//           onPress: async () => {
//             haptic('heavy');
//             setProfilePhotoLoading(true);
//             DBG('PROFILE-DELETE-START', 'raw was =', profilePhotoRaw);
//             const res = await deleteProfilePhoto(user.user_id);
//             DBG('PROFILE-DELETE-RESPONSE', JSON.stringify(res, null, 2));
//             setProfilePhotoLoading(false);

//             if (res.success) {
//               setProfilePhoto(null);
//               setProfilePhotoRaw(null);
//               haptic('medium');
//             } else {
//               Alert.alert('Error', res.error || 'Delete failed');
//             }
//           },
//         },
//       ]
//     );
//   };

//   // ═══════════════════════════════════════════
//   // ✅ GALLERY — multi
//   // ═══════════════════════════════════════════
//   const pickMultipleGalleryImages = async () => {
//     haptic();
//     try {
//       const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
//       if (status !== 'granted') {
//         return Alert.alert('Permission needed', 'Gallery access required.');
//       }

//       const result = await ImagePicker.launchImageLibraryAsync({
//         mediaTypes: ImagePicker.MediaTypeOptions.Images,
//         allowsMultipleSelection: true,
//         selectionLimit: 10,
//         quality: 0.8,
//       });

//       if (result.canceled || !result.assets?.length) {
//         DBG('GALLERY-PICK-CANCELLED');
//         return;
//       }

//       DBG('GALLERY-PICK-COUNT', result.assets.length);

//       for (let i = 0; i < result.assets.length; i++) {
//         const asset = result.assets[i];
//         setUploadingIndex(gallery.length + i);

//         DBG(`GALLERY-UPLOAD-${i}`, {
//           uri: asset.uri,
//           fileName: asset.fileName,
//           mimeType: asset.mimeType,
//         });

//         try {
//           const res = await uploadGalleryPhoto(
//             user.user_id,
//             asset.uri,
//             asset.fileName || `photo_${Date.now()}_${i}.jpg`
//           );

//           DBG(`GALLERY-UPLOAD-RES-${i}`, JSON.stringify(res, null, 2));

//           if (res.success) {
//             const fullUrl = buildImageUrl(res.gallery_photo);
//             DBG(
//               `GALLERY-UPLOAD-OK-${i}`,
//               'raw =', res.gallery_photo,
//               '| full =', fullUrl
//             );
//             const newPhoto = {
//               user_gallery_id: res.user_gallery_id,
//               gallery_photo: fullUrl,
//               gallery_photo_raw: res.gallery_photo,
//               isNew: true,
//             };
//             setGallery((prev) => [...prev, newPhoto]);
//           } else {
//             console.log('❌ [UPLOAD] Failed:', res.error);
//           }
//         } catch (err) {
//           console.log('❌ Upload error:', err);
//           DBG(`GALLERY-UPLOAD-ERR-${i}`, err);
//         }
//       }

//       haptic('medium');
//       Alert.alert('Success', `${result.assets.length} photo(s) uploaded!`);
//     } catch (error) {
//       DBG('GALLERY-PICK-ERR', error);
//       Alert.alert('Error', 'Something went wrong');
//     } finally {
//       setUploadingIndex(null);
//     }
//   };

//   const handleDeleteGalleryPhoto = (galleryId) => {
//     Alert.alert(
//       'Delete Photo?',
//       'This gallery photo will be permanently deleted.',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Delete',
//           style: 'destructive',
//           onPress: async () => {
//             haptic('heavy');
//             DBG('GALLERY-DELETE-START', 'id =', galleryId);
//             const res = await deleteGalleryPhoto(user.user_id, galleryId);
//             DBG('GALLERY-DELETE-RESPONSE', JSON.stringify(res, null, 2));
//             if (res.success) {
//               setGallery((prev) =>
//                 prev.filter((p) => p.user_gallery_id !== galleryId)
//               );
//             } else {
//               Alert.alert('Error', res.error || 'Delete failed');
//             }
//           },
//         },
//       ]
//     );
//   };

//   // SAVE
//   const handleSave = async () => {
//     haptic('medium');
//     setSaving(true);

//     const payload = {
//       user_id: user.user_id,
//       city_name: cityName.trim(),
//       state_id: stateId,
//       district_id: districtId,
//       registration_type_id: registrationTypeId,
//       registration_license_number: registrationLicenseNumber.trim(),
//       logo: logo.trim(),
//       registered_address: registeredAddress.trim(),
//       website: website.trim(),
//       services: services.trim(),
//       about: about.trim(),
//       branches: branches.trim(),
//       registration_details: registrationDetails.trim(),
//       registration_number: registrationNumber.trim(),
//       experience: experience.trim(),
//       avg_response_time: avgResponseTime.trim(),
//       declaration_text: declarationText.trim(),
//     };

//     DBG('SAVE-PAYLOAD', JSON.stringify(payload, null, 2));

//     const result = await updateUserDetails(payload);

//     DBG('SAVE-RESPONSE', JSON.stringify(result, null, 2));
//     setSaving(false);

//     if (result.success) {
//       haptic('medium');
//       Alert.alert('Success', 'Profile saved successfully!', [
//         { text: 'OK', onPress: () => navigation.goBack() },
//       ]);
//     } else {
//       Alert.alert('Error', result.error || 'Failed to save');
//     }
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container, styles.loadingContainer]}>
//         <ActivityIndicator size="large" color={C.navy} />
//         <Text style={styles.loadingText}>Loading profile...</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <KeyboardAwareScrollView
//         style={styles.scrollView}
//         contentContainerStyle={[
//           styles.scrollContent,
//           { paddingBottom: Math.max(insets.bottom + 20, 30) },
//         ]}
//         showsVerticalScrollIndicator={false}
//         keyboardShouldPersistTaps="handled"
//       >
//         <View style={styles.topBar}>
//           <TouchableOpacity
//             style={styles.backBtn}
//             onPress={() => {
//               haptic();
//               navigation.goBack();
//             }}
//             activeOpacity={0.7}
//           >
//             <Feather name="arrow-left" size={20} color={C.navy} />
//           </TouchableOpacity>

//           <Text style={styles.topBarTitle}>Edit Profile</Text>
//         </View>

//         <View style={[styles.mainWrap, isTablet && styles.mainWrapTablet]}>
//           <View style={[styles.formColumn, isTablet && styles.formColumnTablet]}>
//             <PreviewCard
//               user={user}
//               primaryPhoto={profilePhoto}
//               about={about}
//               services={services}
//               experience={experience}
//               cityName={cityName}
//               stateName={stateName}
//               districtName={districtName}
//             />

//             {/* 1. PROFILE PHOTO */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={1} />
//                 <Text style={styles.sectionHeaderTitle}>Profile Photo</Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <Text style={styles.fieldHint}>
//                   This is your main avatar shown everywhere across the app
//                 </Text>

//                 {/* 🔍 DEBUG: raw DB value screen pe dikhao */}
//                 <View
//                   style={{
//                     backgroundColor: '#FFF7ED',
//                     borderWidth: 1,
//                     borderColor: '#FDBA74',
//                     borderRadius: 6,
//                     padding: 8,
//                     marginBottom: 10,
//                   }}
//                 >
//                   <Text style={{ fontSize: 9, color: '#9A3412', fontWeight: '800' }}>
//                     🔍 DEBUG — PROFILE PHOTO
//                   </Text>
//                   <Text style={{ fontSize: 9, color: '#9A3412' }} numberOfLines={2}>
//                     RAW: {String(profilePhotoRaw ?? 'null')}
//                   </Text>
//                   <Text style={{ fontSize: 9, color: '#9A3412' }} numberOfLines={2}>
//                     FULL: {String(profilePhoto ?? 'null')}
//                   </Text>
//                 </View>

//                 <View style={styles.profilePhotoWrap}>
//                   {profilePhotoLoading ? (
//                     <View style={styles.profilePhotoLoading}>
//                       <ActivityIndicator color={C.navy} />
//                     </View>
//                   ) : profilePhoto ? (
//                     <Image
//                       source={{ uri: profilePhoto }}
//                       style={styles.profilePhotoImage}
//                       onError={(e) =>
//                         DBG('PROFILE-IMG-ERR', profilePhoto, e?.nativeEvent)
//                       }
//                       onLoad={() => DBG('PROFILE-IMG-OK', profilePhoto)}
//                     />
//                   ) : (
//                     <View style={styles.profilePhotoEmpty}>
//                       <MaterialCommunityIcons
//                         name="account-circle"
//                         size={56}
//                         color={C.textLight}
//                       />
//                     </View>
//                   )}
//                 </View>

//                 <View style={styles.profilePhotoActions}>
//                   <TouchableOpacity
//                     style={styles.profilePhotoBtn}
//                     onPress={pickProfilePhoto}
//                     disabled={profilePhotoLoading}
//                     activeOpacity={0.85}
//                   >
//                     <Feather
//                       name={profilePhoto ? 'edit-2' : 'upload'}
//                       size={14}
//                       color={C.white}
//                     />
//                     <Text style={styles.profilePhotoBtnText}>
//                       {profilePhoto ? 'CHANGE PHOTO' : 'UPLOAD PHOTO'}
//                     </Text>
//                   </TouchableOpacity>

//                   {profilePhoto && (
//                     <TouchableOpacity
//                       style={[
//                         styles.profilePhotoBtn,
//                         styles.profilePhotoDeleteBtn,
//                       ]}
//                       onPress={handleDeleteProfilePhoto}
//                       disabled={profilePhotoLoading}
//                       activeOpacity={0.85}
//                     >
//                       <Feather name="trash-2" size={14} color={C.red} />
//                       <Text
//                         style={[
//                           styles.profilePhotoBtnText,
//                           { color: C.red },
//                         ]}
//                       >
//                         REMOVE
//                       </Text>
//                     </TouchableOpacity>
//                   )}
//                 </View>
//               </View>
//             </View>

//             {/* 2. GALLERY PHOTOS */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={2} />
//                 <Text style={styles.sectionHeaderTitle}>Gallery Photos</Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <Text style={styles.fieldHint}>
//                   Extra photos shown only in your Media tab (not as avatar)
//                 </Text>

//                 {/* 🔍 DEBUG: gallery count + raw URLs */}
//                 <View
//                   style={{
//                     backgroundColor: '#FFF7ED',
//                     borderWidth: 1,
//                     borderColor: '#FDBA74',
//                     borderRadius: 6,
//                     padding: 8,
//                     marginBottom: 10,
//                   }}
//                 >
//                   <Text style={{ fontSize: 9, color: '#9A3412', fontWeight: '800' }}>
//                     🔍 DEBUG — GALLERY ({gallery.length} items)
//                   </Text>
//                   {gallery.map((g, i) => (
//                     <Text
//                       key={g.user_gallery_id || i}
//                       style={{ fontSize: 8, color: '#9A3412' }}
//                       numberOfLines={1}
//                     >
//                       #{i + 1} id={g.user_gallery_id} | {String(g.gallery_photo)}
//                     </Text>
//                   ))}
//                 </View>

//                 <TouchableOpacity
//                   style={styles.addPhotoBtn}
//                   onPress={pickMultipleGalleryImages}
//                   disabled={uploadingIndex !== null}
//                   activeOpacity={0.8}
//                 >
//                   {uploadingIndex !== null ? (
//                     <>
//                       <ActivityIndicator size="small" color={C.white} />
//                       <Text style={styles.addPhotoText}>UPLOADING...</Text>
//                     </>
//                   ) : (
//                     <>
//                       <Feather name="plus" size={16} color={C.white} />
//                       <Text style={styles.addPhotoText}>
//                         ADD GALLERY PHOTOS
//                       </Text>
//                     </>
//                   )}
//                 </TouchableOpacity>

//                 {galleryLoading ? (
//                   <View style={styles.galleryLoader}>
//                     <ActivityIndicator color={C.navy} />
//                   </View>
//                 ) : gallery.length > 0 ? (
//                   <>
//                     <Text
//                       style={{
//                         fontSize: 11,
//                         color: C.textMuted,
//                         marginBottom: 8,
//                       }}
//                     >
//                       {gallery.length} photo(s) in gallery
//                     </Text>
//                     <View style={styles.galleryGrid}>
//                       {gallery.map((item, i) => (
//                         <View
//                           key={item.user_gallery_id || i}
//                           style={styles.galleryItemWrap}
//                         >
//                           <Image
//                             source={{ uri: item.gallery_photo }}
//                             style={styles.galleryItem}
//                             onError={(e) =>
//                               DBG(
//                                 'GALLERY-IMG-ERR',
//                                 item.gallery_photo,
//                                 e?.nativeEvent
//                               )
//                             }
//                             onLoad={() =>
//                               DBG('GALLERY-IMG-OK', item.gallery_photo)
//                             }
//                           />
//                           <View style={styles.galleryActions}>
//                             <TouchableOpacity
//                               style={[
//                                 styles.actionBtn,
//                                 { backgroundColor: C.red },
//                               ]}
//                               onPress={() =>
//                                 handleDeleteGalleryPhoto(item.user_gallery_id)
//                               }
//                             >
//                               <Feather
//                                 name="trash-2"
//                                 size={10}
//                                 color={C.white}
//                               />
//                             </TouchableOpacity>
//                           </View>
//                         </View>
//                       ))}
//                     </View>
//                   </>
//                 ) : (
//                   <View style={styles.emptyGallery}>
//                     <Feather name="image" size={28} color={C.textLight} />
//                     <Text style={styles.emptyGalleryText}>No gallery photos</Text>
//                   </View>
//                 )}

//                 <View style={styles.galleryHint}>
//                   <Feather name="info" size={11} color={C.textMuted} />
//                   <Text style={styles.galleryHintText}>
//                     Gallery photos appear only in your Media tab. They never
//                     become your profile avatar.
//                   </Text>
//                 </View>
//               </View>
//             </View>

//             {/* 3. LOCATION */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={3} />
//                 <Text style={styles.sectionHeaderTitle}>Location</Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>City Name</Text>
//                   <View
//                     style={[
//                       styles.inputWrap,
//                       focusedField === 'city' && styles.inputWrapFocused,
//                     ]}
//                   >
//                     <Feather name="map-pin" size={15} color={C.textMuted} />
//                     <TextInput
//                       style={styles.input}
//                       placeholder="Enter your city"
//                       placeholderTextColor={C.textLight}
//                       value={cityName}
//                       onChangeText={setCityName}
//                       onFocus={() => setFocusedField('city')}
//                       onBlur={() => setFocusedField(null)}
//                     />
//                   </View>
//                 </View>

//                 <DropdownField
//                   label="State"
//                   placeholder="Select State"
//                   value={stateId}
//                   valueLabel={stateName}
//                   options={states}
//                   onSelect={(val, lbl) => {
//                     setStateId(val);
//                     setStateName(lbl);
//                     setDistrictId('');
//                     setDistrictName('');
//                     loadDistricts(val);
//                   }}
//                   icon="home"
//                   loading={statesLoading}
//                 />

//                 <DropdownField
//                   label="District"
//                   placeholder={stateId ? 'Select District' : 'Select State first'}
//                   value={districtId}
//                   valueLabel={districtName}
//                   options={districts}
//                   onSelect={(val, lbl) => {
//                     setDistrictId(val);
//                     setDistrictName(lbl);
//                   }}
//                   icon="map"
//                   loading={districtsLoading}
//                   disabled={!stateId}
//                 />
//               </View>
//             </View>

//             {/* 4. REGISTRATION */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={4} />
//                 <Text style={styles.sectionHeaderTitle}>
//                   Registration Details
//                 </Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <DropdownField
//                   label="Registration Type"
//                   placeholder="Select Registration Type"
//                   value={registrationTypeId}
//                   valueLabel={registrationName}
//                   options={registrationTypes}
//                   onSelect={(val, lbl) => {
//                     setRegistrationTypeId(val);
//                     setRegistrationName(lbl);
//                   }}
//                   icon="award"
//                   loading={regTypesLoading}
//                 />

//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>
//                     License / Registration Number
//                   </Text>
//                   <View
//                     style={[
//                       styles.inputWrap,
//                       focusedField === 'license' && styles.inputWrapFocused,
//                     ]}
//                   >
//                     <Feather name="hash" size={15} color={C.textMuted} />
//                     <TextInput
//                       style={styles.input}
//                       placeholder="e.g. INH000123456"
//                       placeholderTextColor={C.textLight}
//                       value={registrationLicenseNumber}
//                       onChangeText={setRegistrationLicenseNumber}
//                       onFocus={() => setFocusedField('license')}
//                       onBlur={() => setFocusedField(null)}
//                       autoCapitalize="characters"
//                     />
//                   </View>
//                 </View>
//               </View>
//             </View>

//             {/* 5. ABOUT */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={5} />
//                 <Text style={styles.sectionHeaderTitle}>About</Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>About Me</Text>
//                   <View
//                     style={[
//                       styles.inputWrap,
//                       styles.multilineInputWrap,
//                       focusedField === 'about' && styles.inputWrapFocused,
//                     ]}
//                   >
//                     <Feather
//                       name="user"
//                       size={15}
//                       color={C.textMuted}
//                       style={{ marginTop: 3 }}
//                     />
//                     <TextInput
//                       style={[styles.input, styles.multilineInput]}
//                       placeholder="Tell others about yourself and your work..."
//                       placeholderTextColor={C.textLight}
//                       value={about}
//                       onChangeText={setAbout}
//                       multiline
//                       onFocus={() => setFocusedField('about')}
//                       onBlur={() => setFocusedField(null)}
//                     />
//                   </View>
//                 </View>
//               </View>
//             </View>

//             {/* 6. BUSINESS */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={6} />
//                 <Text style={styles.sectionHeaderTitle}>Business Presence</Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>Registered Address</Text>
//                   <View
//                     style={[
//                       styles.inputWrap,
//                       styles.multilineInputWrap,
//                       focusedField === 'address' && styles.inputWrapFocused,
//                     ]}
//                   >
//                     <Feather
//                       name="map-pin"
//                       size={15}
//                       color={C.textMuted}
//                       style={{ marginTop: 3 }}
//                     />
//                     <TextInput
//                       style={[styles.input, styles.multilineInput]}
//                       placeholder="Enter your address"
//                       placeholderTextColor={C.textLight}
//                       value={registeredAddress}
//                       onChangeText={setRegisteredAddress}
//                       multiline
//                       onFocus={() => setFocusedField('address')}
//                       onBlur={() => setFocusedField(null)}
//                     />
//                   </View>
//                 </View>

//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>Website</Text>
//                   <View style={styles.inputWrap}>
//                     <Feather name="globe" size={15} color={C.textMuted} />
//                     <TextInput
//                       style={styles.input}
//                       placeholder="https://example.com"
//                       placeholderTextColor={C.textLight}
//                       value={website}
//                       onChangeText={setWebsite}
//                       autoCapitalize="none"
//                     />
//                   </View>
//                 </View>

//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>Branches</Text>
//                   <View style={styles.inputWrap}>
//                     <Feather name="git-branch" size={15} color={C.textMuted} />
//                     <TextInput
//                       style={styles.input}
//                       placeholder="e.g. Delhi, Mumbai, Bangalore"
//                       placeholderTextColor={C.textLight}
//                       value={branches}
//                       onChangeText={setBranches}
//                     />
//                   </View>
//                 </View>
//               </View>
//             </View>

//             {/* 7. SERVICES */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={7} />
//                 <Text style={styles.sectionHeaderTitle}>Services Offered</Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>Services (comma separated)</Text>
//                   <View
//                     style={[
//                       styles.inputWrap,
//                       styles.multilineInputWrap,
//                       focusedField === 'services' && styles.inputWrapFocused,
//                     ]}
//                   >
//                     <Feather
//                       name="briefcase"
//                       size={15}
//                       color={C.textMuted}
//                       style={{ marginTop: 3 }}
//                     />
//                     <TextInput
//                       style={[styles.input, styles.multilineInput]}
//                       placeholder="e.g. Mutual Funds, IPO, Tax Planning"
//                       placeholderTextColor={C.textLight}
//                       value={services}
//                       onChangeText={setServices}
//                       multiline
//                       onFocus={() => setFocusedField('services')}
//                       onBlur={() => setFocusedField(null)}
//                     />
//                   </View>
//                 </View>
//               </View>
//             </View>

//             {/* 8. PROFESSIONAL METRICS */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={8} />
//                 <Text style={styles.sectionHeaderTitle}>
//                   Professional Metrics
//                 </Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>Experience</Text>
//                   <View style={styles.inputWrap}>
//                     <Feather name="award" size={15} color={C.textMuted} />
//                     <TextInput
//                       style={styles.input}
//                       placeholder="e.g. 8 Years"
//                       placeholderTextColor={C.textLight}
//                       value={experience}
//                       onChangeText={setExperience}
//                     />
//                   </View>
//                 </View>

//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>Avg Response Time</Text>
//                   <View style={styles.inputWrap}>
//                     <Feather name="clock" size={15} color={C.textMuted} />
//                     <TextInput
//                       style={styles.input}
//                       placeholder="e.g. < 1 Hr"
//                       placeholderTextColor={C.textLight}
//                       value={avgResponseTime}
//                       onChangeText={setAvgResponseTime}
//                     />
//                   </View>
//                 </View>
//               </View>
//             </View>

//             {/* 9. DECLARATION */}
//             <View style={styles.sectionCard}>
//               <View style={styles.sectionHeaderBar}>
//                 <SectionNumber num={9} />
//                 <Text style={styles.sectionHeaderTitle}>Declaration</Text>
//               </View>

//               <View style={styles.sectionBody}>
//                 <View style={styles.fieldGroup}>
//                   <Text style={styles.label}>Declaration Text</Text>
//                   <View
//                     style={[
//                       styles.inputWrap,
//                       styles.multilineInputWrap,
//                       focusedField === 'declaration' && styles.inputWrapFocused,
//                     ]}
//                   >
//                     <Feather
//                       name="file-text"
//                       size={15}
//                       color={C.textMuted}
//                       style={{ marginTop: 3 }}
//                     />
//                     <TextInput
//                       style={[styles.input, styles.multilineInput]}
//                       placeholder="Optional declaration text..."
//                       placeholderTextColor={C.textLight}
//                       value={declarationText}
//                       onChangeText={setDeclarationText}
//                       multiline
//                       onFocus={() => setFocusedField('declaration')}
//                       onBlur={() => setFocusedField(null)}
//                     />
//                   </View>
//                 </View>
//               </View>
//             </View>

//             <TouchableOpacity
//               style={styles.saveBtn}
//               onPress={handleSave}
//               disabled={saving}
//               activeOpacity={0.85}
//             >
//               {saving ? (
//                 <ActivityIndicator size="small" color={C.white} />
//               ) : (
//                 <>
//                   <Feather name="save" size={16} color={C.white} />
//                   <Text style={styles.saveBtnText}>SAVE PROFILE</Text>
//                 </>
//               )}
//             </TouchableOpacity>
//           </View>
//         </View>

//         <View style={styles.footer}>
//           <View style={styles.footerLine} />
//           <Text style={styles.footerText}>MARKET CONNECT • v1.0.0</Text>
//         </View>
//       </KeyboardAwareScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: C.bg },
//   loadingContainer: { justifyContent: 'center', alignItems: 'center' },
//   loadingText: {
//     marginTop: 12,
//     color: C.textMuted,
//     fontWeight: '600',
//     fontSize: 13,
//   },

//   topBar: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 12,
//     paddingBottom: 12,
//     backgroundColor: C.white,
//     borderBottomWidth: 1,
//     borderBottomColor: C.border,
//     marginBottom: 12,
//     paddingTop: 18,
//   },
//   backBtn: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: C.surfaceAlt,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: C.border,
//   },
//   topBarTitle: {
//     fontSize: 16,
//     fontWeight: '900',
//     color: C.navy,
//     letterSpacing: 0.3,
//     right: 150,
//   },

//   scrollView: { flex: 1 },
//   scrollContent: {},

//   mainWrap: { paddingHorizontal: 10, gap: 12 },
//   mainWrapTablet: { flexDirection: 'row', paddingHorizontal: 16, gap: 16 },

//   formColumn: { gap: 12 },
//   formColumnTablet: { flex: 1.6 },

//   sectionCard: {
//     backgroundColor: C.white,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: C.border,
//     overflow: 'hidden',
//   },
//   sectionHeaderBar: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     backgroundColor: C.navy,
//   },
//   sectionNum: {
//     width: 26,
//     height: 26,
//     borderRadius: 13,
//     backgroundColor: C.gold,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   sectionNumText: {
//     color: C.navyDeep,
//     fontSize: 13,
//     fontWeight: '900',
//   },
//   sectionHeaderTitle: {
//     color: C.white,
//     fontSize: 15,
//     fontWeight: '900',
//     letterSpacing: 0.3,
//   },
//   sectionBody: { padding: 14 },

//   fieldGroup: { marginBottom: 12 },
//   label: {
//     fontSize: 11.5,
//     fontWeight: '800',
//     color: C.navy,
//     letterSpacing: 0.2,
//     marginBottom: 6,
//   },
//   fieldHint: {
//     fontSize: 11,
//     color: C.textMuted,
//     fontWeight: '600',
//     lineHeight: 15,
//     marginBottom: 12,
//   },
//   inputWrap: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     backgroundColor: C.white,
//     borderRadius: 6,
//     borderWidth: 1.5,
//     borderColor: C.border,
//     paddingHorizontal: 12,
//     minHeight: 44,
//   },
//   inputWrapFocused: { borderColor: C.blue, backgroundColor: C.blueSoft },
//   multilineInputWrap: {
//     alignItems: 'flex-start',
//     paddingTop: 10,
//     minHeight: 80,
//   },
//   multilineInput: { minHeight: 60, textAlignVertical: 'top' },
//   input: {
//     flex: 1,
//     fontSize: 13,
//     color: C.textDark,
//     fontWeight: '600',
//     paddingVertical: 8,
//   },

//   profilePhotoWrap: {
//     alignSelf: 'center',
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     backgroundColor: C.surfaceAlt,
//     borderWidth: 3,
//     borderColor: C.gold,
//     justifyContent: 'center',
//     alignItems: 'center',
//     overflow: 'hidden',
//     marginBottom: 14,
//   },
//   profilePhotoImage: { width: '100%', height: '100%' },
//   profilePhotoEmpty: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   profilePhotoLoading: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   profilePhotoActions: {
//     flexDirection: 'row',
//     gap: 8,
//     justifyContent: 'center',
//   },
//   profilePhotoBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 6,
//     backgroundColor: C.navy,
//     paddingVertical: 10,
//     paddingHorizontal: 16,
//     borderRadius: 6,
//   },
//   profilePhotoDeleteBtn: {
//     backgroundColor: C.white,
//     borderWidth: 1.5,
//     borderColor: C.red,
//   },
//   profilePhotoBtnText: {
//     color: C.white,
//     fontSize: 11.5,
//     fontWeight: '900',
//     letterSpacing: 0.5,
//   },

//   addPhotoBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 8,
//     backgroundColor: C.navy,
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 6,
//     marginBottom: 12,
//   },
//   addPhotoText: {
//     color: C.white,
//     fontSize: 11.5,
//     fontWeight: '900',
//     letterSpacing: 1,
//   },
//   galleryLoader: { paddingVertical: 20, alignItems: 'center' },
//   galleryGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//     marginBottom: 10,
//   },
//   galleryItemWrap: {
//     width: 80,
//     height: 80,
//     borderRadius: 6,
//     overflow: 'hidden',
//     borderWidth: 1.5,
//     borderColor: C.border,
//     position: 'relative',
//   },
//   galleryItem: { width: '100%', height: '100%' },
//   galleryActions: {
//     position: 'absolute',
//     bottom: 3,
//     right: 3,
//     flexDirection: 'row',
//     gap: 3,
//   },
//   actionBtn: {
//     width: 20,
//     height: 20,
//     borderRadius: 10,
//     backgroundColor: C.navy,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: C.white,
//   },
//   emptyGallery: { alignItems: 'center', paddingVertical: 24, gap: 6 },
//   emptyGalleryText: {
//     fontSize: 12,
//     color: C.textMuted,
//     fontWeight: '700',
//     marginTop: 4,
//   },
//   emptyGallerySub: {
//     fontSize: 10.5,
//     color: C.textLight,
//     fontWeight: '500',
//   },
//   galleryHint: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     gap: 6,
//     paddingTop: 8,
//     borderTopWidth: 1,
//     borderTopColor: C.borderLight,
//     borderStyle: 'dashed',
//   },
//   galleryHintText: {
//     flex: 1,
//     fontSize: 10,
//     color: C.textMuted,
//     fontWeight: '500',
//     lineHeight: 14,
//   },

//   saveBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 8,
//     backgroundColor: C.navy,
//     paddingVertical: 14,
//     borderRadius: 8,
//     marginTop: 4,
//   },
//   saveBtnText: {
//     color: C.white,
//     fontSize: 13,
//     fontWeight: '900',
//     letterSpacing: 1,
//   },

//   previewCard: {
//     backgroundColor: C.white,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: C.border,
//     overflow: 'hidden',
//   },
//   previewHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//   },
//   previewHeaderText: {
//     color: C.white,
//     fontSize: 11.5,
//     fontWeight: '900',
//     letterSpacing: 0.6,
//   },
//   previewBody: { padding: 14 },
//   previewAvatarRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//     marginBottom: 12,
//   },
//   previewAvatarWrap: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: C.surfaceAlt,
//     borderWidth: 2,
//     borderColor: C.border,
//     justifyContent: 'center',
//     alignItems: 'center',
//     overflow: 'hidden',
//   },
//   previewAvatar: { width: '100%', height: '100%' },
//   previewNameRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//   },
//   previewName: {
//     fontSize: 15,
//     fontWeight: '900',
//     color: C.navy,
//     letterSpacing: -0.2,
//     flexShrink: 1,
//   },
//   previewRole: {
//     fontSize: 11.5,
//     color: C.textMuted,
//     fontWeight: '700',
//     marginTop: 2,
//   },
//   previewLocationRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 4,
//     marginTop: 3,
//   },
//   previewLocation: {
//     fontSize: 11,
//     color: C.textMuted,
//     fontWeight: '600',
//     flexShrink: 1,
//   },
//   previewAbout: {
//     fontSize: 11.5,
//     color: C.textDark,
//     fontWeight: '600',
//     lineHeight: 16,
//     marginBottom: 10,
//   },
//   previewTagsRow: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 5,
//     marginBottom: 12,
//   },
//   previewTag: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 4,
//   },
//   previewTagText: {
//     color: C.white,
//     fontSize: 10,
//     fontWeight: '900',
//     letterSpacing: 0.3,
//   },
//   previewStats: {
//     flexDirection: 'row',
//     gap: 16,
//     paddingTop: 12,
//     borderTopWidth: 1,
//     borderTopColor: C.borderLight,
//   },
//   previewStatItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//   },
//   previewStatLabel: {
//     fontSize: 9,
//     color: C.textMuted,
//     fontWeight: '700',
//   },
//   previewStatValue: {
//     fontSize: 10.5,
//     color: C.navy,
//     fontWeight: '900',
//     marginTop: 1,
//   },

//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     backgroundColor: C.white,
//     borderTopLeftRadius: 16,
//     borderTopRightRadius: 16,
//     maxHeight: '70%',
//     paddingBottom: 20,
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: C.border,
//   },
//   modalTitle: {
//     fontSize: 15,
//     fontWeight: '900',
//     color: C.navy,
//   },
//   modalItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: C.borderLight,
//   },
//   modalItemSelected: {
//     backgroundColor: C.blueSoft,
//   },
//   modalItemText: {
//     fontSize: 13,
//     color: C.textDark,
//     fontWeight: '600',
//     flex: 1,
//   },
//   modalItemTextSelected: {
//     color: C.blue,
//     fontWeight: '800',
//   },
//   modalEmpty: {
//     paddingVertical: 40,
//     alignItems: 'center',
//   },
//   modalEmptyText: {
//     fontSize: 13,
//     color: C.textMuted,
//     fontWeight: '600',
//   },

//   footer: {
//     alignItems: 'center',
//     marginTop: 24,
//     marginBottom: 20,
//     paddingHorizontal: 16,
//   },
//   footerLine: {
//     width: 40,
//     height: 2,
//     backgroundColor: C.gold,
//     marginBottom: 10,
//   },
//   footerText: {
//     fontSize: 9.5,
//     color: C.textMuted,
//     fontWeight: '900',
//     letterSpacing: 1.2,
//   },
// });
// screens/ProfileSetupScreen.js — FULL (Rupee icon, No Services, Verified Lock)
// ✅ Preferred Investment Amount → ₹ (indian-rupee) icon
// ✅ services field removed
// ✅ is_verified !== '2' → EDIT, is_verified === '2'/'4' → LOCK
// ✅ ALL popups/alerts in English
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  useWindowDimensions,
  Animated,
  Easing,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { buildImageUrl } from '../config/api';

const C = {
  navy: '#0A2540',
  navyDark: '#001F3F',
  navyDeep: '#0F172A',
  gold: '#C8A951',
  goldBright: '#FFD97A',
  blue: '#2563EB',
  blueSoft: '#EFF6FF',
  green: '#10B981',
  greenSoft: '#D1FAE5',
  orange: '#F97316',
  purple: '#6D28D9',
  red: '#DC2626',
  redSoft: '#FEE2E2',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',
  bg: '#F1F5F9',
  white: '#FFFFFF',
  surfaceAlt: '#F8FAFC',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  textDark: '#1E293B',
  textMuted: '#64748B',
  textLight: '#94A3B8',
};

const INVESTOR_ROLE_ID = 'ROLE001';

const haptic = (style = 'light') => {
  if (Platform.OS === 'ios') {
    Haptics.impactAsync(
      style === 'heavy'
        ? Haptics.ImpactFeedbackStyle.Heavy
        : style === 'medium'
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light
    ).catch(() => {});
  }
};

const safeValue = (v) => (v === null || v === undefined ? '' : String(v));

const SectionNumber = ({ num }) => (
  <View style={styles.sectionNum}>
    <Text style={styles.sectionNumText}>{num}</Text>
  </View>
);

const RupeeIcon = ({ size = 15, color = C.textMuted }) => (
  <MaterialCommunityIcons name="currency-inr" size={size + 2} color={color} />
);

const LockBanner = () => (
  <View style={styles.lockBanner}>
    <View style={styles.lockIconCircle}>
      <Feather name="lock" size={20} color={C.white} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.lockTitle}>Profile Verified & Locked</Text>
      <Text style={styles.lockSub}>
        Your account has been verified. Verified profiles cannot be edited.
        Please contact the admin for any changes.
      </Text>
    </View>
  </View>
);

const PreviewCard = ({
  user, primaryPhoto, about, experience,
  cityName, stateName, districtName,
}) => {
  const locationText =
    [cityName, districtName, stateName].filter(Boolean).join(', ') || null;

  return (
    <View style={styles.previewCard}>
      <LinearGradient colors={[C.navyDeep, C.navy]} style={styles.previewHeader}>
        <MaterialCommunityIcons name="account-check" size={16} color={C.gold} />
        <Text style={styles.previewHeaderText}>HOW YOUR PROFILE WILL APPEAR</Text>
      </LinearGradient>

      <View style={styles.previewBody}>
        <View style={styles.previewAvatarRow}>
          <View style={styles.previewAvatarWrap}>
            {primaryPhoto ? (
              <Image source={{ uri: primaryPhoto }} style={styles.previewAvatar} />
            ) : (
              <MaterialCommunityIcons name="account" size={32} color={C.textLight} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.previewNameRow}>
              <Text style={styles.previewName} numberOfLines={1}>
                {user?.name || 'Your Name'}
              </Text>
              <MaterialCommunityIcons name="check-decagram" size={16} color={C.blue} />
            </View>
            {user?.role_name ? (
              <Text style={styles.previewRole}>{user.role_name}</Text>
            ) : null}
            {locationText ? (
              <View style={styles.previewLocationRow}>
                <Feather name="map-pin" size={10} color={C.textMuted} />
                <Text style={styles.previewLocation} numberOfLines={1}>
                  {locationText}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {about ? (
          <Text style={styles.previewAbout} numberOfLines={3}>
            {about}
          </Text>
        ) : null}

        {experience ? (
          <View style={styles.previewStats}>
            <View style={styles.previewStatItem}>
              <MaterialCommunityIcons name="briefcase" size={14} color={C.gold} />
              <View>
                <Text style={styles.previewStatLabel}>Experience</Text>
                <Text style={styles.previewStatValue}>{experience}</Text>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const DropdownField = ({
  label, placeholder, value, valueLabel, options, onSelect,
  icon, iconNode, loading, disabled,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        style={[styles.inputWrap, disabled && styles.inputWrapLocked]}
        onPress={() => {
          if (disabled) return;
          haptic();
          setOpen(true);
        }}
        activeOpacity={0.7}
        disabled={disabled}
      >
        {iconNode ? iconNode : <Feather name={icon} size={15} color={C.textMuted} />}
        <Text
          style={[
            styles.input,
            !valueLabel && { color: C.textLight, fontWeight: '500' },
            disabled && { color: C.textMuted },
          ]}
          numberOfLines={1}
        >
          {valueLabel || placeholder}
        </Text>
        {loading ? (
          <ActivityIndicator size="small" color={C.blue} />
        ) : disabled ? (
          <Feather name="lock" size={13} color={C.textMuted} />
        ) : (
          <Feather name="chevron-down" size={15} color={C.textMuted} />
        )}
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <TouchableOpacity
                onPress={() => {
                  haptic();
                  setOpen(false);
                }}
              >
                <Feather name="x" size={20} color={C.navy} />
              </TouchableOpacity>
            </View>
            {options.length === 0 ? (
              <View style={styles.modalEmpty}>
                <Text style={styles.modalEmptyText}>No options available</Text>
              </View>
            ) : (
              <FlatList
                data={options}
                keyExtractor={(item, idx) => String(item.value ?? idx)}
                renderItem={({ item }) => {
                  const isSelected = item.value === value;
                  return (
                    <TouchableOpacity
                      style={[
                        styles.modalItem,
                        isSelected && styles.modalItemSelected,
                      ]}
                      onPress={() => {
                        haptic();
                        onSelect(item.value, item.label);
                        setOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.modalItemText,
                          isSelected && styles.modalItemTextSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                      {isSelected && (
                        <Feather name="check" size={16} color={C.blue} />
                      )}
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default function ProfileSetupScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 900;

  const {
    user,
    updateUserDetails,
    getUserGallery,
    uploadGalleryPhoto,
    deleteGalleryPhoto,
    uploadProfilePhoto,
    deleteProfilePhoto,
    fetchUserProfile,
    getStates,
    getDistricts,
    getRegistrationTypes,
    getInvestorTypes,
    getInvestmentExperiences,
    getPreferredInvestmentAmounts,
    getInvestorInterests,
  } = useAuth();

  const isInvestor = String(user?.role_id) === INVESTOR_ROLE_ID;

  const isVerified = user?.is_verified === '2' || user?.is_verified_bool === true;
  const isSuspended = user?.is_verified === '4';
  const locked = isVerified || isSuspended;

  // COMMON
  const [cityName, setCityName] = useState('');
  const [stateId, setStateId] = useState('');
  const [stateName, setStateName] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [about, setAbout] = useState('');
  const [experience, setExperience] = useState('');
  const [avgResponseTime, setAvgResponseTime] = useState('');

  // NON-INVESTOR
  const [registrationTypeId, setRegistrationTypeId] = useState('');
  const [registrationName, setRegistrationName] = useState('');
  const [registrationLicenseNumber, setRegistrationLicenseNumber] = useState('');
  const [registeredAddress, setRegisteredAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [branches, setBranches] = useState('');
  const [registrationDetails, setRegistrationDetails] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [logo, setLogo] = useState('');
  const [services, setServices] = useState(''); // ✅ NEW

  // INVESTOR
  const [investorTypeId, setInvestorTypeId] = useState('');
  const [investorTypeName, setInvestorTypeName] = useState('');
  const [investmentExperienceId, setInvestmentExperienceId] = useState('');
  const [investmentExperienceName, setInvestmentExperienceName] = useState('');
  const [preferredAmountId, setPreferredAmountId] = useState('');
  const [preferredAmountName, setPreferredAmountName] = useState('');
  const [investorInterestId, setInvestorInterestId] = useState('');
  const [investorInterestName, setInvestorInterestName] = useState('');

  // MASTERS
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [registrationTypes, setRegistrationTypes] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [regTypesLoading, setRegTypesLoading] = useState(false);

  const [investorTypes, setInvestorTypes] = useState([]);
  const [investmentExperiences, setInvestmentExperiences] = useState([]);
  const [preferredAmounts, setPreferredAmounts] = useState([]);
  const [investorInterests, setInvestorInterests] = useState([]);
  const [investorMastersLoading, setInvestorMastersLoading] = useState(false);

  // PHOTO
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [profilePhotoLoading, setProfilePhotoLoading] = useState(false);

  // GALLERY
  const [gallery, setGallery] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState(null);

  const [saving, setSaving] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [loading, setLoading] = useState(true);

  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  const loadStates = async () => {
    try {
      setStatesLoading(true);
      const res = await getStates();
      if (res?.success && Array.isArray(res.states)) {
        setStates(res.states.map((s) => ({ value: String(s.state_id), label: s.state_name })));
      }
    } catch (e) {
      console.log('❌ States load error:', e);
    } finally {
      setStatesLoading(false);
    }
  };

  const loadDistricts = async (sid) => {
    if (!sid) { setDistricts([]); return; }
    try {
      setDistrictsLoading(true);
      const res = await getDistricts(sid);
      if (res?.success && Array.isArray(res.districts)) {
        setDistricts(res.districts.map((d) => ({ value: String(d.district_id), label: d.district_name })));
      } else {
        setDistricts([]);
      }
    } catch (e) {
      console.log('❌ Districts load error:', e);
      setDistricts([]);
    } finally {
      setDistrictsLoading(false);
    }
  };

  const loadRegistrationTypes = async () => {
    try {
      setRegTypesLoading(true);
      const res = await getRegistrationTypes();
      if (res?.success && Array.isArray(res.registrationTypes)) {
        setRegistrationTypes(res.registrationTypes.map((r) => ({
          value: r.registration_type_id, label: r.registration_name,
        })));
      }
    } catch (e) {
      console.log('❌ Registration types load error:', e);
    } finally {
      setRegTypesLoading(false);
    }
  };

  const loadInvestorMasters = async () => {
    try {
      setInvestorMastersLoading(true);
      const [typesRes, expRes, amtRes, intRes] = await Promise.all([
        getInvestorTypes(),
        getInvestmentExperiences(),
        getPreferredInvestmentAmounts(),
        getInvestorInterests(),
      ]);
      if (typesRes?.success && Array.isArray(typesRes.investorTypes)) {
        setInvestorTypes(typesRes.investorTypes.map((t) => ({
          value: String(t.investor_type_id), label: t.investor_type_name,
        })));
      }
      if (expRes?.success && Array.isArray(expRes.investmentExperiences)) {
        setInvestmentExperiences(expRes.investmentExperiences.map((e) => ({
          value: String(e.investment_experience_id), label: e.investment_experience_name,
        })));
      }
      if (amtRes?.success && Array.isArray(amtRes.preferredInvestmentAmounts)) {
        setPreferredAmounts(amtRes.preferredInvestmentAmounts.map((a) => ({
          value: String(a.preferred_investment_amount_id),
          label: a.preferred_investment_amount_name,
        })));
      }
      if (intRes?.success && Array.isArray(intRes.investorInterests)) {
        setInvestorInterests(intRes.investorInterests.map((i) => ({
          value: String(i.investor_interest_id), label: i.investor_interest_name,
        })));
      }
    } catch (e) {
      console.log('❌ Investor masters load error:', e);
    } finally {
      setInvestorMastersLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      if (!user?.user_id) { setLoading(false); return; }

      loadStates();
      if (isInvestor) loadInvestorMasters();
      else loadRegistrationTypes();

      try {
        setLoading(true);
        const profileRes = await fetchUserProfile(user.user_id);

        if (profileRes?.success && profileRes.user) {
          const u = profileRes.user;

          setCityName(safeValue(u.city_name));
          setStateId(safeValue(u.state_id));
          setStateName(safeValue(u.state_name));
          setDistrictId(safeValue(u.district_id));
          setDistrictName(safeValue(u.district_name));

          setAbout(safeValue(u.about));
          setExperience(safeValue(u.experience));
          setAvgResponseTime(safeValue(u.avg_response_time));

          setRegistrationTypeId(safeValue(u.registration_type_id));
          setRegistrationName(safeValue(u.registration_name));
          setRegistrationLicenseNumber(safeValue(u.registration_license_number));
          setRegisteredAddress(safeValue(u.registered_address));
          setWebsite(safeValue(u.website));
          setBranches(safeValue(u.branches));
          setRegistrationDetails(safeValue(u.registration_details));
          setRegistrationNumber(safeValue(u.registration_number));
          setLogo(safeValue(u.logo));
          setServices(safeValue(u.services)); // ✅ NEW

          setInvestorTypeId(safeValue(u.investor_type_id));
          setInvestorTypeName(safeValue(u.investor_type_name));
          setInvestmentExperienceId(safeValue(u.investment_experience_id));
          setInvestmentExperienceName(safeValue(u.investment_experience_name));
          setPreferredAmountId(safeValue(u.preferred_investment_amount_id));
          setPreferredAmountName(safeValue(u.preferred_investment_amount_name));
          setInvestorInterestId(safeValue(u.investor_interest_id));
          setInvestorInterestName(safeValue(u.investor_interest_name));

          if (u.profile_photo) {
            let fullUrl;
            try { fullUrl = buildImageUrl(u.profile_photo); } catch (err) { fullUrl = null; }
            setProfilePhoto(fullUrl);
          } else {
            setProfilePhoto(null);
          }

          if (u.state_id) await loadDistricts(u.state_id);
        }
      } catch (e) {
        console.log('❌ Profile load error:', e);
      }

      setGalleryLoading(true);
      try {
        const res = await getUserGallery(user.user_id);
        if (res?.success) {
          const rawPhotos = res.photos || [];
          const mapped = rawPhotos.map((p) => {
            let fullUrl = null;
            try { fullUrl = buildImageUrl(p.gallery_photo); } catch (err) {}
            return { ...p, gallery_photo: fullUrl };
          });
          setGallery(mapped);
        }
      } catch (e) {
        console.log('❌ Gallery load error:', e);
      } finally {
        setGalleryLoading(false);
      }

      setLoading(false);
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.user_id]);

  const guardLocked = () => {
    if (locked) {
      Alert.alert(
        '🔒 Profile Locked',
        isSuspended
          ? 'Your account has been suspended. Please contact the admin to edit your profile.'
          : 'Your account has been verified. Verified profiles cannot be edited. Please contact the admin for any changes.',
        [{ text: 'OK' }]
      );
      return true;
    }
    return false;
  };

  const pickProfilePhoto = async () => {
    if (guardLocked()) return;
    haptic();
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        return Alert.alert('Permission needed', 'Gallery access is required to select a photo.');
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: false,
        quality: 0.85,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      setProfilePhotoLoading(true);
      const res = await uploadProfilePhoto(
        user.user_id, asset.uri, asset.fileName || `profile_${Date.now()}.jpg`
      );
      if (res.success) {
        setProfilePhoto(buildImageUrl(res.profile_photo));
        haptic('medium');
      } else {
        Alert.alert('Error', res.error || 'Upload failed. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setProfilePhotoLoading(false);
    }
  };

  const handleDeleteProfilePhoto = () => {
    if (guardLocked()) return;
    Alert.alert(
      'Remove Profile Photo?',
      'This will remove your profile avatar.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            haptic('heavy');
            setProfilePhotoLoading(true);
            const res = await deleteProfilePhoto(user.user_id);
            setProfilePhotoLoading(false);
            if (res.success) { setProfilePhoto(null); haptic('medium'); }
            else Alert.alert('Error', res.error || 'Delete failed. Please try again.');
          },
        },
      ]
    );
  };

  const pickMultipleGalleryImages = async () => {
    if (guardLocked()) return;
    haptic();
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        return Alert.alert('Permission needed', 'Gallery access is required to select a photo.');
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: false,
        quality: 0.85,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      setUploadingIndex(gallery.length);
      try {
        const res = await uploadGalleryPhoto(
          user.user_id, asset.uri, asset.fileName || `photo_${Date.now()}.jpg`
        );
        if (res.success) {
          const newPhoto = {
            user_gallery_id: res.user_gallery_id,
            gallery_photo: buildImageUrl(res.gallery_photo),
            gallery_photo_raw: res.gallery_photo,
            isNew: true,
          };
          setGallery((prev) => [...prev, newPhoto]);
          haptic('medium');
          Alert.alert('Success', 'Photo uploaded successfully!');
        } else {
          Alert.alert('Error', res.error || 'Upload failed. Please try again.');
        }
      } catch (err) {
        Alert.alert('Error', 'Upload failed. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleDeleteGalleryPhoto = (galleryId) => {
    if (guardLocked()) return;
    Alert.alert(
      'Delete Photo?',
      'This gallery photo will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            haptic('heavy');
            const res = await deleteGalleryPhoto(user.user_id, galleryId);
            if (res.success) {
              setGallery((prev) => prev.filter((p) => p.user_gallery_id !== galleryId));
            } else {
              Alert.alert('Error', res.error || 'Delete failed. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleSave = async () => {
    if (locked) {
      Alert.alert(
        '🔒 Profile Locked',
        isSuspended
          ? 'Your account has been suspended. Please contact the admin to save changes.'
          : 'Your account has been verified. Verified profiles cannot be saved. Please contact the admin for any changes.',
        [{ text: 'OK' }]
      );
      return;
    }
    haptic('medium');
    setSaving(true);

    const payload = {
      user_id: user.user_id,
      city_name: cityName.trim(),
      state_id: stateId,
      district_id: districtId,
      about: about.trim(),
      experience: experience.trim(),
      avg_response_time: avgResponseTime.trim(),
    };

    if (isInvestor) {
      payload.investor_type_id = investorTypeId;
      payload.investment_experience_id = investmentExperienceId;
      payload.preferred_investment_amount_id = preferredAmountId;
      payload.investor_interest_id = investorInterestId;
    } else {
      payload.registration_type_id = registrationTypeId;
      payload.registration_license_number = registrationLicenseNumber.trim();
      payload.logo = logo.trim();
      payload.registered_address = registeredAddress.trim();
      payload.website = website.trim();
      payload.branches = branches.trim();
      payload.registration_details = registrationDetails.trim();
      payload.registration_number = registrationNumber.trim();
      payload.services = services.trim(); // ✅ NEW
    }

    const result = await updateUserDetails(payload);
    setSaving(false);

    if (result.success) {
      haptic('medium');
      Alert.alert('Success', 'Profile saved successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Error', result.error || 'Failed to save. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={C.navy} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 20, 30) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => { haptic(); navigation.goBack(); }}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={20} color={C.navy} />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>
            {locked ? 'View Profile' : 'Complete Profile'}
          </Text>
          {locked && (
            <View style={styles.topBarLockIcon}>
              <Feather name="lock" size={16} color={C.red} />
            </View>
          )}
        </View>

        <View style={[styles.mainWrap, isTablet && styles.mainWrapTablet]}>
          <View style={[styles.formColumn, isTablet && styles.formColumnTablet]}>
            {locked && <LockBanner />}

            <PreviewCard
              user={user}
              primaryPhoto={profilePhoto}
              about={about}
              experience={experience}
              cityName={cityName}
              stateName={stateName}
              districtName={districtName}
            />

            {/* 1. PROFILE PHOTO */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderBar}>
                <SectionNumber num={1} />
                <Text style={styles.sectionHeaderTitle}>Profile Photo</Text>
                {locked && <Feather name="lock" size={13} color={C.gold} style={{ marginLeft: 'auto' }} />}
              </View>

              <View style={styles.sectionBody}>
                <Text style={styles.fieldHint}>
                  This is your main avatar shown everywhere across the app
                </Text>

                <View style={styles.profilePhotoWrap}>
                  {profilePhotoLoading ? (
                    <View style={styles.profilePhotoLoading}>
                      <ActivityIndicator color={C.navy} />
                    </View>
                  ) : profilePhoto ? (
                    <Image source={{ uri: profilePhoto }} style={styles.profilePhotoImage} />
                  ) : (
                    <View style={styles.profilePhotoEmpty}>
                      <MaterialCommunityIcons name="account-circle" size={56} color={C.textLight} />
                    </View>
                  )}
                </View>

                {!locked && (
                  <View style={styles.profilePhotoActions}>
                    <TouchableOpacity
                      style={styles.profilePhotoBtn}
                      onPress={pickProfilePhoto}
                      disabled={profilePhotoLoading}
                      activeOpacity={0.85}
                    >
                      <Feather name={profilePhoto ? 'edit-2' : 'upload'} size={14} color={C.white} />
                      <Text style={styles.profilePhotoBtnText}>
                        {profilePhoto ? 'CHANGE PHOTO' : 'UPLOAD PHOTO'}
                      </Text>
                    </TouchableOpacity>

                    {profilePhoto && (
                      <TouchableOpacity
                        style={[styles.profilePhotoBtn, styles.profilePhotoDeleteBtn]}
                        onPress={handleDeleteProfilePhoto}
                        disabled={profilePhotoLoading}
                        activeOpacity={0.85}
                      >
                        <Feather name="trash-2" size={14} color={C.red} />
                        <Text style={[styles.profilePhotoBtnText, { color: C.red }]}>
                          REMOVE
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            </View>

            {/* 2. GALLERY */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderBar}>
                <SectionNumber num={2} />
                <Text style={styles.sectionHeaderTitle}>Gallery Photos</Text>
                {locked && <Feather name="lock" size={13} color={C.gold} style={{ marginLeft: 'auto' }} />}
              </View>

              <View style={styles.sectionBody}>
                <Text style={styles.fieldHint}>
                  Extra photos shown only in your Media tab (not as avatar)
                </Text>

                {!locked && (
                  <>
                    <TouchableOpacity
                      style={styles.addPhotoBtn}
                      onPress={pickMultipleGalleryImages}
                      disabled={uploadingIndex !== null}
                      activeOpacity={0.8}
                    >
                      {uploadingIndex !== null ? (
                        <>
                          <ActivityIndicator size="small" color={C.white} />
                          <Text style={styles.addPhotoText}>UPLOADING...</Text>
                        </>
                      ) : (
                        <>
                          <Feather name="plus" size={16} color={C.white} />
                          <Text style={styles.addPhotoText}>ADD GALLERY PHOTOS</Text>
                        </>
                      )}
                    </TouchableOpacity>
                    <Text style={{ fontSize: 11, color: C.textMuted, marginBottom: 8, fontWeight: '700' }}>
                      📌 Upload 100 KB only
                    </Text>
                  </>
                )}

                {galleryLoading ? (
                  <View style={styles.galleryLoader}>
                    <ActivityIndicator color={C.navy} />
                  </View>
                ) : gallery.length > 0 ? (
                  <>
                    <Text style={{ fontSize: 11, color: C.textMuted, marginBottom: 8 }}>
                      {gallery.length} photo(s) in gallery
                    </Text>
                    <View style={styles.galleryGrid}>
                      {gallery.map((item, i) => (
                        <View key={item.user_gallery_id || i} style={styles.galleryItemWrap}>
                          <Image source={{ uri: item.gallery_photo }} style={styles.galleryItem} />
                          {!locked && (
                            <View style={styles.galleryActions}>
                              <TouchableOpacity
                                style={[styles.actionBtn, { backgroundColor: C.red }]}
                                onPress={() => handleDeleteGalleryPhoto(item.user_gallery_id)}
                              >
                                <Feather name="trash-2" size={10} color={C.white} />
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  </>
                ) : (
                  <View style={styles.emptyGallery}>
                    <Feather name="image" size={28} color={C.textLight} />
                    <Text style={styles.emptyGalleryText}>No gallery photos</Text>
                  </View>
                )}

                <View style={styles.galleryHint}>
                  <Feather name="info" size={11} color={C.textMuted} />
                  <Text style={styles.galleryHintText}>
                    Gallery photos appear only in your Media tab. They never become your profile avatar.
                  </Text>
                </View>
              </View>
            </View>

            {/* 3. LOCATION */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderBar}>
                <SectionNumber num={3} />
                <Text style={styles.sectionHeaderTitle}>Location</Text>
                {locked && <Feather name="lock" size={13} color={C.gold} style={{ marginLeft: 'auto' }} />}
              </View>

              <View style={styles.sectionBody}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>City Name</Text>
                  <View style={[styles.inputWrap, locked && styles.inputWrapLocked]}>
                    <Feather name="map-pin" size={15} color={C.textMuted} />
                    <TextInput
                      style={[styles.input, locked && { color: C.textMuted }]}
                      placeholder="Enter your city"
                      placeholderTextColor={C.textLight}
                      value={cityName}
                      onChangeText={setCityName}
                      editable={!locked}
                    />
                    {locked && <Feather name="lock" size={13} color={C.textMuted} />}
                  </View>
                </View>

                <DropdownField
                  label="State"
                  placeholder="Select State"
                  value={stateId}
                  valueLabel={stateName}
                  options={states}
                  onSelect={(val, lbl) => {
                    setStateId(val);
                    setStateName(lbl);
                    setDistrictId('');
                    setDistrictName('');
                    loadDistricts(val);
                  }}
                  icon="home"
                  loading={statesLoading}
                  disabled={locked}
                />

                <DropdownField
                  label="District"
                  placeholder={stateId ? 'Select District' : 'Select State first'}
                  value={districtId}
                  valueLabel={districtName}
                  options={districts}
                  onSelect={(val, lbl) => { setDistrictId(val); setDistrictName(lbl); }}
                  icon="map"
                  loading={districtsLoading}
                  disabled={locked || !stateId}
                />
              </View>
            </View>

            {/* 4. ROLE-SPECIFIC */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderBar}>
                <SectionNumber num={4} />
                <Text style={styles.sectionHeaderTitle}>
                  {isInvestor ? 'Investment Preferences' : 'Registration Details'}
                </Text>
                {locked && <Feather name="lock" size={13} color={C.gold} style={{ marginLeft: 'auto' }} />}
              </View>

              <View style={styles.sectionBody}>
                {isInvestor ? (
                  <>
                    <DropdownField
                      label="Investor Type"
                      placeholder="Select Investor Type"
                      value={investorTypeId}
                      valueLabel={investorTypeName}
                      options={investorTypes}
                      onSelect={(v, l) => { setInvestorTypeId(v); setInvestorTypeName(l); }}
                      icon="user"
                      loading={investorMastersLoading}
                      disabled={locked}
                    />
                    <DropdownField
                      label="Investment Experience"
                      placeholder="Select Experience"
                      value={investmentExperienceId}
                      valueLabel={investmentExperienceName}
                      options={investmentExperiences}
                      onSelect={(v, l) => { setInvestmentExperienceId(v); setInvestmentExperienceName(l); }}
                      icon="award"
                      loading={investorMastersLoading}
                      disabled={locked}
                    />

                    <DropdownField
                      label="Preferred Investment Amount"
                      placeholder="Select Amount Range"
                      value={preferredAmountId}
                      valueLabel={preferredAmountName}
                      options={preferredAmounts}
                      onSelect={(v, l) => { setPreferredAmountId(v); setPreferredAmountName(l); }}
                      iconNode={<RupeeIcon size={15} color={C.textMuted} />}
                      loading={investorMastersLoading}
                      disabled={locked}
                    />

                    <DropdownField
                      label="Investor Interest"
                      placeholder="Select Interest"
                      value={investorInterestId}
                      valueLabel={investorInterestName}
                      options={investorInterests}
                      onSelect={(v, l) => { setInvestorInterestId(v); setInvestorInterestName(l); }}
                      icon="target"
                      loading={investorMastersLoading}
                      disabled={locked}
                    />
                  </>
                ) : (
                  <>
                    <DropdownField
                      label="Registration Type"
                      placeholder="Select Registration Type"
                      value={registrationTypeId}
                      valueLabel={registrationName}
                      options={registrationTypes}
                      onSelect={(val, lbl) => { setRegistrationTypeId(val); setRegistrationName(lbl); }}
                      icon="award"
                      loading={regTypesLoading}
                      disabled={locked}
                    />
                    <View style={styles.fieldGroup}>
                      <Text style={styles.label}>License / Registration Number</Text>
                      <View style={[styles.inputWrap, locked && styles.inputWrapLocked]}>
                        <Feather name="hash" size={15} color={C.textMuted} />
                        <TextInput
                          style={[styles.input, locked && { color: C.textMuted }]}
                          placeholder="e.g. INH000123456"
                          placeholderTextColor={C.textLight}
                          value={registrationLicenseNumber}
                          onChangeText={setRegistrationLicenseNumber}
                          autoCapitalize="characters"
                          editable={!locked}
                        />
                        {locked && <Feather name="lock" size={13} color={C.textMuted} />}
                      </View>
                    </View>
                  </>
                )}
              </View>
            </View>

            {/* 5. ABOUT */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderBar}>
                <SectionNumber num={5} />
                <Text style={styles.sectionHeaderTitle}>About</Text>
                {locked && <Feather name="lock" size={13} color={C.gold} style={{ marginLeft: 'auto' }} />}
              </View>

              <View style={styles.sectionBody}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>About Me</Text>
                  <View style={[styles.inputWrap, styles.multilineInputWrap, locked && styles.inputWrapLocked]}>
                    <Feather name="user" size={15} color={C.textMuted} style={{ marginTop: 3 }} />
                    <TextInput
                      style={[styles.input, styles.multilineInput, locked && { color: C.textMuted }]}
                      placeholder="Tell others about yourself..."
                      placeholderTextColor={C.textLight}
                      value={about}
                      onChangeText={setAbout}
                      multiline
                      editable={!locked}
                    />
                  </View>
                </View>
              </View>
            </View>

            {/* 6. BUSINESS — non-investor */}
            {!isInvestor && (
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeaderBar}>
                  <SectionNumber num={6} />
                  <Text style={styles.sectionHeaderTitle}>Business Presence</Text>
                  {locked && <Feather name="lock" size={13} color={C.gold} style={{ marginLeft: 'auto' }} />}
                </View>

                <View style={styles.sectionBody}>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Registered Address</Text>
                    <View style={[styles.inputWrap, styles.multilineInputWrap, locked && styles.inputWrapLocked]}>
                      <Feather name="map-pin" size={15} color={C.textMuted} style={{ marginTop: 3 }} />
                      <TextInput
                        style={[styles.input, styles.multilineInput, locked && { color: C.textMuted }]}
                        placeholder="Enter your address"
                        placeholderTextColor={C.textLight}
                        value={registeredAddress}
                        onChangeText={setRegisteredAddress}
                        multiline
                        editable={!locked}
                      />
                    </View>
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Website</Text>
                    <View style={[styles.inputWrap, locked && styles.inputWrapLocked]}>
                      <Feather name="globe" size={15} color={C.textMuted} />
                      <TextInput
                        style={[styles.input, locked && { color: C.textMuted }]}
                        placeholder="https://example.com"
                        placeholderTextColor={C.textLight}
                        value={website}
                        onChangeText={setWebsite}
                        autoCapitalize="none"
                        editable={!locked}
                      />
                    </View>
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Branches</Text>
                    <View style={[styles.inputWrap, locked && styles.inputWrapLocked]}>
                      <Feather name="git-branch" size={15} color={C.textMuted} />
                      <TextInput
                        style={[styles.input, locked && { color: C.textMuted }]}
                        placeholder="e.g. Delhi, Mumbai, Bangalore"
                        placeholderTextColor={C.textLight}
                        value={branches}
                        onChangeText={setBranches}
                        editable={!locked}
                      />
                    </View>
                  </View>

                  {/* ✅ NEW — Services field */}
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Services</Text>
                    <View style={[styles.inputWrap, styles.multilineInputWrap, locked && styles.inputWrapLocked]}>
                      <Feather name="briefcase" size={15} color={C.textMuted} style={{ marginTop: 3 }} />
                      <TextInput
                        style={[styles.input, styles.multilineInput, locked && { color: C.textMuted }]}
                        placeholder="e.g. Mutual Funds, Insurance, Tax Planning, Wealth Management"
                        placeholderTextColor={C.textLight}
                        value={services}
                        onChangeText={setServices}
                        multiline
                        editable={!locked}
                      />
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* 7. PROFESSIONAL METRICS */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderBar}>
                <SectionNumber num={isInvestor ? 6 : 7} />
                <Text style={styles.sectionHeaderTitle}>Professional Metrics</Text>
                {locked && <Feather name="lock" size={13} color={C.gold} style={{ marginLeft: 'auto' }} />}
              </View>

              <View style={styles.sectionBody}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Experience</Text>
                  <View style={[styles.inputWrap, locked && styles.inputWrapLocked]}>
                    <Feather name="award" size={15} color={C.textMuted} />
                    <TextInput
                      style={[styles.input, locked && { color: C.textMuted }]}
                      placeholder="e.g. 8 Years"
                      placeholderTextColor={C.textLight}
                      value={experience}
                      onChangeText={setExperience}
                      editable={!locked}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Avg Response Time</Text>
                  <View style={[styles.inputWrap, locked && styles.inputWrapLocked]}>
                    <Feather name="clock" size={15} color={C.textMuted} />
                    <TextInput
                      style={[styles.input, locked && { color: C.textMuted }]}
                      placeholder="e.g. < 1 Hr"
                      placeholderTextColor={C.textLight}
                      value={avgResponseTime}
                      onChangeText={setAvgResponseTime}
                      editable={!locked}
                    />
                  </View>
                </View>
              </View>
            </View>

            {!locked ? (
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSave}
                disabled={saving}
                activeOpacity={0.85}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={C.white} />
                ) : (
                  <>
                    <Feather name="save" size={16} color={C.white} />
                    <Text style={styles.saveBtnText}>SAVE PROFILE</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <View style={styles.lockedFooter}>
                <View style={styles.lockedFooterIcon}>
                  <Feather name="lock" size={18} color={C.white} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.lockedFooterTitle}>Profile Verified</Text>
                  <Text style={styles.lockedFooterSub}>
                    Verified profiles cannot be edited. Please contact the admin for any changes.
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>MARKET CONNECT • v1.0.0</Text>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  loadingContainer: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: C.textMuted, fontWeight: '600', fontSize: 13 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    marginBottom: 12,
    paddingTop: 18,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: C.surfaceAlt,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.border,
  },
  topBarTitle: {
    fontSize: 16, fontWeight: '900', color: C.navy, letterSpacing: 0.3, right: 150,
  },
  topBarLockIcon: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: C.redSoft,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: C.red + '40',
  },

  lockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.redSoft,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.red + '40',
    borderLeftWidth: 4,
    borderLeftColor: C.red,
    padding: 14,
    marginBottom: 12,
  },
  lockIconCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: C.red,
    justifyContent: 'center', alignItems: 'center',
  },
  lockTitle: {
    fontSize: 14, fontWeight: '900', color: C.red, letterSpacing: 0.3,
    marginBottom: 3,
  },
  lockSub: {
    fontSize: 11.5, color: C.textDark, fontWeight: '600', lineHeight: 16,
  },

  scrollView: { flex: 1 },
  scrollContent: {},

  mainWrap: { paddingHorizontal: 10, gap: 12 },
  mainWrapTablet: { flexDirection: 'row', paddingHorizontal: 16, gap: 16 },
  formColumn: { gap: 12 },
  formColumnTablet: { flex: 1.6 },

  sectionCard: {
    backgroundColor: C.white, borderRadius: 8, borderWidth: 1,
    borderColor: C.border, overflow: 'hidden',
  },
  sectionHeaderBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 10, backgroundColor: C.navy,
  },
  sectionNum: {
    width: 26, height: 26, borderRadius: 13, backgroundColor: C.gold,
    justifyContent: 'center', alignItems: 'center',
  },
  sectionNumText: { color: C.navyDeep, fontSize: 13, fontWeight: '900' },
  sectionHeaderTitle: { color: C.white, fontSize: 15, fontWeight: '900', letterSpacing: 0.3 },
  sectionBody: { padding: 14 },

  fieldGroup: { marginBottom: 12 },
  label: {
    fontSize: 11.5, fontWeight: '800', color: C.navy, letterSpacing: 0.2, marginBottom: 6,
  },
  fieldHint: {
    fontSize: 11, color: C.textMuted, fontWeight: '600', lineHeight: 15, marginBottom: 12,
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: C.white, borderRadius: 6, borderWidth: 1.5,
    borderColor: C.border, paddingHorizontal: 12, minHeight: 44,
  },
  inputWrapLocked: {
    backgroundColor: C.surfaceAlt,
    borderColor: C.border,
    opacity: 0.85,
  },
  multilineInputWrap: { alignItems: 'flex-start', paddingTop: 10, minHeight: 80 },
  multilineInput: { minHeight: 60, textAlignVertical: 'top' },
  input: {
    flex: 1, fontSize: 13, color: C.textDark, fontWeight: '600', paddingVertical: 8,
  },

  profilePhotoWrap: {
    alignSelf: 'center', width: 120, height: 120, borderRadius: 60,
    backgroundColor: C.surfaceAlt, borderWidth: 3, borderColor: C.gold,
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden', marginBottom: 14,
  },
  profilePhotoImage: { width: '100%', height: '100%' },
  profilePhotoEmpty: { justifyContent: 'center', alignItems: 'center' },
  profilePhotoLoading: { justifyContent: 'center', alignItems: 'center' },
  profilePhotoActions: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  profilePhotoBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: C.navy, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6,
  },
  profilePhotoDeleteBtn: { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.red },
  profilePhotoBtnText: { color: C.white, fontSize: 11.5, fontWeight: '900', letterSpacing: 0.5 },

  addPhotoBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: C.navy, paddingVertical: 12, paddingHorizontal: 14,
    borderRadius: 6, marginBottom: 12,
  },
  addPhotoText: { color: C.white, fontSize: 11.5, fontWeight: '900', letterSpacing: 1 },
  galleryLoader: { paddingVertical: 20, alignItems: 'center' },
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  galleryItemWrap: {
    width: 80, height: 80, borderRadius: 6, overflow: 'hidden',
    borderWidth: 1.5, borderColor: C.border, position: 'relative',
  },
  galleryItem: { width: '100%', height: '100%' },
  galleryActions: {
    position: 'absolute', bottom: 3, right: 3, flexDirection: 'row', gap: 3,
  },
  actionBtn: {
    width: 20, height: 20, borderRadius: 10, backgroundColor: C.navy,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.white,
  },
  emptyGallery: { alignItems: 'center', paddingVertical: 24, gap: 6 },
  emptyGalleryText: { fontSize: 12, color: C.textMuted, fontWeight: '700', marginTop: 4 },
  galleryHint: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingTop: 8,
    borderTopWidth: 1, borderTopColor: C.borderLight, borderStyle: 'dashed',
  },
  galleryHintText: {
    flex: 1, fontSize: 10, color: C.textMuted, fontWeight: '500', lineHeight: 14,
  },

  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: C.navy, paddingVertical: 14, borderRadius: 8, marginTop: 4,
  },
  saveBtnText: { color: C.white, fontSize: 13, fontWeight: '900', letterSpacing: 1 },

  lockedFooter: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.redSoft, borderRadius: 8,
    borderWidth: 1.5, borderColor: C.red + '40',
    paddingVertical: 14, paddingHorizontal: 16, marginTop: 4,
  },
  lockedFooterIcon: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: C.red,
    justifyContent: 'center', alignItems: 'center',
  },
  lockedFooterTitle: {
    fontSize: 13, fontWeight: '900', color: C.red, letterSpacing: 0.3, marginBottom: 2,
  },
  lockedFooterSub: {
    fontSize: 11, color: C.textDark, fontWeight: '600', lineHeight: 15,
  },

  previewCard: {
    backgroundColor: C.white, borderRadius: 8, borderWidth: 1,
    borderColor: C.border, overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  previewHeaderText: {
    color: C.white, fontSize: 11.5, fontWeight: '900', letterSpacing: 0.6,
  },
  previewBody: { padding: 14 },
  previewAvatarRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  previewAvatarWrap: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: C.surfaceAlt,
    borderWidth: 2, borderColor: C.border, justifyContent: 'center',
    alignItems: 'center', overflow: 'hidden',
  },
  previewAvatar: { width: '100%', height: '100%' },
  previewNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  previewName: {
    fontSize: 15, fontWeight: '900', color: C.navy,
    letterSpacing: -0.2, flexShrink: 1,
  },
  previewRole: { fontSize: 11.5, color: C.textMuted, fontWeight: '700', marginTop: 2 },
  previewLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  previewLocation: {
    fontSize: 11, color: C.textMuted, fontWeight: '600', flexShrink: 1,
  },
  previewAbout: {
    fontSize: 11.5, color: C.textDark, fontWeight: '600', lineHeight: 16, marginBottom: 10,
  },
  previewStats: {
    flexDirection: 'row', gap: 16, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: C.borderLight,
  },
  previewStatItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  previewStatLabel: { fontSize: 9, color: C.textMuted, fontWeight: '700' },
  previewStatValue: {
    fontSize: 10.5, color: C.navy, fontWeight: '900', marginTop: 1,
  },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: C.white, borderTopLeftRadius: 16, borderTopRightRadius: 16,
    maxHeight: '70%', paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  modalTitle: { fontSize: 15, fontWeight: '900', color: C.navy },
  modalItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: C.borderLight,
  },
  modalItemSelected: { backgroundColor: C.blueSoft },
  modalItemText: { fontSize: 13, color: C.textDark, fontWeight: '600', flex: 1 },
  modalItemTextSelected: { color: C.blue, fontWeight: '800' },
  modalEmpty: { paddingVertical: 40, alignItems: 'center' },
  modalEmptyText: { fontSize: 13, color: C.textMuted, fontWeight: '600' },

  footer: {
    alignItems: 'center', marginTop: 24, marginBottom: 20, paddingHorizontal: 16,
  },
  footerLine: { width: 40, height: 2, backgroundColor: C.gold, marginBottom: 10 },
  footerText: {
    fontSize: 9.5, color: C.textMuted, fontWeight: '900', letterSpacing: 1.2,
  },
});
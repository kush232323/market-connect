// import React from 'react';
// import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

// export default function RoleCard({
//   title,
//   description,
//   icon,
//   isSelected,
//   onPress,
// }) {
//   return (
//     <TouchableOpacity
//       style={[styles.card, isSelected && styles.selectedCard]}
//       onPress={onPress}
//     >
//       <Text style={styles.icon}>{icon}</Text>
//       <View style={styles.textContainer}>
//         <Text style={[styles.title, isSelected && styles.selectedTitle]}>
//           {title}
//         </Text>
//         <Text style={[styles.description, isSelected && styles.selectedDescription]}>
//           {description}
//         </Text>
//       </View>
//     </TouchableOpacity>
//   );
// }

// const styles = StyleSheet.create({
//   card: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#fff',
//     padding: 16,
//     borderRadius: 12,
//     marginVertical: 6,
//     borderWidth: 1,
//     borderColor: '#e0e0e0',
//   },
//   selectedCard: {
//     backgroundColor: '#667eea',
//     borderColor: '#667eea',
//   },
//   icon: {
//     fontSize: 32,
//     marginRight: 16,
//   },
//   textContainer: {
//     flex: 1,
//   },
//   title: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   selectedTitle: {
//     color: '#fff',
//   },
//   description: {
//     fontSize: 14,
//     color: '#666',
//   },
//   selectedDescription: {
//     color: '#fff',
//   },
// });
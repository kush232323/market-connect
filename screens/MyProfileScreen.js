// import React from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   Image,
//   Switch,
// } from 'react-native';
// import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

// export default function MyProfileScreen({ navigation }) {
//   const [notifications, setNotifications] = React.useState(true);

//   const menuItems = [
//     { icon: 'person-outline', title: 'Personal Information', onPress: () => {} },
//     { icon: 'card-outline', title: 'Subscription Plan', value: 'Premium Plan', onPress: () => navigation.navigate('PlansPricing') },
//     { icon: 'time-outline', title: 'Payment History', onPress: () => {} },
//     { icon: 'gift-outline', title: 'Refer & Earn', onPress: () => {} },
//     { icon: 'settings-outline', title: 'Settings', onPress: () => {} },
//   ];

//   return (
//     <ScrollView style={styles.container}>
//       <View style={styles.header}>
//         <View style={styles.profileImageContainer}>
//           <Image
//             source={{ uri: 'https://ui-avatars.com/api/?name=Rahul+Verma&background=667eea&color=fff&size=100' }}
//             style={styles.profileImage}
//           />
//           <TouchableOpacity style={styles.editIcon}>
//             <Ionicons name="camera" size={20} color="#fff" />
//           </TouchableOpacity>
//         </View>
//         <Text style={styles.name}>Rahul Verma</Text>
//         <Text style={styles.role}>Investor</Text>
//       </View>

//       <View style={styles.statsContainer}>
//         <TouchableOpacity style={styles.statItem}>
//           <Text style={styles.statValue}>12</Text>
//           <Text style={styles.statLabel}>Connections</Text>
//         </TouchableOpacity>
//         <TouchableOpacity style={styles.statItem}>
//           <Text style={styles.statValue}>8</Text>
//           <Text style={styles.statLabel}>Chats</Text>
//         </TouchableOpacity>
//         <TouchableOpacity style={styles.statItem}>
//           <Text style={styles.statValue}>5</Text>
//           <Text style={styles.statLabel}>Bookmarks</Text>
//         </TouchableOpacity>
//       </View>

//       <View style={styles.menuSection}>
//         {menuItems.map((item, index) => (
//           <TouchableOpacity
//             key={index}
//             style={styles.menuItem}
//             onPress={item.onPress}
//           >
//             <Ionicons name={item.icon} size={22} color="#667eea" />
//             <Text style={styles.menuTitle}>{item.title}</Text>
//             {item.value && (
//               <View style={styles.menuValue}>
//                 <Text style={styles.menuValueText}>{item.value}</Text>
//                 <Ionicons name="chevron-forward" size={18} color="#ccc" />
//               </View>
//             )}
//             {!item.value && (
//               <Ionicons name="chevron-forward" size={18} color="#ccc" />
//             )}
//           </TouchableOpacity>
//         ))}
        
//         <View style={styles.menuItem}>
//           <Ionicons name="notifications-outline" size={22} color="#667eea" />
//           <Text style={styles.menuTitle}>Notifications</Text>
//           <Switch
//             value={notifications}
//             onValueChange={setNotifications}
//             trackColor={{ false: '#ccc', true: '#667eea' }}
//           />
//         </View>
//       </View>

//       <TouchableOpacity style={styles.logoutButton}>
//         <Text style={styles.logoutText}>Logout</Text>
//       </TouchableOpacity>
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f5f5f5',
//   },
//   header: {
//     backgroundColor: '#fff',
//     alignItems: 'center',
//     paddingVertical: 30,
//     borderBottomLeftRadius: 20,
//     borderBottomRightRadius: 20,
//   },
//   profileImageContainer: {
//     position: 'relative',
//     marginBottom: 12,
//   },
//   profileImage: {
//     width: 100,
//     height: 100,
//     borderRadius: 50,
//   },
//   editIcon: {
//     position: 'absolute',
//     bottom: 0,
//     right: 0,
//     backgroundColor: '#667eea',
//     borderRadius: 20,
//     padding: 8,
//   },
//   name: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   role: {
//     fontSize: 14,
//     color: '#667eea',
//     marginTop: 4,
//   },
//   statsContainer: {
//     flexDirection: 'row',
//     backgroundColor: '#fff',
//     margin: 16,
//     padding: 20,
//     borderRadius: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   statItem: {
//     flex: 1,
//     alignItems: 'center',
//   },
//   statValue: {
//     fontSize: 22,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   statLabel: {
//     fontSize: 12,
//     color: '#999',
//     marginTop: 4,
//   },
//   menuSection: {
//     backgroundColor: '#fff',
//     marginHorizontal: 16,
//     borderRadius: 12,
//     overflow: 'hidden',
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f0f0f0',
//   },
//   menuTitle: {
//     flex: 1,
//     fontSize: 16,
//     color: '#333',
//     marginLeft: 12,
//   },
//   menuValue: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   menuValueText: {
//     fontSize: 14,
//     color: '#667eea',
//     marginRight: 8,
//   },
//   logoutButton: {
//     margin: 16,
//     padding: 16,
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#ff4444',
//   },
//   logoutText: {
//     color: '#ff4444',
//     fontSize: 16,
//     fontWeight: '600',
//   },
// });

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

function MyProfileScreen() {
  return (
    <View style={styles.container}>
      
      <MaterialCommunityIcons 
        name="account-clock-outline" 
        size={80} 
        color="#031b44" 
      />

      <Text style={styles.title}>Coming Soon</Text>

      <Text style={styles.subtitle}>
        Profile feature is under development.
      </Text>

    </View>
  );
}

export default MyProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 15,
    color: '#031b44',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 8,
    color: '#777',
  },
});
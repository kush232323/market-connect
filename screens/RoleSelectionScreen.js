import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';

const PRIMARY = '#031b44';
const PRIMARY_DARK = '#021538';
const PRIMARY_LIGHT = '#0a2a5e';
const GOLD = '#FFD700';
const WHITE = '#FFFFFF';
const GRAY = '#94A3B8';
const BLACK = '#000000';

export default function RoleSelectionScreen({ navigation }) {
  const [selectedRole, setSelectedRole] = useState(null);

  const roles = [
    {
      id: 'investor',
      title: 'Investor',
      description: 'I want to invest and grow my wealth',
      icon: 'trending-up',
      iconLib: 'MaterialCommunityIcons',
      gradient: ['#1e3a5f', '#0f2a4a'],
    },
    {
      id: 'advisor',
      title: 'Advisor',
      description: 'I provide advice to investors',
      icon: 'briefcase',
      iconLib: 'Ionicons',
      gradient: ['#1e3a5f', '#0f2a4a'],
    },
    {
      id: 'broker',
      title: 'Broker',
      description: 'I help investors with trading & services',
      icon: 'bank',
      iconLib: 'MaterialCommunityIcons',
      gradient: ['#1e3a5f', '#0f2a4a'],
    },
    {
      id: 'educator',
      title: 'Educator',
      description: 'I teach & guide about markets',
      icon: 'school',
      iconLib: 'MaterialCommunityIcons',
      gradient: ['#1e3a5f', '#0f2a4a'],
    },
  ];

  const getIcon = (role) => {
    const IconComponent = role.iconLib === 'Ionicons' ? Ionicons : MaterialCommunityIcons;
    // Selected role icon = BLACK, Unselected = WHITE
    return <IconComponent name={role.icon} size={32} color={selectedRole === role.id ? BLACK : WHITE} />;
  };

  const handleContinue = () => {
    if (selectedRole) {
      navigation.replace('ProfileSetup');
    }
  };

  return (
    <LinearGradient
      colors={[PRIMARY, PRIMARY_DARK]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {/* Animated Background Pattern */}
      <View style={styles.backgroundPattern}>
        <View style={styles.patternCircle1} />
        <View style={styles.patternCircle2} />
        <View style={styles.patternCircle3} />
      </View>

      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#FFD700', '#FFA500']}
              style={styles.logoGradient}
            >
              <MaterialCommunityIcons name="chart-line" size={32} color={PRIMARY} />
            </LinearGradient>
          </View>
          <Text style={styles.title}>Market Connect</Text>
          <Text style={styles.subtitle}>Select Your Role</Text>
          <View style={styles.divider} />
          <Text style={styles.description}>
            Choose one option that best describes you
          </Text>
        </View>

        {/* Roles Section */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.rolesContainer}
        >
          {roles.map((role) => (
            <TouchableOpacity
              key={role.id}
              activeOpacity={0.9}
              onPress={() => setSelectedRole(role.id)}
            >
              <LinearGradient
                colors={selectedRole === role.id ? [PRIMARY_LIGHT, PRIMARY] : ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                style={[
                  styles.roleCard,
                  selectedRole === role.id && styles.selectedRoleCard,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.roleIconContainer}>
                  <LinearGradient
                    colors={selectedRole === role.id ? [GOLD, '#FFA500'] : ['#1e3a5f', '#0f2a4a']}
                    style={styles.roleIconGradient}
                  >
                    {getIcon(role)}
                  </LinearGradient>
                  {selectedRole === role.id && (
                    <View style={styles.checkBadge}>
                      <MaterialCommunityIcons name="check-circle" size={20} color={GOLD} />
                    </View>
                  )}
                </View>
                <View style={styles.roleTextContainer}>
                  <Text style={[
                    styles.roleTitle,
                    selectedRole === role.id && styles.selectedRoleTitle
                  ]}>
                    {role.title}
                  </Text>
                  <Text style={[
                    styles.roleDescription,
                    selectedRole === role.id && styles.selectedRoleDescription
                  ]}>
                    {role.description}
                  </Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueButton, !selectedRole && styles.disabledButton]}
          onPress={handleContinue}
          disabled={!selectedRole}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={selectedRole ? [GOLD, '#FFA500'] : ['#64748B', '#475569']}
            style={styles.continueGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.continueButtonText}>
              {selectedRole ? 'Continue to Profile Setup' : 'Select a Role to Continue'}
            </Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color={PRIMARY} />
          </LinearGradient>
        </TouchableOpacity>

        {/* Footer Note */}
        <Text style={styles.footerNote}>
          You can change your role later from settings
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundPattern: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  patternCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 215, 0, 0.03)',
    top: -50,
    right: -50,
  },
  patternCircle2: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255, 215, 0, 0.02)',
    bottom: -100,
    left: -100,
  },
  patternCircle3: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 215, 0, 0.03)',
    top: '40%',
    right: -50,
  },
  content: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: WHITE,
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '700',
    color: GOLD,
    textAlign: 'center',
    marginTop: 8,
  },
  divider: {
    width: 60,
    height: 3,
    backgroundColor: GOLD,
    marginVertical: 16,
    borderRadius: 2,
  },
  description: {
    fontSize: 14,
    color: GRAY,
    textAlign: 'center',
    lineHeight: 20,
  },
  rolesContainer: {
    paddingBottom: 20,
    gap: 12,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
    overflow: 'hidden',
  },
  selectedRoleCard: {
    borderColor: GOLD,
    borderWidth: 1.5,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  roleIconContainer: {
    position: 'relative',
    marginRight: 16,
  },
  roleIconGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: PRIMARY,
    borderRadius: 12,
  },
  roleTextContainer: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: WHITE,
    marginBottom: 4,
  },
  selectedRoleTitle: {
    color: GOLD,
  },
  roleDescription: {
    fontSize: 13,
    color: GRAY,
    lineHeight: 18,
  },
  selectedRoleDescription: {
    color: '#CBD5E1',
  },
  continueButton: {
    marginTop: 24,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.6,
  },
  continueGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: PRIMARY,
    textAlign: 'center',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    color: GRAY,
    marginBottom: 20,
  },
});
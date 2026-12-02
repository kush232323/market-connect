// components/SearchBar.js — Premium Reusable (Right Icon Removed)
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

// ═══════════════════════════════════════════
// PALETTE
// ═══════════════════════════════════════════
const C = {
  navy: '#003366',
  navyDark: '#001F3F',
  gold: '#C8A951',
  goldBright: '#FFD700',
  green: '#138808',
  bg: '#F0F2F5',
  white: '#FFFFFF',
  gray: '#5A6B7B',
  grayLight: '#8B9AAB',
  border: '#D0D7DE',
  textPrimary: '#1A2B3C',
};

export default function SearchBar({
  placeholder = 'Search verified professionals...',
  value = '',
  onChangeText,
  onPress,
  editable = false,
  autoFocus = false,
  showIcon = true,
  rightSlot = null,
  style,
  navigateTo = 'SearchBarScreen',
  autoNavigate = true,
}) {
  const navigation = useNavigation();
  const isEditable = editable && typeof onChangeText === 'function';

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else if (autoNavigate && navigation && !isEditable) {
      navigation.navigate(navigateTo);
    }
  };

  return (
    <View style={[styles.wrap, style]}>
      {/* Search Icon */}
      {showIcon && (
        <View style={styles.iconWrap}>
          <Feather name="search" size={16} color={C.navy} />
        </View>
      )}

      {/* Input or Pressable */}
      {isEditable ? (
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={C.grayLight}
          value={value}
          onChangeText={onChangeText}
          autoFocus={autoFocus}
          returnKeyType="search"
        />
      ) : (
        <TouchableOpacity
          style={styles.pressable}
          activeOpacity={0.7}
          onPress={handlePress}
        >
          <Text
            style={[
              styles.pressableText,
              !placeholder && styles.pressableTextEmpty,
            ]}
            numberOfLines={1}
          >
            {placeholder}
          </Text>
        </TouchableOpacity>
      )}

      {/* Right Slot (custom) */}
      {rightSlot}
    </View>
  );
}

// ═══════════════════════════════════════════
// OPTIONAL: PageDivider Integrated Search
// ═══════════════════════════════════════════
export function SearchBarWithDivider({
  label = 'Quick Search',
  ...searchBarProps
}) {
  return (
    <View>
      {/* Divider */}
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        {label && (
          <View style={styles.dividerLabel}>
            <MaterialCommunityIcons
              name="rhombus-medium"
              size={8}
              color={C.gold}
            />
            <Text style={styles.dividerText}>{label}</Text>
            <MaterialCommunityIcons
              name="rhombus-medium"
              size={8}
              color={C.gold}
            />
          </View>
        )}
        <View style={styles.dividerLine} />
      </View>

      {/* Search Bar */}
      <SearchBar {...searchBarProps} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 6,
    paddingLeft: 6,
    paddingRight: 6,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: C.border,
    gap: 8,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    marginHorizontal: 8,
  },

  // Search icon circle
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 4,
    backgroundColor: '#EDF2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // TextInput (editable)
  input: {
    flex: 1,
    fontSize: 13,
    color: C.navy,
    fontWeight: '600',
    paddingVertical: 8,
  },

  // Pressable text (read-only mode)
  pressable: {
    flex: 1,
    paddingVertical: 10,
  },
  pressableText: {
    fontSize: 13,
    color: C.grayLight,
    fontWeight: '600',
  },
  pressableTextEmpty: {
    color: C.grayLight,
  },

  // ══════ Divider Styles ══════
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 8,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
  },
  dividerLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.bg,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  dividerText: {
    fontSize: 9.5,
    color: C.gold,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
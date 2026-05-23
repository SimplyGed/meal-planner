import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Constants from 'expo-constants';
import { useTheme } from '../theme';
import { s } from '../styles';

const version = Constants.expoConfig?.version ?? '1.0.0';

export default function SettingsScreen() {
  const { colors, isDark, themeMode, setThemeMode } = useTheme();

  const options = [
    { key: 'system', label: 'Automatic', description: 'Match device settings', icon: '\uD83D\uDCF1' },
    { key: 'light', label: 'Light', description: 'Always use light mode', icon: '\u2600\uFE0F' },
    { key: 'dark', label: 'Dark', description: 'Always use dark mode', icon: '\uD83C\uDF19' },
  ];

  return (
    <View style={[s.screenContainer, { paddingHorizontal: 20, paddingTop: 16 }]}>
      <Text style={[s.screenTitle, { color: colors.text }]}>Settings</Text>
      <Text style={[s.screenSubtitle, { color: colors.textMuted }]}>Customize your app preferences</Text>

      <View style={[s.settingsSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[s.settingsSectionTitle, { color: colors.textMuted }]}>APPEARANCE</Text>
        {options.map((opt, index) => {
          const isSelected = themeMode === opt.key;
          const isLast = index === options.length - 1;
          return (
            <TouchableOpacity
              key={opt.key}
              style={[
                s.settingsOption,
                !isLast && { borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
              ]}
              onPress={() => setThemeMode(opt.key)}
              activeOpacity={0.5}
            >
              <Text style={{ fontSize: 22, marginRight: 14 }}>{opt.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, color: colors.textSecondary, fontWeight: isSelected ? '600' : '400' }}>{opt.label}</Text>
                <Text style={{ fontSize: 13, color: colors.textFaint, marginTop: 1 }}>{opt.description}</Text>
              </View>
              <View style={[s.radio, { borderColor: isSelected ? colors.accent : colors.textFaint }]}>
                {isSelected ? <View style={[s.radioInner, { backgroundColor: colors.accent }]} /> : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={{ fontSize: 13, color: colors.textFaint, marginTop: 8, marginHorizontal: 4, lineHeight: 18 }}>
        {themeMode === 'system'
          ? 'Currently using ' + (isDark ? 'dark' : 'light') + ' mode based on your device settings.'
          : 'The app will always use ' + themeMode + ' mode regardless of device settings.'}
      </Text>

      <View style={{ flex: 1 }} />
      <Text style={{ fontSize: 13, color: colors.textFaint, textAlign: 'center', paddingBottom: 16 }}>
        Version {version}
      </Text>
    </View>
  );
}

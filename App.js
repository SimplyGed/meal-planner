import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, Appearance } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { THEME_KEY, THEME_MODE_KEY } from './src/constants';
import { ThemeContext, LIGHT, DARK } from './src/theme';
import { s } from './src/styles';
import PlanScreen from './src/screens/PlanScreen';
import MealsScreen from './src/screens/MealsScreen';
import GroceryScreen from './src/screens/GroceryScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import AssignmentsScreen from './src/screens/AssignmentsScreen';
import SplashScreen from './src/screens/SplashScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState('plan');
  const [refreshKey, setRefreshKey] = useState(0);
  const [themeMode, setThemeModeState] = useState('system');
  const [systemScheme, setSystemScheme] = useState('light');
  const [themeLoaded, setThemeLoaded] = useState(false);

  // Detect system theme on mount and listen for changes
  useEffect(() => {
    const current = Appearance.getColorScheme();
    if (current) setSystemScheme(current);

    const listener = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme || 'light');
    });

    // Re-read after a short delay to catch late initialization on Android
    const timeout = setTimeout(() => {
      const delayed = Appearance.getColorScheme();
      if (delayed) setSystemScheme(delayed);
    }, 500);

    return () => {
      listener.remove();
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(THEME_MODE_KEY).then((val) => {
      if (val === 'light' || val === 'dark' || val === 'system') {
        setThemeModeState(val);
      } else {
        AsyncStorage.getItem(THEME_KEY).then((oldVal) => {
          if (oldVal === 'dark') setThemeModeState('dark');
          else setThemeModeState('system');
        }).catch(() => {});
      }
      setThemeLoaded(true);
    }).catch(() => setThemeLoaded(true));
  }, []);

  const setThemeMode = useCallback(async (mode) => {
    setThemeModeState(mode);
    try { await AsyncStorage.setItem(THEME_MODE_KEY, mode); } catch (e) {}
  }, []);

  const handleMealsChanged = useCallback(() => { setRefreshKey((k) => k + 1); }, []);

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
  const colors = isDark ? DARK : LIGHT;
  const themeValue = useMemo(() => ({ colors, isDark, themeMode, setThemeMode }), [colors, isDark, themeMode, setThemeMode]);

  if (!themeLoaded) return <SplashScreen />;

  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={themeValue}>
        <SafeAreaView style={[s.safeArea, { backgroundColor: colors.bg }]}>
          <StatusBar style={colors.statusBar} />

          <View style={s.content}>
            {activeTab === 'plan' ? (
              <PlanScreen refreshKey={refreshKey} />
            ) : activeTab === 'meals' ? (
              <MealsScreen onMealsChanged={handleMealsChanged} />
            ) : activeTab === 'assignments' ? (
              <AssignmentsScreen refreshKey={refreshKey} />
            ) : activeTab === 'grocery' ? (
              <GroceryScreen refreshKey={refreshKey} />
            ) : (
              <SettingsScreen />
            )}
          </View>

          <View style={[s.tabBar, { backgroundColor: colors.tabBg, borderTopColor: colors.tabBorder }]}>
            <TouchableOpacity style={s.tab} onPress={() => setActiveTab('plan')}>
              <Text style={s.tabIcon}>{'\uD83D\uDCC5'}</Text>
              <Text style={[s.tabLabel, { color: activeTab === 'plan' ? colors.accent : colors.tabInactive }]}>Meal Plan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.tab} onPress={() => setActiveTab('meals')}>
              <Text style={s.tabIcon}>{'\uD83C\uDF7D'}</Text>
              <Text style={[s.tabLabel, { color: activeTab === 'meals' ? colors.accent : colors.tabInactive }]}>My Meals</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.tab} onPress={() => setActiveTab('assignments')}>
              <Text style={s.tabIcon}>{'\uD83D\uDCCC'}</Text>
              <Text style={[s.tabLabel, { color: activeTab === 'assignments' ? colors.accent : colors.tabInactive }]}>Assign Days</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.tab} onPress={() => setActiveTab('grocery')}>
              <Text style={s.tabIcon}>{'\uD83D\uDED2'}</Text>
              <Text style={[s.tabLabel, { color: activeTab === 'grocery' ? colors.accent : colors.tabInactive }]}>Grocery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.tab} onPress={() => setActiveTab('settings')}>
              <Text style={s.tabIcon}>{'\u2699\uFE0F'}</Text>
              <Text style={[s.tabLabel, { color: activeTab === 'settings' ? colors.accent : colors.tabInactive }]}>Settings</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}

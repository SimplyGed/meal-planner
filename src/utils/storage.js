import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { MEALS_KEY, PLAN_KEY, ASSIGNMENTS_KEY, DEFAULT_MEALS } from '../constants';

export function saveWithRetry(key, value, label) {
  const attempt = () => AsyncStorage.setItem(key, JSON.stringify(value)).catch((e) => {
    console.error(`Failed to save ${label}`, e);
    return new Promise((resolve) => {
      Alert.alert('Save Error', `Your ${label} could not be saved.`, [
        { text: 'Dismiss', style: 'cancel', onPress: resolve },
        { text: 'Retry', onPress: () => attempt().then(resolve) },
      ]);
    });
  });
  return attempt();
}

export async function loadMeals() {
  try {
    const json = await AsyncStorage.getItem(MEALS_KEY);
    if (json !== null) return JSON.parse(json);
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(DEFAULT_MEALS));
    return DEFAULT_MEALS;
  } catch (e) { return DEFAULT_MEALS; }
}

export async function saveMeals(meals) {
  return saveWithRetry(MEALS_KEY, meals, 'meals');
}

export async function loadPlan() {
  try {
    const json = await AsyncStorage.getItem(PLAN_KEY);
    return json !== null ? JSON.parse(json) : null;
  } catch (e) { return null; }
}

export async function savePlan(plan) {
  return saveWithRetry(PLAN_KEY, plan, 'meal plan');
}

export async function loadAssignments() {
  try {
    const json = await AsyncStorage.getItem(ASSIGNMENTS_KEY);
    return json !== null ? JSON.parse(json) : null;
  } catch (e) { return null; }
}

export async function saveAssignments(assignments) {
  return saveWithRetry(ASSIGNMENTS_KEY, assignments, 'meal assignments');
}

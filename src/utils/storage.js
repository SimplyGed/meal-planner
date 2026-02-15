import AsyncStorage from '@react-native-async-storage/async-storage';

const MEALS_KEY = '@mealplanner_meals';
const PLAN_KEY = '@mealplanner_plan';

const DEFAULT_MEALS = [
  'Spaghetti Bolognese',
  'Chicken Stir Fry',
  'Fish & Chips',
  'Tacos',
  'Grilled Salmon',
  'Pizza',
  'Beef Curry',
  'Roast Chicken',
  'Pasta Carbonara',
  'Burgers',
];

export const loadMeals = async () => {
  try {
    const json = await AsyncStorage.getItem(MEALS_KEY);
    if (json !== null) {
      return JSON.parse(json);
    }
    // First launch: save and return defaults
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(DEFAULT_MEALS));
    return DEFAULT_MEALS;
  } catch (e) {
    console.error('Failed to load meals', e);
    return DEFAULT_MEALS;
  }
};

export const saveMeals = async (meals) => {
  try {
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(meals));
  } catch (e) {
    console.error('Failed to save meals', e);
  }
};

export const loadPlan = async () => {
  try {
    const json = await AsyncStorage.getItem(PLAN_KEY);
    return json !== null ? JSON.parse(json) : null;
  } catch (e) {
    console.error('Failed to load plan', e);
    return null;
  }
};

export const savePlan = async (plan) => {
  try {
    await AsyncStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  } catch (e) {
    console.error('Failed to save plan', e);
  }
};

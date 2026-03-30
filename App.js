import React, { useState, useEffect, useCallback, createContext, useContext, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  StatusBar as RNStatusBar,
  Appearance,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import * as SystemUI from 'expo-system-ui';

// ─── Constants ───────────────────────────────────────────────────────
const MEALS_KEY = '@mealplanner_meals_v2';
const PLAN_KEY = '@mealplanner_plan';
const GROCERY_EXTRAS_KEY = '@mealplanner_grocery_extras';
const GROCERY_ORDER_KEY = '@mealplanner_grocery_order';
const GROCERY_REMOVED_KEY = '@mealplanner_grocery_removed';
const GROCERY_CHECKED_KEY = '@mealplanner_grocery_checked';
const THEME_KEY = '@mealplanner_theme';
const THEME_MODE_KEY = '@mealplanner_theme_mode'; // "light" | "dark" | "system"
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SCREEN_HEIGHT = Dimensions.get('window').height;

const DEFAULT_MEALS = [
  { name: 'Spaghetti Bolognese', ingredients: ['spaghetti', 'ground beef', 'tomato sauce', 'onion', 'garlic', 'parmesan'] },
  { name: 'Chicken Stir Fry', ingredients: ['chicken breast', 'bell pepper', 'broccoli', 'soy sauce', 'rice', 'garlic'] },
  { name: 'Fish & Chips', ingredients: ['white fish fillets', 'potatoes', 'flour', 'oil', 'lemon', 'peas'] },
  { name: 'Tacos', ingredients: ['tortillas', 'ground beef', 'lettuce', 'tomato', 'cheese', 'sour cream', 'salsa'] },
  { name: 'Grilled Salmon', ingredients: ['salmon fillets', 'lemon', 'olive oil', 'asparagus', 'garlic', 'butter'] },
  { name: 'Pizza', ingredients: ['pizza dough', 'mozzarella', 'tomato sauce', 'pepperoni', 'mushrooms', 'olive oil'] },
  { name: 'Beef Curry', ingredients: ['beef chunks', 'curry paste', 'coconut milk', 'onion', 'potatoes', 'rice'] },
  { name: 'Roast Chicken', ingredients: ['whole chicken', 'potatoes', 'carrots', 'onion', 'garlic', 'olive oil', 'rosemary'] },
  { name: 'Pasta Carbonara', ingredients: ['spaghetti', 'bacon', 'eggs', 'parmesan', 'garlic', 'black pepper'] },
  { name: 'Burgers', ingredients: ['ground beef', 'burger buns', 'lettuce', 'tomato', 'cheese', 'onion', 'ketchup'] },
];

// ─── Theme ───────────────────────────────────────────────────────────
const LIGHT = {
  bg: '#FAFAFA',
  card: '#FFF',
  cardAlt: '#F8FAFC',
  text: '#1A1A1A',
  textSecondary: '#333',
  textTertiary: '#555',
  textMuted: '#888',
  textFaint: '#AAA',
  textPlaceholder: '#999',
  border: '#ECECEC',
  borderLight: '#F0F0F0',
  borderFaint: '#F5F5F5',
  inputBg: '#FFF',
  inputBorder: '#E0E0E0',
  accent: '#4A90D9',
  accentLight: '#EBF3FB',
  accentDisabled: '#B0C4DE',
  btnSecondaryBg: '#F0F0F0',
  btnSecondaryText: '#666',
  removeBg: '#F0F0F0',
  removeText: '#999',
  warningBg: '#FFF3E0',
  warningText: '#E65100',
  checkedBg: '#F5F5F5',
  checkedBorder: '#E8E8E8',
  checkedText: '#AAA',
  tabBg: '#FFF',
  tabBorder: '#ECECEC',
  tabInactive: '#999',
  modalOverlay: 'rgba(0,0,0,0.4)',
  modalBg: '#FFF',
  modalInputBg: '#F5F5F5',
  statusBar: 'dark',
};

const DARK = {
  bg: '#121212',
  card: '#1E1E1E',
  cardAlt: '#252525',
  text: '#E8E8E8',
  textSecondary: '#D0D0D0',
  textTertiary: '#B0B0B0',
  textMuted: '#888',
  textFaint: '#666',
  textPlaceholder: '#666',
  border: '#333',
  borderLight: '#2A2A2A',
  borderFaint: '#252525',
  inputBg: '#1E1E1E',
  inputBorder: '#444',
  accent: '#5A9FE8',
  accentLight: '#1A2A3A',
  accentDisabled: '#3A5A7A',
  btnSecondaryBg: '#2A2A2A',
  btnSecondaryText: '#AAA',
  removeBg: '#2A2A2A',
  removeText: '#777',
  warningBg: '#2A1A00',
  warningText: '#FFB74D',
  checkedBg: '#1A1A1A',
  checkedBorder: '#2A2A2A',
  checkedText: '#555',
  tabBg: '#1A1A1A',
  tabBorder: '#333',
  tabInactive: '#666',
  modalOverlay: 'rgba(0,0,0,0.6)',
  modalBg: '#1E1E1E',
  modalInputBg: '#2A2A2A',
  statusBar: 'light',
};

const ThemeContext = createContext({ colors: LIGHT, isDark: false, themeMode: 'system', setThemeMode: () => {} });
const useTheme = () => useContext(ThemeContext);

// ─── Storage helpers ─────────────────────────────────────────────────
function saveWithRetry(key, value, label) {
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

async function loadMeals() {
  try {
    const json = await AsyncStorage.getItem(MEALS_KEY);
    if (json !== null) return JSON.parse(json);
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(DEFAULT_MEALS));
    return DEFAULT_MEALS;
  } catch (e) { return DEFAULT_MEALS; }
}

async function saveMeals(meals) {
  return saveWithRetry(MEALS_KEY, meals, 'meals');
}

async function loadPlan() {
  try {
    const json = await AsyncStorage.getItem(PLAN_KEY);
    return json !== null ? JSON.parse(json) : null;
  } catch (e) { return null; }
}

async function savePlan(plan) {
  return saveWithRetry(PLAN_KEY, plan, 'meal plan');
}

// ─── Meals Screen ────────────────────────────────────────────────────
function MealsScreen({ onMealsChanged }) {
  const { colors } = useTheme();
  const [meals, setMeals] = useState([]);
  const [newMeal, setNewMeal] = useState('');
  const [editingMeal, setEditingMeal] = useState(null);
  const [ingredientText, setIngredientText] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);

  useEffect(() => { loadMeals().then(setMeals); }, []);

  const addMeal = async () => {
    const trimmed = newMeal.trim();
    if (trimmed.length === 0) return;
    if (meals.some((m) => m.name.toLowerCase() === trimmed.toLowerCase())) {
      Alert.alert('Duplicate', 'This meal is already in your list.');
      return;
    }
    const newItem = { name: trimmed, ingredients: [] };
    const updated = [...meals, newItem].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
    setMeals(updated);
    await saveMeals(updated);
    if (onMealsChanged) onMealsChanged();
    setNewMeal('');
    setEditingMeal(newItem);
    setEditModalVisible(true);
  };

  const removeMeal = (meal) => {
    Alert.alert('Remove Meal', 'Remove "' + meal.name + '" from your list?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        const updated = meals.filter((m) => m.name !== meal.name);
        setMeals(updated);
        await saveMeals(updated);
        if (onMealsChanged) onMealsChanged();
      }},
    ]);
  };

  const openIngredientEditor = (meal) => { setEditingMeal({ ...meal }); setIngredientText(''); setEditModalVisible(true); };

  const addIngredient = async () => {
    const trimmed = ingredientText.trim();
    if (trimmed.length === 0 || editingMeal == null) return;
    if (editingMeal.ingredients.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      Alert.alert('Duplicate', 'This ingredient is already listed.');
      return;
    }
    const updatedMeal = { ...editingMeal, ingredients: [...editingMeal.ingredients, trimmed].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())) };
    setEditingMeal(updatedMeal);
    const updatedMeals = meals.map((m) => (m.name === updatedMeal.name ? updatedMeal : m));
    setMeals(updatedMeals);
    await saveMeals(updatedMeals);
    if (onMealsChanged) onMealsChanged();
    setIngredientText('');
  };

  const removeIngredient = async (ingredient) => {
    if (editingMeal == null) return;
    const updatedMeal = { ...editingMeal, ingredients: editingMeal.ingredients.filter((i) => i !== ingredient) };
    setEditingMeal(updatedMeal);
    const updatedMeals = meals.map((m) => (m.name === updatedMeal.name ? updatedMeal : m));
    setMeals(updatedMeals);
    await saveMeals(updatedMeals);
    if (onMealsChanged) onMealsChanged();
  };

  const closeEditModal = () => { setEditModalVisible(false); setEditingMeal(null); setIngredientText(''); };

  const isDisabled = newMeal.trim().length === 0;
  const isIngDisabled = ingredientText.trim().length === 0;

  return (
    <KeyboardAvoidingView style={[s.screenContainer, { paddingHorizontal: 20, paddingTop: 16 }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={[s.screenTitle, { color: colors.text }]}>My Meals</Text>
      <Text style={[s.screenSubtitle, { color: colors.textMuted }]}>{meals.length} meals available</Text>

      <View style={s.inputRow}>
        <TextInput style={[s.textInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} placeholder="Add a new meal..." placeholderTextColor={colors.textPlaceholder} value={newMeal} onChangeText={setNewMeal} onSubmitEditing={addMeal} returnKeyType="done" />
        <TouchableOpacity style={[s.addBtn, { backgroundColor: isDisabled ? colors.accentDisabled : colors.accent }]} onPress={addMeal} disabled={isDisabled}>
          <Text style={s.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList data={meals} keyExtractor={(item, index) => item.name + '-' + index} contentContainerStyle={s.listContent}
        ListEmptyComponent={<Text style={[s.emptyText, { color: colors.textMuted }]}>No meals yet. Add some meals to get started!</Text>}
        renderItem={({ item }) => {
          const count = item.ingredients.length;
          return (
            <TouchableOpacity style={[s.mealRow, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => openIngredientEditor(item)}>
              <View style={s.mealInfo}>
                <Text style={[s.mealText, { color: colors.textSecondary }]}>{item.name}</Text>
                <Text style={{ fontSize: 13, color: colors.textFaint }}>{count === 0 ? 'No ingredients - tap to add' : count + ' ingredient' + (count !== 1 ? 's' : '')}</Text>
              </View>
              <TouchableOpacity onPress={() => removeMeal(item)} style={[s.removeBtn, { backgroundColor: colors.removeBg }]}>
                <Text style={{ color: colors.removeText, fontSize: 14, fontWeight: '600' }}>x</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
      />

      <Modal visible={editModalVisible} animationType="slide" transparent={true} onRequestClose={closeEditModal}>
        <View style={[s.modalOverlay, { backgroundColor: colors.modalOverlay }]}>
          <View style={[s.ingredientSheet, { backgroundColor: colors.modalBg }]}>
            <View style={[s.modalHeader, { borderBottomColor: colors.borderLight }]}>
              <Text style={[s.modalTitle, { color: colors.text }]} numberOfLines={1}>{editingMeal != null ? editingMeal.name : ''}</Text>
              <TouchableOpacity onPress={closeEditModal}><Text style={{ fontSize: 16, fontWeight: '600', color: colors.accent }}>Done</Text></TouchableOpacity>
            </View>
            <View style={[s.ingredientInputRow]}>
              <TextInput style={[s.ingredientInput, { backgroundColor: colors.modalInputBg, color: colors.text }]} placeholder="Add ingredient..." placeholderTextColor={colors.textPlaceholder} value={ingredientText} onChangeText={setIngredientText} onSubmitEditing={addIngredient} returnKeyType="done" />
              <TouchableOpacity style={[s.addIngBtn, { backgroundColor: isIngDisabled ? colors.accentDisabled : colors.accent }]} onPress={addIngredient} disabled={isIngDisabled}>
                <Text style={s.addBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <FlatList data={editingMeal != null ? editingMeal.ingredients : []} keyExtractor={(item, index) => item + '-' + index} contentContainerStyle={s.modalList}
              ListEmptyComponent={<Text style={{ textAlign: 'center', color: colors.textFaint, fontSize: 14, marginTop: 30, marginBottom: 20 }}>No ingredients yet. Add some above!</Text>}
              renderItem={({ item }) => (
                <View style={[s.ingredientRow, { borderBottomColor: colors.borderFaint }]}>
                  <Text style={{ fontSize: 16, color: colors.accent, marginRight: 10 }}>{'\u2022'}</Text>
                  <Text style={{ flex: 1, fontSize: 15, color: colors.textSecondary }}>{item}</Text>
                  <TouchableOpacity onPress={() => removeIngredient(item)} style={[s.removeIngBtn, { backgroundColor: colors.removeBg }]}>
                    <Text style={{ color: colors.removeText, fontSize: 14, fontWeight: '600' }}>x</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

// ─── Plan Screen ─────────────────────────────────────────────────────
function PlanScreen({ refreshKey }) {
  const { colors } = useTheme();
  const [meals, setMeals] = useState([]);
  const [plan, setPlan] = useState(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => { loadMeals().then(setMeals); loadPlan().then(setPlan); }, [refreshKey]);

  const generatePlan = async () => {
    if (meals.length < 7) {
      Alert.alert('Not Enough Meals', 'You need at least 7 meals to generate a weekly plan. You currently have ' + meals.length + '. Go to the Meals tab to add more.');
      return;
    }
    const shuffled = [...meals].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 7);
    const newPlan = {};
    DAYS.forEach((day, i) => { newPlan[day] = selected[i].name; });
    setPlan(newPlan);
    await savePlan(newPlan);
    const verified = await loadPlan();
    if (JSON.stringify(verified) !== JSON.stringify(newPlan)) {
      Alert.alert('Warning', 'Your meal plan may not have saved correctly. Please try generating again.');
    }
  };

  const openPicker = (day) => { setSelectedDay(day); setPickerVisible(true); };
  const closePicker = () => { setPickerVisible(false); setSelectedDay(null); };

  const selectMeal = async (mealName) => {
    if (selectedDay == null) return;
    const updated = { ...plan, [selectedDay]: mealName };
    setPlan(updated);
    await savePlan(updated);
    closePicker();
  };

  const clearPlan = () => {
    Alert.alert('Clear Plan', 'Remove the current weekly plan?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: async () => { setPlan(null); await savePlan(null); } },
    ]);
  };

  const sortedMealNames = meals.map((m) => m.name).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

  return (
    <View style={[s.screenContainer, { paddingHorizontal: 20, paddingTop: 16 }]}>
      <Text style={[s.screenTitle, { color: colors.text }]}>Weekly Meal Plan</Text>
      <Text style={[s.screenSubtitle, { color: colors.textMuted }]}>{plan != null ? 'Tap any meal to swap it' : 'Generate a random plan for the week'}</Text>

      <View style={s.buttonRow}>
        <TouchableOpacity style={[s.generateBtn, { backgroundColor: colors.accent }]} onPress={generatePlan}>
          <Text style={s.generateBtnText}>{plan != null ? 'Regenerate' : 'Generate Plan'}</Text>
        </TouchableOpacity>
        {plan != null ? (
          <TouchableOpacity style={[s.clearBtn, { backgroundColor: colors.btnSecondaryBg }]} onPress={clearPlan}>
            <Text style={{ color: colors.btnSecondaryText, fontSize: 16, fontWeight: '500' }}>Clear</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {plan != null ? (
        <ScrollView style={{ flex: 1 }}>
          <View style={[s.tableHeader, { backgroundColor: colors.accent }]}>
            <Text style={[s.headerCell, { width: 110 }]}>Day</Text>
            <Text style={[s.headerCell, { flex: 1 }]}>Meal</Text>
          </View>
          {DAYS.map((day, index) => (
            <TouchableOpacity key={day} style={[s.tableRow, { backgroundColor: index % 2 === 0 ? colors.cardAlt : colors.card, borderBottomColor: colors.borderLight }]} onPress={() => openPicker(day)} activeOpacity={0.6}>
              <Text style={{ width: 110, fontSize: 15, fontWeight: '600', color: colors.textSecondary }}>{day}</Text>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ flex: 1, fontSize: 15, color: colors.textTertiary }} numberOfLines={1}>{plan[day]}</Text>
                <Text style={{ fontSize: 12, color: colors.textFaint, marginLeft: 8 }}>{'\u25BE'}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <View style={s.emptyState}>
          <Text style={s.emptyIcon}>{'\uD83C\uDF7D'}</Text>
          <Text style={[s.emptyTitle, { color: colors.textSecondary }]}>No Plan Yet</Text>
          <Text style={[s.emptyText, { color: colors.textMuted }]}>Tap "Generate Plan" to randomly assign meals to each night of the week.</Text>
        </View>
      )}

      <Modal visible={pickerVisible} animationType="slide" transparent={true} onRequestClose={closePicker}>
        <TouchableOpacity style={[s.modalOverlay, { backgroundColor: colors.modalOverlay }]} activeOpacity={1} onPress={closePicker}>
          <View style={[s.modalSheet, { backgroundColor: colors.modalBg }]}>
            <View style={[s.modalHeader, { borderBottomColor: colors.borderLight }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>{selectedDay != null ? 'Pick meal for ' + selectedDay : 'Pick a meal'}</Text>
              <TouchableOpacity onPress={closePicker}><Text style={{ fontSize: 16, fontWeight: '600', color: colors.accent }}>Done</Text></TouchableOpacity>
            </View>
            <FlatList data={sortedMealNames} keyExtractor={(item, index) => item + '-' + index} contentContainerStyle={s.modalList}
              renderItem={({ item }) => {
                const isCurrent = plan != null && selectedDay != null && plan[selectedDay] === item;
                return (
                  <TouchableOpacity style={[s.optionRow, { borderBottomColor: colors.borderFaint }, isCurrent ? { backgroundColor: colors.accentLight } : null]} onPress={() => selectMeal(item)}>
                    <Text style={[{ flex: 1, fontSize: 16, color: colors.textSecondary }, isCurrent ? { color: colors.accent, fontWeight: '600' } : null]}>{item}</Text>
                    {isCurrent ? <Text style={{ fontSize: 16, color: colors.accent, fontWeight: '700' }}>{'\u2713'}</Text> : null}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// ─── Grocery List Screen ─────────────────────────────────────────────
function GroceryScreen({ refreshKey }) {
  const { colors } = useTheme();
  const [meals, setMeals] = useState([]);
  const [plan, setPlan] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [extraItems, setExtraItems] = useState([]);
  const [removedItems, setRemovedItems] = useState({});
  const [customOrder, setCustomOrder] = useState(null);
  const [newItem, setNewItem] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [m, p, extras, removed, order, checked] = await Promise.all([
        loadMeals(), loadPlan(),
        AsyncStorage.getItem(GROCERY_EXTRAS_KEY).then((v) => (v ? JSON.parse(v) : [])).catch(() => []),
        AsyncStorage.getItem(GROCERY_REMOVED_KEY).then((v) => (v ? JSON.parse(v) : {})).catch(() => ({})),
        AsyncStorage.getItem(GROCERY_ORDER_KEY).then((v) => (v ? JSON.parse(v) : null)).catch(() => null),
        AsyncStorage.getItem(GROCERY_CHECKED_KEY).then((v) => (v ? JSON.parse(v) : {})).catch(() => ({})),
      ]);
      setMeals(m); setPlan(p); setExtraItems(extras); setRemovedItems(removed); setCustomOrder(order); setCheckedItems(checked); setLoaded(true);
    };
    load();
  }, [refreshKey]);

  const saveExtras = async (val) => { setExtraItems(val); await saveWithRetry(GROCERY_EXTRAS_KEY, val, 'grocery list'); };
  const saveRemoved = async (val) => { setRemovedItems(val); await saveWithRetry(GROCERY_REMOVED_KEY, val, 'grocery list'); };
  const saveOrder = async (val) => { setCustomOrder(val); await saveWithRetry(GROCERY_ORDER_KEY, val, 'grocery list'); };
  const saveChecked = async (val) => { setCheckedItems(val); await saveWithRetry(GROCERY_CHECKED_KEY, val, 'grocery list'); };

  const buildMealIngredients = () => {
    if (plan == null || meals.length === 0) return { mealItems: [], missingCount: 0 };
    const plannedMealNames = DAYS.map((day) => plan[day]).filter(Boolean);
    const uniqueNames = [...new Set(plannedMealNames)];
    const aggregated = {};
    let missingCount = 0;
    uniqueNames.forEach((mealName) => {
      const mealObj = meals.find((m) => m.name === mealName);
      if (mealObj != null && mealObj.ingredients.length > 0) {
        mealObj.ingredients.forEach((ing) => {
          const key = ing.toLowerCase();
          if (aggregated[key] == null) aggregated[key] = { name: ing, meals: [], isExtra: false };
          if (!aggregated[key].meals.includes(mealName)) aggregated[key].meals.push(mealName);
        });
      } else if (mealObj == null || mealObj.ingredients.length === 0) { missingCount++; }
    });
    return { mealItems: Object.values(aggregated), missingCount: missingCount };
  };

  const { mealItems, missingCount } = buildMealIngredients();

  const buildFinalList = () => {
    const all = [...mealItems];
    extraItems.forEach((extra) => {
      const key = extra.toLowerCase();
      if (!all.find((a) => a.name.toLowerCase() === key)) all.push({ name: extra, meals: [], isExtra: true });
    });
    const filtered = all.filter((item) => !removedItems[item.name.toLowerCase()]);
    if (customOrder != null && customOrder.length > 0) {
      const orderMap = {};
      customOrder.forEach((key, i) => { orderMap[key] = i; });
      const ordered = []; const unordered = [];
      filtered.forEach((item) => { const key = item.name.toLowerCase(); if (orderMap[key] != null) ordered.push({ item, pos: orderMap[key] }); else unordered.push(item); });
      ordered.sort((a, b) => a.pos - b.pos);
      unordered.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
      return ordered.map((o) => o.item).concat(unordered);
    }
    return filtered.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  };

  const groceryList = loaded ? buildFinalList() : [];
  const totalCount = groceryList.length;

  const toggleItem = async (itemName) => { const key = itemName.toLowerCase(); const next = { ...checkedItems }; if (next[key]) delete next[key]; else next[key] = true; await saveChecked(next); };
  const clearChecked = async () => { await saveChecked({}); };

  const addCustomItem = async () => {
    const trimmed = newItem.trim();
    if (trimmed.length === 0) return;
    const key = trimmed.toLowerCase();
    if (groceryList.some((g) => g.name.toLowerCase() === key)) { Alert.alert('Already listed', 'This item is already on your grocery list.'); return; }
    if (removedItems[key]) { const r = { ...removedItems }; delete r[key]; await saveRemoved(r); }
    else { await saveExtras([...extraItems, trimmed]); }
    if (customOrder != null) await saveOrder([...customOrder, key]);
    setNewItem('');
  };

  const removeItem = async (itemName) => {
    const key = itemName.toLowerCase();
    await saveRemoved({ ...removedItems, [key]: true });
    if (checkedItems[key]) { const c = { ...checkedItems }; delete c[key]; await saveChecked(c); }
    if (customOrder != null) await saveOrder(customOrder.filter((k) => k !== key));
  };

  const moveItem = async (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= groceryList.length) return;
    const currentOrder = groceryList.map((g) => g.name.toLowerCase());
    const temp = currentOrder[index];
    currentOrder[index] = currentOrder[newIndex];
    currentOrder[newIndex] = temp;
    await saveOrder(currentOrder);
  };

  const resetList = () => {
    Alert.alert('Reset Grocery List', 'This will restore all removed items, clear custom items, and reset the order.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: async () => { await saveExtras([]); await saveRemoved({}); await saveOrder(null); await saveChecked({}); } },
    ]);
  };

  const checkedCount = Object.keys(checkedItems).length;
  const isAddDisabled = newItem.trim().length === 0;

  if (!loaded) return <View style={s.screenContainer} />;

  if (plan == null) {
    return (
      <View style={[s.screenContainer, { paddingHorizontal: 20, paddingTop: 16 }]}>
        <Text style={[s.screenTitle, { color: colors.text }]}>Grocery List</Text>
        <View style={s.emptyState}>
          <Text style={s.emptyIcon}>{'\uD83D\uDED2'}</Text>
          <Text style={[s.emptyTitle, { color: colors.textSecondary }]}>No Plan Yet</Text>
          <Text style={[s.emptyText, { color: colors.textMuted }]}>Generate a meal plan first, then come here to see your grocery list.</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={[s.screenContainer, { paddingHorizontal: 20, paddingTop: 16 }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={[s.screenTitle, { color: colors.text }]}>Grocery List</Text>
      <Text style={[s.screenSubtitle, { color: colors.textMuted }]}>
        {totalCount === 0 ? 'Add items or check your meal ingredients' : checkedCount > 0 ? checkedCount + ' of ' + totalCount + ' items checked' : totalCount + ' items needed'}
      </Text>

      <View style={s.inputRow}>
        <TextInput style={[s.textInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} placeholder="Add an item..." placeholderTextColor={colors.textPlaceholder} value={newItem} onChangeText={setNewItem} onSubmitEditing={addCustomItem} returnKeyType="done" />
        <TouchableOpacity style={[s.addBtn, { backgroundColor: isAddDisabled ? colors.accentDisabled : colors.accent }]} onPress={addCustomItem} disabled={isAddDisabled}>
          <Text style={s.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {missingCount > 0 ? (
        <View style={[s.warningBanner, { backgroundColor: colors.warningBg }]}>
          <Text style={{ fontSize: 13, color: colors.warningText, lineHeight: 18 }}>{missingCount + ' meal' + (missingCount !== 1 ? 's have' : ' has') + ' no ingredients. Tap meals in My Meals to add them.'}</Text>
        </View>
      ) : null}

      <View style={s.groceryActions}>
        {checkedCount > 0 ? <TouchableOpacity onPress={clearChecked}><Text style={{ fontSize: 14, color: colors.accent, fontWeight: '500' }}>Uncheck all</Text></TouchableOpacity> : <View />}
        <TouchableOpacity onPress={resetList}><Text style={{ fontSize: 14, color: colors.textFaint, fontWeight: '500' }}>Reset list</Text></TouchableOpacity>
      </View>

      <FlatList data={groceryList} keyExtractor={(item) => item.name.toLowerCase()} contentContainerStyle={s.listContent}
        ListEmptyComponent={<Text style={[s.emptyText, { color: colors.textMuted }]}>No items yet. Add custom items above or check your meal ingredients.</Text>}
        renderItem={({ item, index }) => {
          const isChecked = checkedItems[item.name.toLowerCase()] === true;
          return (
            <View style={[s.groceryRow, { backgroundColor: isChecked ? colors.checkedBg : colors.card, borderColor: isChecked ? colors.checkedBorder : colors.border }]}>
              <View style={s.moveButtons}>
                <TouchableOpacity onPress={() => moveItem(index, -1)} disabled={index === 0} style={s.moveBtn}>
                  <Text style={{ fontSize: 14, color: index === 0 ? colors.textFaint : colors.textMuted }}>{'\u25B2'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => moveItem(index, 1)} disabled={index === groceryList.length - 1} style={s.moveBtn}>
                  <Text style={{ fontSize: 14, color: index === groceryList.length - 1 ? colors.textFaint : colors.textMuted }}>{'\u25BC'}</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={s.groceryMainArea} onPress={() => toggleItem(item.name)} activeOpacity={0.6}>
                <View style={[s.checkbox, isChecked ? { backgroundColor: colors.accent, borderColor: colors.accent } : { borderColor: colors.textFaint }]}>
                  {isChecked ? <Text style={s.checkboxTick}>{'\u2713'}</Text> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.groceryName, isChecked ? { textDecorationLine: 'line-through', color: colors.checkedText } : { color: colors.textSecondary }]}>{item.name}</Text>
                  <Text style={{ fontSize: 12, color: colors.textFaint }}>{item.meals.length > 0 ? item.meals.join(', ') : 'Custom item'}</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={[s.removeGroceryBtn, { backgroundColor: colors.removeBg }]} onPress={() => removeItem(item.name)}>
                <Text style={{ color: colors.removeText, fontSize: 14, fontWeight: '600' }}>x</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </KeyboardAvoidingView>
  );
}

// ─── Settings Screen ─────────────────────────────────────────────────
function SettingsScreen() {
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
    </View>
  );
}

// ─── Main App ────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState('plan');
  const [refreshKey, setRefreshKey] = useState(0);
  const [themeMode, setThemeModeState] = useState('system');
  const [systemScheme, setSystemScheme] = useState('light');
  const [themeLoaded, setThemeLoaded] = useState(false);

  // Detect system theme on mount and listen for changes
  useEffect(() => {
    // Read the current scheme on mount (may be null initially)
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

  if (!themeLoaded) return null;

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

// ─── Static Styles (layout only, colors applied inline) ──────────────
const s = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flex: 1 },
  screenContainer: { flex: 1 },
  screenTitle: { fontSize: 28, fontWeight: '700', marginBottom: 4 },
  screenSubtitle: { fontSize: 14, marginBottom: 20 },
  themeToggle: { position: 'absolute', top: Platform.OS === 'android' ? (RNStatusBar.currentHeight || 0) + 12 : 12, right: 20, zIndex: 10 },
  themeToggleText: { fontSize: 24 },

  // Inputs
  inputRow: { flexDirection: 'row', marginBottom: 20 },
  textInput: { flex: 1, height: 48, borderRadius: 12, paddingHorizontal: 16, fontSize: 16, borderWidth: 1 },
  addBtn: { marginLeft: 10, width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { color: '#FFF', fontSize: 24, fontWeight: '600' },
  listContent: { paddingBottom: 20 },

  // Meal rows
  mealRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, marginBottom: 8, borderWidth: 1 },
  mealInfo: { flex: 1 },
  mealText: { fontSize: 16, marginBottom: 2 },
  removeBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

  // Ingredient editor
  ingredientSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: SCREEN_HEIGHT * 0.7, paddingTop: 8 },
  ingredientInputRow: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 12 },
  ingredientInput: { flex: 1, height: 44, borderRadius: 10, paddingHorizontal: 14, fontSize: 15 },
  addIngBtn: { marginLeft: 10, width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 20, borderBottomWidth: 1 },
  removeIngBtn: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  // Plan
  buttonRow: { flexDirection: 'row', marginBottom: 20 },
  generateBtn: { flex: 1, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  generateBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  clearBtn: { marginLeft: 10, height: 48, paddingHorizontal: 20, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  // Table
  tableHeader: { flexDirection: 'row', borderTopLeftRadius: 10, borderTopRightRadius: 10, paddingVertical: 12, paddingHorizontal: 16 },
  headerCell: { fontSize: 14, fontWeight: '700', color: '#FFF', textTransform: 'uppercase', letterSpacing: 0.5 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1 },

  // Empty state
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22, maxWidth: 280 },

  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: SCREEN_HEIGHT * 0.6, paddingTop: 8 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  modalTitle: { fontSize: 17, fontWeight: '600', flex: 1, marginRight: 12 },
  modalList: { paddingBottom: 20 },
  optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 20, borderBottomWidth: 1 },

  // Grocery
  warningBanner: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8, marginBottom: 16 },
  groceryActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  groceryRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingLeft: 14, paddingRight: 6, borderRadius: 10, marginBottom: 6, borderWidth: 1 },
  groceryMainArea: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  checkboxTick: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  groceryName: { fontSize: 16, marginBottom: 2 },
  removeGroceryBtn: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  moveButtons: { flexDirection: 'column', justifyContent: 'center', alignItems: 'center', paddingRight: 10 },
  moveBtn: { paddingVertical: 2, paddingHorizontal: 6 },

  // Tab bar
  tabBar: { flexDirection: 'row', borderTopWidth: 1, paddingBottom: 6, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabIcon: { fontSize: 22, marginBottom: 2 },
  tabLabel: { fontSize: 11, fontWeight: '500' },
});

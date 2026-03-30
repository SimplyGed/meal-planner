import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../theme';
import { loadMeals, loadPlan, saveWithRetry } from '../utils/storage';
import { DAYS, GROCERY_EXTRAS_KEY, GROCERY_ORDER_KEY, GROCERY_REMOVED_KEY, GROCERY_CHECKED_KEY } from '../constants';
import { s } from '../styles';

export default function GroceryScreen({ refreshKey }) {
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

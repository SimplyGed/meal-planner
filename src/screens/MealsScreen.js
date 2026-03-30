import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { useTheme } from '../theme';
import { loadMeals, saveMeals } from '../utils/storage';
import { s } from '../styles';

export default function MealsScreen({ onMealsChanged }) {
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

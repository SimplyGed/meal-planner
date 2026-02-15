import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadMeals, saveMeals } from '../utils/storage';

export default function MealsScreen() {
  const [meals, setMeals] = useState([]);
  const [newMeal, setNewMeal] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadMeals().then(setMeals);
    }, [])
  );

  const addMeal = async () => {
    const trimmed = newMeal.trim();
    if (!trimmed) return;
    if (meals.some((m) => m.toLowerCase() === trimmed.toLowerCase())) {
      Alert.alert('Duplicate', 'This meal is already in your list.');
      return;
    }
    const updated = [...meals, trimmed].sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase())
    );
    setMeals(updated);
    await saveMeals(updated);
    setNewMeal('');
  };

  const removeMeal = (meal) => {
    Alert.alert('Remove Meal', `Remove "${meal}" from your list?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const updated = meals.filter((m) => m !== meal);
          setMeals(updated);
          await saveMeals(updated);
        },
      },
    ]);
  };

  const renderMeal = ({ item, index }) => (
    <View style={styles.mealRow}>
      <Text style={styles.mealText}>{item}</Text>
      <TouchableOpacity
        onPress={() => removeMeal(item)}
        style={styles.removeBtn}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.removeBtnText}>x</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>My Meals</Text>
      <Text style={styles.subtitle}>{meals.length} meals available</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a new meal..."
          placeholderTextColor="#999"
          value={newMeal}
          onChangeText={setNewMeal}
          onSubmitEditing={addMeal}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.addBtn, !newMeal.trim() && styles.addBtnDisabled]}
          onPress={addMeal}
          disabled={!newMeal.trim()}
        >
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={meals}
        keyExtractor={(item, index) => `${item}-${index}`}
        renderItem={renderMeal}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No meals yet. Add some meals to get started!
          </Text>
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    color: '#1A1A1A',
  },
  addBtn: {
    marginLeft: 10,
    width: 48,
    height: 48,
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: {
    backgroundColor: '#B0C4DE',
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 26,
  },
  list: {
    paddingBottom: 20,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ECECEC',
  },
  mealText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnText: {
    color: '#999',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#AAA',
    fontSize: 15,
    marginTop: 40,
  },
});

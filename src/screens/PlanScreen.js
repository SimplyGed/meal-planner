import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  FlatList,
  Platform,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadMeals, loadPlan, savePlan } from '../utils/storage';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export default function PlanScreen() {
  const [meals, setMeals] = useState([]);
  const [plan, setPlan] = useState(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const m = await loadMeals();
        const p = await loadPlan();
        setMeals(m);
        setPlan(p);
      };
      load();
    }, [])
  );

  const generatePlan = async () => {
    if (meals.length < 7) {
      Alert.alert(
        'Not Enough Meals',
        `You need at least 7 meals to generate a weekly plan. You currently have ${meals.length}. Go to the Meals tab to add more.`
      );
      return;
    }

    // Shuffle and pick 7 unique meals
    const shuffled = [...meals].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 7);
    const newPlan = {};
    DAYS.forEach((day, i) => {
      newPlan[day] = selected[i];
    });

    setPlan(newPlan);
    await savePlan(newPlan);
  };

  const openPicker = (day) => {
    setSelectedDay(day);
    setPickerVisible(true);
  };

  const selectMeal = async (meal) => {
    if (!selectedDay) return;
    const updated = { ...plan, [selectedDay]: meal };
    setPlan(updated);
    await savePlan(updated);
    setPickerVisible(false);
    setSelectedDay(null);
  };

  const clearPlan = () => {
    Alert.alert('Clear Plan', 'Remove the current weekly plan?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          setPlan(null);
          await savePlan(null);
        },
      },
    ]);
  };

  const renderMealOption = ({ item }) => {
    const isCurrentChoice = plan && selectedDay && plan[selectedDay] === item;
    return (
      <TouchableOpacity
        style={[styles.optionRow, isCurrentChoice && styles.optionRowSelected]}
        onPress={() => selectMeal(item)}
      >
        <Text
          style={[
            styles.optionText,
            isCurrentChoice && styles.optionTextSelected,
          ]}
        >
          {item}
        </Text>
        {isCurrentChoice && <Text style={styles.checkmark}>&#10003;</Text>}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weekly Meal Plan</Text>
      <Text style={styles.subtitle}>
        {plan ? 'Tap any meal to swap it' : 'Generate a random plan for the week'}
      </Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.generateBtn} onPress={generatePlan}>
          <Text style={styles.generateBtnText}>
            {plan ? 'Regenerate' : 'Generate Plan'}
          </Text>
        </TouchableOpacity>
        {plan && (
          <TouchableOpacity style={styles.clearBtn} onPress={clearPlan}>
            <Text style={styles.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {plan ? (
        <ScrollView
          style={styles.tableContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, styles.dayColumn]}>Day</Text>
            <Text style={[styles.headerCell, styles.mealColumn]}>Meal</Text>
          </View>

          {/* Table Rows */}
          {DAYS.map((day, index) => (
            <TouchableOpacity
              key={day}
              style={[
                styles.tableRow,
                index % 2 === 0 && styles.tableRowAlt,
              ]}
              onPress={() => openPicker(day)}
              activeOpacity={0.6}
            >
              <Text style={[styles.dayCell, styles.dayColumn]}>{day}</Text>
              <View style={[styles.mealCellContainer, styles.mealColumn]}>
                <Text style={styles.mealCell} numberOfLines={1}>
                  {plan[day]}
                </Text>
                <Text style={styles.dropdownIcon}>&#9662;</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>&#127860;</Text>
          <Text style={styles.emptyTitle}>No Plan Yet</Text>
          <Text style={styles.emptyText}>
            Tap "Generate Plan" to randomly assign meals to each night of the
            week.
          </Text>
        </View>
      )}

      {/* Meal Picker Modal */}
      <Modal
        visible={pickerVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedDay ? `Pick meal for ${selectedDay}` : 'Pick a meal'}
              </Text>
              <TouchableOpacity
                onPress={() => setPickerVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.modalClose}>Done</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={[...meals].sort((a, b) =>
                a.toLowerCase().localeCompare(b.toLowerCase())
              )}
              keyExtractor={(item, index) => `${item}-${index}`}
              renderItem={renderMealOption}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          </View>
        </View>
      </Modal>
    </View>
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
  buttonRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  generateBtn: {
    flex: 1,
    height: 48,
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  clearBtn: {
    marginLeft: 10,
    height: 48,
    paddingHorizontal: 20,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  tableContainer: {
    flex: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#4A90D9',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  headerCell: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dayColumn: {
    width: 110,
  },
  mealColumn: {
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  tableRowAlt: {
    backgroundColor: '#F8FAFC',
  },
  dayCell: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  mealCellContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mealCell: {
    flex: 1,
    fontSize: 15,
    color: '#555',
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#999',
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: Dimensions.get('window').height * 0.6,
    paddingTop: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  modalClose: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A90D9',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  optionRowSelected: {
    backgroundColor: '#EBF3FB',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  optionTextSelected: {
    color: '#4A90D9',
    fontWeight: '600',
  },
  checkmark: {
    fontSize: 16,
    color: '#4A90D9',
    fontWeight: '700',
  },
});

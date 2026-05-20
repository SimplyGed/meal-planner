import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, FlatList, Alert, Modal } from 'react-native';
import { useTheme } from '../theme';
import { loadMeals, loadPlan, savePlan, loadAssignments } from '../utils/storage';
import { DAYS } from '../constants';
import { s } from '../styles';

export default function PlanScreen({ refreshKey }) {
  const { colors } = useTheme();
  const [meals, setMeals] = useState([]);
  const [plan, setPlan] = useState(null);
  const [assignments, setAssignments] = useState({});
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    loadMeals().then(setMeals);
    loadPlan().then(setPlan);
    loadAssignments().then((a) => setAssignments(a || {}));
  }, [refreshKey]);

  const generatePlan = async () => {
    const mealNames = new Set(meals.map((m) => m.name));
    const effective = {};
    DAYS.forEach((day) => {
      effective[day] = (assignments[day] || []).filter((name) => mealNames.has(name));
    });

    const unassignedDays = DAYS.filter((day) => effective[day].length === 0);
    if (unassignedDays.length > 0 && meals.length < unassignedDays.length) {
      Alert.alert('Not Enough Meals', 'You need at least ' + unassignedDays.length + ' meals for the ' + unassignedDays.length + ' unassigned days. You currently have ' + meals.length + '. Go to the Meals tab to add more.');
      return;
    }

    const newPlan = {};
    const usedNames = new Set();

    DAYS.forEach((day) => {
      if (effective[day].length > 0) {
        const pick = effective[day][Math.floor(Math.random() * effective[day].length)];
        newPlan[day] = pick;
        usedNames.add(pick);
      }
    });

    const pool = meals.filter((m) => !usedNames.has(m.name));
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    let poolIndex = 0;
    DAYS.forEach((day) => {
      if (!newPlan[day]) {
        if (poolIndex < shuffled.length) {
          newPlan[day] = shuffled[poolIndex].name;
          poolIndex++;
        } else {
          const fallback = meals[Math.floor(Math.random() * meals.length)];
          newPlan[day] = fallback.name;
        }
      }
    });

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

  const pickerMealNames = useMemo(() => {
    const validAssignments = selectedDay && assignments[selectedDay]
      ? assignments[selectedDay].filter((name) => meals.some((m) => m.name === name))
      : [];
    const source = validAssignments.length > 0
      ? validAssignments
      : meals.map((m) => m.name);
    return source.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  }, [selectedDay, assignments, meals]);

  const pickerIsFiltered = selectedDay && assignments[selectedDay] && assignments[selectedDay].filter((name) => meals.some((m) => m.name === name)).length > 0;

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
            {pickerIsFiltered ? <Text style={[s.pickerNote, { color: colors.textMuted }]}>Showing assigned meals for {selectedDay}</Text> : null}
            <FlatList data={pickerMealNames} keyExtractor={(item, index) => item + '-' + index} contentContainerStyle={s.modalList}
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

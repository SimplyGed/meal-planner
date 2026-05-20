import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, Modal } from 'react-native';
import { useTheme } from '../theme';
import { loadMeals, loadAssignments, saveAssignments } from '../utils/storage';
import { DAYS } from '../constants';
import { s } from '../styles';

export default function AssignmentsScreen({ refreshKey }) {
  const { colors } = useTheme();
  const [meals, setMeals] = useState([]);
  const [assignments, setAssignments] = useState({});
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    loadMeals().then(setMeals);
    loadAssignments().then((a) => setAssignments(a || {}));
  }, [refreshKey]);

  const sortedMealNames = useMemo(
    () => meals.map((m) => m.name).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())),
    [meals]
  );

  const toggleMeal = async (day, mealName) => {
    const dayList = assignments[day] || [];
    const updated = dayList.includes(mealName)
      ? dayList.filter((n) => n !== mealName)
      : [...dayList, mealName];
    const next = { ...assignments, [day]: updated };
    setAssignments(next);
    await saveAssignments(next);
  };

  const getSummary = (day) => {
    const dayList = (assignments[day] || []).filter((name) => meals.some((m) => m.name === name));
    if (dayList.length === 0) return { text: 'Any meal', isAssigned: false };
    if (dayList.length === 1) return { text: dayList[0], isAssigned: true };
    return { text: dayList.length + ' meals', isAssigned: true };
  };

  return (
    <View style={[s.screenContainer, { paddingHorizontal: 20, paddingTop: 16 }]}>
      <Text style={[s.screenTitle, { color: colors.text }]}>Day Assignments</Text>
      <Text style={[s.screenSubtitle, { color: colors.textMuted }]}>Assign specific meals to days</Text>

      <FlatList
        data={DAYS}
        keyExtractor={(item) => item}
        contentContainerStyle={s.listContent}
        renderItem={({ item: day }) => {
          const summary = getSummary(day);
          return (
            <TouchableOpacity
              style={[s.assignmentDayRow, { backgroundColor: colors.card, borderBottomColor: colors.borderLight }]}
              onPress={() => setSelectedDay(day)}
              activeOpacity={0.6}
            >
              <Text style={{ flex: 1, fontSize: 16, fontWeight: '600', color: colors.text }}>{day}</Text>
              <Text style={[s.assignmentSummary, { color: summary.isAssigned ? colors.accent : colors.textMuted }]}>{summary.text}</Text>
              <Text style={{ fontSize: 12, color: colors.textFaint }}>{'\u25B8'}</Text>
            </TouchableOpacity>
          );
        }}
      />

      <Modal visible={selectedDay != null} animationType="slide" transparent={true} onRequestClose={() => setSelectedDay(null)}>
        <TouchableOpacity style={[s.modalOverlay, { backgroundColor: colors.modalOverlay }]} activeOpacity={1} onPress={() => setSelectedDay(null)}>
          <View style={[s.modalSheet, { backgroundColor: colors.modalBg }]}>
            <View style={[s.modalHeader, { borderBottomColor: colors.borderLight }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>{selectedDay}</Text>
              <TouchableOpacity onPress={() => setSelectedDay(null)}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: colors.accent }}>Done</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={sortedMealNames}
              keyExtractor={(item, index) => item + '-' + index}
              contentContainerStyle={s.modalList}
              renderItem={({ item }) => {
                const isChecked = selectedDay && (assignments[selectedDay] || []).includes(item);
                return (
                  <TouchableOpacity
                    style={[s.optionRow, { borderBottomColor: colors.borderFaint }]}
                    onPress={() => toggleMeal(selectedDay, item)}
                  >
                    <Text style={{ flex: 1, fontSize: 16, color: colors.textSecondary }}>{item}</Text>
                    <View style={[s.checkbox, { borderColor: isChecked ? colors.accent : colors.borderLight, backgroundColor: isChecked ? colors.accent : 'transparent' }]}>
                      {isChecked ? <Text style={s.checkboxTick}>{'\u2713'}</Text> : null}
                    </View>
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

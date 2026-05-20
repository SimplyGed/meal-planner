import { StyleSheet, Platform, Dimensions, StatusBar as RNStatusBar } from 'react-native';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export const s = StyleSheet.create({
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

  // Settings
  settingsSection: { borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  settingsSectionTitle: { fontSize: 13, fontWeight: '600', letterSpacing: 0.5, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10 },
  settingsOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 12, height: 12, borderRadius: 6 },

  // Assignments
  assignmentDayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1 },
  assignmentSummary: { fontSize: 14, marginRight: 8 },
  pickerNote: { fontSize: 13, paddingHorizontal: 20, paddingVertical: 10 },

  // Tab bar
  tabBar: { flexDirection: 'row', borderTopWidth: 1, paddingBottom: 6, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabIcon: { fontSize: 22, marginBottom: 2 },
  tabLabel: { fontSize: 11, fontWeight: '500' },
});

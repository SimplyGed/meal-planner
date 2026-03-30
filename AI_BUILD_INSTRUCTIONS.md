# Meal Planner App - AI Build Instructions

Use these instructions to generate the complete Meal Planner mobile application. Follow every section precisely.

---

## 1. Tech Stack & Dependencies

- **Framework**: React Native with Expo (managed workflow)
- **React**: ^19.1.0
- **React Native**: ^0.81.5
- **Expo**: ~54.0.33
- **Local Storage**: @react-native-async-storage/async-storage ^2.2.0
- **Safe Area**: react-native-safe-area-context ~5.6.0
- **Status Bar**: expo-status-bar ~3.0.9
- **System UI**: expo-system-ui ~6.0.9
- **Babel**: babel-preset-expo ^54.0.10
- **No navigation library** - custom tab-based navigation via state
- **No state management library** - React Context + useState
- **No external API calls** - fully offline app

---

## 2. Project Structure

```
/
├── App.js                    # ALL screens and app logic in one file
├── index.js                  # Expo entry point (registerRootComponent)
├── app.json                  # Expo config
├── package.json
├── babel.config.js           # babel-preset-expo with caching
├── eas.json                  # EAS Build config
└── assets/
    ├── icon.png
    ├── adaptive-icon.png
    ├── splash-icon.png
    └── favicon.png
```

**Important**: All screens, components, theme, storage helpers, and styles live in a single `App.js` file. There are no separate component files.

---

## 3. App Configuration

### app.json
- App name: "Meal Planner"
- Slug: "mealplannerapp"
- Orientation: portrait only
- userInterfaceStyle: "automatic" (at root, android, and ios levels)
- Splash screen: splash-icon.png with resizeMode "contain", backgroundColor "#4A90D9"
- Android package: com.simplyged.mealplannerapp
- iOS bundle ID: com.simplyged.mealplannerapp
- iOS supportsTablet: true

### eas.json
- CLI version >= 18.0.1
- appVersionSource: "remote"
- development: distribution "internal"
- preview: distribution "internal", android buildType "apk"
- production: autoIncrement true

---

## 4. Navigation Architecture

Simple state-based tab navigation. No React Navigation or any routing library.

- `activeTab` state in App component: `'plan' | 'meals' | 'grocery' | 'settings'`
- Conditional rendering based on `activeTab` value
- Fixed bottom tab bar with 4 tabs
- Tab icons are emoji characters:
  - Meal Plan: 📅
  - My Meals: 🍽
  - Grocery: 🛒
  - Settings: ⚙️
- Active tab label uses accent color; inactive uses `tabInactive` color
- Default active tab on launch: `'plan'`

---

## 5. Theme System

### Architecture
- `ThemeContext` created with `createContext`
- Provides: `{ colors, isDark, themeMode, setThemeMode }`
- Custom hook: `useTheme()` via `useContext(ThemeContext)`
- Theme value is memoized with `useMemo`

### Theme Modes
- `'system'` - follows device appearance (default)
- `'light'` - always light
- `'dark'` - always dark

### System Theme Detection
- Uses `Appearance.getColorScheme()` on mount
- Listens via `Appearance.addChangeListener` for changes
- Re-reads after 500ms delay to catch late initialization on Android
- `isDark` is computed: `themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark')`

### Theme Migration
On first load, checks for legacy `THEME_KEY`. If its value is `'dark'`, migrates to `themeMode = 'dark'`. Otherwise defaults to `'system'`.

### Color Palettes
Each palette has exactly these 33 properties:

**Light palette:**
| Key | Value |
|-----|-------|
| bg | #FAFAFA |
| card | #FFF |
| cardAlt | #F8FAFC |
| text | #1A1A1A |
| textSecondary | #333 |
| textTertiary | #555 |
| textMuted | #888 |
| textFaint | #AAA |
| textPlaceholder | #999 |
| border | #ECECEC |
| borderLight | #F0F0F0 |
| borderFaint | #F5F5F5 |
| inputBg | #FFF |
| inputBorder | #E0E0E0 |
| accent | #4A90D9 |
| accentLight | #EBF3FB |
| accentDisabled | #B0C4DE |
| btnSecondaryBg | #F0F0F0 |
| btnSecondaryText | #666 |
| removeBg | #F0F0F0 |
| removeText | #999 |
| warningBg | #FFF3E0 |
| warningText | #E65100 |
| checkedBg | #F5F5F5 |
| checkedBorder | #E8E8E8 |
| checkedText | #AAA |
| tabBg | #FFF |
| tabBorder | #ECECEC |
| tabInactive | #999 |
| modalOverlay | rgba(0,0,0,0.4) |
| modalBg | #FFF |
| modalInputBg | #F5F5F5 |
| statusBar | dark |

**Dark palette:**
| Key | Value |
|-----|-------|
| bg | #121212 |
| card | #1E1E1E |
| cardAlt | #252525 |
| text | #E8E8E8 |
| textSecondary | #D0D0D0 |
| textTertiary | #B0B0B0 |
| textMuted | #888 |
| textFaint | #666 |
| textPlaceholder | #666 |
| border | #333 |
| borderLight | #2A2A2A |
| borderFaint | #252525 |
| inputBg | #1E1E1E |
| inputBorder | #444 |
| accent | #5A9FE8 |
| accentLight | #1A2A3A |
| accentDisabled | #3A5A7A |
| btnSecondaryBg | #2A2A2A |
| btnSecondaryText | #AAA |
| removeBg | #2A2A2A |
| removeText | #777 |
| warningBg | #2A1A00 |
| warningText | #FFB74D |
| checkedBg | #1A1A1A |
| checkedBorder | #2A2A2A |
| checkedText | #555 |
| tabBg | #1A1A1A |
| tabBorder | #333 |
| tabInactive | #666 |
| modalOverlay | rgba(0,0,0,0.6) |
| modalBg | #1E1E1E |
| modalInputBg | #2A2A2A |
| statusBar | light |

---

## 6. Data Persistence (AsyncStorage)

### Storage Keys
```
@mealplanner_meals_v2       - Array of meal objects
@mealplanner_plan           - Weekly plan object (or null)
@mealplanner_grocery_extras - Array of custom grocery item strings
@mealplanner_grocery_removed - Object { [lowercaseName]: true }
@mealplanner_grocery_order  - Array of lowercase item name strings (or null)
@mealplanner_grocery_checked - Object { [lowercaseName]: true }
@mealplanner_theme          - Legacy theme key (for migration only)
@mealplanner_theme_mode     - "light" | "dark" | "system"
```

### Storage Helpers (defined at module level)
- `loadMeals()` - Returns parsed meals array. If no data exists, saves and returns DEFAULT_MEALS. On error, returns DEFAULT_MEALS.
- `saveMeals(meals)` - Stringifies and saves meals array. Silently catches errors.
- `loadPlan()` - Returns parsed plan or null. On error, returns null.
- `savePlan(plan)` - Stringifies and saves plan. Silently catches errors.
- Grocery storage uses inline AsyncStorage calls within the GroceryScreen component with individual save functions.

---

## 7. Data Models

### Meal
```javascript
{
  name: string,           // Display name, unique (case-insensitive)
  ingredients: string[]   // Sorted alphabetically (case-insensitive)
}
```

### Weekly Plan
```javascript
{
  Monday: string,    // Meal name
  Tuesday: string,
  Wednesday: string,
  Thursday: string,
  Friday: string,
  Saturday: string,
  Sunday: string
}
// Can be null when no plan exists
```

### Grocery Item (computed, not persisted directly)
```javascript
{
  name: string,      // Display name
  meals: string[],   // Source meal names (empty for custom items)
  isExtra: boolean   // true if user-added custom item
}
```

### Default Meals (loaded on first launch)
10 meals with pre-populated ingredients:
1. **Spaghetti Bolognese**: spaghetti, ground beef, tomato sauce, onion, garlic, parmesan
2. **Chicken Stir Fry**: chicken breast, bell pepper, broccoli, soy sauce, rice, garlic
3. **Fish & Chips**: white fish fillets, potatoes, flour, oil, lemon, peas
4. **Tacos**: tortillas, ground beef, lettuce, tomato, cheese, sour cream, salsa
5. **Grilled Salmon**: salmon fillets, lemon, olive oil, asparagus, garlic, butter
6. **Pizza**: pizza dough, mozzarella, tomato sauce, pepperoni, mushrooms, olive oil
7. **Beef Curry**: beef chunks, curry paste, coconut milk, onion, potatoes, rice
8. **Roast Chicken**: whole chicken, potatoes, carrots, onion, garlic, olive oil, rosemary
9. **Pasta Carbonara**: spaghetti, bacon, eggs, parmesan, garlic, black pepper
10. **Burgers**: ground beef, burger buns, lettuce, tomato, cheese, onion, ketchup

---

## 8. Screen: Meal Plan (`PlanScreen`)

### Props
- `refreshKey` (number) - triggers data reload when meals change

### State
- `meals` - all meals from storage
- `plan` - current weekly plan (or null)
- `pickerVisible` - modal visibility for meal picker
- `selectedDay` - which day is being edited

### Behavior

**Initial load**: Loads meals and plan from storage on mount and whenever `refreshKey` changes.

**Generate Plan button**:
- Requires at least 7 meals. If fewer, shows alert: "You need at least 7 meals to generate a weekly plan. You currently have {count}. Go to the Meals tab to add more."
- Shuffles meals randomly using `[...meals].sort(() => Math.random() - 0.5)`
- Takes first 7 shuffled meals and assigns to Monday-Sunday in order
- Saves plan to storage

**Button text**: Shows "Generate Plan" when no plan exists, "Regenerate" when plan exists.

**Clear button**: Only visible when plan exists. Shows confirmation alert: "Remove the current weekly plan?" with Cancel/Clear options. Sets plan to null.

**Plan table**:
- Header row with blue accent background, white text: "DAY" | "MEAL" (uppercase, letter-spacing 0.5)
- 7 rows, alternating between `cardAlt` and `card` background colors
- Each row shows day name (bold, width 110) and meal name
- Small down-triangle indicator (▾) at end of each row
- Tapping a row opens meal picker modal for that day

**Empty state** (no plan):
- Centered content with 🍽 emoji (font size 48)
- Title: "No Plan Yet"
- Subtitle: "Tap "Generate Plan" to randomly assign meals to each night of the week."

**Meal picker modal**:
- Bottom sheet style (slides up from bottom)
- Header shows "Pick meal for {dayName}" with Done button
- FlatList of all meals sorted alphabetically (case-insensitive)
- Currently selected meal highlighted with accent background color and checkmark (✓)
- Tapping a meal updates the plan for that day and closes modal
- Tapping overlay or Done button closes modal

### UI Layout
- Screen title: "Weekly Meal Plan" (28px, bold)
- Subtitle changes: "Tap any meal to swap it" (when plan exists) / "Generate a random plan for the week" (no plan)
- Button row with Generate/Regenerate button (full width, accent color) and optional Clear button

---

## 9. Screen: My Meals (`MealsScreen`)

### Props
- `onMealsChanged` (callback) - called when meals are added/removed/ingredients changed

### State
- `meals` - array of meal objects
- `newMeal` - text input value
- `editingMeal` - meal currently being edited (or null)
- `ingredientText` - ingredient input value
- `editModalVisible` - ingredient editor modal visibility

### Behavior

**Initial load**: Loads meals from storage on mount.

**Add meal**:
- Trims input. If empty, returns.
- Checks for duplicates (case-insensitive). If duplicate, shows alert: "This meal is already in your list."
- Creates new meal object with empty ingredients array
- Inserts into meals array, sorts alphabetically (case-insensitive), saves
- Clears input, calls `onMealsChanged`
- Automatically opens ingredient editor for the new meal

**Remove meal**:
- Shows confirmation alert: 'Remove "{mealName}" from your list?'
- Cancel and Remove (destructive) options
- On remove: filters out meal, saves, calls `onMealsChanged`

**Meal list**:
- FlatList sorted alphabetically
- Each row shows meal name and ingredient count
- If 0 ingredients: "No ingredients - tap to add"
- If 1 ingredient: "1 ingredient"
- If N ingredients: "N ingredients"
- Tapping row opens ingredient editor
- Remove button (x) on the right side, circular

**Empty state**: "No meals yet. Add some meals to get started!"

**Ingredient editor modal**:
- Bottom sheet style, max height 70% of screen
- Header shows meal name with Done button
- Text input to add ingredients
- Add button disabled when input is empty (uses `accentDisabled` color)
- Duplicate ingredient check (case-insensitive), alert: "This ingredient is already listed."
- Ingredients sorted alphabetically (case-insensitive) on add
- Each ingredient row: bullet point (accent color) + name + remove button (x)
- Empty state: "No ingredients yet. Add some above!"
- Changes saved immediately to storage (no save button needed)

### UI Layout
- Screen title: "My Meals" (28px, bold)
- Subtitle: "{count} meals available"
- Input row: TextInput + circular add button (+)
- Input uses `returnKeyType="done"` and `onSubmitEditing` for keyboard submission
- Wrapped in `KeyboardAvoidingView` with `behavior="padding"` on iOS

---

## 10. Screen: Grocery List (`GroceryScreen`)

### Props
- `refreshKey` (number) - triggers data reload

### State
- `meals`, `plan` - loaded from storage
- `checkedItems` - object of checked item states
- `extraItems` - array of custom item name strings
- `removedItems` - object of removed item states
- `customOrder` - array of lowercase item names for ordering (or null)
- `newItem` - text input value
- `loaded` - boolean for initial load state

### Behavior

**Initial load**: Loads all data in parallel using `Promise.all`:
- meals, plan, extras, removed, order, checked
- Shows empty view until loaded

**No plan state**: Shows empty state with 🛒 emoji, "No Plan Yet", "Generate a meal plan first, then come here to see your grocery list."

**Building the grocery list** (two-step process):

1. `buildMealIngredients()`:
   - Gets unique meal names from the plan
   - For each planned meal, finds the meal object and aggregates ingredients
   - Deduplicates ingredients (case-insensitive), tracks which meals use each ingredient
   - Counts meals with no ingredients (`missingCount`)

2. `buildFinalList()`:
   - Starts with meal ingredients
   - Adds custom (extra) items not already in the list (marked `isExtra: true`)
   - Filters out removed items
   - If `customOrder` exists: orders items by saved order, appends any new items alphabetically at the end
   - If no custom order: sorts all items alphabetically (case-insensitive)

**Add custom item**:
- Trims input. If empty, returns.
- If item already in list (case-insensitive), alert: "This item is already on your grocery list."
- If item was previously removed: removes it from `removedItems` (restores it)
- Otherwise: adds to `extraItems`
- If custom order exists: appends to end of order

**Remove item**:
- Adds to `removedItems` object
- If item was checked: removes from `checkedItems`
- If custom order exists: removes from order array

**Toggle check**: Toggles item in `checkedItems` object (add/delete key)

**Move item** (up/down arrows):
- Takes current list order, swaps adjacent items
- Saves as new `customOrder`

**Uncheck all**: Clears `checkedItems` to empty object. Only shown when `checkedCount > 0`.

**Reset list**: Confirmation alert: "This will restore all removed items, clear custom items, and reset the order." Clears extras, removed, order, and checked.

**Warning banner**: Shown when `missingCount > 0`. Text: "{N} meal(s) have no ingredients. Tap meals in My Meals to add them."

### UI Layout
- Title: "Grocery List" (28px, bold)
- Subtitle varies:
  - No items: "Add items or check your meal ingredients"
  - Items with some checked: "{checked} of {total} items checked"
  - Items with none checked: "{total} items needed"
- Input row: TextInput + add button
- Warning banner (conditional)
- Action row: "Uncheck all" (left, accent color, conditional) | "Reset list" (right, faint color)
- Grocery item rows:
  - Move up/down arrow buttons (▲/▼) on the left
  - Checkbox (square, rounded corners, accent color when checked with white ✓)
  - Item name (strikethrough when checked, checked text color)
  - Source label below name: meal names joined by ", " or "Custom item"
  - Remove button (x) on the right
- Checked items have different background/border colors
- Wrapped in `KeyboardAvoidingView`

---

## 11. Screen: Settings (`SettingsScreen`)

### Behavior
- Displays theme mode selection with 3 options
- Selection saved immediately via `setThemeMode`

### Options
1. **Automatic** (key: 'system') - icon: 📱, description: "Match device settings"
2. **Light** (key: 'light') - icon: ☀️, description: "Always use light mode"
3. **Dark** (key: 'dark') - icon: 🌙, description: "Always use dark mode"

### UI Layout
- Title: "Settings" (28px, bold)
- Subtitle: "Customize your app preferences"
- Card container with "APPEARANCE" section header (uppercase, muted color)
- Each option row: emoji icon + label/description + radio button
- Radio button: circle outline, filled inner circle when selected (accent color)
- Selected option has bold label
- Divider between options (except after last)
- Descriptive text below card:
  - System mode: "Currently using {light/dark} mode based on your device settings."
  - Manual mode: "The app will always use {mode} mode regardless of device settings."

---

## 12. App Component (Root)

### State
- `activeTab` - current tab ('plan' default)
- `refreshKey` - incremented when meals change, triggers plan/grocery reload
- `themeMode` - 'system' | 'light' | 'dark'
- `systemScheme` - detected system color scheme
- `themeLoaded` - prevents render until theme preference is loaded

### Data Flow
- `handleMealsChanged` callback passed to MealsScreen, increments `refreshKey`
- `refreshKey` passed to PlanScreen and GroceryScreen to trigger reloads
- Theme provided via ThemeContext.Provider wrapping entire app

### Render Structure
```
SafeAreaProvider
  ThemeContext.Provider
    SafeAreaView (flex: 1, backgroundColor: colors.bg)
      StatusBar (style from theme)
      View (content, flex: 1)
        {conditional screen rendering}
      View (tab bar - fixed bottom)
        4 x TouchableOpacity tabs
```

### Startup
- Returns null until `themeLoaded` is true (prevents flash)
- Loads theme mode from AsyncStorage with legacy migration
- Detects system color scheme

---

## 13. Styling Approach

All styles defined in a single `StyleSheet.create()` call at the bottom of App.js.

### Pattern
- Static layout properties (flex, padding, margin, borderRadius, fontSize, fontWeight) in StyleSheet
- Dynamic colors applied inline: `[s.staticStyle, { color: colors.text }]`
- No CSS files, no Tailwind, no styled-components

### Key Style Constants
- Screen title: fontSize 28, fontWeight '700'
- Screen subtitle: fontSize 14
- Text inputs: height 48, borderRadius 12, paddingHorizontal 16, fontSize 16, borderWidth 1
- Add buttons: width 48, height 48, borderRadius 12
- Meal rows: borderRadius 10, borderWidth 1, paddingVertical 12, paddingHorizontal 16, marginBottom 8
- Modal sheets: borderTopLeftRadius 20, borderTopRightRadius 20
- Tab bar: borderTopWidth 1, paddingBottom 6, paddingTop 8
- Tab icon: fontSize 22
- Tab label: fontSize 11, fontWeight '500'
- Checkbox: width 24, height 24, borderRadius 6, borderWidth 2
- Add button text (+): color '#FFF', fontSize 24, fontWeight '600'
- Generate button text: color '#FFF', fontSize 16, fontWeight '600'

---

## 14. Platform-Specific Behavior

- `KeyboardAvoidingView` with `behavior="padding"` only on iOS (undefined on Android)
- `Appearance.getColorScheme()` re-read after 500ms timeout for Android late initialization
- `Platform.OS` check for theme toggle positioning (uses `RNStatusBar.currentHeight` on Android)

---

## 15. Constants

```javascript
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SCREEN_HEIGHT = Dimensions.get('window').height;
```

Modal heights use `SCREEN_HEIGHT`:
- Ingredient editor: maxHeight `SCREEN_HEIGHT * 0.7`
- Meal picker: maxHeight `SCREEN_HEIGHT * 0.6`

---

## 16. Important Implementation Details

1. **All screens are in App.js** - not in separate files. The `src/screens/` directory contains standalone copies but `App.js` is the single source of truth.
2. **No React Navigation** - tab switching is purely via state and conditional rendering.
3. **Meal names are unique** (case-insensitive comparison).
4. **Ingredient names are unique per meal** (case-insensitive comparison).
5. **Grocery list is derived** from plan + meals + extras, not stored as a complete list.
6. **Custom ordering is preserved** across sessions via `@mealplanner_grocery_order`.
7. **All Alert dialogs use 2-button pattern**: Cancel (cancel style) + Action (destructive style).
8. **FlatList `keyExtractor`** uses `item.name + '-' + index` pattern for most lists.
9. **StatusBar** uses expo-status-bar's `StatusBar` component with style from theme (`'dark'` or `'light'`).
10. **SafeAreaView** from react-native-safe-area-context (not React Native's built-in).
11. **No devDependencies** - babel-preset-expo is in dependencies.
12. **Private package** - `"private": true` in package.json.

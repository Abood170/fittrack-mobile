# FitTrack — Fitness Mobile App

A fully offline fitness tracking app built with React Native (Expo). Tracks workouts, nutrition, body progress, and more — all stored locally on your phone, no account needed.

---

## How to Run

```bash
cd "c:\Users\xaboo\OneDrive\Desktop\Projects\Applicatoin"
npx expo start
```

Then scan the QR code with **Expo Go** (Android / iPhone) on the same WiFi network.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React Native + Expo SDK 54 | Mobile app framework |
| TypeScript | Type safety |
| React Navigation | Screen navigation (tabs + stack) |
| AsyncStorage | Local data storage (no backend) |
| react-native-svg | Charts (weight graph, macro donut) |
| react-native-safe-area-context | Safe area for all phone screens |

---

## Project Structure

```
Applicatoin/
├── App.tsx                        # App entry point
├── app.json                       # Expo config
├── package.json                   # Dependencies
│
└── src/
    ├── types/
    │   └── index.ts               # All TypeScript interfaces
    │
    ├── theme/
    │   ├── colors.ts              # Color palette (dark theme)
    │   ├── spacing.ts             # 4pt spacing grid
    │   ├── typography.ts          # Font sizes and weights
    │   └── index.ts               # Re-exports all theme tokens
    │
    ├── data/
    │   ├── exercises.ts           # 37 static exercises with instructions
    │   └── workoutPlans.ts        # 5 pre-built workout programs
    │
    ├── store/
    │   └── StorageKeys.ts         # All AsyncStorage key constants
    │
    ├── hooks/
    │   ├── useStorage.ts          # Generic read/write AsyncStorage helper
    │   ├── useProfile.ts          # User profile state + persistence
    │   ├── useWorkout.ts          # Active workout session state machine
    │   ├── useNutrition.ts        # Daily meal log state + persistence
    │   └── useProgress.ts         # Weight + measurement history
    │
    ├── utils/
    │   ├── dateUtils.ts           # Date formatting, streak calculation
    │   ├── calorieUtils.ts        # BMR / TDEE / macro calculations
    │   └── workoutUtils.ts        # Volume, 1RM estimate, personal records
    │
    ├── navigation/
    │   ├── types.ts               # Navigation param type definitions
    │   ├── RootNavigator.tsx      # Root stack (wraps tabs + modals)
    │   └── BottomTabNavigator.tsx # 5-tab bottom navigation bar
    │
    ├── components/
    │   └── common/
    │       ├── Card.tsx           # Reusable card container
    │       ├── Button.tsx         # Button (primary/secondary/outline/danger)
    │       ├── ProgressBar.tsx    # Horizontal fill bar
    │       └── StatTile.tsx       # Icon + value + label tile
    │
    └── screens/
        ├── HomeScreen.tsx         # Dashboard
        ├── WorkoutsScreen.tsx     # Workout plan browser
        ├── ActiveWorkoutScreen.tsx# Live workout session
        ├── ExerciseLibraryScreen.tsx # Exercise search + filter
        ├── ExerciseDetailScreen.tsx  # Single exercise instructions
        ├── NutritionScreen.tsx    # Daily nutrition tracker
        ├── AddMealScreen.tsx      # Log a meal
        ├── ProgressScreen.tsx     # Charts + history
        ├── ProfileScreen.tsx      # User settings + goals
        └── LogWeightScreen.tsx    # Quick weight entry
```

---

## Screens

### Home (Dashboard)
- Greeting with current date
- Daily calorie progress bar
- Protein / Carbs / Fat mini bars
- Streak counter (consecutive workout days)
- Quick action buttons: Start Workout, Log Meal, Log Weight
- Last workout summary card

### Workouts
- 5 pre-built programs to choose from:
  - **Full Body Beginner** — 3 days/week, 8 weeks
  - **Push / Pull / Legs** — 6 days/week, 12 weeks
  - **Upper / Lower Split** — 4 days/week, 8 weeks
  - **HIIT Fat Burner** — 4 days/week, 6 weeks
  - **Home Bodyweight** — 3 days/week, 6 weeks (no equipment)
- Tap any plan to expand and pick a day
- Each day launches the Active Workout screen

### Active Workout
- Live elapsed timer
- Tab bar to switch between exercises
- Set rows with weight + reps inputs
- Check off each set when done
- Rest timer countdown (auto-starts after each set)
- Add extra sets with one tap
- Finish → workout summary modal (duration, volume, sets)
- Session saved automatically to history

### Exercise Library
- Browse all 37 exercises
- Filter by category: Strength / Cardio / HIIT / Flexibility
- Filter by muscle group: Chest / Back / Legs / Shoulders / Arms / Core
- Search by name
- Tap any exercise → full detail screen with step-by-step instructions

### Nutrition
- Navigate between days (‹ Today ›)
- Macro donut chart (Protein / Carbs / Fat split)
- Calorie progress bar vs. daily goal
- Water intake tracker (tap +/- 250ml)
- Separate sections for Breakfast / Lunch / Dinner / Snacks
- Delete any logged item with one tap
- Add Food screen with 8 quick-add preset foods

### Progress
Three tabs:

**Weight tab**
- Line chart of last 14 weight entries
- Current weight, total change, entry count
- Log weight button → modal input

**Body tab**
- Latest measurements (chest, waist, hips, thighs, arms, neck, body fat %)
- Form to log new measurements

**Workouts tab**
- Weekly activity heatmap (7-day grid)
- Total sessions + average duration
- Personal records (best weight × reps per exercise)
- Full workout history list

### Profile
- Name, age, height, weight, gender
- Goal selection: Lose Fat / Build Muscle / Maintain / Improve Fitness
- Activity level: Sedentary → Very Active
- Auto-calculated: BMI, TDEE (calories burned/day), daily calorie goal, macro targets
- Reset all data option

---

## Data Models

```typescript
UserProfile      // name, age, gender, height, weight, goal, activity level, macro goals
Exercise         // name, category, muscle groups, equipment, instructions, tips
WorkoutPlan      // name, days/week, weeks, difficulty, goal, list of days
WorkoutSession   // date, duration, exercises, sets completed, total volume
MealEntry        // food name, calories, protein, carbs, fat, serving size
WeightEntry      // date, weight in kg
BodyMeasurement  // chest, waist, hips, thigh, arm, neck, body fat %
```

---

## Data Storage

Everything is saved locally using AsyncStorage keys:

| Key | What it stores |
|---|---|
| `@fittrack/user_profile` | Your profile and goals |
| `@fittrack/workout_sessions` | All completed workouts |
| `@fittrack/active_session` | In-progress workout (crash recovery) |
| `@fittrack/nutrition_log` | All meal entries by date |
| `@fittrack/weight_entries` | Weight log history |
| `@fittrack/body_measurements` | Body measurement history |

---

## Calorie Calculations

**BMR** (Mifflin-St Jeor formula):
- Male: `10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5`
- Female: `10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161`

**TDEE** = BMR × activity multiplier (1.2 → 1.9)

**Daily calorie goal** = TDEE adjusted for goal:
- Lose Fat: −500 kcal
- Build Muscle: +300 kcal
- Maintain / Improve Fitness: no change

**Macro split** by goal:
- Build Muscle: 30% protein / 45% carbs / 25% fat
- Lose Fat: 35% protein / 35% carbs / 30% fat
- Other: 25% protein / 50% carbs / 25% fat

---

## Personal Records

Estimated using the **Epley formula**:
```
1RM = weight × (1 + reps / 30)
```
The app scans your entire workout history and finds the best estimated 1RM per exercise.

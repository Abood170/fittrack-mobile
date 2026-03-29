import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useNutrition } from '../hooks/useNutrition';
import { useProfile } from '../hooks/useProfile';
import { MealEntry, MealType } from '../types';
import Card from '../components/common/Card';
import ProgressBar from '../components/common/ProgressBar';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';
import { getTodayString, getDayLabel } from '../utils/dateUtils';
import Svg, { Circle } from 'react-native-svg';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const MEAL_TYPES: { key: MealType; label: string; icon: string }[] = [
  { key: 'breakfast', label: 'Breakfast', icon: '🍳' },
  { key: 'lunch', label: 'Lunch', icon: '🥙' },
  { key: 'dinner', label: 'Dinner', icon: '🍽️' },
  { key: 'snack', label: 'Snacks', icon: '🍎' },
];

const MacroDonut = ({ protein, carbs, fat }: { protein: number; carbs: number; fat: number }) => {
  const total = protein + carbs + fat;
  const size = 100;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const proteinDash = total > 0 ? (protein / total) * circumference : 0;
  const carbsDash = total > 0 ? (carbs / total) * circumference : 0;
  const fatDash = total > 0 ? (fat / total) * circumference : 0;

  const cx = size / 2;
  const cy = size / 2;

  let proteinOffset = 0;
  let carbsOffset = -proteinDash;
  let fatOffset = -(proteinDash + carbsDash);

  return (
    <Svg width={size} height={size}>
      {total === 0 ? (
        <Circle
          cx={cx} cy={cy} r={radius}
          stroke={Colors.border} strokeWidth={strokeWidth} fill="none"
        />
      ) : (
        <>
          <Circle
            cx={cx} cy={cy} r={radius}
            stroke={Colors.protein} strokeWidth={strokeWidth} fill="none"
            strokeDasharray={`${proteinDash} ${circumference - proteinDash}`}
            strokeDashoffset={circumference / 4}
            rotation={-90} origin={`${cx},${cy}`}
          />
          <Circle
            cx={cx} cy={cy} r={radius}
            stroke={Colors.carbs} strokeWidth={strokeWidth} fill="none"
            strokeDasharray={`${carbsDash} ${circumference - carbsDash}`}
            strokeDashoffset={circumference / 4 - proteinDash}
            rotation={-90} origin={`${cx},${cy}`}
          />
          <Circle
            cx={cx} cy={cy} r={radius}
            stroke={Colors.fat} strokeWidth={strokeWidth} fill="none"
            strokeDasharray={`${fatDash} ${circumference - fatDash}`}
            strokeDashoffset={circumference / 4 - proteinDash - carbsDash}
            rotation={-90} origin={`${cx},${cy}`}
          />
        </>
      )}
    </Svg>
  );
};

const NutritionScreen = () => {
  const navigation = useNavigation<Nav>();
  const [date, setDate] = useState(getTodayString());
  const { getDayNutrition, getMealsByType, deleteMeal, updateWater } = useNutrition();
  const { profile } = useProfile();
  const nutrition = getDayNutrition(date);

  const offsetDate = (days: number) => {
    const d = new Date(date + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      {/* Date Nav */}
      <View style={styles.dateNav}>
        <TouchableOpacity onPress={() => setDate(offsetDate(-1))} style={styles.dateBtn}>
          <Text style={styles.dateBtnText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.dateLabel}>{getDayLabel(date)}</Text>
        <TouchableOpacity
          onPress={() => setDate(offsetDate(1))}
          style={styles.dateBtn}
          disabled={date >= getTodayString()}
        >
          <Text style={[styles.dateBtnText, date >= getTodayString() && styles.dateBtnDisabled]}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Calorie + Macro Summary */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.donutWrapper}>
              <MacroDonut
                protein={nutrition.totalProteinG}
                carbs={nutrition.totalCarbsG}
                fat={nutrition.totalFatG}
              />
              <View style={styles.donutCenter}>
                <Text style={styles.donutCalories}>{nutrition.totalCalories}</Text>
                <Text style={styles.donutKcal}>kcal</Text>
              </View>
            </View>
            <View style={styles.macroDetails}>
              <MacroLine label="Protein" value={nutrition.totalProteinG} goal={profile.proteinGoalG} color={Colors.protein} />
              <MacroLine label="Carbs" value={nutrition.totalCarbsG} goal={profile.carbGoalG} color={Colors.carbs} />
              <MacroLine label="Fat" value={nutrition.totalFatG} goal={profile.fatGoalG} color={Colors.fat} />
            </View>
          </View>
          <View style={styles.calorieSummaryRow}>
            <Text style={styles.calorieGoalText}>Goal: {profile.dailyCalorieGoal} kcal</Text>
            <Text style={styles.calorieRemainingText}>
              {Math.max(0, profile.dailyCalorieGoal - nutrition.totalCalories)} remaining
            </Text>
          </View>
          <ProgressBar
            progress={nutrition.totalCalories / profile.dailyCalorieGoal}
            color={nutrition.totalCalories > profile.dailyCalorieGoal ? Colors.danger : Colors.calories}
            height={8}
          />
        </Card>

        {/* Water Tracker */}
        <Card style={styles.waterCard}>
          <View style={styles.waterRow}>
            <Text style={styles.waterIcon}>💧</Text>
            <View style={styles.waterInfo}>
              <Text style={styles.waterLabel}>Water</Text>
              <Text style={styles.waterValue}>{nutrition.waterMl}ml / 2500ml</Text>
            </View>
            <View style={styles.waterButtons}>
              <TouchableOpacity
                style={styles.waterBtn}
                onPress={() => updateWater(date, Math.max(0, nutrition.waterMl - 250))}
              >
                <Text style={styles.waterBtnText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.waterBtn, styles.waterBtnAdd]}
                onPress={() => updateWater(date, nutrition.waterMl + 250)}
              >
                <Text style={[styles.waterBtnText, { color: Colors.white }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          <ProgressBar progress={nutrition.waterMl / 2500} color={Colors.primaryLight} height={6} style={{ marginTop: 8 }} />
        </Card>

        {/* Meal Sections */}
        {MEAL_TYPES.map(({ key, label, icon }) => {
          const meals = getMealsByType(date, key);
          const mealCals = meals.reduce((s, m) => s + m.calories, 0);
          return (
            <View key={key} style={styles.mealSection}>
              <View style={styles.mealSectionHeader}>
                <Text style={styles.mealSectionTitle}>{icon} {label}</Text>
                <View style={styles.mealSectionRight}>
                  {mealCals > 0 && <Text style={styles.mealCals}>{mealCals} kcal</Text>}
                  <TouchableOpacity
                    style={styles.addMealBtn}
                    onPress={() => navigation.navigate('AddMeal', { mealType: key, date })}
                  >
                    <Text style={styles.addMealBtnText}>+ Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
              {meals.length === 0 ? (
                <Text style={styles.emptyMeal}>No food logged yet</Text>
              ) : (
                meals.map(m => (
                  <MealRow key={m.id} meal={m} onDelete={() => deleteMeal(date, m.id)} />
                ))
              )}
            </View>
          );
        })}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const MacroLine = ({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) => (
  <View style={styles.macroLine}>
    <View style={styles.macroLineLabelRow}>
      <View style={[styles.macroLineDot, { backgroundColor: color }]} />
      <Text style={styles.macroLineLabel}>{label}</Text>
      <Text style={[styles.macroLineValue, { color }]}>{Math.round(value)}g / {goal}g</Text>
    </View>
    <ProgressBar progress={value / goal} color={color} height={4} />
  </View>
);

const MealRow = ({ meal, onDelete }: { meal: MealEntry; onDelete: () => void }) => (
  <View style={styles.mealRow}>
    <View style={styles.mealRowInfo}>
      <Text style={styles.mealRowName}>{meal.foodName}</Text>
      <Text style={styles.mealRowMacros}>
        {meal.servingSize}{meal.servingUnit} · P:{meal.proteinG}g C:{meal.carbsG}g F:{meal.fatG}g
      </Text>
    </View>
    <View style={styles.mealRowRight}>
      <Text style={styles.mealRowCals}>{meal.calories} kcal</Text>
      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
        <Text style={styles.deleteBtnText}>✕</Text>
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  dateNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.sm, gap: Spacing.lg },
  dateBtn: { padding: Spacing.sm },
  dateBtnText: { fontSize: 28, color: Colors.primary, fontWeight: FontWeight.bold },
  dateBtnDisabled: { color: Colors.textMuted },
  dateLabel: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary, minWidth: 100, textAlign: 'center' },

  content: { padding: Spacing.md },
  summaryCard: { marginBottom: Spacing.md },
  summaryRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.sm },
  donutWrapper: { position: 'relative', width: 100, height: 100 },
  donutCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  donutCalories: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  donutKcal: { fontSize: FontSize.xs, color: Colors.textMuted },
  macroDetails: { flex: 1, justifyContent: 'center', gap: 6 },

  macroLine: { gap: 3 },
  macroLineLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  macroLineDot: { width: 8, height: 8, borderRadius: 4 },
  macroLineLabel: { flex: 1, fontSize: FontSize.xs, color: Colors.textSecondary },
  macroLineValue: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },

  calorieSummaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  calorieGoalText: { fontSize: FontSize.xs, color: Colors.textMuted },
  calorieRemainingText: { fontSize: FontSize.xs, color: Colors.textSecondary },

  waterCard: { marginBottom: Spacing.md, padding: Spacing.md },
  waterRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  waterIcon: { fontSize: 28 },
  waterInfo: { flex: 1 },
  waterLabel: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.medium },
  waterValue: { fontSize: FontSize.xs, color: Colors.textMuted },
  waterButtons: { flexDirection: 'row', gap: Spacing.xs },
  waterBtn: {
    width: 36, height: 36, borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  waterBtnAdd: { backgroundColor: Colors.primaryLight },
  waterBtnText: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },

  mealSection: { marginBottom: Spacing.md },
  mealSectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  mealSectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  mealSectionRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  mealCals: { fontSize: FontSize.sm, color: Colors.textMuted },
  addMealBtn: { backgroundColor: Colors.primary + '22', paddingHorizontal: Spacing.sm + 4, paddingVertical: 4, borderRadius: BorderRadius.md },
  addMealBtnText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  emptyMeal: { fontSize: FontSize.sm, color: Colors.textMuted, paddingLeft: Spacing.sm },

  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mealRowInfo: { flex: 1 },
  mealRowName: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  mealRowMacros: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  mealRowRight: { alignItems: 'flex-end', gap: 4 },
  mealRowCals: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.calories },
  deleteBtn: { padding: 4 },
  deleteBtnText: { fontSize: FontSize.xs, color: Colors.textMuted },
});

export default NutritionScreen;

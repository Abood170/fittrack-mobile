import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { useNutrition } from '../hooks/useNutrition';
import { MealType } from '../types';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';
import { getTodayString } from '../utils/dateUtils';

type RouteParams = RouteProp<RootStackParamList, 'AddMeal'>;

const MEAL_TYPES: { key: MealType; label: string; icon: string }[] = [
  { key: 'breakfast', label: 'Breakfast', icon: '🍳' },
  { key: 'lunch', label: 'Lunch', icon: '🥙' },
  { key: 'dinner', label: 'Dinner', icon: '🍽️' },
  { key: 'snack', label: 'Snack', icon: '🍎' },
];

const QUICK_FOODS = [
  { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Brown Rice (100g cooked)', calories: 123, protein: 2.6, carbs: 26, fat: 0.9 },
  { name: 'Oats (100g dry)', calories: 389, protein: 17, carbs: 66, fat: 7 },
  { name: 'Whole Egg', calories: 78, protein: 6, carbs: 0.6, fat: 5 },
  { name: 'Banana (medium)', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Greek Yogurt (200g)', calories: 130, protein: 22, carbs: 9, fat: 0.7 },
  { name: 'Whey Protein (30g scoop)', calories: 120, protein: 25, carbs: 3, fat: 2 },
  { name: 'Avocado (half)', calories: 120, protein: 1.5, carbs: 6, fat: 11 },
];

const AddMealScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteParams>();
  const { addMeal } = useNutrition();
  const [mealType, setMealType] = useState<MealType>((route.params?.mealType as MealType) ?? 'snack');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [serving, setServing] = useState('1');
  const [unit, setUnit] = useState('serving');
  const [saving, setSaving] = useState(false);

  const date = route.params?.date ?? getTodayString();

  const applyQuickFood = (food: typeof QUICK_FOODS[0]) => {
    setFoodName(food.name);
    setCalories(food.calories.toString());
    setProtein(food.protein.toString());
    setCarbs(food.carbs.toString());
    setFat(food.fat.toString());
    setServing('1');
    setUnit('serving');
  };

  const handleSave = async () => {
    if (!foodName.trim()) {
      Alert.alert('Missing Info', 'Please enter a food name.');
      return;
    }
    if (!calories) {
      Alert.alert('Missing Info', 'Please enter calorie amount.');
      return;
    }
    setSaving(true);
    await addMeal({
      date,
      mealType,
      foodName: foodName.trim(),
      calories: parseFloat(calories) || 0,
      proteinG: parseFloat(protein) || 0,
      carbsG: parseFloat(carbs) || 0,
      fatG: parseFloat(fat) || 0,
      servingSize: parseFloat(serving) || 1,
      servingUnit: unit,
    });
    setSaving(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Add Food</Text>
          <Button title="Save" variant="primary" size="sm" onPress={handleSave} loading={saving} />
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {/* Meal Type */}
          <Text style={styles.sectionLabel}>Meal Type</Text>
          <View style={styles.mealTypeRow}>
            {MEAL_TYPES.map(({ key, label, icon }) => (
              <TouchableOpacity
                key={key}
                style={[styles.mealTypeBtn, mealType === key && styles.mealTypeBtnActive]}
                onPress={() => setMealType(key)}
              >
                <Text style={styles.mealTypeIcon}>{icon}</Text>
                <Text style={[styles.mealTypeText, mealType === key && styles.mealTypeTextActive]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Food Name */}
          <Text style={styles.sectionLabel}>Food Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Chicken breast, 200g"
            placeholderTextColor={Colors.textMuted}
            value={foodName}
            onChangeText={setFoodName}
          />

          {/* Macros */}
          <Text style={styles.sectionLabel}>Nutritional Info</Text>
          <Card style={styles.macroCard}>
            <MacroInput label="Calories" value={calories} onChange={setCalories} unit="kcal" required highlight />
            <View style={styles.macroRow}>
              <MacroInput label="Protein" value={protein} onChange={setProtein} unit="g" color={Colors.protein} />
              <MacroInput label="Carbs" value={carbs} onChange={setCarbs} unit="g" color={Colors.carbs} />
              <MacroInput label="Fat" value={fat} onChange={setFat} unit="g" color={Colors.fat} />
            </View>
          </Card>

          {/* Serving */}
          <Text style={styles.sectionLabel}>Serving</Text>
          <View style={styles.servingRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Amount"
              placeholderTextColor={Colors.textMuted}
              value={serving}
              onChangeText={setServing}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={[styles.input, { flex: 2, marginLeft: Spacing.sm }]}
              placeholder="Unit (e.g. g, ml, serving)"
              placeholderTextColor={Colors.textMuted}
              value={unit}
              onChangeText={setUnit}
            />
          </View>

          {/* Quick Foods */}
          <Text style={styles.sectionLabel}>Quick Add</Text>
          {QUICK_FOODS.map((food, i) => (
            <TouchableOpacity key={i} style={styles.quickFoodRow} onPress={() => applyQuickFood(food)}>
              <View style={styles.quickFoodInfo}>
                <Text style={styles.quickFoodName}>{food.name}</Text>
                <Text style={styles.quickFoodMacros}>P:{food.protein}g · C:{food.carbs}g · F:{food.fat}g</Text>
              </View>
              <Text style={styles.quickFoodCals}>{food.calories} kcal</Text>
            </TouchableOpacity>
          ))}

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const MacroInput = ({
  label, value, onChange, unit, required, highlight, color,
}: {
  label: string; value: string; onChange: (v: string) => void;
  unit: string; required?: boolean; highlight?: boolean; color?: string;
}) => (
  <View style={styles.macroInputWrapper}>
    <Text style={[styles.macroInputLabel, color ? { color } : {}]}>{label}{required ? ' *' : ''}</Text>
    <TextInput
      style={[styles.macroInput, highlight && styles.macroInputHighlight]}
      value={value}
      onChangeText={onChange}
      keyboardType="decimal-pad"
      placeholder="0"
      placeholderTextColor={Colors.textMuted}
    />
    <Text style={styles.macroInputUnit}>{unit}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  cancelText: { fontSize: FontSize.md, color: Colors.textSecondary },
  title: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  content: { padding: Spacing.md },

  sectionLabel: {
    fontSize: FontSize.xs, fontWeight: FontWeight.semibold, color: Colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: Spacing.sm, marginTop: Spacing.md,
  },

  mealTypeRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  mealTypeBtn: {
    flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  mealTypeBtnActive: { backgroundColor: Colors.primary + '22', borderColor: Colors.primary },
  mealTypeIcon: { fontSize: 20, marginBottom: 2 },
  mealTypeText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  mealTypeTextActive: { color: Colors.primary, fontWeight: FontWeight.semibold },

  input: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.md, color: Colors.textPrimary,
  },

  macroCard: { marginBottom: Spacing.sm },
  macroRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  macroInputWrapper: { flex: 1, alignItems: 'center' },
  macroInputLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginBottom: 4, fontWeight: FontWeight.medium },
  macroInput: {
    width: '100%', textAlign: 'center',
    backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.sm,
    borderWidth: 1, borderColor: Colors.border,
    paddingVertical: Spacing.sm, fontSize: FontSize.md, color: Colors.textPrimary,
  },
  macroInputHighlight: { borderColor: Colors.calories, backgroundColor: Colors.calories + '11' },
  macroInputUnit: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },

  servingRow: { flexDirection: 'row' },

  quickFoodRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md, marginBottom: 6,
    borderWidth: 1, borderColor: Colors.border,
  },
  quickFoodInfo: { flex: 1 },
  quickFoodName: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.medium },
  quickFoodMacros: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  quickFoodCals: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.calories },
});

export default AddMealScreen;

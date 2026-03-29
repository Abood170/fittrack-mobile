import { useState, useEffect, useCallback } from 'react';
import { MealEntry, DailyNutrition, MealType } from '../types';
import { STORAGE_KEYS } from '../store/StorageKeys';
import { getItem, setItem } from './useStorage';
import { getTodayString } from '../utils/dateUtils';

const generateId = () => Math.random().toString(36).substr(2, 9);

const computeTotals = (meals: MealEntry[]): Omit<DailyNutrition, 'date' | 'meals' | 'waterMl'> => ({
  totalCalories: Math.round(meals.reduce((s, m) => s + m.calories, 0)),
  totalProteinG: Math.round(meals.reduce((s, m) => s + m.proteinG, 0) * 10) / 10,
  totalCarbsG: Math.round(meals.reduce((s, m) => s + m.carbsG, 0) * 10) / 10,
  totalFatG: Math.round(meals.reduce((s, m) => s + m.fatG, 0) * 10) / 10,
});

export const useNutrition = (date?: string) => {
  const targetDate = date ?? getTodayString();
  const [log, setLog] = useState<Record<string, DailyNutrition>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLog();
  }, []);

  const loadLog = async () => {
    const stored = await getItem<Record<string, DailyNutrition>>(STORAGE_KEYS.NUTRITION_LOG);
    setLog(stored ?? {});
    setLoading(false);
  };

  const saveLog = async (updated: Record<string, DailyNutrition>) => {
    setLog(updated);
    await setItem(STORAGE_KEYS.NUTRITION_LOG, updated);
  };

  const getDayNutrition = (d: string): DailyNutrition =>
    log[d] ?? { date: d, meals: [], totalCalories: 0, totalProteinG: 0, totalCarbsG: 0, totalFatG: 0, waterMl: 0 };

  const todayNutrition = getDayNutrition(targetDate);

  const addMeal = useCallback(async (meal: Omit<MealEntry, 'id' | 'createdAt'>) => {
    const entry: MealEntry = { ...meal, id: generateId(), createdAt: new Date().toISOString() };
    const day = getDayNutrition(meal.date);
    const updatedMeals = [...day.meals, entry];
    const updated = {
      ...log,
      [meal.date]: {
        ...day,
        meals: updatedMeals,
        ...computeTotals(updatedMeals),
      },
    };
    await saveLog(updated);
  }, [log]);

  const deleteMeal = useCallback(async (date: string, mealId: string) => {
    const day = getDayNutrition(date);
    const updatedMeals = day.meals.filter(m => m.id !== mealId);
    const updated = {
      ...log,
      [date]: { ...day, meals: updatedMeals, ...computeTotals(updatedMeals) },
    };
    await saveLog(updated);
  }, [log]);

  const updateWater = useCallback(async (date: string, waterMl: number) => {
    const day = getDayNutrition(date);
    const updated = { ...log, [date]: { ...day, waterMl } };
    await saveLog(updated);
  }, [log]);

  const getMealsByType = (d: string, type: MealType): MealEntry[] =>
    getDayNutrition(d).meals.filter(m => m.mealType === type);

  return {
    loading,
    log,
    todayNutrition,
    getDayNutrition,
    getMealsByType,
    addMeal,
    deleteMeal,
    updateWater,
  };
};

import { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types';
import { STORAGE_KEYS } from '../store/StorageKeys';
import { getItem, setItem } from './useStorage';
import { calculateDailyCalorieGoal, calculateMacroGoals } from '../utils/calorieUtils';

const DEFAULT_PROFILE: UserProfile = {
  id: 'default',
  name: 'Athlete',
  age: 25,
  gender: 'male',
  heightCm: 175,
  weightKg: 75,
  goalType: 'build_muscle',
  activityLevel: 'moderate',
  dailyCalorieGoal: 2500,
  proteinGoalG: 188,
  carbGoalG: 313,
  fatGoalG: 69,
  dailyStepGoal: 10000,
  createdAt: new Date().toISOString(),
};

export const useProfile = () => {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const stored = await getItem<UserProfile>(STORAGE_KEYS.USER_PROFILE);
    if (stored) setProfile(stored);
    setLoading(false);
  };

  const saveProfile = useCallback(async (updates: Partial<UserProfile>) => {
    const updated = { ...profile, ...updates };
    // Recalculate goals if body/activity changed
    if (updates.weightKg || updates.heightCm || updates.age || updates.activityLevel || updates.goalType || updates.gender) {
      const calories = calculateDailyCalorieGoal(updated);
      const macros = calculateMacroGoals(calories, updated.goalType);
      updated.dailyCalorieGoal = calories;
      updated.proteinGoalG = macros.proteinGoalG;
      updated.carbGoalG = macros.carbGoalG;
      updated.fatGoalG = macros.fatGoalG;
    }
    setProfile(updated);
    await setItem(STORAGE_KEYS.USER_PROFILE, updated);
    return updated;
  }, [profile]);

  return { profile, loading, saveProfile };
};

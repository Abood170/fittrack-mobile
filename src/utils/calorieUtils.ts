import { UserProfile, GoalType, ActivityLevel } from '../types';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const calculateBMR = (profile: UserProfile): number => {
  // Mifflin-St Jeor equation
  if (profile.gender === 'male') {
    return 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + 5;
  } else {
    return 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age - 161;
  }
};

export const calculateTDEE = (profile: UserProfile): number => {
  const bmr = calculateBMR(profile);
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel]);
};

const GOAL_ADJUSTMENTS: Record<GoalType, number> = {
  lose_fat: -500,
  build_muscle: 300,
  maintain: 0,
  improve_fitness: 0,
};

export const calculateDailyCalorieGoal = (profile: UserProfile): number => {
  const tdee = calculateTDEE(profile);
  return Math.max(1200, tdee + GOAL_ADJUSTMENTS[profile.goalType]);
};

export const calculateMacroGoals = (calories: number, goal: GoalType) => {
  let proteinRatio: number, carbRatio: number, fatRatio: number;

  switch (goal) {
    case 'build_muscle':
      proteinRatio = 0.30; carbRatio = 0.45; fatRatio = 0.25;
      break;
    case 'lose_fat':
      proteinRatio = 0.35; carbRatio = 0.35; fatRatio = 0.30;
      break;
    case 'improve_fitness':
      proteinRatio = 0.25; carbRatio = 0.50; fatRatio = 0.25;
      break;
    default:
      proteinRatio = 0.25; carbRatio = 0.50; fatRatio = 0.25;
  }

  return {
    proteinGoalG: Math.round((calories * proteinRatio) / 4),
    carbGoalG: Math.round((calories * carbRatio) / 4),
    fatGoalG: Math.round((calories * fatRatio) / 9),
  };
};

export const calculateBMI = (weightKg: number, heightCm: number): number => {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
};

export const getBMICategory = (bmi: number): string => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

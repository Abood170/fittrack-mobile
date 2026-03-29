export type GoalType = 'lose_fat' | 'build_muscle' | 'maintain' | 'improve_fitness';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Gender = 'male' | 'female' | 'other';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type ExerciseCategory = 'strength' | 'cardio' | 'flexibility' | 'hiit';
export type MuscleGroup = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'full_body';
export type EquipmentType = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'resistance_band' | 'kettlebell' | 'cardio_machine';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type WorkoutGoal = 'strength' | 'hypertrophy' | 'fat_loss' | 'endurance' | 'general_fitness';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  goalType: GoalType;
  activityLevel: ActivityLevel;
  dailyCalorieGoal: number;
  proteinGoalG: number;
  carbGoalG: number;
  fatGoalG: number;
  dailyStepGoal: number;
  createdAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscleGroups: MuscleGroup[];
  equipment: EquipmentType[];
  difficulty: Difficulty;
  instructions: string[];
  tips?: string;
  isCompound: boolean;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  daysPerWeek: number;
  durationWeeks: number;
  level: Difficulty;
  goal: WorkoutGoal;
  days: WorkoutDay[];
}

export interface WorkoutDay {
  dayNumber: number;
  label: string;
  exercises: PlannedExercise[];
}

export interface PlannedExercise {
  exerciseId: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  restSeconds: number;
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  planId?: string;
  planName?: string;
  planDayLabel?: string;
  date: string;
  startTime: string;
  endTime?: string;
  durationSeconds: number;
  exercises: SessionExercise[];
  notes?: string;
  totalVolume: number;
}

export interface SessionExercise {
  exerciseId: string;
  exerciseName: string;
  sets: CompletedSet[];
}

export interface CompletedSet {
  setNumber: number;
  weightKg: number;
  reps: number;
  isWarmup: boolean;
  completed: boolean;
  rpe?: number;
}

export interface MealEntry {
  id: string;
  date: string;
  mealType: MealType;
  foodName: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  servingSize: number;
  servingUnit: string;
  createdAt: string;
}

export interface DailyNutrition {
  date: string;
  meals: MealEntry[];
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  waterMl: number;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
  notes?: string;
}

export interface BodyMeasurement {
  id: string;
  date: string;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  thighCm?: number;
  armCm?: number;
  neckCm?: number;
  bodyFatPercent?: number;
}

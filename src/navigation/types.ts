import { WorkoutPlan, WorkoutDay } from '../types';

export type RootStackParamList = {
  Main: undefined;
  ActiveWorkout: { plan?: WorkoutPlan; day?: WorkoutDay };
  ExerciseDetail: { exerciseId: string };
  AddMeal: { mealType?: string; date?: string };
  LogWeight: undefined;
};

export type BottomTabParamList = {
  Home: undefined;
  Workouts: undefined;
  Nutrition: undefined;
  Progress: undefined;
  Profile: undefined;
};

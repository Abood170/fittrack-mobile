import { WorkoutSession, CompletedSet } from '../types';

export const calculateVolume = (sets: CompletedSet[]): number => {
  return sets
    .filter(s => s.completed && !s.isWarmup)
    .reduce((total, s) => total + s.weightKg * s.reps, 0);
};

export const estimate1RM = (weightKg: number, reps: number): number => {
  // Epley formula
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30));
};

export const getSessionVolume = (session: WorkoutSession): number => {
  return session.exercises.reduce(
    (total, ex) => total + calculateVolume(ex.sets),
    0
  );
};

export const formatVolume = (kg: number): string => {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  return `${kg}kg`;
};

export const getTotalSetsCompleted = (session: WorkoutSession): number => {
  return session.exercises.reduce(
    (total, ex) => total + ex.sets.filter(s => s.completed).length,
    0
  );
};

export const getPersonalRecords = (
  sessions: WorkoutSession[]
): Record<string, { weightKg: number; reps: number; date: string }> => {
  const records: Record<string, { weightKg: number; reps: number; date: string }> = {};

  for (const session of sessions) {
    for (const ex of session.exercises) {
      const best = ex.sets
        .filter(s => s.completed && !s.isWarmup && s.weightKg > 0)
        .reduce((max, s) => {
          const est = estimate1RM(s.weightKg, s.reps);
          const maxEst = max ? estimate1RM(max.weightKg, max.reps) : 0;
          return est > maxEst ? s : max;
        }, null as CompletedSet | null);

      if (best) {
        const existing = records[ex.exerciseId];
        if (
          !existing ||
          estimate1RM(best.weightKg, best.reps) >
            estimate1RM(existing.weightKg, existing.reps)
        ) {
          records[ex.exerciseId] = {
            weightKg: best.weightKg,
            reps: best.reps,
            date: session.date,
          };
        }
      }
    }
  }

  return records;
};

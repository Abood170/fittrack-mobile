import { useState, useRef, useEffect, useCallback } from 'react';
import { WorkoutSession, SessionExercise, CompletedSet, WorkoutPlan, WorkoutDay } from '../types';
import { STORAGE_KEYS } from '../store/StorageKeys';
import { getItem, setItem, updateItem } from './useStorage';
import { EXERCISES } from '../data/exercises';
import { toDateString } from '../utils/dateUtils';
import { calculateVolume } from '../utils/workoutUtils';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const useWorkout = () => {
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [restTimer, setRestTimer] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    loadActiveSession();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (restTimerRef.current) clearInterval(restTimerRef.current);
    };
  }, []);

  const loadActiveSession = async () => {
    const session = await getItem<WorkoutSession>(STORAGE_KEYS.ACTIVE_SESSION);
    if (session) {
      setActiveSession(session);
      startElapsedTimer();
    }
  };

  const startElapsedTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setElapsedSeconds(s => s + 1);
    }, 1000);
  };

  const startSession = useCallback(
    async (plan?: WorkoutPlan, day?: WorkoutDay) => {
      const exercises: SessionExercise[] = (day?.exercises ?? []).map(pe => {
        const exercise = EXERCISES.find(e => e.id === pe.exerciseId);
        return {
          exerciseId: pe.exerciseId,
          exerciseName: exercise?.name ?? pe.exerciseId,
          sets: Array.from({ length: pe.sets }, (_, i) => ({
            setNumber: i + 1,
            weightKg: 0,
            reps: pe.repsMax,
            isWarmup: i === 0 && pe.sets > 2,
            completed: false,
          })),
        };
      });

      const session: WorkoutSession = {
        id: generateId(),
        planId: plan?.id,
        planName: plan?.name,
        planDayLabel: day?.label,
        date: toDateString(),
        startTime: new Date().toISOString(),
        durationSeconds: 0,
        exercises,
        totalVolume: 0,
      };

      setActiveSession(session);
      setElapsedSeconds(0);
      setCurrentExerciseIndex(0);
      await setItem(STORAGE_KEYS.ACTIVE_SESSION, session);
      startElapsedTimer();
    },
    []
  );

  const startQuickSession = useCallback(async () => {
    await startSession();
  }, [startSession]);

  const updateSet = useCallback(
    async (
      exerciseIdx: number,
      setIdx: number,
      updates: Partial<CompletedSet>
    ) => {
      if (!activeSession) return;

      const updated: WorkoutSession = {
        ...activeSession,
        exercises: activeSession.exercises.map((ex, ei) =>
          ei === exerciseIdx
            ? {
                ...ex,
                sets: ex.sets.map((s, si) =>
                  si === setIdx ? { ...s, ...updates } : s
                ),
              }
            : ex
        ),
      };

      updated.totalVolume = updated.exercises.reduce(
        (total, ex) => total + calculateVolume(ex.sets),
        0
      );

      setActiveSession(updated);
      await setItem(STORAGE_KEYS.ACTIVE_SESSION, updated);
    },
    [activeSession]
  );

  const addExerciseToSession = useCallback(
    async (exerciseId: string, exerciseName: string) => {
      if (!activeSession) return;

      const newExercise: SessionExercise = {
        exerciseId,
        exerciseName,
        sets: [
          { setNumber: 1, weightKg: 0, reps: 10, isWarmup: false, completed: false },
        ],
      };

      const updated = {
        ...activeSession,
        exercises: [...activeSession.exercises, newExercise],
      };
      setActiveSession(updated);
      await setItem(STORAGE_KEYS.ACTIVE_SESSION, updated);
    },
    [activeSession]
  );

  const addSet = useCallback(
    async (exerciseIdx: number) => {
      if (!activeSession) return;
      const ex = activeSession.exercises[exerciseIdx];
      const newSet: CompletedSet = {
        setNumber: ex.sets.length + 1,
        weightKg: ex.sets[ex.sets.length - 1]?.weightKg ?? 0,
        reps: ex.sets[ex.sets.length - 1]?.reps ?? 10,
        isWarmup: false,
        completed: false,
      };
      await updateSet(exerciseIdx, -1, {});
      const updated: WorkoutSession = {
        ...activeSession,
        exercises: activeSession.exercises.map((e, i) =>
          i === exerciseIdx ? { ...e, sets: [...e.sets, newSet] } : e
        ),
      };
      setActiveSession(updated);
      await setItem(STORAGE_KEYS.ACTIVE_SESSION, updated);
    },
    [activeSession]
  );

  const startRestTimer = useCallback((seconds: number) => {
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    setRestTimer(seconds);
    restTimerRef.current = setInterval(() => {
      setRestTimer(prev => {
        if (prev === null || prev <= 1) {
          if (restTimerRef.current) clearInterval(restTimerRef.current);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const dismissRestTimer = useCallback(() => {
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    setRestTimer(null);
  }, []);

  const finishSession = useCallback(async () => {
    if (!activeSession) return null;
    if (timerRef.current) clearInterval(timerRef.current);

    const finishedSession: WorkoutSession = {
      ...activeSession,
      endTime: new Date().toISOString(),
      durationSeconds: elapsedSeconds,
      totalVolume: activeSession.exercises.reduce(
        (total, ex) => total + calculateVolume(ex.sets),
        0
      ),
    };

    await updateItem<WorkoutSession[]>(
      STORAGE_KEYS.WORKOUT_SESSIONS,
      prev => [...(prev ?? []), finishedSession]
    );
    await setItem(STORAGE_KEYS.ACTIVE_SESSION, null);
    setActiveSession(null);
    setElapsedSeconds(0);
    setRestTimer(null);

    return finishedSession;
  }, [activeSession, elapsedSeconds]);

  const cancelSession = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    await setItem(STORAGE_KEYS.ACTIVE_SESSION, null);
    setActiveSession(null);
    setElapsedSeconds(0);
  }, []);

  return {
    activeSession,
    elapsedSeconds,
    currentExerciseIndex,
    setCurrentExerciseIndex,
    restTimer,
    startSession,
    startQuickSession,
    updateSet,
    addSet,
    addExerciseToSession,
    startRestTimer,
    dismissRestTimer,
    finishSession,
    cancelSession,
  };
};

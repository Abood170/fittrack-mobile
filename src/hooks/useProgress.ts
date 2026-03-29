import { useState, useEffect, useCallback } from 'react';
import { WeightEntry, BodyMeasurement, WorkoutSession } from '../types';
import { STORAGE_KEYS } from '../store/StorageKeys';
import { getItem, updateItem } from './useStorage';
import { toDateString } from '../utils/dateUtils';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const useProgress = () => {
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    const [w, m, s] = await Promise.all([
      getItem<WeightEntry[]>(STORAGE_KEYS.WEIGHT_ENTRIES),
      getItem<BodyMeasurement[]>(STORAGE_KEYS.BODY_MEASUREMENTS),
      getItem<WorkoutSession[]>(STORAGE_KEYS.WORKOUT_SESSIONS),
    ]);
    setWeightEntries(w ?? []);
    setMeasurements(m ?? []);
    setSessions(s ?? []);
    setLoading(false);
  };

  const addWeightEntry = useCallback(async (weightKg: number, notes?: string) => {
    const entry: WeightEntry = {
      id: generateId(),
      date: toDateString(),
      weightKg,
      notes,
    };
    const updated = await updateItem<WeightEntry[]>(
      STORAGE_KEYS.WEIGHT_ENTRIES,
      prev => [...(prev ?? []), entry]
    );
    setWeightEntries(updated);
  }, []);

  const addMeasurement = useCallback(async (data: Omit<BodyMeasurement, 'id' | 'date'>) => {
    const entry: BodyMeasurement = {
      id: generateId(),
      date: toDateString(),
      ...data,
    };
    const updated = await updateItem<BodyMeasurement[]>(
      STORAGE_KEYS.BODY_MEASUREMENTS,
      prev => [...(prev ?? []), entry]
    );
    setMeasurements(updated);
  }, []);

  const getLatestWeight = (): WeightEntry | null =>
    weightEntries.length > 0
      ? weightEntries.reduce((a, b) => (a.date > b.date ? a : b))
      : null;

  const getLatestMeasurement = (): BodyMeasurement | null =>
    measurements.length > 0
      ? measurements.reduce((a, b) => (a.date > b.date ? a : b))
      : null;

  const getWeightChange = (): number | null => {
    if (weightEntries.length < 2) return null;
    const sorted = [...weightEntries].sort((a, b) => a.date.localeCompare(b.date));
    return Math.round((sorted[sorted.length - 1].weightKg - sorted[0].weightKg) * 10) / 10;
  };

  const reload = loadAll;

  return {
    loading,
    weightEntries,
    measurements,
    sessions,
    addWeightEntry,
    addMeasurement,
    getLatestWeight,
    getLatestMeasurement,
    getWeightChange,
    reload,
  };
};

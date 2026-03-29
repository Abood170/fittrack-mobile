import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { useWorkout } from '../hooks/useWorkout';
import { EXERCISES } from '../data/exercises';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';
import { formatDuration, formatCountdown } from '../utils/dateUtils';
import { formatVolume } from '../utils/workoutUtils';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

type RouteParams = RouteProp<RootStackParamList, 'ActiveWorkout'>;

const ActiveWorkoutScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteParams>();
  const { plan, day } = route.params ?? {};
  const {
    activeSession,
    elapsedSeconds,
    currentExerciseIndex,
    setCurrentExerciseIndex,
    restTimer,
    startSession,
    updateSet,
    addSet,
    startRestTimer,
    dismissRestTimer,
    finishSession,
    cancelSession,
  } = useWorkout();
  const [showSummary, setShowSummary] = useState(false);
  const [finishedSession, setFinishedSession] = useState<any>(null);

  useEffect(() => {
    if (!activeSession) {
      startSession(plan, day);
    }
  }, []);

  const currentExercise = activeSession?.exercises[currentExerciseIndex];
  const exercise = currentExercise ? EXERCISES.find(e => e.id === currentExercise.exerciseId) : null;
  const totalExercises = activeSession?.exercises.length ?? 0;

  const handleCompleteSet = async (exerciseIdx: number, setIdx: number, restSeconds: number) => {
    await updateSet(exerciseIdx, setIdx, { completed: true });
    startRestTimer(restSeconds);
  };

  const handleFinish = async () => {
    Alert.alert(
      'Finish Workout',
      'Are you sure you want to finish this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Finish',
          onPress: async () => {
            const session = await finishSession();
            setFinishedSession(session);
            setShowSummary(true);
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Workout',
      'Discard this workout session?',
      [
        { text: 'Keep Going', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: async () => {
            await cancelSession();
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (!activeSession) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.loadingCenter}>
          <Text style={styles.loadingText}>Setting up workout...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.cancelBtn}>
            <Text style={styles.cancelText}>✕</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.workoutTitle} numberOfLines={1}>
              {activeSession.planDayLabel ?? activeSession.planName ?? 'Quick Workout'}
            </Text>
            <Text style={styles.timer}>⏱ {formatDuration(elapsedSeconds)}</Text>
          </View>
          <TouchableOpacity onPress={handleFinish} style={styles.finishBtn}>
            <Text style={styles.finishText}>Finish</Text>
          </TouchableOpacity>
        </View>

        {/* Exercise Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.exerciseTabsScroll} contentContainerStyle={styles.exerciseTabs}>
          {activeSession.exercises.map((ex, i) => {
            const completedSets = ex.sets.filter(s => s.completed).length;
            const isActive = i === currentExerciseIndex;
            return (
              <TouchableOpacity
                key={i}
                style={[styles.exerciseTab, isActive && styles.exerciseTabActive]}
                onPress={() => setCurrentExerciseIndex(i)}
              >
                <Text style={[styles.exerciseTabText, isActive && styles.exerciseTabTextActive]} numberOfLines={1}>
                  {ex.exerciseName}
                </Text>
                <Text style={styles.exerciseTabSets}>
                  {completedSets}/{ex.sets.length}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Current Exercise */}
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {currentExercise && (
            <>
              <View style={styles.exerciseHeader}>
                <Text style={styles.exerciseName}>{currentExercise.exerciseName}</Text>
                {exercise && (
                  <Text style={styles.muscleGroups}>
                    {exercise.muscleGroups.join(' • ').replace(/_/g, ' ')}
                  </Text>
                )}
                <Text style={styles.exerciseProgress}>
                  Exercise {currentExerciseIndex + 1} of {totalExercises}
                </Text>
              </View>

              {/* Set Headers */}
              <View style={styles.setHeaderRow}>
                <Text style={[styles.setHeaderText, { width: 36 }]}>Set</Text>
                <Text style={[styles.setHeaderText, { flex: 1 }]}>Weight (kg)</Text>
                <Text style={[styles.setHeaderText, { flex: 1 }]}>Reps</Text>
                <Text style={[styles.setHeaderText, { width: 44 }]}>Done</Text>
              </View>

              {currentExercise.sets.map((set, si) => (
                <SetRow
                  key={si}
                  set={set}
                  setIndex={si}
                  exerciseIndex={currentExerciseIndex}
                  onUpdate={updateSet}
                  onComplete={() => {
                    const restSeconds = day?.exercises[currentExerciseIndex]?.restSeconds ?? 90;
                    handleCompleteSet(currentExerciseIndex, si, restSeconds);
                  }}
                />
              ))}

              <TouchableOpacity
                style={styles.addSetBtn}
                onPress={() => addSet(currentExerciseIndex)}
              >
                <Text style={styles.addSetText}>+ Add Set</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Navigation Buttons */}
          <View style={styles.navButtons}>
            {currentExerciseIndex > 0 && (
              <Button
                title="← Previous"
                variant="secondary"
                onPress={() => setCurrentExerciseIndex(i => i - 1)}
                style={{ flex: 1 }}
              />
            )}
            {currentExerciseIndex < totalExercises - 1 && (
              <Button
                title="Next →"
                variant="primary"
                onPress={() => setCurrentExerciseIndex(i => i + 1)}
                style={{ flex: 1 }}
              />
            )}
          </View>

          {/* Volume Summary */}
          <Card style={styles.volumeCard}>
            <Text style={styles.volumeLabel}>Total Volume</Text>
            <Text style={styles.volumeValue}>{formatVolume(activeSession.totalVolume)}</Text>
          </Card>

          <View style={{ height: Spacing.xl }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Rest Timer Modal */}
      {restTimer !== null && (
        <Modal transparent animationType="fade">
          <View style={styles.restOverlay}>
            <Card style={styles.restCard}>
              <Text style={styles.restTitle}>Rest Time</Text>
              <Text style={[styles.restCountdown, restTimer <= 10 && styles.restUrgent]}>
                {formatCountdown(restTimer)}
              </Text>
              <Text style={styles.restSubtitle}>Take a breath. Next set coming up.</Text>
              <Button title="Skip Rest" variant="outline" onPress={dismissRestTimer} style={{ marginTop: Spacing.md }} />
            </Card>
          </View>
        </Modal>
      )}

      {/* Workout Summary Modal */}
      {showSummary && finishedSession && (
        <Modal transparent animationType="slide">
          <View style={styles.summaryOverlay}>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Workout Complete! 🎉</Text>
              <View style={styles.summaryStats}>
                <SummaryStat label="Duration" value={formatDuration(finishedSession.durationSeconds)} />
                <SummaryStat label="Exercises" value={finishedSession.exercises.length.toString()} />
                <SummaryStat label="Total Volume" value={formatVolume(finishedSession.totalVolume)} />
                <SummaryStat
                  label="Sets Done"
                  value={finishedSession.exercises.reduce((t: number, ex: any) => t + ex.sets.filter((s: any) => s.completed).length, 0).toString()}
                />
              </View>
              <Button
                title="Done"
                variant="primary"
                fullWidth
                style={{ marginTop: Spacing.lg }}
                onPress={() => {
                  setShowSummary(false);
                  navigation.goBack();
                }}
              />
            </Card>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

const SetRow = ({ set, setIndex, exerciseIndex, onUpdate, onComplete }: any) => {
  const [weight, setWeight] = useState(set.weightKg.toString());
  const [reps, setReps] = useState(set.reps.toString());

  return (
    <View style={[styles.setRow, set.completed && styles.setRowCompleted]}>
      <View style={[styles.setNumber, set.isWarmup && styles.setWarmup]}>
        <Text style={styles.setNumberText}>{set.isWarmup ? 'W' : set.setNumber}</Text>
      </View>
      <TextInput
        style={[styles.setInput, set.completed && styles.setInputDone]}
        value={weight}
        onChangeText={v => {
          setWeight(v);
          onUpdate(exerciseIndex, setIndex, { weightKg: parseFloat(v) || 0 });
        }}
        keyboardType="decimal-pad"
        editable={!set.completed}
        placeholder="0"
        placeholderTextColor={Colors.textMuted}
      />
      <TextInput
        style={[styles.setInput, set.completed && styles.setInputDone]}
        value={reps}
        onChangeText={v => {
          setReps(v);
          onUpdate(exerciseIndex, setIndex, { reps: parseInt(v) || 0 });
        }}
        keyboardType="number-pad"
        editable={!set.completed}
        placeholder="0"
        placeholderTextColor={Colors.textMuted}
      />
      <TouchableOpacity
        style={[styles.completeBtn, set.completed && styles.completeBtnDone]}
        onPress={() => !set.completed && onComplete()}
        disabled={set.completed}
      >
        <Text style={styles.completeBtnText}>{set.completed ? '✓' : '○'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const SummaryStat = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.summaryStat}>
    <Text style={styles.summaryStatValue}>{value}</Text>
    <Text style={styles.summaryStatLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  loadingCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: Colors.textSecondary },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancelBtn: { padding: Spacing.xs },
  cancelText: { fontSize: FontSize.lg, color: Colors.textMuted },
  headerCenter: { flex: 1, alignItems: 'center' },
  workoutTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  timer: { fontSize: FontSize.sm, color: Colors.accent, marginTop: 2 },
  finishBtn: { backgroundColor: Colors.success, paddingHorizontal: Spacing.sm + 4, paddingVertical: Spacing.xs, borderRadius: BorderRadius.md },
  finishText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.white },

  exerciseTabsScroll: { maxHeight: 56 },
  exerciseTabs: { paddingHorizontal: Spacing.md, gap: Spacing.sm, paddingVertical: Spacing.sm },
  exerciseTab: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    maxWidth: 120,
  },
  exerciseTabActive: { backgroundColor: Colors.primary + '22', borderColor: Colors.primary },
  exerciseTabText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  exerciseTabTextActive: { color: Colors.primary, fontWeight: FontWeight.semibold },
  exerciseTabSets: { fontSize: 10, color: Colors.textMuted, marginTop: 1 },

  scroll: { flex: 1 },
  content: { padding: Spacing.md },

  exerciseHeader: { marginBottom: Spacing.md },
  exerciseName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  muscleGroups: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2, textTransform: 'capitalize' },
  exerciseProgress: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },

  setHeaderRow: { flexDirection: 'row', marginBottom: Spacing.xs, paddingHorizontal: 4 },
  setHeaderText: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center', fontWeight: FontWeight.medium, textTransform: 'uppercase' },

  setRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs, gap: Spacing.xs },
  setRowCompleted: { opacity: 0.6 },
  setNumber: {
    width: 36, height: 36, borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  setWarmup: { borderColor: Colors.warning, backgroundColor: Colors.warning + '22' },
  setNumberText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  setInput: {
    flex: 1, height: 44, backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.border, textAlign: 'center',
    fontSize: FontSize.md, color: Colors.textPrimary, fontWeight: FontWeight.medium,
  },
  setInputDone: { backgroundColor: Colors.success + '11', borderColor: Colors.success + '44' },
  completeBtn: {
    width: 44, height: 44, borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  completeBtnDone: { backgroundColor: Colors.success, borderColor: Colors.success },
  completeBtnText: { fontSize: FontSize.lg, color: Colors.textPrimary },

  addSetBtn: {
    marginTop: Spacing.xs,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  addSetText: { fontSize: FontSize.sm, color: Colors.textSecondary },

  navButtons: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg },

  volumeCard: { marginTop: Spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  volumeLabel: { fontSize: FontSize.sm, color: Colors.textMuted },
  volumeValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.accent },

  restOverlay: { flex: 1, backgroundColor: '#000000CC', alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  restCard: { width: '100%', alignItems: 'center', padding: Spacing.xl },
  restTitle: { fontSize: FontSize.lg, color: Colors.textSecondary, marginBottom: Spacing.sm },
  restCountdown: { fontSize: 72, fontWeight: FontWeight.bold, color: Colors.success, letterSpacing: -2 },
  restUrgent: { color: Colors.danger },
  restSubtitle: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: Spacing.sm },

  summaryOverlay: { flex: 1, backgroundColor: '#000000CC', alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  summaryCard: { width: '100%', padding: Spacing.xl, alignItems: 'center' },
  summaryTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.lg },
  summaryStats: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, justifyContent: 'center' },
  summaryStat: { alignItems: 'center', minWidth: 100 },
  summaryStatValue: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  summaryStatLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
});

export default ActiveWorkoutScreen;

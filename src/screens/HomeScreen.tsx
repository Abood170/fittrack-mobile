import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useProfile } from '../hooks/useProfile';
import { useNutrition } from '../hooks/useNutrition';
import { useProgress } from '../hooks/useProgress';
import Card from '../components/common/Card';
import ProgressBar from '../components/common/ProgressBar';
import StatTile from '../components/common/StatTile';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';
import { getGreeting, getTodayString, calculateStreak, formatDuration, formatDateShort } from '../utils/dateUtils';
import { formatVolume } from '../utils/workoutUtils';
import { getItem } from '../hooks/useStorage';
import { STORAGE_KEYS } from '../store/StorageKeys';
import { WorkoutSession } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen = () => {
  const navigation = useNavigation<Nav>();
  const { profile } = useProfile();
  const { todayNutrition } = useNutrition();
  const { sessions } = useProgress();
  const [lastSession, setLastSession] = useState<WorkoutSession | null>(null);

  useEffect(() => {
    loadLastSession();
  }, []);

  const loadLastSession = async () => {
    const all = await getItem<WorkoutSession[]>(STORAGE_KEYS.WORKOUT_SESSIONS);
    if (all && all.length > 0) {
      const sorted = [...all].sort((a, b) => b.date.localeCompare(a.date));
      setLastSession(sorted[0]);
    }
  };

  const streak = calculateStreak(sessions.map(s => s.date));
  const calorieProgress = todayNutrition.totalCalories / profile.dailyCalorieGoal;
  const today = getTodayString();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.name}>{profile.name} 💪</Text>
          </View>
          <View style={[styles.streakBadge, streak > 0 && styles.streakActive]}>
            <Text style={styles.streakText}>🔥 {streak}</Text>
          </View>
        </View>

        {/* Daily Summary */}
        <Card style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Today's Summary</Text>
          <Text style={styles.dateText}>{formatDateShort(today)}</Text>

          <View style={styles.statsRow}>
            <StatTile
              label="Calories"
              value={todayNutrition.totalCalories}
              unit={`/ ${profile.dailyCalorieGoal}`}
              color={Colors.calories}
              icon="🔥"
            />
            <View style={styles.divider} />
            <StatTile
              label="Protein"
              value={`${Math.round(todayNutrition.totalProteinG)}g`}
              unit={`/ ${profile.proteinGoalG}g`}
              color={Colors.protein}
              icon="🥩"
            />
            <View style={styles.divider} />
            <StatTile
              label="Streak"
              value={streak}
              unit="days"
              color={streak > 0 ? Colors.accent : Colors.textMuted}
              icon="⚡"
            />
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>Calories</Text>
              <Text style={styles.progressValue}>
                {todayNutrition.totalCalories} / {profile.dailyCalorieGoal} kcal
              </Text>
            </View>
            <ProgressBar
              progress={calorieProgress}
              color={calorieProgress > 1 ? Colors.danger : Colors.calories}
              height={10}
              style={styles.progressBar}
            />
          </View>

          <View style={styles.macroRow}>
            <MacroBar label="Protein" value={todayNutrition.totalProteinG} goal={profile.proteinGoalG} color={Colors.protein} />
            <MacroBar label="Carbs" value={todayNutrition.totalCarbsG} goal={profile.carbGoalG} color={Colors.carbs} />
            <MacroBar label="Fat" value={todayNutrition.totalFatG} goal={profile.fatGoalG} color={Colors.fat} />
          </View>
        </Card>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <QuickAction
            icon="🏋️"
            label="Start Workout"
            color={Colors.primary}
            onPress={() => navigation.navigate('ActiveWorkout', {})}
          />
          <QuickAction
            icon="🥗"
            label="Log Meal"
            color={Colors.success}
            onPress={() => navigation.navigate('AddMeal', {})}
          />
          <QuickAction
            icon="⚖️"
            label="Log Weight"
            color={Colors.accent}
            onPress={() => navigation.navigate('LogWeight')}
          />
        </View>

        {/* Last Workout */}
        {lastSession && (
          <>
            <Text style={styles.sectionTitle}>Last Workout</Text>
            <Card style={styles.lastWorkoutCard}>
              <View style={styles.lastWorkoutHeader}>
                <View>
                  <Text style={styles.lastWorkoutName}>
                    {lastSession.planDayLabel ?? lastSession.planName ?? 'Quick Workout'}
                  </Text>
                  <Text style={styles.lastWorkoutDate}>{formatDateShort(lastSession.date)}</Text>
                </View>
                <View style={styles.lastWorkoutStats}>
                  <Text style={styles.lastWorkoutStat}>⏱ {formatDuration(lastSession.durationSeconds)}</Text>
                  <Text style={styles.lastWorkoutStat}>📦 {formatVolume(lastSession.totalVolume)}</Text>
                </View>
              </View>
              <View style={styles.exerciseList}>
                {lastSession.exercises.slice(0, 3).map((ex, i) => (
                  <Text key={i} style={styles.exerciseItem}>
                    • {ex.exerciseName} — {ex.sets.filter(s => s.completed).length} sets
                  </Text>
                ))}
                {lastSession.exercises.length > 3 && (
                  <Text style={styles.moreExercises}>+{lastSession.exercises.length - 3} more</Text>
                )}
              </View>
            </Card>
          </>
        )}

        {!lastSession && (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🏃</Text>
            <Text style={styles.emptyTitle}>No workouts yet</Text>
            <Text style={styles.emptySubtitle}>Start your first workout to begin tracking your progress!</Text>
          </Card>
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const MacroBar = ({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) => (
  <View style={styles.macroItem}>
    <View style={styles.macroLabelRow}>
      <Text style={styles.macroLabel}>{label}</Text>
      <Text style={[styles.macroValue, { color }]}>{Math.round(value)}g</Text>
    </View>
    <ProgressBar progress={value / goal} color={color} height={4} />
  </View>
);

const QuickAction = ({
  icon, label, color, onPress,
}: { icon: string; label: string; color: string; onPress: () => void }) => (
  <TouchableOpacity style={[styles.quickAction, { borderColor: color + '44' }]} onPress={onPress} activeOpacity={0.75}>
    <View style={[styles.quickActionIcon, { backgroundColor: color + '22' }]}>
      <Text style={styles.quickActionEmoji}>{icon}</Text>
    </View>
    <Text style={styles.quickActionLabel}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: { padding: Spacing.md },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  greeting: { fontSize: FontSize.md, color: Colors.textSecondary },
  name: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  streakBadge: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  streakActive: { borderColor: Colors.accent, backgroundColor: Colors.accent + '22' },
  streakText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },

  summaryCard: { marginBottom: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  dateText: { fontSize: FontSize.sm, color: Colors.textMuted, marginBottom: Spacing.md, marginTop: -Spacing.xs },
  statsRow: { flexDirection: 'row', marginBottom: Spacing.md },
  divider: { width: 1, backgroundColor: Colors.border, marginHorizontal: Spacing.sm },

  progressSection: { marginBottom: Spacing.sm },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  progressValue: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.medium },
  progressBar: { marginBottom: Spacing.xs },

  macroRow: { flexDirection: 'row', gap: Spacing.sm },
  macroItem: { flex: 1 },
  macroLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  macroLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  macroValue: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },

  actionsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  quickAction: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  quickActionEmoji: { fontSize: 22 },
  quickActionLabel: { fontSize: FontSize.xs, color: Colors.textPrimary, fontWeight: FontWeight.medium, textAlign: 'center' },

  lastWorkoutCard: { marginBottom: Spacing.md },
  lastWorkoutHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  lastWorkoutName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  lastWorkoutDate: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },
  lastWorkoutStats: { alignItems: 'flex-end', gap: 2 },
  lastWorkoutStat: { fontSize: FontSize.sm, color: Colors.textSecondary },
  exerciseList: { gap: 4 },
  exerciseItem: { fontSize: FontSize.sm, color: Colors.textSecondary },
  moreExercises: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },

  emptyCard: { alignItems: 'center', paddingVertical: Spacing.xl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.sm },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: Spacing.xs },
  emptySubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
});

export default HomeScreen;

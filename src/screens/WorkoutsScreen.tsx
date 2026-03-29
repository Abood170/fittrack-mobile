import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { WORKOUT_PLANS } from '../data/workoutPlans';
import { WorkoutPlan } from '../types';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const GOAL_COLORS: Record<string, string> = {
  hypertrophy: Colors.primary,
  strength: Colors.accent,
  fat_loss: Colors.danger,
  endurance: Colors.success,
  general_fitness: Colors.success,
};

const LEVEL_COLORS: Record<string, string> = {
  beginner: Colors.success,
  intermediate: Colors.warning,
  advanced: Colors.danger,
};

const WorkoutsScreen = () => {
  const navigation = useNavigation<Nav>();
  const [selectedPlan, setSelectedPlan] = useState<WorkoutPlan | null>(null);

  const handleStartPlan = (plan: WorkoutPlan) => {
    if (selectedPlan?.id === plan.id) {
      setSelectedPlan(null);
    } else {
      setSelectedPlan(plan);
    }
  };

  const handleStartDay = (plan: WorkoutPlan, dayIndex: number) => {
    navigation.navigate('ActiveWorkout', { plan, day: plan.days[dayIndex] });
  };

  const renderPlan = ({ item }: { item: WorkoutPlan }) => {
    const isExpanded = selectedPlan?.id === item.id;
    const goalColor = GOAL_COLORS[item.goal] ?? Colors.primary;
    const levelColor = LEVEL_COLORS[item.level] ?? Colors.textMuted;

    return (
      <Card style={styles.planCard}>
        <TouchableOpacity onPress={() => handleStartPlan(item)} activeOpacity={0.8}>
          <View style={styles.planHeader}>
            <View style={styles.planInfo}>
              <Text style={styles.planName}>{item.name}</Text>
              <Text style={styles.planDesc} numberOfLines={2}>{item.description}</Text>
              <View style={styles.badgeRow}>
                <Badge label={item.goal.replace('_', ' ')} color={goalColor} />
                <Badge label={item.level} color={levelColor} />
                <Badge label={`${item.daysPerWeek}x/week`} color={Colors.textMuted} />
                <Badge label={`${item.durationWeeks} weeks`} color={Colors.textMuted} />
              </View>
            </View>
            <Text style={styles.chevron}>{isExpanded ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.daysContainer}>
            <View style={styles.separator} />
            <Text style={styles.daysTitle}>Select a Day</Text>
            {item.days.map((day, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.dayRow}
                onPress={() => handleStartDay(item, idx)}
                activeOpacity={0.75}
              >
                <View style={[styles.dayNumber, { backgroundColor: goalColor + '22' }]}>
                  <Text style={[styles.dayNumberText, { color: goalColor }]}>{idx + 1}</Text>
                </View>
                <View style={styles.dayInfo}>
                  <Text style={styles.dayLabel}>{day.label}</Text>
                  <Text style={styles.dayExercises}>{day.exercises.length} exercises</Text>
                </View>
                <Text style={styles.startArrow}>▶</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Workout Plans</Text>
        <Button
          title="Quick Start"
          variant="primary"
          size="sm"
          onPress={() => navigation.navigate('ActiveWorkout', {})}
        />
      </View>
      <FlatList
        data={WORKOUT_PLANS}
        keyExtractor={p => p.id}
        renderItem={renderPlan}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const Badge = ({ label, color }: { label: string; color: string }) => (
  <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color + '55' }]}>
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  list: { padding: Spacing.md, gap: Spacing.sm, paddingTop: 0 },

  planCard: { padding: Spacing.md },
  planHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  planInfo: { flex: 1 },
  planName: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: 4 },
  planDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chevron: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },

  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  badgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.medium, textTransform: 'capitalize' },

  separator: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md },
  daysContainer: {},
  daysTitle: { fontSize: FontSize.sm, color: Colors.textMuted, marginBottom: Spacing.sm, fontWeight: FontWeight.medium },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  dayNumber: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumberText: { fontSize: FontSize.md, fontWeight: FontWeight.bold },
  dayInfo: { flex: 1 },
  dayLabel: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  dayExercises: { fontSize: FontSize.xs, color: Colors.textMuted },
  startArrow: { color: Colors.textMuted, fontSize: 12 },
});

export default WorkoutsScreen;

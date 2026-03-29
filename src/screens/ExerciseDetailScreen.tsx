import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { EXERCISES } from '../data/exercises';
import Card from '../components/common/Card';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';

type RouteParams = RouteProp<RootStackParamList, 'ExerciseDetail'>;

const MUSCLE_COLORS: Record<string, string> = {
  chest: Colors.chest,
  back: Colors.back,
  legs: Colors.legs,
  shoulders: Colors.shoulders,
  arms: Colors.arms,
  core: Colors.core,
  full_body: Colors.cardio,
};

const ExerciseDetailScreen = () => {
  const route = useRoute<RouteParams>();
  const navigation = useNavigation();
  const { exerciseId } = route.params;
  const exercise = EXERCISES.find(e => e.id === exerciseId);

  if (!exercise) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <Text style={styles.errorText}>Exercise not found</Text>
      </SafeAreaView>
    );
  }

  const difficultyColor =
    exercise.difficulty === 'beginner' ? Colors.success :
    exercise.difficulty === 'intermediate' ? Colors.warning : Colors.danger;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.name}>{exercise.name}</Text>

        {/* Badges */}
        <View style={styles.badgeRow}>
          <Badge label={exercise.category} color={Colors.primary} />
          <Badge label={exercise.difficulty} color={difficultyColor} />
          {exercise.isCompound && <Badge label="Compound" color={Colors.accent} />}
        </View>

        {/* Muscle Groups */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Muscle Groups</Text>
          <View style={styles.muscleRow}>
            {exercise.muscleGroups.map(mg => (
              <View key={mg} style={[styles.muscleBadge, { backgroundColor: (MUSCLE_COLORS[mg] ?? Colors.primary) + '33' }]}>
                <Text style={[styles.muscleBadgeText, { color: MUSCLE_COLORS[mg] ?? Colors.primary }]}>
                  {mg.replace('_', ' ')}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Equipment */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Equipment Needed</Text>
          <View style={styles.equipmentRow}>
            {exercise.equipment.map(eq => (
              <View key={eq} style={styles.equipmentItem}>
                <Text style={styles.equipmentIcon}>{getEquipmentIcon(eq)}</Text>
                <Text style={styles.equipmentText}>{eq.replace('_', ' ')}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Instructions */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>How to Perform</Text>
          {exercise.instructions.map((step, i) => (
            <View key={i} style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </Card>

        {/* Tips */}
        {exercise.tips && (
          <Card style={[styles.section, styles.tipsCard] as any}>
            <Text style={styles.tipsIcon}>💡</Text>
            <Text style={styles.tipsTitle}>Pro Tip</Text>
            <Text style={styles.tipsText}>{exercise.tips}</Text>
          </Card>
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const Badge = ({ label, color }: { label: string; color: string }) => (
  <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color + '55' }]}>
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

const getEquipmentIcon = (eq: string) => {
  const icons: Record<string, string> = {
    barbell: '🏋️',
    dumbbell: '💪',
    machine: '🔧',
    cable: '🔗',
    bodyweight: '🤸',
    resistance_band: '🔴',
    kettlebell: '🫙',
    cardio_machine: '🚴',
  };
  return icons[eq] ?? '🏃';
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  errorText: { color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.xl },
  header: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  backBtn: { alignSelf: 'flex-start' },
  backText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.medium },
  content: { padding: Spacing.md },

  name: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md, flexWrap: 'wrap' },
  badge: { paddingHorizontal: Spacing.sm + 4, paddingVertical: 4, borderRadius: BorderRadius.full, borderWidth: 1 },
  badgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold, textTransform: 'capitalize' },

  section: { marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: Spacing.sm },

  muscleRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  muscleBadge: { paddingHorizontal: Spacing.sm + 4, paddingVertical: 6, borderRadius: BorderRadius.md },
  muscleBadgeText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, textTransform: 'capitalize' },

  equipmentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  equipmentItem: { alignItems: 'center', gap: 4 },
  equipmentIcon: { fontSize: 28 },
  equipmentText: { fontSize: FontSize.xs, color: Colors.textSecondary, textTransform: 'capitalize' },

  step: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  stepNumber: {
    width: 28, height: 28, borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary + '22', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, marginTop: 2,
  },
  stepNumberText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.primary },
  stepText: { flex: 1, fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 22 },

  tipsCard: { backgroundColor: Colors.warning + '11', borderColor: Colors.warning + '33' },
  tipsIcon: { fontSize: 24, marginBottom: 4 },
  tipsTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.warning, marginBottom: 6 },
  tipsText: { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 22 },
});

export default ExerciseDetailScreen;

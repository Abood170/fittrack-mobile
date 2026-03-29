import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { EXERCISES } from '../data/exercises';
import { Exercise, ExerciseCategory, MuscleGroup } from '../types';
import Card from '../components/common/Card';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const CATEGORIES: { key: ExerciseCategory | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: 'All', icon: '💪' },
  { key: 'strength', label: 'Strength', icon: '🏋️' },
  { key: 'cardio', label: 'Cardio', icon: '🏃' },
  { key: 'hiit', label: 'HIIT', icon: '🔥' },
  { key: 'flexibility', label: 'Flex', icon: '🧘' },
];

const MUSCLE_GROUPS: { key: MuscleGroup | 'all'; label: string }[] = [
  { key: 'all', label: 'All Muscles' },
  { key: 'chest', label: 'Chest' },
  { key: 'back', label: 'Back' },
  { key: 'legs', label: 'Legs' },
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'arms', label: 'Arms' },
  { key: 'core', label: 'Core' },
  { key: 'full_body', label: 'Full Body' },
];

const MUSCLE_COLORS: Record<string, string> = {
  chest: Colors.chest,
  back: Colors.back,
  legs: Colors.legs,
  shoulders: Colors.shoulders,
  arms: Colors.arms,
  core: Colors.core,
  full_body: Colors.cardio,
};

const ExerciseLibraryScreen = () => {
  const navigation = useNavigation<Nav>();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ExerciseCategory | 'all'>('all');
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all');

  const filtered = useMemo(() => {
    return EXERCISES.filter(e => {
      const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase());
      const matchCategory = category === 'all' || e.category === category;
      const matchMuscle = muscle === 'all' || e.muscleGroups.includes(muscle as MuscleGroup);
      return matchSearch && matchCategory && matchMuscle;
    });
  }, [search, category, muscle]);

  const renderExercise = ({ item }: { item: Exercise }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('ExerciseDetail', { exerciseId: item.id })}
      activeOpacity={0.75}
    >
      <Card style={styles.exerciseCard} padding={Spacing.md}>
        <View style={styles.exerciseRow}>
          <View style={styles.exerciseInfo}>
            <Text style={styles.exerciseName}>{item.name}</Text>
            <View style={styles.muscleRow}>
              {item.muscleGroups.slice(0, 2).map(mg => (
                <View key={mg} style={[styles.muscleBadge, { backgroundColor: (MUSCLE_COLORS[mg] ?? Colors.primary) + '22' }]}>
                  <Text style={[styles.muscleBadgeText, { color: MUSCLE_COLORS[mg] ?? Colors.primary }]}>
                    {mg.replace('_', ' ')}
                  </Text>
                </View>
              ))}
              <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(item.difficulty) + '22' }]}>
                <Text style={[styles.muscleBadgeText, { color: getDifficultyColor(item.difficulty) }]}>
                  {item.difficulty}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.exerciseMeta}>
            <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
            {item.isCompound && (
              <View style={styles.compoundBadge}>
                <Text style={styles.compoundText}>COMPOUND</Text>
              </View>
            )}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Exercise Library</Text>
        <Text style={styles.count}>{filtered.length} exercises</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
        {CATEGORIES.map(c => (
          <TouchableOpacity
            key={c.key}
            style={[styles.filterChip, category === c.key && styles.filterChipActive]}
            onPress={() => setCategory(c.key)}
          >
            <Text style={styles.filterChipIcon}>{c.icon}</Text>
            <Text style={[styles.filterChipText, category === c.key && styles.filterChipTextActive]}>
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Muscle Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {MUSCLE_GROUPS.map(m => (
          <TouchableOpacity
            key={m.key}
            style={[styles.muscleChip, muscle === m.key && styles.muscleChipActive]}
            onPress={() => setMuscle(m.key)}
          >
            <Text style={[styles.muscleChipText, muscle === m.key && styles.muscleChipTextActive]}>
              {m.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={e => e.id}
        renderItem={renderExercise}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>No exercises found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const getDifficultyColor = (d: string) => {
  if (d === 'beginner') return Colors.success;
  if (d === 'intermediate') return Colors.warning;
  return Colors.danger;
};

const getCategoryIcon = (c: string) => {
  if (c === 'strength') return '🏋️';
  if (c === 'cardio') return '🏃';
  if (c === 'hiit') return '🔥';
  return '🧘';
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  count: { fontSize: FontSize.sm, color: Colors.textMuted },

  searchContainer: { paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  searchInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },

  filterScroll: { maxHeight: 48 },
  filterRow: { paddingHorizontal: Spacing.md, gap: Spacing.sm, paddingVertical: 4 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primary + '22', borderColor: Colors.primary },
  filterChipIcon: { fontSize: 14 },
  filterChipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  filterChipTextActive: { color: Colors.primary, fontWeight: FontWeight.semibold },

  muscleChip: {
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  muscleChipActive: { backgroundColor: Colors.accent + '22', borderColor: Colors.accent },
  muscleChipText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  muscleChipTextActive: { color: Colors.accent, fontWeight: FontWeight.semibold },

  list: { padding: Spacing.md, gap: Spacing.sm },
  exerciseCard: {},
  exerciseRow: { flexDirection: 'row', alignItems: 'center' },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: 6 },
  muscleRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  muscleBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.full },
  muscleBadgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.medium, textTransform: 'capitalize' },
  difficultyBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.full },

  exerciseMeta: { alignItems: 'flex-end', gap: 6 },
  categoryIcon: { fontSize: 24 },
  compoundBadge: { backgroundColor: Colors.primaryLight + '22', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  compoundText: { fontSize: 9, color: Colors.primaryLight, fontWeight: FontWeight.bold, letterSpacing: 0.5 },

  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyIcon: { fontSize: 36, marginBottom: Spacing.sm },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
});

export default ExerciseLibraryScreen;

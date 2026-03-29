import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useProgress } from '../hooks/useProgress';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';
import { formatDateShort, formatDuration, getDaysInWeek } from '../utils/dateUtils';
import { formatVolume, getPersonalRecords } from '../utils/workoutUtils';
import { EXERCISES } from '../data/exercises';
import Svg, { Polyline, Circle, Line, Text as SvgText } from 'react-native-svg';

const WeightChart = ({ entries }: { entries: { date: string; weightKg: number }[] }) => {
  if (entries.length === 0) return <View style={styles.emptyChart}><Text style={styles.emptyChartText}>No data yet</Text></View>;

  const chartWidth = 300;
  const chartHeight = 140;
  const padding = { left: 40, right: 16, top: 16, bottom: 24 };

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  const weights = sorted.map(e => e.weightKg);
  const minW = Math.min(...weights) - 2;
  const maxW = Math.max(...weights) + 2;

  const toX = (i: number) =>
    padding.left + (i / (sorted.length - 1)) * (chartWidth - padding.left - padding.right);
  const toY = (w: number) =>
    padding.top + (1 - (w - minW) / (maxW - minW)) * (chartHeight - padding.top - padding.bottom);

  const points = sorted.map((e, i) => `${toX(i)},${toY(e.weightKg)}`).join(' ');

  return (
    <Svg width={chartWidth} height={chartHeight}>
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map(r => {
        const y = padding.top + r * (chartHeight - padding.top - padding.bottom);
        const w = minW + (1 - r) * (maxW - minW);
        return (
          <React.Fragment key={r}>
            <Line x1={padding.left} y1={y} x2={chartWidth - padding.right} y2={y} stroke={Colors.border} strokeWidth={0.5} />
            <SvgText x={padding.left - 4} y={y + 4} fontSize={8} fill={Colors.textMuted} textAnchor="end">
              {Math.round(w)}
            </SvgText>
          </React.Fragment>
        );
      })}
      {/* Line */}
      <Polyline points={points} fill="none" stroke={Colors.primary} strokeWidth={2} />
      {/* Points */}
      {sorted.map((e, i) => (
        <Circle key={i} cx={toX(i)} cy={toY(e.weightKg)} r={3} fill={Colors.primary} />
      ))}
      {/* X labels for first and last */}
      {sorted.length > 1 && (
        <>
          <SvgText x={toX(0)} y={chartHeight - 4} fontSize={8} fill={Colors.textMuted} textAnchor="middle">
            {formatDateShort(sorted[0].date)}
          </SvgText>
          <SvgText x={toX(sorted.length - 1)} y={chartHeight - 4} fontSize={8} fill={Colors.textMuted} textAnchor="middle">
            {formatDateShort(sorted[sorted.length - 1].date)}
          </SvgText>
        </>
      )}
    </Svg>
  );
};

const ProgressScreen = () => {
  const navigation = useNavigation();
  const { weightEntries, measurements, sessions, addWeightEntry, addMeasurement, getLatestWeight, getLatestMeasurement, getWeightChange, reload } = useProgress();
  const [tab, setTab] = useState<'weight' | 'body' | 'workouts'>('weight');
  const [showLogWeight, setShowLogWeight] = useState(false);
  const [weightInput, setWeightInput] = useState('');

  const latestWeight = getLatestWeight();
  const weightChange = getWeightChange();
  const prs = getPersonalRecords(sessions);
  const weekDays = getDaysInWeek();

  const handleLogWeight = async () => {
    const w = parseFloat(weightInput);
    if (!w || w <= 0) { Alert.alert('Invalid', 'Please enter a valid weight.'); return; }
    await addWeightEntry(w);
    setWeightInput('');
    setShowLogWeight(false);
    reload();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Progress</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {(['weight', 'body', 'workouts'] as const).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ─── WEIGHT TAB ─── */}
        {tab === 'weight' && (
          <>
            <View style={styles.weightSummaryRow}>
              <Card style={styles.weightStatCard}>
                <Text style={styles.weightStatLabel}>Current</Text>
                <Text style={styles.weightStatValue}>{latestWeight ? `${latestWeight.weightKg} kg` : '—'}</Text>
              </Card>
              <Card style={styles.weightStatCard}>
                <Text style={styles.weightStatLabel}>Total Change</Text>
                <Text style={[styles.weightStatValue, weightChange !== null && {
                  color: weightChange < 0 ? Colors.success : weightChange > 0 ? Colors.danger : Colors.textPrimary
                }]}>
                  {weightChange !== null ? `${weightChange > 0 ? '+' : ''}${weightChange} kg` : '—'}
                </Text>
              </Card>
              <Card style={styles.weightStatCard}>
                <Text style={styles.weightStatLabel}>Entries</Text>
                <Text style={styles.weightStatValue}>{weightEntries.length}</Text>
              </Card>
            </View>

            <Card style={styles.chartCard}>
              <Text style={styles.sectionTitle}>Weight History</Text>
              <WeightChart entries={weightEntries} />
            </Card>

            <Button
              title="+ Log Weight"
              variant="primary"
              fullWidth
              onPress={() => setShowLogWeight(true)}
              style={{ marginBottom: Spacing.md }}
            />

            <Text style={styles.sectionTitle}>Recent Entries</Text>
            {[...weightEntries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10).map(e => (
              <View key={e.id} style={styles.entryRow}>
                <Text style={styles.entryDate}>{formatDateShort(e.date)}</Text>
                <Text style={styles.entryValue}>{e.weightKg} kg</Text>
              </View>
            ))}
            {weightEntries.length === 0 && <Text style={styles.emptyText}>No weight entries yet.</Text>}
          </>
        )}

        {/* ─── BODY TAB ─── */}
        {tab === 'body' && (
          <>
            <Text style={styles.sectionTitle}>Latest Measurements</Text>
            {(() => {
              const m = getLatestMeasurement();
              if (!m) return <Text style={styles.emptyText}>No measurements yet. Log your first!</Text>;
              const fields: { key: keyof typeof m; label: string; unit: string }[] = [
                { key: 'chestCm', label: 'Chest', unit: 'cm' },
                { key: 'waistCm', label: 'Waist', unit: 'cm' },
                { key: 'hipsCm', label: 'Hips', unit: 'cm' },
                { key: 'thighCm', label: 'Thigh', unit: 'cm' },
                { key: 'armCm', label: 'Arms', unit: 'cm' },
                { key: 'neckCm', label: 'Neck', unit: 'cm' },
                { key: 'bodyFatPercent', label: 'Body Fat', unit: '%' },
              ];
              return (
                <Card style={{ marginBottom: Spacing.md }}>
                  <Text style={styles.entryDate}>{formatDateShort(m.date)}</Text>
                  {fields.filter(f => m[f.key] !== undefined).map(f => (
                    <View key={f.key} style={styles.measureRow}>
                      <Text style={styles.measureLabel}>{f.label}</Text>
                      <Text style={styles.measureValue}>{m[f.key]} {f.unit}</Text>
                    </View>
                  ))}
                </Card>
              );
            })()}

            <MeasurementForm onSave={addMeasurement} />
          </>
        )}

        {/* ─── WORKOUTS TAB ─── */}
        {tab === 'workouts' && (
          <>
            {/* Weekly Heatmap */}
            <Card style={{ marginBottom: Spacing.md }}>
              <Text style={styles.sectionTitle}>This Week</Text>
              <View style={styles.heatmapRow}>
                {weekDays.map(d => {
                  const hasWorkout = sessions.some(s => s.date === d);
                  const dayName = new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' });
                  return (
                    <View key={d} style={styles.heatmapDay}>
                      <View style={[styles.heatmapDot, hasWorkout && styles.heatmapDotActive]} />
                      <Text style={styles.heatmapLabel}>{dayName}</Text>
                    </View>
                  );
                })}
              </View>
            </Card>

            {/* Summary Stats */}
            <View style={styles.statsRow}>
              <Card style={styles.miniStat}>
                <Text style={styles.miniStatValue}>{sessions.length}</Text>
                <Text style={styles.miniStatLabel}>Total Sessions</Text>
              </Card>
              <Card style={styles.miniStat}>
                <Text style={styles.miniStatValue}>
                  {sessions.length > 0 ? formatDuration(Math.round(sessions.reduce((s, w) => s + w.durationSeconds, 0) / sessions.length)) : '—'}
                </Text>
                <Text style={styles.miniStatLabel}>Avg Duration</Text>
              </Card>
            </View>

            {/* PRs */}
            {Object.keys(prs).length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Personal Records 🏆</Text>
                {Object.entries(prs).slice(0, 5).map(([exId, pr]) => {
                  const ex = EXERCISES.find(e => e.id === exId);
                  return (
                    <View key={exId} style={styles.prRow}>
                      <Text style={styles.prName}>{ex?.name ?? exId}</Text>
                      <Text style={styles.prValue}>{pr.weightKg}kg × {pr.reps}</Text>
                      <Text style={styles.prDate}>{formatDateShort(pr.date)}</Text>
                    </View>
                  );
                })}
              </>
            )}

            {/* History */}
            <Text style={styles.sectionTitle}>Workout History</Text>
            {[...sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20).map(s => (
              <Card key={s.id} style={styles.historyCard} padding={Spacing.sm + 4}>
                <View style={styles.historyHeader}>
                  <Text style={styles.historyName}>{s.planDayLabel ?? s.planName ?? 'Quick Workout'}</Text>
                  <Text style={styles.historyDate}>{formatDateShort(s.date)}</Text>
                </View>
                <Text style={styles.historyMeta}>
                  ⏱ {formatDuration(s.durationSeconds)} · 📦 {formatVolume(s.totalVolume)} · {s.exercises.length} exercises
                </Text>
              </Card>
            ))}
            {sessions.length === 0 && <Text style={styles.emptyText}>No workouts logged yet.</Text>}
          </>
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      {/* Log Weight Modal */}
      <Modal visible={showLogWeight} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <Card style={styles.modalCard}>
            <Text style={styles.modalTitle}>Log Weight</Text>
            <TextInput
              style={styles.weightModalInput}
              placeholder="e.g. 75.5"
              placeholderTextColor={Colors.textMuted}
              value={weightInput}
              onChangeText={setWeightInput}
              keyboardType="decimal-pad"
              autoFocus
            />
            <Text style={styles.weightUnit}>kg</Text>
            <View style={styles.modalButtons}>
              <Button title="Cancel" variant="secondary" onPress={() => setShowLogWeight(false)} style={{ flex: 1 }} />
              <Button title="Save" variant="primary" onPress={handleLogWeight} style={{ flex: 1 }} />
            </View>
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const MeasurementForm = ({ onSave }: { onSave: (data: any) => Promise<void> }) => {
  const [fields, setFields] = useState({ chestCm: '', waistCm: '', hipsCm: '', thighCm: '', armCm: '', neckCm: '', bodyFatPercent: '' });
  const [saving, setSaving] = useState(false);
  const labels = [
    { key: 'chestCm', label: 'Chest (cm)' },
    { key: 'waistCm', label: 'Waist (cm)' },
    { key: 'hipsCm', label: 'Hips (cm)' },
    { key: 'thighCm', label: 'Thigh (cm)' },
    { key: 'armCm', label: 'Arm (cm)' },
    { key: 'neckCm', label: 'Neck (cm)' },
    { key: 'bodyFatPercent', label: 'Body Fat (%)' },
  ];
  const handleSave = async () => {
    const parsed = Object.fromEntries(
      Object.entries(fields).map(([k, v]) => [k, v ? parseFloat(v) : undefined])
    );
    setSaving(true);
    await onSave(parsed);
    setSaving(false);
    setFields({ chestCm: '', waistCm: '', hipsCm: '', thighCm: '', armCm: '', neckCm: '', bodyFatPercent: '' });
  };
  return (
    <Card style={{ marginTop: Spacing.sm }}>
      <Text style={styles.sectionTitle}>Log Measurements</Text>
      <View style={styles.measureFormGrid}>
        {labels.map(({ key, label }) => (
          <View key={key} style={styles.measureFormItem}>
            <Text style={styles.measureFormLabel}>{label}</Text>
            <TextInput
              style={styles.measureFormInput}
              placeholder="—"
              placeholderTextColor={Colors.textMuted}
              value={fields[key as keyof typeof fields]}
              onChangeText={v => setFields(f => ({ ...f, [key]: v }))}
              keyboardType="decimal-pad"
            />
          </View>
        ))}
      </View>
      <Button title="Save Measurements" variant="primary" fullWidth onPress={handleSave} loading={saving} style={{ marginTop: Spacing.md }} />
    </Card>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },

  tabRow: { flexDirection: 'row', paddingHorizontal: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.sm },
  tab: { flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.primary + '22', borderColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  tabTextActive: { color: Colors.primary, fontWeight: FontWeight.semibold },

  content: { padding: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: Spacing.sm, marginTop: Spacing.sm },

  weightSummaryRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  weightStatCard: { flex: 1, alignItems: 'center' },
  weightStatLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginBottom: 4 },
  weightStatValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },

  chartCard: { marginBottom: Spacing.md, overflow: 'hidden' },
  emptyChart: { height: 120, alignItems: 'center', justifyContent: 'center' },
  emptyChartText: { color: Colors.textMuted },

  entryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.xs, borderBottomWidth: 1, borderBottomColor: Colors.border },
  entryDate: { fontSize: FontSize.sm, color: Colors.textMuted },
  entryValue: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.sm, marginBottom: Spacing.sm },

  measureRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  measureLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  measureValue: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textPrimary },

  measureFormGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  measureFormItem: { width: '47%' },
  measureFormLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginBottom: 4 },
  measureFormInput: {
    backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.sm,
    borderWidth: 1, borderColor: Colors.border, paddingHorizontal: Spacing.sm,
    paddingVertical: 6, fontSize: FontSize.md, color: Colors.textPrimary, textAlign: 'center',
  },

  heatmapRow: { flexDirection: 'row', justifyContent: 'space-between' },
  heatmapDay: { alignItems: 'center', gap: 4 },
  heatmapDot: { width: 24, height: 24, borderRadius: 6, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  heatmapDotActive: { backgroundColor: Colors.success, borderColor: Colors.success },
  heatmapLabel: { fontSize: FontSize.xs, color: Colors.textMuted },

  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  miniStat: { flex: 1, alignItems: 'center' },
  miniStatValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.primary },
  miniStatLabel: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center' },

  prRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.xs, borderBottomWidth: 1, borderBottomColor: Colors.border },
  prName: { flex: 1, fontSize: FontSize.sm, color: Colors.textPrimary },
  prValue: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.accent, marginRight: Spacing.sm },
  prDate: { fontSize: FontSize.xs, color: Colors.textMuted },

  historyCard: { marginBottom: 6 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  historyName: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  historyDate: { fontSize: FontSize.xs, color: Colors.textMuted },
  historyMeta: { fontSize: FontSize.xs, color: Colors.textSecondary },

  modalOverlay: { flex: 1, backgroundColor: '#000000CC', justifyContent: 'center', padding: Spacing.xl },
  modalCard: { padding: Spacing.xl, alignItems: 'center' },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.lg },
  weightModalInput: {
    fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.textPrimary,
    textAlign: 'center', borderBottomWidth: 2, borderBottomColor: Colors.primary,
    paddingBottom: Spacing.sm, minWidth: 120,
  },
  weightUnit: { fontSize: FontSize.lg, color: Colors.textMuted, marginTop: Spacing.xs, marginBottom: Spacing.lg },
  modalButtons: { flexDirection: 'row', gap: Spacing.sm, width: '100%' },
});

export default ProgressScreen;

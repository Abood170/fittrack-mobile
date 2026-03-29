import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProfile } from '../hooks/useProfile';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../theme';
import { calculateBMI, getBMICategory, calculateTDEE } from '../utils/calorieUtils';
import { ActivityLevel, Gender, GoalType } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GOALS: { key: GoalType; label: string; icon: string; desc: string }[] = [
  { key: 'lose_fat', label: 'Lose Fat', icon: '🔥', desc: 'Calorie deficit, preserve muscle' },
  { key: 'build_muscle', label: 'Build Muscle', icon: '💪', desc: 'Calorie surplus, progressive overload' },
  { key: 'maintain', label: 'Maintain', icon: '⚖️', desc: 'Stay at current weight & fitness' },
  { key: 'improve_fitness', label: 'Improve Fitness', icon: '🏃', desc: 'Cardio & overall health focus' },
];

const ACTIVITY_LEVELS: { key: ActivityLevel; label: string; desc: string }[] = [
  { key: 'sedentary', label: 'Sedentary', desc: 'Desk job, no exercise' },
  { key: 'light', label: 'Light', desc: '1-3 days/week exercise' },
  { key: 'moderate', label: 'Moderate', desc: '3-5 days/week exercise' },
  { key: 'active', label: 'Active', desc: '6-7 days/week exercise' },
  { key: 'very_active', label: 'Very Active', desc: 'Athlete / hard labor' },
];

const ProfileScreen = () => {
  const { profile, saveProfile } = useProfile();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...profile });

  const bmi = calculateBMI(profile.weightKg, profile.heightCm);
  const tdee = calculateTDEE(profile);

  const handleSave = async () => {
    await saveProfile({
      name: form.name,
      age: Number(form.age),
      gender: form.gender as Gender,
      heightCm: Number(form.heightCm),
      weightKg: Number(form.weightKg),
      goalType: form.goalType,
      activityLevel: form.activityLevel,
      dailyStepGoal: Number(form.dailyStepGoal),
    });
    setEditing(false);
  };

  const handleResetData = () => {
    Alert.alert(
      'Reset All Data',
      'This will delete all your workout history, nutrition logs, and progress data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('Done', 'All data has been cleared. Restart the app.');
          },
        },
      ]
    );
  };

  const update = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <Button
          title={editing ? 'Cancel' : 'Edit'}
          variant="outline"
          size="sm"
          onPress={() => {
            if (editing) {
              setForm({ ...profile });
            }
            setEditing(e => !e);
          }}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Avatar & Name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.name.charAt(0).toUpperCase()}</Text>
          </View>
          {editing ? (
            <TextInput
              style={styles.nameInput}
              value={form.name}
              onChangeText={v => update('name', v)}
              placeholder="Your name"
              placeholderTextColor={Colors.textMuted}
            />
          ) : (
            <Text style={styles.name}>{profile.name}</Text>
          )}
          <View style={[styles.goalBadge, { backgroundColor: Colors.primary + '22' }]}>
            <Text style={[styles.goalBadgeText, { color: Colors.primary }]}>
              {GOALS.find(g => g.key === profile.goalType)?.icon} {GOALS.find(g => g.key === profile.goalType)?.label}
            </Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard label="BMI" value={bmi.toString()} sub={getBMICategory(bmi)} />
          <StatCard label="TDEE" value={tdee.toString()} sub="kcal/day" />
          <StatCard label="Calorie Goal" value={profile.dailyCalorieGoal.toString()} sub="kcal/day" />
        </View>

        {/* Personal Info */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Info</Text>
          <View style={styles.infoGrid}>
            <InfoField
              label="Age" value={form.age.toString()} editing={editing}
              onChange={(v: string) => update('age', v)} keyboardType="number-pad" unit="yrs"
            />
            <InfoField
              label="Height" value={form.heightCm.toString()} editing={editing}
              onChange={(v: string) => update('heightCm', v)} keyboardType="decimal-pad" unit="cm"
            />
            <InfoField
              label="Weight" value={form.weightKg.toString()} editing={editing}
              onChange={(v: string) => update('weightKg', v)} keyboardType="decimal-pad" unit="kg"
            />
            <InfoField
              label="Step Goal" value={form.dailyStepGoal.toString()} editing={editing}
              onChange={(v: string) => update('dailyStepGoal', v)} keyboardType="number-pad" unit="steps"
            />
          </View>

          {editing && (
            <View style={styles.genderRow}>
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={styles.genderButtons}>
                {(['male', 'female', 'other'] as Gender[]).map(g => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.genderBtn, form.gender === g && styles.genderBtnActive]}
                    onPress={() => update('gender', g)}
                  >
                    <Text style={[styles.genderBtnText, form.gender === g && styles.genderBtnTextActive]}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </Card>

        {/* Goal */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>My Goal</Text>
          {editing ? (
            GOALS.map(g => (
              <TouchableOpacity
                key={g.key}
                style={[styles.goalOption, form.goalType === g.key && styles.goalOptionActive]}
                onPress={() => update('goalType', g.key)}
              >
                <Text style={styles.goalOptionIcon}>{g.icon}</Text>
                <View style={styles.goalOptionInfo}>
                  <Text style={[styles.goalOptionLabel, form.goalType === g.key && styles.goalOptionLabelActive]}>{g.label}</Text>
                  <Text style={styles.goalOptionDesc}>{g.desc}</Text>
                </View>
                {form.goalType === g.key && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.goalDisplay}>
              <Text style={styles.goalDisplayIcon}>{GOALS.find(g => g.key === profile.goalType)?.icon}</Text>
              <View>
                <Text style={styles.goalDisplayLabel}>{GOALS.find(g => g.key === profile.goalType)?.label}</Text>
                <Text style={styles.goalDisplayDesc}>{GOALS.find(g => g.key === profile.goalType)?.desc}</Text>
              </View>
            </View>
          )}
        </Card>

        {/* Activity Level */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Activity Level</Text>
          {editing ? (
            ACTIVITY_LEVELS.map(al => (
              <TouchableOpacity
                key={al.key}
                style={[styles.activityOption, form.activityLevel === al.key && styles.activityOptionActive]}
                onPress={() => update('activityLevel', al.key)}
              >
                <View style={styles.activityOptionInfo}>
                  <Text style={[styles.activityOptionLabel, form.activityLevel === al.key && styles.activityOptionLabelActive]}>{al.label}</Text>
                  <Text style={styles.activityOptionDesc}>{al.desc}</Text>
                </View>
                {form.activityLevel === al.key && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.activityDisplay}>
              {ACTIVITY_LEVELS.find(a => a.key === profile.activityLevel)?.label} — {ACTIVITY_LEVELS.find(a => a.key === profile.activityLevel)?.desc}
            </Text>
          )}
        </Card>

        {/* Macro Goals */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Macro Goals</Text>
          <View style={styles.macroGoalsRow}>
            <MacroGoal label="Protein" value={profile.proteinGoalG} color={Colors.protein} unit="g" />
            <MacroGoal label="Carbs" value={profile.carbGoalG} color={Colors.carbs} unit="g" />
            <MacroGoal label="Fat" value={profile.fatGoalG} color={Colors.fat} unit="g" />
          </View>
          <Text style={styles.macroNote}>Auto-calculated based on your goal & weight</Text>
        </Card>

        {editing && (
          <Button title="Save Changes" variant="primary" fullWidth onPress={handleSave} style={{ marginBottom: Spacing.md }} />
        )}

        {/* Danger Zone */}
        <Card style={styles.dangerCard}>
          <Text style={styles.dangerTitle}>Data Management</Text>
          <Button title="Reset All Data" variant="danger" fullWidth onPress={handleResetData} />
        </Card>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const StatCard = ({ label, value, sub }: { label: string; value: string; sub: string }) => (
  <Card style={styles.statCard}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statSub}>{sub}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </Card>
);

const InfoField = ({ label, value, editing, onChange, keyboardType, unit }: any) => (
  <View style={styles.infoField}>
    <Text style={styles.fieldLabel}>{label}</Text>
    {editing ? (
      <View style={styles.fieldInputRow}>
        <TextInput
          style={styles.fieldInput}
          value={value}
          onChangeText={onChange}
          keyboardType={keyboardType}
        />
        <Text style={styles.fieldUnit}>{unit}</Text>
      </View>
    ) : (
      <Text style={styles.fieldValue}>{value} <Text style={styles.fieldUnit}>{unit}</Text></Text>
    )}
  </View>
);

const MacroGoal = ({ label, value, color, unit }: { label: string; value: number; color: string; unit: string }) => (
  <View style={styles.macroGoal}>
    <Text style={[styles.macroGoalValue, { color }]}>{value}{unit}</Text>
    <Text style={styles.macroGoalLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  content: { padding: Spacing.md },

  avatarSection: { alignItems: 'center', marginBottom: Spacing.lg },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primary + '33', alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.sm, borderWidth: 2, borderColor: Colors.primary,
  },
  avatarText: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.primary },
  name: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: 6 },
  nameInput: {
    fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary,
    borderBottomWidth: 1, borderBottomColor: Colors.primary, marginBottom: 6, textAlign: 'center', minWidth: 150,
  },
  goalBadge: { paddingHorizontal: Spacing.md, paddingVertical: 4, borderRadius: BorderRadius.full },
  goalBadgeText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },

  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  statCard: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  statSub: { fontSize: FontSize.xs, color: Colors.textMuted },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: FontWeight.medium },

  section: { marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: Spacing.sm },

  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  infoField: { width: '47%' },
  fieldLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginBottom: 4, fontWeight: FontWeight.medium },
  fieldValue: { fontSize: FontSize.md, color: Colors.textPrimary, fontWeight: FontWeight.semibold },
  fieldInputRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  fieldInput: {
    flex: 1, backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.sm,
    borderWidth: 1, borderColor: Colors.border, paddingVertical: 6, paddingHorizontal: 8,
    fontSize: FontSize.md, color: Colors.textPrimary, textAlign: 'center',
  },
  fieldUnit: { fontSize: FontSize.xs, color: Colors.textMuted },

  genderRow: { marginTop: Spacing.sm },
  genderButtons: { flexDirection: 'row', gap: Spacing.sm, marginTop: 4 },
  genderBtn: { flex: 1, paddingVertical: 6, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  genderBtnActive: { backgroundColor: Colors.primary + '22', borderColor: Colors.primary },
  genderBtnText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  genderBtnTextActive: { color: Colors.primary, fontWeight: FontWeight.semibold },

  goalOption: { flexDirection: 'row', alignItems: 'center', padding: Spacing.sm, borderRadius: BorderRadius.md, marginBottom: 6, borderWidth: 1, borderColor: Colors.transparent },
  goalOptionActive: { backgroundColor: Colors.primary + '11', borderColor: Colors.primary + '44' },
  goalOptionIcon: { fontSize: 24, marginRight: Spacing.sm },
  goalOptionInfo: { flex: 1 },
  goalOptionLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  goalOptionLabelActive: { color: Colors.primary },
  goalOptionDesc: { fontSize: FontSize.xs, color: Colors.textMuted },
  checkmark: { color: Colors.primary, fontWeight: FontWeight.bold, fontSize: FontSize.lg },

  goalDisplay: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  goalDisplayIcon: { fontSize: 32 },
  goalDisplayLabel: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  goalDisplayDesc: { fontSize: FontSize.sm, color: Colors.textSecondary },

  activityOption: { flexDirection: 'row', alignItems: 'center', padding: Spacing.sm, borderRadius: BorderRadius.md, marginBottom: 4, borderWidth: 1, borderColor: Colors.transparent },
  activityOptionActive: { backgroundColor: Colors.primary + '11', borderColor: Colors.primary + '44' },
  activityOptionInfo: { flex: 1 },
  activityOptionLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  activityOptionLabelActive: { color: Colors.primary },
  activityOptionDesc: { fontSize: FontSize.xs, color: Colors.textMuted },
  activityDisplay: { fontSize: FontSize.md, color: Colors.textSecondary },

  macroGoalsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: Spacing.xs },
  macroGoal: { alignItems: 'center' },
  macroGoalValue: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  macroGoalLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  macroNote: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xs },

  dangerCard: { borderColor: Colors.danger + '44', marginBottom: Spacing.sm },
  dangerTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.danger, marginBottom: Spacing.sm },
});

export default ProfileScreen;

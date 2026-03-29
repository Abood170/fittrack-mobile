import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useProgress } from '../hooks/useProgress';
import Button from '../components/common/Button';
import { Colors, Spacing, FontSize, FontWeight } from '../theme';

const LogWeightScreen = () => {
  const navigation = useNavigation();
  const { addWeightEntry } = useProgress();
  const [weight, setWeight] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const w = parseFloat(weight);
    if (!w || w <= 0 || w > 500) {
      Alert.alert('Invalid', 'Please enter a valid weight (0–500 kg).');
      return;
    }
    setSaving(true);
    await addWeightEntry(w);
    setSaving(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Log Weight</Text>
        <View style={{ width: 60 }} />
      </View>
      <View style={styles.content}>
        <Text style={styles.label}>Today's Weight</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            placeholder="0.0"
            placeholderTextColor={Colors.textMuted}
            autoFocus
          />
          <Text style={styles.unit}>kg</Text>
        </View>
        <Button
          title="Save"
          variant="primary"
          fullWidth
          onPress={handleSave}
          loading={saving}
          style={{ marginTop: Spacing.xl }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  cancelText: { fontSize: FontSize.md, color: Colors.textSecondary, width: 60 },
  title: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  label: { fontSize: FontSize.md, color: Colors.textSecondary, marginBottom: Spacing.md },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  input: {
    fontSize: 64, fontWeight: FontWeight.bold, color: Colors.textPrimary,
    borderBottomWidth: 2, borderBottomColor: Colors.primary,
    paddingBottom: Spacing.sm, minWidth: 150, textAlign: 'center',
  },
  unit: { fontSize: FontSize.xxl, color: Colors.textMuted },
});

export default LogWeightScreen;

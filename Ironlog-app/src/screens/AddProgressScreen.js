import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import API from '../services/api';
import AppHeader from '../components/AppHeader';

const MODE_OPTIONS = [
  {
    value: 'add',
    label: 'Add Progress',
    helper: 'Adds this amount to the current progress.',
    placeholder: 'Value to add',
    successMessage: 'Progress added'
  },
  {
    value: 'set',
    label: 'Set Current',
    helper: 'Replaces the current progress value on the left side.',
    placeholder: 'New current value',
    successMessage: 'Current value updated'
  },
  {
    value: 'set_target',
    label: 'Set Target',
    helper: 'Replaces the goal target value on the right side.',
    placeholder: 'New target value',
    successMessage: 'Target value updated'
  }
];

export default function AddProgressScreen({ token, setScreen, selectedGoalId, onLogout }) {
  const [value, setValue] = useState('');
  const [mode, setMode] = useState('add');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false); // FIX: loading state
  const selectedMode = MODE_OPTIONS.find((option) => option.value === mode);

  const addProgress = async () => {
    if (!value.trim()) {
      Alert.alert('Missing value', 'Enter a progress value.');
      return;
    }

    // FIX: validate it's actually a number
    const parsed = parseFloat(value);
    if (isNaN(parsed)) {
      Alert.alert('Invalid value', 'Please enter a valid number.');
      return;
    }

    setLoading(true);
    try {
      await API.post(
        '/progress',
        {
          goal_id: selectedGoalId,
          value_added: parsed,
          mode,
          note: note.trim() || null,
          log_date: new Date().toISOString().split('T')[0]
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      Alert.alert('Success', selectedMode.successMessage);
      setScreen('goalDetails');
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Could not add progress');
    } finally {
      setLoading(false); // FIX: always re-enable the button
    }
  };

  return (
    <View style={styles.screen}>
      <AppHeader
        onBack={() => setScreen('goalDetails')}
        onMainMenu={() => setScreen('dashboard')}
        onLogout={onLogout}
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Add Progress</Text>

        <Text style={styles.label}>Mode</Text>

        <View style={styles.modeGrid}>
          {MODE_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.modeButton,
                mode === option.value && styles.modeActive
              ]}
              onPress={() => setMode(option.value)}
              disabled={loading}
            >
              <Text style={styles.buttonText}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.helperText}>{selectedMode.helper}</Text>

        <TextInput
          style={styles.input}
          placeholder={selectedMode.placeholder}
          placeholderTextColor="#777"
          value={value}
          onChangeText={setValue}
          keyboardType="numeric"
          editable={!loading}
        />

        <TextInput
          style={[styles.input, styles.noteInput]}
          placeholder="Note (optional)"
          placeholderTextColor="#777"
          value={note}
          onChangeText={setNote}
          multiline
          editable={!loading}
        />

        {/* FIX: disable button and show spinner while loading */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={addProgress}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>
              {mode === 'set_target' ? 'Save Target' : 'Save Progress'}
            </Text>
        }
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setScreen('goalDetails')}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#111'
  },
  container: {
    flex: 1,
    padding: 22,
    backgroundColor: '#111'
  },
  content: {
    paddingBottom: 36
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 25
  },
  label: {
    color: '#aaa',
    marginBottom: 10
  },
  helperText: {
    color: '#aaa',
    marginBottom: 12,
    lineHeight: 20
  },
  input: {
    backgroundColor: '#1c1c1c',
    color: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14
  },
  noteInput: {
    minHeight: 90,
    textAlignVertical: 'top'
  },
  button: {
    backgroundColor: '#4f46e5',
    padding: 15,
    borderRadius: 12,
    marginTop: 10
  },
  buttonDisabled: {
    opacity: 0.6
  },
  modeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10
  },
  modeButton: {
    flexGrow: 1,
    backgroundColor: '#333',
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 12,
    minWidth: 105
  },
  modeActive: {
    backgroundColor: '#4f46e5'
  },
  backButton: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 12,
    marginTop: 12
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  }
});

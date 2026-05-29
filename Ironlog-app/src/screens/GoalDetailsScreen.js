import React, { useEffect, useState, useCallback } from 'react';
import {
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
  Platform
} from 'react-native';
import API, { deleteGoal, deleteProgress } from '../services/api';
import { confirmDestructive } from '../utils/confirmDestructive';
import AppHeader from '../components/AppHeader';

const getProgressPercent = (goal) => {
  const current = Number(goal?.current_value || 0);
  const target = Number(goal?.target_value || 0);

  if (!target) return 0;

  return Math.min((current / target) * 100, 100);
};

export default function GoalDetailsScreen({ token, setScreen, selectedGoalId, onLogout }) {
  const [goalData, setGoalData] = useState(null);
  const [loading, setLoading] = useState(true); // FIX: loading state
  const [deleting, setDeleting] = useState(false);

  // FIX: wrapped in useCallback so it can be a stable useEffect dependency
  const loadGoalDetails = useCallback(async () => {
    setLoading(true);
    try {
      const response = await API.get(`/goals/${selectedGoalId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGoalData(response.data);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Could not load goal');
    } finally {
      setLoading(false);
    }
  }, [token, selectedGoalId]);

  // FIX: loadGoalDetails is now correctly listed as a dependency
  useEffect(() => {
    loadGoalDetails();
  }, [loadGoalDetails]);

  const confirmDeleteGoal = () => {
    confirmDestructive({
      title: 'Delete goal?',
      message: 'This will also delete all progress history for this goal.',
      isWeb: Platform.OS === 'web',
      confirm: Platform.OS === 'web' ? window.confirm : null,
      alert: Alert.alert,
      onConfirm: async () => {
        setDeleting(true);
        try {
          await deleteGoal(selectedGoalId, token);
          Alert.alert('Deleted', 'Goal deleted successfully');
          setScreen('goals');
        } catch (error) {
          Alert.alert('Error', error.response?.data?.message || 'Could not delete goal');
        } finally {
          setDeleting(false);
        }
      }
    });
  };

  const confirmDeleteProgress = (logId) => {
    confirmDestructive({
      title: 'Delete progress log?',
      message: 'Your goal value will be recalculated from the remaining progress history.',
      isWeb: Platform.OS === 'web',
      confirm: Platform.OS === 'web' ? window.confirm : null,
      alert: Alert.alert,
      onConfirm: async () => {
        setDeleting(true);
        try {
          await deleteProgress(logId, token);
          await loadGoalDetails();
        } catch (error) {
          Alert.alert('Error', error.response?.data?.message || 'Could not delete progress');
        } finally {
          setDeleting(false);
        }
      }
    });
  };

  // FIX: show spinner while loading instead of blank screen
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  const goal = goalData?.goal;
  const logs = goalData?.logs || [];

  const progressPercent = goal
    ? (Number(goal.current_value) / Number(goal.target_value)) * 100
    : 0;
  const clampedProgressPercent = getProgressPercent(goal);

  return (
    <View style={styles.screen}>
      <AppHeader
        onBack={() => setScreen('goals')}
        onMainMenu={() => setScreen('dashboard')}
        onLogout={onLogout}
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{goal?.title || 'Goal Details'}</Text>

      {goal && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.category}>{goal.category}</Text>
            <Text style={[
              styles.status,
              goal.status === 'completed' && styles.completedStatus
            ]}>
              {goal.status === 'completed' ? 'Completed' : 'Active'}
            </Text>
          </View>
          <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
            {goal.current_value} / {goal.target_value} {goal.unit}
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${clampedProgressPercent}%` }
              ]}
            />
          </View>
          <Text style={styles.progress}>
            {progressPercent.toFixed(1)}% complete
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={() => setScreen('addProgress')}
        disabled={deleting}
      >
        <Text style={styles.buttonText}>+ Add Progress</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => setScreen('editGoal')}
        disabled={deleting}
      >
        <Text style={styles.buttonText}>Edit Goal</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Progress History</Text>

      {logs.length === 0 && (
        <Text style={styles.empty}>No progress logs yet.</Text>
      )}

      {logs.map((log) => (
        <View key={log.id} style={styles.logCard}>
          <Text style={styles.logTitle}>
            {log.mode === 'set' ? 'Set to' : 'Added'} {log.value_added}
          </Text>
          <Text style={styles.text}>New value: {log.new_value}</Text>
          {log.note ? <Text style={styles.text}>{log.note}</Text> : null}
          <Text style={styles.date}>
            {String(log.log_date).split('T')[0]}
          </Text>
          <TouchableOpacity
            style={styles.deleteLogButton}
            onPress={() => confirmDeleteProgress(log.id)}
            disabled={deleting}
          >
            <Text style={styles.deleteText}>Delete Log</Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={confirmDeleteGoal}
        disabled={deleting}
      >
        {deleting
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Delete Goal</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setScreen('goals')}
        disabled={deleting}
      >
        <Text style={styles.buttonText}>Back to Goals</Text>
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
  centered: {
    flex: 1,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 20
  },
  card: {
    backgroundColor: '#1c1c1c',
    padding: 18,
    borderRadius: 14,
    marginBottom: 16
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 12
  },
  category: {
    flex: 1,
    color: '#8b8cff',
    fontWeight: 'bold'
  },
  status: {
    color: '#c4b5fd',
    backgroundColor: '#272047',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 'bold',
    overflow: 'hidden'
  },
  completedStatus: {
    color: '#86efac',
    backgroundColor: '#12351f'
  },
  value: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8
  },
  progress: {
    color: '#aaa',
    marginTop: 8
  },
  progressTrack: {
    height: 10,
    backgroundColor: '#333',
    borderRadius: 10,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 10
  },
  button: {
    backgroundColor: '#4f46e5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12
  },
  secondaryButton: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 12,
    marginBottom: 22
  },
  deleteButton: {
    backgroundColor: '#b91c1c',
    padding: 15,
    borderRadius: 12,
    marginTop: 20
  },
  backButton: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 50
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12
  },
  empty: {
    color: '#aaa',
    textAlign: 'center',
    marginTop: 20
  },
  logCard: {
    backgroundColor: '#1c1c1c',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10
  },
  logTitle: {
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 5
  },
  text: {
    color: '#aaa',
    marginBottom: 4
  },
  date: {
    color: '#777',
    marginTop: 5
  },
  deleteLogButton: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#3a1c1c'
  },
  deleteText: {
    color: '#fca5a5',
    fontWeight: 'bold'
  }
});

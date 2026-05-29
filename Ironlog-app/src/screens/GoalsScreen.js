import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import API from '../services/api';
import AppHeader from '../components/AppHeader';

const getProgressPercent = (goal) => {
  const current = Number(goal.current_value || 0);
  const target = Number(goal.target_value || 0);

  if (!target) return 0;

  return Math.min((current / target) * 100, 100);
};

export default function GoalsScreen({ token, setScreen, setSelectedGoalId, onLogout }) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGoals = async () => {
      setLoading(true);
      try {
        const response = await API.get('/goals', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setGoals(response.data);
      } catch (error) {
        Alert.alert('Error', error.response?.data?.message || 'Could not load goals');
      } finally {
        setLoading(false);
      }
    };

    loadGoals();
  }, [token]);

  return (
    <View style={styles.screen}>
      <AppHeader
        onBack={() => setScreen('dashboard')}
        onMainMenu={() => setScreen('dashboard')}
        onLogout={onLogout}
      />

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <Text style={styles.title}>Your Goals</Text>

          {goals.length === 0 ? (
            <Text style={styles.empty}>No goals yet. Go ahead, create your first goal!</Text>
          ) : (
            goals.map((goal) => (
              <View key={goal.id} style={styles.card}>
                <TouchableOpacity
                  style={styles.cardContent}
                  onPress={() => {
                    setSelectedGoalId(goal.id);
                    setScreen('goalDetails');
                  }}
                >
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{goal.title}</Text>
                    <Text style={[
                      styles.status,
                      goal.status === 'completed' && styles.completedStatus
                    ]}>
                      {goal.status === 'completed' ? 'Completed' : 'Active'}
                    </Text>
                  </View>
                  <Text style={styles.text}>{goal.category}</Text>
                  <Text style={styles.text}>
                    {goal.current_value} / {goal.target_value} {goal.unit}
                  </Text>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${getProgressPercent(goal)}%` }
                      ]}
                    />
                  </View>
                  <Text style={styles.progress}>
                    {Number(goal.progress_percent || 0).toFixed(1)}% complete
                  </Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>
      )}

      <TouchableOpacity style={styles.button} onPress={() => setScreen('createGoal')}>
        <Text style={styles.buttonText}>+ Create Goal</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#111'
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20
  },
  content: {
    paddingBottom: 24
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20
  },
  empty: {
    color: '#aaa',
    fontSize: 16,
    marginTop: 12
  },
  card: {
    backgroundColor: '#1c1c1c',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center'
  },
  cardContent: {
    flex: 1
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12
  },
  cardTitle: {
    flex: 1,
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6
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
  text: {
    color: '#aaa',
    fontSize: 15,
    marginBottom: 4
  },
  progress: {
    color: '#8b8cff',
    fontWeight: 'bold',
    marginTop: 6
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 8
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 8
  },
  button: {
    backgroundColor: '#4f46e5',
    padding: 15,
    margin: 20,
    borderRadius: 12
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  }
});

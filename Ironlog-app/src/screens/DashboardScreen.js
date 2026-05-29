import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import API from '../services/api';

export default function DashboardScreen({ token, setToken, setScreen }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true); // FIX: loading state

  // FIX: wrapped in useCallback so it can be safely listed in useEffect deps
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const response = await API.get('/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboard(response.data);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Could not load dashboard');
    } finally {
      setLoading(false); // FIX: always stop loading
    }
  }, [token]);

  // FIX: loadDashboard is now stable and correctly listed as a dependency
  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('token');
    } catch (e) {
      console.log('Could not delete token from SecureStore:', e.message);
    }
    setToken(null);
  };

  // FIX: show a spinner while data is loading instead of empty cards
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Summary</Text>
        <Text style={styles.text}>Total goals: {dashboard?.summary?.total_goals || 0}</Text>
        <Text style={styles.text}>Active goals: {dashboard?.summary?.active_goals || 0}</Text>
        <Text style={styles.text}>Completed goals: {dashboard?.summary?.completed_goals || 0}</Text>
      </View>

      <Text style={styles.sectionTitle}>Top Goals</Text>

      {dashboard?.topGoals?.length === 0 && (
        <Text style={styles.empty}>No goals yet.</Text>
      )}

      {dashboard?.topGoals?.map((goal) => (
        <View key={goal.id} style={styles.card}>
          <Text style={styles.cardTitle}>{goal.title}</Text>
          <Text style={styles.text}>{goal.category}</Text>
          <Text style={styles.text}>
            {goal.current_value} / {goal.target_value} {goal.unit}
          </Text>
          <Text style={styles.progress}>
            {Number(goal.progress_percent || 0).toFixed(1)}% complete
          </Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Recent Progress</Text>

      {dashboard?.recentLogs?.length === 0 && (
        <Text style={styles.empty}>No progress logged yet.</Text>
      )}

      {dashboard?.recentLogs?.map((log) => (
        <View key={log.id} style={styles.card}>
          <Text style={styles.cardTitle}>{log.goal_title}</Text>
          <Text style={styles.text}>{log.note || 'No note'}</Text>
          <Text style={styles.text}>New value: {log.new_value}</Text>
        </View>
      ))}

      <TouchableOpacity style={styles.button} onPress={() => setScreen('goals')}>
        <Text style={styles.buttonText}>View Goals</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 22,
    backgroundColor: '#111'
  },
  // FIX: centered style for the loading spinner
  centered: {
    flex: 1,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 40,
    marginBottom: 20
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 10
  },
  card: {
    backgroundColor: '#1c1c1c',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12
  },
  cardTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6
  },
  text: {
    color: '#aaa',
    fontSize: 15,
    marginBottom: 4
  },
  empty: {
    color: '#555',
    fontSize: 15,
    marginBottom: 12
  },
  progress: {
    color: '#8b8cff',
    fontWeight: 'bold',
    marginTop: 6
  },
  button: {
    backgroundColor: '#4f46e5',
    padding: 15,
    borderRadius: 12,
    marginTop: 20
  },
  logoutButton: {
    backgroundColor: '#b91c1c',
    padding: 15,
    borderRadius: 12,
    marginTop: 25,
    marginBottom: 50
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  }
});

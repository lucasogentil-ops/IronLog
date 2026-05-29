import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import CreateGoalScreen from './src/screens/CreateGoalScreen';
import GoalDetailsScreen from './src/screens/GoalDetailsScreen';
import AddProgressScreen from './src/screens/AddProgressScreen';
import * as SecureStore from 'expo-secure-store';

export default function App() {
  const [screen, setScreen] = useState('login');
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  // FIX: selectedGoalId must live here so GoalsScreen can set it
  // and GoalDetailsScreen / AddProgressScreen can both read it
  const [selectedGoalId, setSelectedGoalId] = useState(null);

  useEffect(() => {
    const restore = async () => {
      try {
        const saved = await SecureStore.getItemAsync('token');
        if (saved) setToken(saved);
      } catch (e) {
        console.log('Error reading token from SecureStore:', e.message);
      } finally {
        setIsLoading(false);
      }
    };
    restore();
  }, []);

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('token');
    } catch (e) {
      console.log('Could not delete token from SecureStore:', e.message);
    }

    setSelectedGoalId(null);
    setToken(null);
    setScreen('login');
  };

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  if (!token && screen === 'register') {
    return <RegisterScreen setScreen={setScreen} />;
  }

  if (!token) {
    return <LoginScreen setScreen={setScreen} setToken={setToken} />;
  }

  if (screen === 'goals') {
    return (
      <GoalsScreen
        token={token}
        setScreen={setScreen}
        setSelectedGoalId={setSelectedGoalId}
        onLogout={logout}
      />
    );
  }

  if (screen === 'createGoal') {
    return <CreateGoalScreen token={token} setScreen={setScreen} onLogout={logout} />;
  }

  if (screen === 'editGoal') {
    return (
      <CreateGoalScreen
        token={token}
        setScreen={setScreen}
        selectedGoalId={selectedGoalId}
        onLogout={logout}
      />
    );
  }

  // FIX: goalDetails and addProgress were completely missing from the router
  if (screen === 'goalDetails') {
    return (
      <GoalDetailsScreen
        token={token}
        setScreen={setScreen}
        selectedGoalId={selectedGoalId}
        onLogout={logout}
      />
    );
  }

  if (screen === 'addProgress') {
    return (
      <AddProgressScreen
        token={token}
        setScreen={setScreen}
        selectedGoalId={selectedGoalId}
        onLogout={logout}
      />
    );
  }

  return (
    <DashboardScreen
      token={token}
      setToken={setToken}
      setScreen={setScreen}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center'
  }
});

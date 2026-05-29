import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import API from '../services/api';

export default function LoginScreen({ setScreen, setToken }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); // FIX: loading state

  const login = async () => {
    // FIX: basic validation before hitting the API
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }

    setLoading(true); // FIX: prevent double-submit
    try {
      const response = await API.post('/auth/login', { email, password });
      const token = response.data.token;

      try {
        await SecureStore.setItemAsync('token', token);
      } catch (e) {
        console.log('Could not save token to SecureStore:', e.message);
      }

      setToken(token);
    } catch (error) {
      Alert.alert('Login failed', error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false); // FIX: always re-enable the button
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Progress Tracker PRO</Text>
      <Text style={styles.subtitle}>Track progress in gym, study, money and life.</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#777"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address" // FIX: appropriate keyboard for email
        editable={!loading}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#777"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!loading}
      />

      {/* FIX: disable button and show spinner while loading */}
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={login}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Login</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setScreen('register')} disabled={loading}>
        <Text style={styles.link}>Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#111'
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8
  },
  subtitle: {
    fontSize: 15,
    color: '#aaa',
    marginBottom: 30
  },
  input: {
    backgroundColor: '#1c1c1c',
    color: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14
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
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  link: {
    color: '#8b8cff',
    textAlign: 'center',
    marginTop: 20
  }
});

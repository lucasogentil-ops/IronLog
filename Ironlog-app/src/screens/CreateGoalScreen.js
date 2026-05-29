import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import API from '../services/api';
import AppHeader from '../components/AppHeader';

const CATEGORY_OPTIONS = ['Gym', 'Money', 'Study', 'Health', 'Career', 'Personal'];

const UNIT_OPTIONS_BY_CATEGORY = {
  Gym: ['kg', 'reps', 'sets', 'workouts'],
  Money: ['$', '€', '£', 'R$'],
  Study: ['hours', 'pages', 'topics'],
  Health: ['kg', 'steps', 'km'],
  Career: ['hours', 'projects', 'clients'],
  Personal: ['days', 'times', 'tasks'] 
};

const getDateAfterDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const normalizeDateInput = (value) => {
  const trimmed = value.trim();

  if (!trimmed) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);

  if (!slashMatch) {
    return null;
  }

  const [, dayValue, monthValue, yearValue] = slashMatch;
  const day = Number(dayValue);
  const month = Number(monthValue);
  const year = Number(yearValue.length === 2 ? `20${yearValue}` : yearValue);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return [
    String(year).padStart(4, '0'),
    String(month).padStart(2, '0'),
    String(day).padStart(2, '0')
  ].join('-');
};

export default function CreateGoalScreen({ token, setScreen, selectedGoalId, onLogout }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [unit, setUnit] = useState('');
  const [startDate, setStartDate] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [loading, setLoading] = useState(false); // FIX: loading state
  const [loadingGoal, setLoadingGoal] = useState(Boolean(selectedGoalId));
  const [formError, setFormError] = useState('');

  const isEditing = Boolean(selectedGoalId);
  // Find unit suggestions based on selected category, or empty array if no category or no options for that category
  const unitSuggestions = UNIT_OPTIONS_BY_CATEGORY[category] || [];

  useEffect(() => {
    const loadGoal = async () => {
      if (!selectedGoalId) {
        setLoadingGoal(false);
        return;
      }

      setLoadingGoal(true);
      try {
        const response = await API.get(`/goals/${selectedGoalId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const goal = response.data.goal;
        setTitle(goal.title || '');
        setCategory(goal.category || '');
        setTargetValue(String(goal.target_value || ''));
        setUnit(goal.unit || '');
        setStartDate(goal.start_date || '');
        setTargetDate(goal.target_date || '');
      } catch (error) {
        Alert.alert('Error', error.response?.data?.message || 'Could not load goal');
        setScreen('goalDetails');
      } finally {
        setLoadingGoal(false);
      }
    };

    loadGoal();
  }, [selectedGoalId, setScreen, token]);

  const saveGoal = async () => {
    setFormError('');

    // FIX: validate required fields
    if (!title.trim() || !category.trim() || !targetValue.trim()) {
      setFormError('Title, category and target value are required.');
      Alert.alert('Missing fields', 'Title, category and target value are required.');
      return;
    }

    // Target value must be numeric because the app uses it for progress percentages.
    const trimmedTarget = targetValue.trim();
    const payloadTargetValue = Number(trimmedTarget);

    if (Number.isNaN(payloadTargetValue) || payloadTargetValue <= 0) {
      setFormError('Target value must be a positive number, like 1000 or 5.');
      Alert.alert('Invalid target', 'Target value must be a positive number, like 1000 or 5.');
      return;
    }

    const normalizedStartDate = normalizeDateInput(startDate);
    const normalizedTargetDate = normalizeDateInput(targetDate);

    if (startDate.trim() && !normalizedStartDate) {
      setFormError('Start date must be like 2026-05-21 or 21/05/26.');
      Alert.alert('Invalid date', 'Start date must be like 2026-05-21 or 21/05/26.');
      return;
    }

    if (targetDate.trim() && !normalizedTargetDate) {
      setFormError('Target date must be like 2026-06-21 or 21/06/26.');
      Alert.alert('Invalid date', 'Target date must be like 2026-06-21 or 21/06/26.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title,
        category,
        target_value: payloadTargetValue,
        unit,
        start_date: normalizedStartDate,
        target_date: normalizedTargetDate
      };

      if (isEditing) {
        await API.put(`/goals/${selectedGoalId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await API.post('/goals', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      Alert.alert('Success', isEditing ? 'Goal updated successfully' : 'Goal created successfully');
      setScreen(isEditing ? 'goalDetails' : 'goals');
    } catch (error) {
      setFormError(error.response?.data?.message || 'Could not save goal');
      Alert.alert('Error', error.response?.data?.message || 'Could not save goal');
    } finally {
      setLoading(false); // FIX: always re-enable the button
    }
  };

  if (loadingGoal) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppHeader
        onBack={() => setScreen(isEditing ? 'goalDetails' : 'goals')}
        onMainMenu={() => setScreen('dashboard')}
        onLogout={onLogout}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>{isEditing ? 'Edit Goal' : 'Create Goal'}</Text>

        {formError ? <Text style={styles.error}>{formError}</Text> : null}

        <TextInput
          style={styles.input}
          placeholder="Title"
          placeholderTextColor="#777"
          value={title}
          onChangeText={setTitle}
          editable={!loading}
        />
       
        <Text style ={styles.label}>Category</Text>

        <View style={styles.optionGrid}>
          {CATEGORY_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.optionButton,
                category === option && styles.optionButtonActive
              ]}
              onPress={() => {
                setCategory(option);
                setUnit(''); // Clear unit when category changes
              }}
              disabled={loading}
            >
              <Text style={[
                styles.optionText,
                category === option && styles.optionTextActive
              ]}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Target value (e.g. 1000)"
          placeholderTextColor="#777"
          value={targetValue}
          onChangeText={setTargetValue}
          keyboardType="numeric"
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Unit (e.g. kg, km, hrs)"
          placeholderTextColor="#777"
          value={unit}
          onChangeText={setUnit}
          editable={!loading}
        />

        {unitSuggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {unitSuggestions.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.suggestionsButton,
                  unit === option && styles.suggestionsButtonActive
                ]}
                onPress={() => setUnit(option)}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.suggestionsText,
                    unit === option && styles.suggestionsTextActive
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <TextInput
          style={styles.input}
          placeholder="Start date (YYYY-MM-DD or DD/MM/YY)"
          placeholderTextColor="#777"
          value={startDate}
          onChangeText={setStartDate}
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Target date (YYYY-MM-DD or DD/MM/YY)"
          placeholderTextColor="#777"
          value={targetDate}
          onChangeText={setTargetDate}
          editable={!loading}
        />

        <Text style={styles.label}>Quick target date</Text>

        <View style={styles.optionGrid}>
          <TouchableOpacity
            style={styles.smallOptionButton}
            onPress={() => setTargetDate(getDateAfterDays(7))}
          >
            <Text style={styles.optionText}>1 week</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.smallOptionButton}
            onPress={() => setTargetDate(getDateAfterDays(30))}
          >
            <Text style={styles.optionText}>1 month</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.smallOptionButton}
            onPress={() => setTargetDate(getDateAfterDays(90))}
          >
            <Text style={styles.optionText}>3 months</Text>
          </TouchableOpacity>
        </View>

        {/* FIX: disable button and show spinner while loading */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={saveGoal}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>{isEditing ? 'Update Goal' : 'Save Goal'}</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setScreen(isEditing ? 'goalDetails' : 'goals')}
          disabled={loading}
        >
          <Text style={styles.link}>{isEditing ? 'Back to details' : 'Back to goals'}</Text>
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
  centered: {
    flex: 1,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center'
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20
  },
  content: {
    paddingBottom: 48
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20
  },
  input: {
    backgroundColor: '#1c1c1c',
    color: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14
  },
  error: {
    color: '#fca5a5',
    backgroundColor: '#3a1c1c',
    padding: 12,
    borderRadius: 10,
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
  ,
  suggestionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 14
  },
  suggestionsButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#1c1c1c',
    marginRight: 8,
    marginBottom: 8
  },
  suggestionsButtonActive: {
    backgroundColor: '#4f46e5'
  },
  suggestionsText: {
    color: '#fff'
  },
  suggestionsTextActive: {
    color: '#fff',
    fontWeight: '600'
  },

  label: {
  color: '#aaa',
  fontWeight: 'bold',
  marginBottom: 8
},
optionGrid: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: 8,
  marginBottom: 14
},
optionButton: {
  backgroundColor: '#252525',
  paddingVertical: 12,
  paddingHorizontal: 14,
  borderRadius: 10,
  minWidth: 86,
  alignItems: 'center'
},
smallOptionButton: {
  backgroundColor: '#252525',
  paddingVertical: 9,
  paddingHorizontal: 12,
  borderRadius: 10,
  minWidth: 82,
  alignItems: 'center'
},
optionButtonActive: {
  backgroundColor: '#4f46e5'
},
optionText: {
  color: '#ccc',
  fontWeight: 'bold'
},
optionTextActive: {
  color: '#fff'
}


});

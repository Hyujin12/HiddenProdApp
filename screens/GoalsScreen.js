import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function GoalsScreen() {
  const { goals, setGoals, pomodoroStats, tasks, darkMode } = useAppState();
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', target: 1 });

  const addGoal = () => {
    if (newGoal.title && newGoal.target > 0) {
      setGoals([...goals, { ...newGoal, id: Date.now(), current: 0, type: 'custom' }]);
      setNewGoal({ title: '', target: 1 });
      setShowAddGoal(false);
    }
  };

  const deleteGoal = (id) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: darkMode ? '#1a1a2e' : '#f5f7fa',
    },
    scrollView: {
      padding: 20,
      paddingBottom: 100,
    },
    card: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 3,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
    },
    addButton: {
      backgroundColor: '#667eea',
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
    },
    addButtonText: {
      color: '#ffffff',
      marginLeft: 5,
      fontWeight: '600',
    },
    goalCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 15,
      marginBottom: 15,
    },
    goalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    goalTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      flex: 1,
    },
    progressBar: {
      height: 12,
      backgroundColor: darkMode ? '#0f3460' : '#e5e7eb',
      borderRadius: 6,
      overflow: 'hidden',
      marginBottom: 8,
    },
    progressFill: {
      height: '100%',
      backgroundColor: '#667eea',
    },
    progressText: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
      textAlign: 'center',
    },
    formInput: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 12,
      color: darkMode ? '#ffffff' : '#333',
      borderWidth: 1,
      borderColor: darkMode ? '#0f3460' : '#d1d5db',
    },
    buttonGroup: {
      flexDirection: 'row',
      gap: 10,
    },
    button: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
    },
    buttonPrimary: {
      backgroundColor: '#667eea',
    },
    buttonSecondary: {
      backgroundColor: darkMode ? '#0f3460' : '#e5e7eb',
    },
    buttonText: {
      fontWeight: '600',
    },
    buttonPrimaryText: {
      color: '#ffffff',
    },
    buttonSecondaryText: {
      color: darkMode ? '#ffffff' : '#4b5563',
    },
    emptyText: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#999',
      textAlign: 'center',
      paddingVertical: 40,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>My Goals</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setShowAddGoal(!showAddGoal)}>
              <Ionicons name="add" size={20} color="#ffffff" />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {showAddGoal && (
            <View style={{ marginBottom: 15 }}>
              <TextInput
                placeholder="Goal title"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newGoal.title}
                onChangeText={(text) => setNewGoal({ ...newGoal, title: text })}
                style={styles.formInput}
              />
              <TextInput
                placeholder="Target number"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={String(newGoal.target)}
                onChangeText={(text) => setNewGoal({ ...newGoal, target: parseInt(text) || 1 })}
                style={styles.formInput}
                keyboardType="numeric"
              />
              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={addGoal}>
                  <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Add Goal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setShowAddGoal(false)}>
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {goals.length === 0 ? (
            <Text style={styles.emptyText}>No goals yet. Set your first goal!</Text>
          ) : (
            goals.map(goal => {
              let current = goal.current;
              if (goal.type === 'pomodoro') {
                current = pomodoroStats.completed || 0;
              } else if (goal.type === 'tasks') {
                current = tasks.filter(t => t.completed && t.priority === 'high').length || 0;
              }
              const progress = Math.min((current / goal.target) * 100, 100);

              return (
                <View key={goal.id} style={styles.goalCard}>
                  <View style={styles.goalHeader}>
                    <Text style={styles.goalTitle}>{goal.title}</Text>
                    <TouchableOpacity onPress={() => deleteGoal(goal.id)}>
                      <Ionicons name="trash" size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${progress}%` }]} />
                  </View>
                  <Text style={styles.progressText}>{current} / {goal.target}</Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

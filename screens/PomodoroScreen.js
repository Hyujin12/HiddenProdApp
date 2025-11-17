import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function PomodoroScreen({ route }) {
  const { 
    pomodoroStats, 
    setPomodoroStats, 
    darkMode, 
    pomodoroSettings, 
    setPomodoroSettings,
    tasks,
    setTasks
  } = useAppState();
  
  const [pomodoroTime, setPomodoroTime] = useState(pomodoroSettings.workTime * 60 || 1500);
  const [isRunning, setIsRunning] = useState(false);
  const [pomodoroMode, setPomodoroMode] = useState('work');
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [timeSpentOnTask, setTimeSpentOnTask] = useState(0);
  const [currentTask, setCurrentTask] = useState(null);

  // Get task from navigation params
  useEffect(() => {
    if (route?.params?.task) {
      setCurrentTask(route.params.task);
    }
  }, [route?.params?.task]);

  useEffect(() => {
    let interval;
    if (isRunning && pomodoroTime > 0) {
      interval = setInterval(() => {
        setPomodoroTime(prev => prev - 1);
        if (currentTask && pomodoroMode === 'work') {
          setTimeSpentOnTask(prev => prev + 1);
        }
      }, 1000);
    } else if (pomodoroTime === 0) {
      setIsRunning(false);
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [isRunning, pomodoroTime, pomodoroMode]);

  const handleTimerComplete = () => {
    if (pomodoroMode === 'work') {
      // Update stats
      setPomodoroStats(prev => ({
        ...prev,
        completed: prev.completed + 1,
        totalMinutes: prev.totalMinutes + pomodoroSettings.workTime,
        todaySessions: prev.todaySessions + 1
      }));

      // If working on a task, update task progress
      if (currentTask) {
        const minutesWorked = Math.floor(timeSpentOnTask / 60);
        Alert.alert(
          'Pomodoro Complete! 🎉',
          `Great work! You spent ${minutesWorked} minutes on "${currentTask.title}".\n\nTime for a break!`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Pomodoro Complete! 🎉', 'Great work! Time for a break!', [{ text: 'OK' }]);
      }

      setPomodoroMode('break');
      setPomodoroTime(pomodoroSettings.breakTime * 60);
      setTimeSpentOnTask(0);
    } else {
      Alert.alert('Break Complete! ☕', 'Break time is over. Ready for another session?', [{ text: 'OK' }]);
      setPomodoroMode('work');
      setPomodoroTime(pomodoroSettings.workTime * 60);
    }
  };

  const handleStartPause = () => {
    if (!isRunning && sessionStartTime === null) {
      setSessionStartTime(new Date());
    }
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setPomodoroTime(pomodoroMode === 'work' ? pomodoroSettings.workTime * 60 : pomodoroSettings.breakTime * 60);
    setSessionStartTime(null);
    setTimeSpentOnTask(0);
  };

  const handleStopTask = () => {
    if (currentTask) {
      const minutesWorked = Math.floor(timeSpentOnTask / 60);
      Alert.alert(
        'Stop Working on Task',
        `You worked ${minutesWorked} minutes on "${currentTask.title}".\n\nDo you want to mark this task as complete?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Just Stop', 
            onPress: () => {
              setCurrentTask(null);
              setTimeSpentOnTask(0);
              handleReset();
            }
          },
          {
            text: 'Mark Complete',
            onPress: () => {
              // Mark task as complete
              setTasks(tasks.map(task => 
                task.id === currentTask.id 
                  ? { ...task, completed: true, completedAt: new Date() }
                  : task
              ));
              setCurrentTask(null);
              setTimeSpentOnTask(0);
              handleReset();
              Alert.alert('Success! ✅', 'Task marked as complete!');
            }
          }
        ]
      );
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatEstimatedTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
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
      alignItems: 'center',
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 20,
    },
    subtitle: {
      fontSize: 16,
      color: darkMode ? '#8b9dc3' : '#666',
      marginBottom: 30,
      textAlign: 'center',
    },
    taskCard: {
      width: '100%',
      backgroundColor: darkMode ? '#1a1a2e' : '#f0f4ff',
      borderRadius: 10,
      padding: 15,
      marginBottom: 20,
      borderLeftWidth: 4,
      borderLeftColor: '#667eea',
    },
    taskCardTitle: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
      marginBottom: 5,
      fontWeight: '600',
    },
    taskCardContent: {
      fontSize: 16,
      color: darkMode ? '#ffffff' : '#333',
      fontWeight: 'bold',
      marginBottom: 8,
    },
    taskCardMeta: {
      flexDirection: 'row',
      gap: 10,
      flexWrap: 'wrap',
    },
    taskCardBadge: {
      fontSize: 11,
      color: darkMode ? '#8b9dc3' : '#666',
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
    },
    stopTaskButton: {
      marginTop: 10,
      backgroundColor: '#ef4444',
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 6,
      alignSelf: 'flex-start',
    },
    stopTaskButtonText: {
      color: '#ffffff',
      fontWeight: '600',
      fontSize: 12,
    },
    timerCircle: {
      width: 280,
      height: 280,
      borderRadius: 140,
      backgroundColor: pomodoroMode === 'work' ? '#667eea' : '#10b981',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 40,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
    },
    timerDisplay: {
      fontSize: 72,
      fontWeight: 'bold',
      color: '#ffffff',
    },
    timerProgress: {
      fontSize: 14,
      color: '#ffffff',
      marginTop: 10,
      opacity: 0.9,
    },
    controls: {
      flexDirection: 'row',
      gap: 15,
      marginBottom: 30,
      justifyContent: 'center',
    },
    controlButton: {
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 8,
      backgroundColor: '#667eea',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    controlButtonText: {
      color: '#ffffff',
      fontWeight: '600',
      marginLeft: 8,
    },
    statsGrid: {
      width: '100%',
      marginTop: 20,
    },
    statCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 15,
      marginBottom: 10,
      alignItems: 'center',
    },
    statValue: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#667eea',
    },
    statLabel: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
      marginTop: 5,
    },
    settingCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 15,
      marginBottom: 15,
      alignItems: 'center',
    },
    settingLabel: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#666',
      marginBottom: 8,
    },
    settingInput: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
      width: 80,
      textAlign: 'center',
      color: darkMode ? '#ffffff' : '#333',
      borderWidth: 1,
      borderColor: darkMode ? '#0f3460' : '#d1d5db',
    },
  });

  const totalSeconds = pomodoroMode === 'work' ? pomodoroSettings.workTime * 60 : pomodoroSettings.breakTime * 60;
  const progress = Math.round(((totalSeconds - pomodoroTime) / totalSeconds) * 100);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.title}>{pomodoroMode === 'work' ? '🎯 Focus Time' : '☕ Break Time'}</Text>
          <Text style={styles.subtitle}>
            {pomodoroMode === 'work' ? 'Time to concentrate!' : 'Take a breather!'}
          </Text>

          {currentTask && pomodoroMode === 'work' && (
            <View style={styles.taskCard}>
              <Text style={styles.taskCardTitle}>WORKING ON</Text>
              <Text style={styles.taskCardContent}>{currentTask.title}</Text>
              <View style={styles.taskCardMeta}>
                <Text style={styles.taskCardBadge}>
                  📚 {currentTask.subject}
                </Text>
                <Text style={styles.taskCardBadge}>
                  ⏱️ Est: {formatEstimatedTime(currentTask.estimatedTime)}
                </Text>
                <Text style={styles.taskCardBadge}>
                  ⏲️ Worked: {Math.floor(timeSpentOnTask / 60)}m
                </Text>
              </View>
              <TouchableOpacity style={styles.stopTaskButton} onPress={handleStopTask}>
                <Text style={styles.stopTaskButtonText}>Stop Task</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.timerCircle}>
            <Text style={styles.timerDisplay}>{formatTime(pomodoroTime)}</Text>
            <Text style={styles.timerProgress}>{progress}% Complete</Text>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={handleStartPause}
            >
              <Ionicons name={isRunning ? 'pause' : 'play'} size={24} color="#ffffff" />
              <Text style={styles.controlButtonText}>{isRunning ? 'Pause' : 'Start'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.controlButton, { backgroundColor: darkMode ? '#0f3460' : '#e5e7eb' }]}
              onPress={handleReset}
            >
              <Ionicons name="refresh" size={24} color={darkMode ? '#ffffff' : '#333'} />
              <Text style={[styles.controlButtonText, { color: darkMode ? '#ffffff' : '#333' }]}>Reset</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{pomodoroStats.completed || 0}</Text>
              <Text style={styles.statLabel}>Total Sessions</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{pomodoroStats.totalMinutes || 0}</Text>
              <Text style={styles.statLabel}>Total Minutes</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{pomodoroStats.todaySessions || 0}</Text>
              <Text style={styles.statLabel}>Today's Sessions</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>⚙️ Timer Settings</Text>
          <View style={styles.settingCard}>
            <Text style={styles.settingLabel}>Work Time (minutes)</Text>
            <TextInput
              style={styles.settingInput}
              value={String(pomodoroSettings.workTime || 25)}
              onChangeText={(text) => {
                const minutes = parseInt(text) || 25;
                setPomodoroSettings({ ...pomodoroSettings, workTime: minutes });
                if (pomodoroMode === 'work' && !isRunning) {
                  setPomodoroTime(minutes * 60);
                }
              }}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.settingCard}>
            <Text style={styles.settingLabel}>Break Time (minutes)</Text>
            <TextInput
              style={styles.settingInput}
              value={String(pomodoroSettings.breakTime || 5)}
              onChangeText={(text) => {
                const minutes = parseInt(text) || 5;
                setPomodoroSettings({ ...pomodoroSettings, breakTime: minutes });
                if (pomodoroMode === 'break' && !isRunning) {
                  setPomodoroTime(minutes * 60);
                }
              }}
              keyboardType="numeric"
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
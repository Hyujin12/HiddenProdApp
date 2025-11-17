import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppState } from '../AppStateContext';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { 
    tasks, 
    pomodoroStats, 
    darkMode, 
    grades, 
    calculateGPA,
    achievements,
    notes,
    flashcards,
    exams,
    appSettings 
  } = useAppState();

  const [greeting, setGreeting] = useState('');
  const [motivationalQuote, setMotivationalQuote] = useState('');

  useEffect(() => {
    // Set greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning! ☀️');
    else if (hour < 18) setGreeting('Good Afternoon! 🌤️');
    else setGreeting('Good Evening! 🌙');

    // Random motivational quotes
    const quotes = [
      "Success is the sum of small efforts repeated day in and day out.",
      "The expert in anything was once a beginner.",
      "Don't watch the clock; do what it does. Keep going.",
      "Study while others are sleeping; work while others are loafing.",
      "The future depends on what you do today.",
      "Push yourself, because no one else is going to do it for you.",
    ];
    setMotivationalQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  const getCompletionRate = () => {
    if (tasks.length === 0) return 0;
    return Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);
  };

  const getUpcomingTasks = () => {
    return tasks
      .filter(t => !t.completed)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 3);
  };

  const getUpcomingExams = () => {
    const today = new Date();
    return (exams || [])
      .filter(exam => new Date(exam.date) >= today)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 2);
  };

  const getTodayProgress = () => {
    const dailyGoal = appSettings?.dailyGoalMinutes || 120;
    const todayMinutes = (pomodoroStats.todaySessions || 0) * 25;
    return Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));
  };

  const getStreakDays = () => {
    return pomodoroStats.weeklyStreak || 0;
  };

  const getRecentNotes = () => {
    return (notes || [])
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 2);
  };

  const getUnlockedAchievements = () => {
    return (achievements || []).filter(a => a.unlocked).length;
  };

  const quickActions = [
    { 
      name: 'Add Task', 
      icon: 'add-circle', 
      color: '#667eea', 
      screen: 'Tasks',
      gradient: ['#667eea', '#764ba2']
    },
    { 
      name: 'Start Study', 
      icon: 'timer', 
      color: '#10b981', 
      screen: 'Study',
      gradient: ['#10b981', '#059669']
    },
    { 
      name: 'Flashcards', 
      icon: 'albums', 
      color: '#f59e0b', 
      screen: 'Flashcards',
      gradient: ['#f59e0b', '#d97706']
    },
    { 
      name: 'Add Note', 
      icon: 'create', 
      color: '#3b82f6', 
      screen: 'Notes',
      gradient: ['#3b82f6', '#2563eb']
    },
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: darkMode ? '#1a1a2e' : '#f5f7fa',
    },
    scrollView: {
      padding: 20,
      paddingBottom: 100,
    },
    greetingCard: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 16,
      padding: 24,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    },
    greeting: {
      fontSize: 28,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 8,
    },
    date: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#666',
      marginBottom: 16,
    },
    quote: {
      fontSize: 14,
      fontStyle: 'italic',
      color: darkMode ? '#8b9dc3' : '#666',
      lineHeight: 20,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: darkMode ? '#1a1a2e' : '#f3f4f6',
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
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
    },
    title: {
      fontSize: 20,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
    },
    viewAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    viewAllText: {
      fontSize: 14,
      color: '#667eea',
      marginRight: 4,
      fontWeight: '600',
    },
    quickActionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginBottom: 20,
    },
    quickActionButton: {
      width: (width - 64) / 2,
      aspectRatio: 1.5,
      borderRadius: 12,
      padding: 16,
      justifyContent: 'space-between',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    quickActionIcon: {
      marginBottom: 8,
    },
    quickActionText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#ffffff',
    },
    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
    },
    statItem: {
      width: '48%',
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 10,
      padding: 16,
      alignItems: 'center',
      marginBottom: 12,
    },
    statValue: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#667eea',
      marginBottom: 5,
    },
    statLabel: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
      textAlign: 'center',
    },
    taskCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderLeftWidth: 4,
      borderLeftColor: '#667eea',
      borderRadius: 8,
      padding: 15,
      marginBottom: 10,
    },
    taskTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 5,
    },
    taskInfo: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
      marginTop: 4,
    },
    emptyText: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#999',
      textAlign: 'center',
      paddingVertical: 20,
    },
    progressCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    progressLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
    },
    progressValue: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#667eea',
    },
    progressBar: {
      height: 12,
      backgroundColor: darkMode ? '#0f3460' : '#e5e7eb',
      borderRadius: 6,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: '#667eea',
    },
    streakCard: {
      backgroundColor: '#667eea',
      borderRadius: 12,
      padding: 20,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    streakContent: {
      flex: 1,
    },
    streakLabel: {
      fontSize: 16,
      color: '#ffffff',
      opacity: 0.9,
      marginBottom: 4,
    },
    streakValue: {
      fontSize: 36,
      fontWeight: 'bold',
      color: '#ffffff',
    },
    streakIcon: {
      fontSize: 48,
    },
    notePreview: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 12,
      marginBottom: 10,
    },
    noteTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 4,
    },
    noteExcerpt: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
      numberOfLines: 2,
    },
    examCard: {
      backgroundColor: '#fef3c7',
      borderRadius: 8,
      padding: 15,
      marginBottom: 10,
      borderLeftWidth: 4,
      borderLeftColor: '#f59e0b',
    },
    examTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: '#92400e',
      marginBottom: 5,
    },
    examDate: {
      fontSize: 12,
      color: '#92400e',
    },
    achievementBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 12,
    },
    achievementIcon: {
      fontSize: 32,
      marginRight: 12,
    },
    achievementText: {
      flex: 1,
    },
    achievementCount: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#667eea',
    },
    achievementLabel: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Greeting Card */}
        <View style={styles.greetingCard}>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Text>
          <Text style={styles.quote}>"{motivationalQuote}"</Text>
        </View>

        {/* Study Streak */}
        {getStreakDays() > 0 && (
          <View style={styles.streakCard}>
            <View style={styles.streakContent}>
              <Text style={styles.streakLabel}>Study Streak</Text>
              <Text style={styles.streakValue}>{getStreakDays()} days 🔥</Text>
            </View>
            <Text style={styles.streakIcon}>🔥</Text>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.name}
              style={[styles.quickActionButton, { backgroundColor: action.color }]}
              onPress={() => navigation?.navigate(action.screen)}
            >
              <Ionicons name={action.icon} size={32} color="#ffffff" style={styles.quickActionIcon} />
              <Text style={styles.quickActionText}>{action.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Today's Progress */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>Today's Progress</Text>
          </View>
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Study Goal</Text>
              <Text style={styles.progressValue}>
                {(pomodoroStats.todaySessions || 0) * 25} / {appSettings?.dailyGoalMinutes || 120} min
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${getTodayProgress()}%` }]} />
            </View>
          </View>
        </View>

        {/* Statistics Overview */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>Overview</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => navigation?.navigate('Stats')}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={16} color="#667eea" />
            </TouchableOpacity>
          </View>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{tasks.filter(t => !t.completed).length}</Text>
              <Text style={styles.statLabel}>Pending Tasks</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{pomodoroStats.completed || 0}</Text>
              <Text style={styles.statLabel}>Total Sessions</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{calculateGPA ? calculateGPA() : 'N/A'}</Text>
              <Text style={styles.statLabel}>Current GPA</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{getUnlockedAchievements()}</Text>
              <Text style={styles.statLabel}>Achievements</Text>
            </View>
          </View>
        </View>

        {/* Upcoming Exams */}
        {getUpcomingExams().length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.title}>⚠️ Upcoming Exams</Text>
            </View>
            {getUpcomingExams().map(exam => (
              <View key={exam.id} style={styles.examCard}>
                <Text style={styles.examTitle}>{exam.subject} - {exam.title}</Text>
                <Text style={styles.examDate}>
                  📅 {new Date(exam.date).toLocaleDateString()}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Upcoming Tasks */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>Upcoming Tasks</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => navigation?.navigate('Tasks')}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={16} color="#667eea" />
            </TouchableOpacity>
          </View>
          {getUpcomingTasks().length === 0 ? (
            <Text style={styles.emptyText}>No upcoming tasks! You're all caught up! 🎉</Text>
          ) : (
            getUpcomingTasks().map(task => (
              <View key={task.id} style={styles.taskCard}>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <Text style={styles.taskInfo}>
                  📌 Priority: {task.priority.toUpperCase()} | 📅 {new Date(task.deadline).toLocaleDateString()}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* Recent Notes */}
        {getRecentNotes().length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.title}>Recent Notes</Text>
              <TouchableOpacity 
                style={styles.viewAllButton}
                onPress={() => navigation?.navigate('Notes')}
              >
                <Text style={styles.viewAllText}>View All</Text>
                <Ionicons name="chevron-forward" size={16} color="#667eea" />
              </TouchableOpacity>
            </View>
            {getRecentNotes().map(note => (
              <View key={note.id} style={styles.notePreview}>
                <Text style={styles.noteTitle}>📝 {note.title}</Text>
                <Text style={styles.noteExcerpt} numberOfLines={1}>
                  {note.content}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Achievement Preview */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>Achievements</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => navigation?.navigate('Achievements')}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={16} color="#667eea" />
            </TouchableOpacity>
          </View>
          <View style={styles.achievementBadge}>
            <Text style={styles.achievementIcon}>🏆</Text>
            <View style={styles.achievementText}>
              <Text style={styles.achievementCount}>{getUnlockedAchievements()} / {achievements?.length || 0}</Text>
              <Text style={styles.achievementLabel}>Badges Unlocked</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#667eea" />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
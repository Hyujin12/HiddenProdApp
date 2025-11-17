import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function StatsScreen() {
  const { tasks, pomodoroStats, darkMode } = useAppState();

  const getCompletionRate = () => {
    if (tasks.length === 0) return 0;
    return Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);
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
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 20,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    statCard: {
      width: '48%',
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 15,
      alignItems: 'center',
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
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 15,
      marginTop: 20,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.title}>Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{tasks.filter(t => t.completed).length}</Text>
              <Text style={styles.statLabel}>Completed Tasks</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{tasks.filter(t => !t.completed).length}</Text>
              <Text style={styles.statLabel}>Pending Tasks</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{getCompletionRate()}%</Text>
              <Text style={styles.statLabel}>Completion Rate</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{pomodoroStats.completed || 0}</Text>
              <Text style={styles.statLabel}>Pomodoro Sessions</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Tasks by Priority</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: '#fee2e2' }]}>
              <Text style={styles.statValue}>{tasks.filter(t => t.priority === 'high').length}</Text>
              <Text style={[styles.statLabel, { color: '#991b1b' }]}>High Priority</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#fef3c7' }]}>
              <Text style={styles.statValue}>{tasks.filter(t => t.priority === 'medium').length}</Text>
              <Text style={[styles.statLabel, { color: '#92400e' }]}>Medium Priority</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#d1fae5' }]}>
              <Text style={styles.statValue}>{tasks.filter(t => t.priority === 'low').length}</Text>
              <Text style={[styles.statLabel, { color: '#065f46' }]}>Low Priority</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Study Time</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{pomodoroStats.totalMinutes || 0}</Text>
              <Text style={styles.statLabel}>Total Minutes</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{Math.round((pomodoroStats.totalMinutes || 0) / 60 * 10) / 10}</Text>
              <Text style={styles.statLabel}>Total Hours</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{(pomodoroStats.todaySessions || 0) * 25}</Text>
              <Text style={styles.statLabel}>Today's Minutes</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

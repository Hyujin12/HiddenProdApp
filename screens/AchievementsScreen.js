import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function AchievementsScreen() {
  const { achievements, tasks, pomodoroStats, grades, darkMode } = useAppState();

  const getProgress = (achievement) => {
    switch (achievement.id) {
      case 1: // First Steps - Complete first task
        return Math.min(100, (tasks.filter(t => t.completed).length / 1) * 100);
      case 2: // Focus Master - 10 Pomodoro sessions
        return Math.min(100, (pomodoroStats.completed / 10) * 100);
      case 3: // Week Warrior - 7 day streak
        return Math.min(100, (pomodoroStats.weeklyStreak / 7) * 100);
      case 4: // Grade A - Get an A grade
        return grades.some(g => g.grade === 'A' || g.grade === 'A+') ? 100 : 0;
      case 5: // Task Terminator - Complete 50 tasks
        return Math.min(100, (tasks.filter(t => t.completed).length / 50) * 100);
      default:
        return 0;
    }
  };

  const getTotalPoints = () => {
    return achievements.filter(a => a.unlocked).length * 100;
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
      alignItems: 'center',
      marginBottom: 30,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 10,
    },
    pointsCard: {
      backgroundColor: '#667eea',
      borderRadius: 12,
      padding: 20,
      alignItems: 'center',
      width: '100%',
    },
    pointsValue: {
      fontSize: 48,
      fontWeight: 'bold',
      color: '#ffffff',
    },
    pointsLabel: {
      fontSize: 16,
      color: '#ffffff',
      opacity: 0.9,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 15,
    },
    achievementCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 12,
      padding: 20,
      marginBottom: 15,
      flexDirection: 'row',
      alignItems: 'center',
    },
    achievementCardUnlocked: {
      backgroundColor: '#667eea',
    },
    achievementIcon: {
      fontSize: 48,
      marginRight: 15,
    },
    achievementIconLocked: {
      opacity: 0.3,
    },
    achievementInfo: {
      flex: 1,
    },
    achievementName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 5,
    },
    achievementNameUnlocked: {
      color: '#ffffff',
    },
    achievementDescription: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#666',
      marginBottom: 8,
    },
    achievementDescriptionUnlocked: {
      color: '#ffffff',
      opacity: 0.9,
    },
    progressBar: {
      height: 8,
      backgroundColor: darkMode ? '#0f3460' : '#e5e7eb',
      borderRadius: 4,
      overflow: 'hidden',
    },
    progressBarUnlocked: {
      backgroundColor: 'rgba(255,255,255,0.3)',
    },
    progressFill: {
      height: '100%',
      backgroundColor: '#667eea',
    },
    progressFillUnlocked: {
      backgroundColor: '#ffffff',
    },
    progressText: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#999',
      marginTop: 4,
    },
    progressTextUnlocked: {
      color: '#ffffff',
      opacity: 0.8,
    },
    badge: {
      backgroundColor: '#10b981',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    badgeText: {
      color: '#ffffff',
      fontSize: 12,
      fontWeight: 'bold',
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginTop: 20,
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
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>🏆 Achievements</Text>
            <View style={styles.pointsCard}>
              <Text style={styles.pointsValue}>{getTotalPoints()}</Text>
              <Text style={styles.pointsLabel}>Total Points</Text>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{achievements.filter(a => a.unlocked).length}</Text>
              <Text style={styles.statLabel}>Unlocked</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{achievements.length}</Text>
              <Text style={styles.statLabel}>Total Badges</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {Math.round((achievements.filter(a => a.unlocked).length / achievements.length) * 100)}%
              </Text>
              <Text style={styles.statLabel}>Completion</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {achievements.filter(a => !a.unlocked && getProgress(a) > 0).length}
              </Text>
              <Text style={styles.statLabel}>In Progress</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Your Badges</Text>
          {achievements.map(achievement => {
            const progress = getProgress(achievement);
            return (
              <View
                key={achievement.id}
                style={[
                  styles.achievementCard,
                  achievement.unlocked && styles.achievementCardUnlocked
                ]}
              >
                <Text style={[
                  styles.achievementIcon,
                  !achievement.unlocked && styles.achievementIconLocked
                ]}>
                  {achievement.icon}
                </Text>
                <View style={styles.achievementInfo}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={[
                      styles.achievementName,
                      achievement.unlocked && styles.achievementNameUnlocked
                    ]}>
                      {achievement.name}
                    </Text>
                    {achievement.unlocked && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>UNLOCKED</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[
                    styles.achievementDescription,
                    achievement.unlocked && styles.achievementDescriptionUnlocked
                  ]}>
                    {achievement.description}
                  </Text>
                  {!achievement.unlocked && (
                    <>
                      <View style={[
                        styles.progressBar,
                        achievement.unlocked && styles.progressBarUnlocked
                      ]}>
                        <View style={[
                          styles.progressFill,
                          achievement.unlocked && styles.progressFillUnlocked,
                          { width: `${progress}%` }
                        ]} />
                      </View>
                      <Text style={[
                        styles.progressText,
                        achievement.unlocked && styles.progressTextUnlocked
                      ]}>
                        {Math.round(progress)}% complete
                      </Text>
                    </>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Keep Going! 💪</Text>
          <Text style={[styles.achievementDescription, { textAlign: 'center', marginTop: 10 }]}>
            Complete tasks, maintain study streaks, and achieve excellent grades to unlock more badges!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
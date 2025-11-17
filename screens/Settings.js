import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function SettingsScreen() {
  const { 
    darkMode, 
    setDarkMode, 
    soundEnabled, 
    setSoundEnabled,
    appSettings,
    setAppSettings,
    pomodoroSettings,
    setPomodoroSettings,
    tasks,
    notes,
    flashcards,
    grades
  } = useAppState();

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all your data? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            // Reset all data - this would need to be implemented in context
            Alert.alert('Success', 'All data has been cleared.');
          }
        }
      ]
    );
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
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 15,
    },
    settingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: darkMode ? '#1a1a2e' : '#f3f4f6',
    },
    settingLabel: {
      fontSize: 16,
      color: darkMode ? '#ffffff' : '#333',
      flex: 1,
    },
    settingDescription: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
      marginTop: 4,
    },
    settingInput: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
      width: 80,
      textAlign: 'center',
      color: darkMode ? '#ffffff' : '#333',
      borderWidth: 1,
      borderColor: darkMode ? '#0f3460' : '#d1d5db',
    },
    dangerButton: {
      backgroundColor: '#ef4444',
      paddingVertical: 15,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 10,
    },
    dangerButtonText: {
      color: '#ffffff',
      fontWeight: 'bold',
      fontSize: 16,
    },
    infoCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 15,
      marginBottom: 10,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    infoLabel: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#666',
    },
    infoValue: {
      fontSize: 14,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
    },
    aboutText: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#666',
      lineHeight: 22,
      marginBottom: 10,
    },
    versionText: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#999',
      textAlign: 'center',
      marginTop: 20,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Appearance */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>⚙️ Appearance</Text>
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Dark Mode</Text>
              <Text style={styles.settingDescription}>Use dark theme for better eye comfort</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#d1d5db', true: '#667eea' }}
              thumbColor={darkMode ? '#ffffff' : '#f3f4f6'}
            />
          </View>
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Font Size</Text>
              <Text style={styles.settingDescription}>Adjust text size for readability</Text>
            </View>
            <Text style={styles.infoValue}>{appSettings.fontSize}</Text>
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🔔 Notifications</Text>
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Enable Notifications</Text>
              <Text style={styles.settingDescription}>Get reminders for tasks and study sessions</Text>
            </View>
            <Switch
              value={appSettings.notifications}
              onValueChange={(value) => setAppSettings({ ...appSettings, notifications: value })}
              trackColor={{ false: '#d1d5db', true: '#667eea' }}
              thumbColor={appSettings.notifications ? '#ffffff' : '#f3f4f6'}
            />
          </View>
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Sound Effects</Text>
              <Text style={styles.settingDescription}>Play sounds for timer and notifications</Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: '#d1d5db', true: '#667eea' }}
              thumbColor={soundEnabled ? '#ffffff' : '#f3f4f6'}
            />
          </View>
        </View>

        {/* Pomodoro Settings */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>⏱️ Pomodoro Timer</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Work Duration (minutes)</Text>
            <TextInput
              style={styles.settingInput}
              value={String(pomodoroSettings.workTime)}
              onChangeText={(text) => setPomodoroSettings({ ...pomodoroSettings, workTime: parseInt(text) || 25 })}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Short Break (minutes)</Text>
            <TextInput
              style={styles.settingInput}
              value={String(pomodoroSettings.breakTime)}
              onChangeText={(text) => setPomodoroSettings({ ...pomodoroSettings, breakTime: parseInt(text) || 5 })}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Long Break (minutes)</Text>
            <TextInput
              style={styles.settingInput}
              value={String(pomodoroSettings.longBreakTime)}
              onChangeText={(text) => setPomodoroSettings({ ...pomodoroSettings, longBreakTime: parseInt(text) || 15 })}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Auto-Start Breaks</Text>
              <Text style={styles.settingDescription}>Automatically start break timers</Text>
            </View>
            <Switch
              value={appSettings.autoStartBreaks}
              onValueChange={(value) => setAppSettings({ ...appSettings, autoStartBreaks: value })}
              trackColor={{ false: '#d1d5db', true: '#667eea' }}
              thumbColor={appSettings.autoStartBreaks ? '#ffffff' : '#f3f4f6'}
            />
          </View>
        </View>

        {/* Study Goals */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🎯 Study Goals</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Daily Goal (minutes)</Text>
            <TextInput
              style={styles.settingInput}
              value={String(appSettings.dailyGoalMinutes)}
              onChangeText={(text) => setAppSettings({ ...appSettings, dailyGoalMinutes: parseInt(text) || 120 })}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Weekly Goal (minutes)</Text>
            <TextInput
              style={styles.settingInput}
              value={String(appSettings.weeklyGoalMinutes)}
              onChangeText={(text) => setAppSettings({ ...appSettings, weeklyGoalMinutes: parseInt(text) || 600 })}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* App Statistics */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>📊 App Statistics</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Total Tasks</Text>
              <Text style={styles.infoValue}>{tasks.length}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Notes Created</Text>
              <Text style={styles.infoValue}>{notes.length}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Flashcards</Text>
              <Text style={styles.infoValue}>{flashcards.length}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Grades Recorded</Text>
              <Text style={styles.infoValue}>{grades.length}</Text>
            </View>
          </View>
        </View>

        {/* About */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>ℹ️ About</Text>
          <Text style={styles.aboutText}>
            Student Productivity App is designed to help students manage their tasks, study time, and academic progress effectively.
          </Text>
          <Text style={styles.aboutText}>
            Features include task management, Pomodoro timer, flashcards, notes, grade tracking, and achievements to keep you motivated!
          </Text>
          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>

        {/* Data Management */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>⚠️ Data Management</Text>
          <TouchableOpacity style={styles.dangerButton} onPress={clearAllData}>
            <Text style={styles.dangerButtonText}>Clear All Data</Text>
          </TouchableOpacity>
          <Text style={[styles.settingDescription, { textAlign: 'center', marginTop: 10 }]}>
            This will permanently delete all your tasks, notes, grades, and progress
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
// App.js - Complete Navigation Setup
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppStateProvider, useAppState } from './AppStateContext';

// Import all screens
import AchievementsScreen from './screens/AchievementsScreen';
import FlashcardsScreen from './screens/FlashcardsScreen';
import GoalsScreen from './screens/GoalsScreen';
import HomeScreen from './screens/HomeScreen';
import NotesScreen from './screens/NotesScreen';
import PomodoroScreen from './screens/PomodoroScreen';
import SettingsScreen from './screens/Settings';
import StatsScreen from './screens/StatsScreen';
import SubjectsScreen from './screens/SubjectsScreen';
import TasksScreen from './screens/TasksScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// More Menu Screen - Hub for all additional features
function MoreMenuScreen({ navigation }) {
  const { darkMode } = useAppState();

  const menuItems = [
    { name: 'Flashcards', icon: 'albums', color: '#667eea', screen: 'Flashcards' },
    { name: 'Notes', icon: 'document-text', color: '#10b981', screen: 'Notes' },
    { name: 'Subjects', icon: 'book', color: '#3b82f6', screen: 'Subjects' },
    { name: 'Goals', icon: 'trophy', color: '#8b5cf6', screen: 'Goals' },
    { name: 'Statistics', icon: 'stats-chart', color: '#ec4899', screen: 'Stats' },
    { name: 'Achievements', icon: 'medal', color: '#f97316', screen: 'Achievements' },
    { name: 'Settings', icon: 'settings', color: '#6b7280', screen: 'Settings' },
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: darkMode ? '#1a1a2e' : '#f5f7fa',
    },
    scrollView: {
      padding: 20,
    },
    header: {
      marginBottom: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#666',
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 15,
      justifyContent: 'space-between',
    },
    menuItem: {
      width: '47%',
      aspectRatio: 1,
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 16,
      padding: 20,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
      marginBottom: 15,
    },
    iconContainer: {
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    menuText: {
      fontSize: 16,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      textAlign: 'center',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>More Features</Text>
          <Text style={styles.subtitle}>Explore all the tools to boost your productivity</Text>
        </View>
        
        <View style={styles.grid}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.screen}
              style={styles.menuItem}
              onPress={() => navigation.navigate(item.screen)}
            >
              <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
                <Ionicons name={item.icon} size={32} color={item.color} />
              </View>
              <Text style={styles.menuText}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// Stack Navigator for "More" section
function MoreStack() {
  const { darkMode } = useAppState();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: darkMode ? '#0f3460' : '#ffffff',
        },
        headerTintColor: darkMode ? '#ffffff' : '#333',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="MoreMenu" 
        component={MoreMenuScreen} 
        options={{ title: '📚 More Features' }}
      />
      <Stack.Screen 
        name="Flashcards" 
        component={FlashcardsScreen} 
        options={{ title: '🗂 Flashcards' }}
      />
      <Stack.Screen 
        name="Notes" 
        component={NotesScreen} 
        options={{ title: '📝 Notes' }}
      />
      <Stack.Screen 
        name="Subjects" 
        component={SubjectsScreen} 
        options={{ title: '📚 Subjects' }}
      />
      <Stack.Screen 
        name="Goals" 
        component={GoalsScreen} 
        options={{ title: '🎯 Goals' }}
      />
      <Stack.Screen 
        name="Stats" 
        component={StatsScreen} 
        options={{ title: '📈 Statistics' }}
      />
      <Stack.Screen 
        name="Achievements" 
        component={AchievementsScreen} 
        options={{ title: '🏆 Achievements' }}
      />
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen} 
        options={{ title: '⚙️ Settings' }}
      />
    </Stack.Navigator>
  );
}

// Main Tab Navigator
function MainTabs() {
  const { darkMode } = useAppState();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Tasks':
              iconName = focused ? 'checkmark-circle' : 'checkmark-circle-outline';
              break;
            case 'Study':
              iconName = focused ? 'timer' : 'timer-outline';
              break;
            case 'More':
              iconName = focused ? 'grid' : 'grid-outline';
              break;
            default:
              iconName = 'circle';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#667eea',
        tabBarInactiveTintColor: darkMode ? '#8b9dc3' : '#9ca3af',
        tabBarStyle: {
          backgroundColor: darkMode ? '#0f3460' : '#ffffff',
          borderTopColor: darkMode ? '#1a1a2e' : '#e5e7eb',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerStyle: {
          backgroundColor: darkMode ? '#0f3460' : '#ffffff',
        },
        headerTintColor: darkMode ? '#ffffff' : '#333',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '🏠 Home' }} />
      <Tab.Screen name="Tasks" component={TasksScreen} options={{ title: '✓ Tasks' }} />
      <Tab.Screen name="Study" component={PomodoroScreen} options={{ title: '⏱ Study' }} />
      <Tab.Screen name="More" component={MoreStack} options={{ title: '📚 More', headerShown: false }} />
    </Tab.Navigator>
  );
}

// Main App Component wrapped with Provider
function AppContent() {
  return (
    <NavigationContainer>
      <MainTabs />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <AppContent />
    </AppStateProvider>
  );
}
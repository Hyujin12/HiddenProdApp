// AppStateContext.js - Enhanced Version
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

const AppStateContext = createContext();

export const AppStateProvider = ({ children }) => {
  // Existing states
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState(['Math', 'Science', 'English', 'History', 'General']);
  const [pomodoroStats, setPomodoroStats] = useState({ 
    completed: 0, 
    totalMinutes: 0, 
    todaySessions: 0,
    weeklyStreak: 0,
    lastSessionDate: null
  });
  const [goals, setGoals] = useState([
    { id: 1, title: 'Complete 5 Pomodoro sessions', target: 5, current: 0, type: 'pomodoro' },
    { id: 2, title: 'Finish all high priority tasks', target: 3, current: 0, type: 'tasks' },
  ]);
  const [darkMode, setDarkMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pomodoroSettings, setPomodoroSettings] = useState({ 
    workTime: 25, 
    breakTime: 5, 
    longBreakTime: 15,
    sessionsBeforeLongBreak: 4
  });

  // NEW FEATURES
  
  // 1. Study Sessions History
  const [studySessions, setStudySessions] = useState([]);
  
  // 2. Flashcards System
  const [flashcards, setFlashcards] = useState([]);
  const [flashcardDecks, setFlashcardDecks] = useState([]);
  
  // 3. Notes System
  const [notes, setNotes] = useState([]);
  
  // 4. Calendar Events
  const [calendarEvents, setCalendarEvents] = useState([]);
  
  // 5. Study Reminders
  const [reminders, setReminders] = useState([]);
  
  // 6. Grade Tracker
  const [grades, setGrades] = useState([]);
  
  // 7. Study Resources
  const [resources, setResources] = useState([]);
  
  // 8. Achievements/Badges
  const [achievements, setAchievements] = useState([
    { id: 1, name: 'First Steps', description: 'Complete your first task', unlocked: false, icon: '🎯' },
    { id: 2, name: 'Focus Master', description: 'Complete 10 Pomodoro sessions', unlocked: false, icon: '🧠' },
    { id: 3, name: 'Week Warrior', description: 'Study 7 days in a row', unlocked: false, icon: '🔥' },
    { id: 4, name: 'Grade A', description: 'Get an A grade in any subject', unlocked: false, icon: '⭐' },
    { id: 5, name: 'Task Terminator', description: 'Complete 50 tasks', unlocked: false, icon: '💪' },
  ]);
  
  // 9. Study Statistics
  const [studyStats, setStudyStats] = useState({
    totalStudyTime: 0,
    averageSessionLength: 0,
    mostProductiveHour: null,
    favoriteSubject: null,
    weeklyGoalProgress: 0
  });
  
  // 10. App Settings
  const [appSettings, setAppSettings] = useState({
    notifications: true,
    autoStartBreaks: false,
    dailyGoalMinutes: 120,
    weeklyGoalMinutes: 600,
    theme: 'auto', // 'light', 'dark', 'auto'
    fontSize: 'medium', // 'small', 'medium', 'large'
    language: 'en'
  });

  // 11. Exam Tracker
  const [exams, setExams] = useState([]);

  // 12. Study Groups
  const [studyGroups, setStudyGroups] = useState([]);

  // 13. Productivity Insights
  const [productivityData, setProductivityData] = useState({
    dailyFocusScore: 0,
    weeklyComparison: [],
    timeBySubject: {},
    completionRate: 0
  });

  // Persistence: Save data to AsyncStorage
  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem('tasks', JSON.stringify(tasks));
        await AsyncStorage.setItem('subjects', JSON.stringify(subjects));
        await AsyncStorage.setItem('pomodoroStats', JSON.stringify(pomodoroStats));
        await AsyncStorage.setItem('goals', JSON.stringify(goals));
        await AsyncStorage.setItem('studySessions', JSON.stringify(studySessions));
        await AsyncStorage.setItem('flashcards', JSON.stringify(flashcards));
        await AsyncStorage.setItem('notes', JSON.stringify(notes));
        await AsyncStorage.setItem('grades', JSON.stringify(grades));
        await AsyncStorage.setItem('achievements', JSON.stringify(achievements));
        await AsyncStorage.setItem('exams', JSON.stringify(exams));
      } catch (error) {
        console.error('Error saving data:', error);
      }
    };
    saveData();
  }, [tasks, subjects, pomodoroStats, goals, studySessions, flashcards, notes, grades, achievements, exams]);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedTasks = await AsyncStorage.getItem('tasks');
        const savedSubjects = await AsyncStorage.getItem('subjects');
        const savedStats = await AsyncStorage.getItem('pomodoroStats');
        const savedGoals = await AsyncStorage.getItem('goals');
        const savedSessions = await AsyncStorage.getItem('studySessions');
        const savedFlashcards = await AsyncStorage.getItem('flashcards');
        const savedNotes = await AsyncStorage.getItem('notes');
        const savedGrades = await AsyncStorage.getItem('grades');
        const savedAchievements = await AsyncStorage.getItem('achievements');
        const savedExams = await AsyncStorage.getItem('exams');

        if (savedTasks) setTasks(JSON.parse(savedTasks));
        if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
        if (savedStats) setPomodoroStats(JSON.parse(savedStats));
        if (savedGoals) setGoals(JSON.parse(savedGoals));
        if (savedSessions) setStudySessions(JSON.parse(savedSessions));
        if (savedFlashcards) setFlashcards(JSON.parse(savedFlashcards));
        if (savedNotes) setNotes(JSON.parse(savedNotes));
        if (savedGrades) setGrades(JSON.parse(savedGrades));
        if (savedAchievements) setAchievements(JSON.parse(savedAchievements));
        if (savedExams) setExams(JSON.parse(savedExams));
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, []);

  // Helper Functions

  // Calculate GPA
  const calculateGPA = () => {
    if (grades.length === 0) return 0;
    const gradePoints = {
      'A+': 4.0, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'F': 0.0
    };
    const totalPoints = grades.reduce((sum, grade) => sum + (gradePoints[grade.grade] || 0), 0);
    return (totalPoints / grades.length).toFixed(2);
  };

  // Update productivity insights
  const updateProductivityData = () => {
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    const timeBySubject = studySessions.reduce((acc, session) => {
      acc[session.subject] = (acc[session.subject] || 0) + session.duration;
      return acc;
    }, {});

    setProductivityData({
      dailyFocusScore: Math.min(100, (pomodoroStats.todaySessions || 0) * 10),
      weeklyComparison: [], // Can be calculated based on historical data
      timeBySubject,
      completionRate
    });
  };

  // Check and unlock achievements
  const checkAchievements = () => {
    const updatedAchievements = [...achievements];
    
    // First Steps
    if (tasks.filter(t => t.completed).length >= 1 && !updatedAchievements[0].unlocked) {
      updatedAchievements[0].unlocked = true;
    }
    
    // Focus Master
    if (pomodoroStats.completed >= 10 && !updatedAchievements[1].unlocked) {
      updatedAchievements[1].unlocked = true;
    }
    
    // Week Warrior
    if (pomodoroStats.weeklyStreak >= 7 && !updatedAchievements[2].unlocked) {
      updatedAchievements[2].unlocked = true;
    }
    
    // Grade A
    if (grades.some(g => g.grade === 'A' || g.grade === 'A+') && !updatedAchievements[3].unlocked) {
      updatedAchievements[3].unlocked = true;
    }
    
    // Task Terminator
    if (tasks.filter(t => t.completed).length >= 50 && !updatedAchievements[4].unlocked) {
      updatedAchievements[4].unlocked = true;
    }

    setAchievements(updatedAchievements);
  };

  // Run checks periodically
  useEffect(() => {
    updateProductivityData();
    checkAchievements();
  }, [tasks, pomodoroStats, grades, studySessions]);

  return (
    <AppStateContext.Provider
      value={{
        // Existing
        tasks, setTasks,
        subjects, setSubjects,
        pomodoroStats, setPomodoroStats,
        goals, setGoals,
        darkMode, setDarkMode,
        soundEnabled, setSoundEnabled,
        pomodoroSettings, setPomodoroSettings,
        
        // New Features
        studySessions, setStudySessions,
        flashcards, setFlashcards,
        flashcardDecks, setFlashcardDecks,
        notes, setNotes,
        calendarEvents, setCalendarEvents,
        reminders, setReminders,
        grades, setGrades,
        resources, setResources,
        achievements, setAchievements,
        studyStats, setStudyStats,
        appSettings, setAppSettings,
        exams, setExams,
        studyGroups, setStudyGroups,
        productivityData, setProductivityData,
        
        // Helper Functions
        calculateGPA,
        updateProductivityData,
        checkAchievements
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => useContext(AppStateContext);
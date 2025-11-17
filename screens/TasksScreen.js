import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import React, { useMemo, useState } from 'react';
import { Alert, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function TasksScreen({ navigation }) {
  const { tasks, setTasks, subjects, darkMode } = useAppState();
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskFilter, setTaskFilter] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState({ 
    title: '', 
    deadline: new Date(), 
    priority: 'medium', 
    subject: 'general', 
    notes: '', 
    type: 'assignment', 
    estimatedTime: 0,
    estimatedHours: 0,
    estimatedMinutes: 0,
    tags: [] 
  });
  const [showStats, setShowStats] = useState(false);
  const [sortBy, setSortBy] = useState('deadline');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [tempHours, setTempHours] = useState(0);
  const [tempMinutes, setTempMinutes] = useState(0);
  const [isEditingTime, setIsEditingTime] = useState(false);

  // Get subject names array (handle both string and object formats)
  const subjectNames = useMemo(() => {
    return subjects.map(s => typeof s === 'string' ? s : s.name);
  }, [subjects]);

  // Get subject color
  const getSubjectColor = (subjectName) => {
    const subject = subjects.find(s => {
      const name = typeof s === 'string' ? s : s.name;
      return name.toLowerCase() === subjectName.toLowerCase();
    });
    return typeof subject === 'object' && subject.color ? subject.color : '#667eea';
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    
    if (selectedDate) {
      if (isEditingTime && editingTask) {
        const currentDate = typeof editingTask.deadline === 'string' 
          ? new Date(editingTask.deadline) 
          : new Date(editingTask.deadline);
        currentDate.setFullYear(selectedDate.getFullYear());
        currentDate.setMonth(selectedDate.getMonth());
        currentDate.setDate(selectedDate.getDate());
        setEditingTask({ ...editingTask, deadline: currentDate });
      } else {
        const currentDate = new Date(newTask.deadline);
        currentDate.setFullYear(selectedDate.getFullYear());
        currentDate.setMonth(selectedDate.getMonth());
        currentDate.setDate(selectedDate.getDate());
        setNewTask({ ...newTask, deadline: currentDate });
      }
    }
  };

  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(Platform.OS === 'ios');
    
    if (selectedTime) {
      if (isEditingTime && editingTask) {
        const currentDate = typeof editingTask.deadline === 'string' 
          ? new Date(editingTask.deadline) 
          : new Date(editingTask.deadline);
        currentDate.setHours(selectedTime.getHours());
        currentDate.setMinutes(selectedTime.getMinutes());
        setEditingTask({ ...editingTask, deadline: currentDate });
      } else {
        const currentDate = new Date(newTask.deadline);
        currentDate.setHours(selectedTime.getHours());
        currentDate.setMinutes(selectedTime.getMinutes());
        setNewTask({ ...newTask, deadline: currentDate });
      }
    }
  };

  const formatDateTimeForDisplay = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  const handleTimeModalOpen = (isEditing = false) => {
    setIsEditingTime(isEditing);
    if (isEditing && editingTask) {
      const totalMinutes = editingTask.estimatedTime || 0;
      setTempHours(Math.floor(totalMinutes / 60));
      setTempMinutes(totalMinutes % 60);
    } else {
      setTempHours(newTask.estimatedHours || 0);
      setTempMinutes(newTask.estimatedMinutes || 0);
    }
    setShowTimeModal(true);
  };

  const handleTimeModalSave = () => {
    const totalMinutes = (tempHours * 60) + tempMinutes;
    if (isEditingTime) {
      setEditingTask({ ...editingTask, estimatedTime: totalMinutes });
    } else {
      setNewTask({ ...newTask, estimatedHours: tempHours, estimatedMinutes: tempMinutes, estimatedTime: totalMinutes });
    }
    setShowTimeModal(false);
  };

  const formatEstimatedTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const addTask = () => {
    if (newTask.title && newTask.deadline) {
      const totalMinutes = (newTask.estimatedHours * 60) + newTask.estimatedMinutes;
      setTasks([...tasks, { 
        ...newTask,
        estimatedTime: totalMinutes,
        deadline: formatDateTimeForDisplay(newTask.deadline),
        id: Date.now(), 
        completed: false, 
        createdAt: new Date(), 
        completedAt: null 
      }]);
      setNewTask({ 
        title: '', 
        deadline: new Date(), 
        priority: 'medium', 
        subject: 'general', 
        notes: '', 
        type: 'assignment', 
        estimatedTime: 0,
        estimatedHours: 0,
        estimatedMinutes: 0,
        tags: [] 
      });
      setShowAddTask(false);
    } else {
      Alert.alert('Missing Fields', 'Please fill in task title and deadline');
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task => task.id === id ? { 
      ...task, 
      completed: !task.completed,
      completedAt: !task.completed ? new Date() : null 
    } : task));
  };

  const deleteTask = (id) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: () => {
            setTasks(tasks.filter(task => task.id !== id));
          }
        }
      ]
    );
  };

  const updateTask = () => {
    if (editingTask && editingTask.title && editingTask.deadline) {
      const updatedTask = {
        ...editingTask,
        deadline: typeof editingTask.deadline === 'string' ? editingTask.deadline : formatDateTimeForDisplay(editingTask.deadline)
      };
      setTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
      setEditingTask(null);
    } else {
      Alert.alert('Missing Fields', 'Please fill in task title and deadline');
    }
  };

  const duplicateTask = (task) => {
    const newTaskDup = {
      ...task,
      id: Date.now(),
      title: `${task.title} (Copy)`,
      completed: false,
      createdAt: new Date(),
      completedAt: null
    };
    setTasks([...tasks, newTaskDup]);
  };

  const startPomodoroWithTask = (task) => {
    if (!task.estimatedTime || task.estimatedTime === 0) {
      Alert.alert('No Time Estimate', 'This task has no estimated time. Please add an estimated time first.');
      return;
    }
    
    Alert.alert(
      'Start Pomodoro Timer',
      `Start working on "${task.title}"?\nEstimated time: ${formatEstimatedTime(task.estimatedTime)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Start', 
          onPress: () => {
            navigation.navigate('Study', { task });
          }
        }
      ]
    );
  };

  const bulkDeleteCompleted = () => {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      Alert.alert('No Completed Tasks', 'There are no completed tasks to delete');
      return;
    }
    
    Alert.alert(
      'Delete Completed Tasks',
      `Delete all ${completedCount} completed task(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete All', 
          style: 'destructive', 
          onPress: () => setTasks(tasks.filter(task => !task.completed))
        }
      ]
    );
  };

  const getFilteredTasks = () => {
    let filtered = [...tasks];
    
    if (taskFilter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    } else if (taskFilter === 'pending') {
      filtered = filtered.filter(t => !t.completed);
    } else if (taskFilter === 'high') {
      filtered = filtered.filter(t => t.priority === 'high' && !t.completed);
    } else if (taskFilter === 'overdue') {
      filtered = filtered.filter(t => !t.completed && new Date(t.deadline) < new Date());
    } else if (taskFilter === 'today') {
      const today = new Date().toDateString();
      filtered = filtered.filter(t => new Date(t.deadline).toDateString() === today);
    } else if (taskFilter === 'week') {
      const oneWeek = new Date();
      oneWeek.setDate(oneWeek.getDate() + 7);
      filtered = filtered.filter(t => new Date(t.deadline) <= oneWeek && !t.completed);
    }
    
    if (selectedSubject !== 'all') {
      filtered = filtered.filter(t => t.subject.toLowerCase() === selectedSubject.toLowerCase());
    }
    
    if (searchQuery) {
      filtered = filtered.filter(t => 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        t.subject.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Sorting
    if (sortBy === 'deadline') {
      filtered.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return new Date(a.deadline) - new Date(b.deadline);
      });
    } else if (sortBy === 'priority') {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      filtered.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });
    } else if (sortBy === 'subject') {
      filtered.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.subject.localeCompare(b.subject);
      });
    } else if (sortBy === 'created') {
      filtered.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }
    
    return filtered;
  };

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter(t => !t.completed && new Date(t.deadline) < new Date()).length;
    const dueToday = tasks.filter(t => {
      const today = new Date().toDateString();
      return new Date(t.deadline).toDateString() === today && !t.completed;
    }).length;
    const highPriority = tasks.filter(t => t.priority === 'high' && !t.completed).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    // Calculate total estimated time
    const totalEstimatedTime = tasks
      .filter(t => !t.completed && t.estimatedTime)
      .reduce((sum, t) => sum + parseFloat(t.estimatedTime || 0), 0);
    
    return { total, completed, pending, overdue, dueToday, highPriority, completionRate, totalEstimatedTime };
  };

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date();
  };

  const getDaysUntil = (deadline) => {
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return `${Math.abs(days)}d overdue`;
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return `${days}d left`;
  };

  const stats = getTaskStats();
  const filteredTasks = getFilteredTasks();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: darkMode ? '#1a1a2e' : '#f5f7fa',
    },
    scrollView: {
      padding: 16,
      paddingBottom: 100,
    },
    card: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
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
      marginBottom: 16,
      flexWrap: 'wrap',
      gap: 10,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
    },
    headerButtons: {
      flexDirection: 'row',
      gap: 8,
      flexWrap: 'wrap',
    },
    iconButton: {
      backgroundColor: '#667eea',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      minWidth: 80,
    },
    iconButtonSecondary: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
    },
    iconButtonDanger: {
      backgroundColor: '#ef4444',
    },
    iconButtonText: {
      color: '#ffffff',
      marginLeft: 5,
      fontWeight: '600',
      fontSize: 13,
    },
    iconButtonTextDark: {
      color: darkMode ? '#ffffff' : '#333',
    },
    statsCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 12,
      marginBottom: 12,
    },
    statsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 10,
    },
    statItem: {
      flex: 1,
      minWidth: 90,
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      padding: 10,
      borderRadius: 8,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: darkMode ? '#667eea' : '#e5e7eb',
    },
    statValue: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#667eea',
    },
    statLabel: {
      fontSize: 10,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      marginTop: 4,
      textAlign: 'center',
    },
    completionBar: {
      height: 8,
      backgroundColor: darkMode ? '#0f3460' : '#e5e7eb',
      borderRadius: 4,
      overflow: 'hidden',
      marginTop: 10,
    },
    completionFill: {
      height: '100%',
      backgroundColor: '#667eea',
    },
    completionText: {
      fontSize: 11,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      textAlign: 'center',
      marginTop: 5,
    },
    searchInput: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 12,
      color: darkMode ? '#ffffff' : '#333',
      borderWidth: 1,
      borderColor: darkMode ? '#0f3460' : '#d1d5db',
      fontSize: 14,
    },
    filterContainer: {
      flexDirection: 'row',
      marginBottom: 12,
      gap: 8,
      flexWrap: 'wrap',
    },
    filterButton: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: darkMode ? '#0f3460' : '#f3f4f6',
    },
    filterButtonActive: {
      backgroundColor: '#667eea',
    },
    filterButtonText: {
      color: darkMode ? '#8b9dc3' : '#6b7280',
      fontWeight: '600',
      fontSize: 12,
    },
    filterButtonTextActive: {
      color: '#ffffff',
    },
    sortContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      flexWrap: 'wrap',
      gap: 8,
    },
    sortLabel: {
      color: darkMode ? '#8b9dc3' : '#6b7280',
      fontSize: 12,
      fontWeight: '600',
    },
    sortButton: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 6,
      backgroundColor: darkMode ? '#0f3460' : '#f3f4f6',
      borderWidth: 1,
      borderColor: darkMode ? '#0f3460' : '#d1d5db',
    },
    sortButtonActive: {
      backgroundColor: '#667eea',
      borderColor: '#667eea',
    },
    sortButtonText: {
      fontSize: 11,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      fontWeight: '600',
    },
    sortButtonTextActive: {
      color: '#ffffff',
    },
    subjectFilterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      gap: 8,
    },
    subjectFilterLabel: {
      color: darkMode ? '#8b9dc3' : '#6b7280',
      fontSize: 12,
      fontWeight: '600',
    },
    pickerContainer: {
      flex: 1,
      backgroundColor: darkMode ? '#0f3460' : '#f3f4f6',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: darkMode ? '#667eea' : '#d1d5db',
      overflow: 'hidden',
    },
    picker: {
      color: darkMode ? '#ffffff' : '#333',
      height: 40,
    },
    taskItem: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 12,
      marginBottom: 10,
      borderLeftWidth: 4,
    },
    taskItemOverdue: {
      borderLeftColor: '#ef4444',
    },
    taskItemCompleted: {
      opacity: 0.6,
    },
    taskRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    taskContent: {
      flex: 1,
      marginLeft: 10,
      marginRight: 10,
    },
    taskTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#1f2937',
      marginBottom: 4,
    },
    taskTitleCompleted: {
      textDecorationLine: 'line-through',
      color: darkMode ? '#8b9dc3' : '#9ca3af',
    },
    taskMeta: {
      fontSize: 11,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      marginTop: 4,
    },
    taskMetaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 8,
    },
    taskBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 4,
      fontSize: 10,
      fontWeight: '600',
    },
    taskActions: {
      flexDirection: 'column',
      gap: 8,
    },
    emptyText: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#999',
      textAlign: 'center',
      paddingVertical: 20,
    },
    formSection: {
      marginBottom: 12,
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      padding: 12,
      borderRadius: 8,
    },
    formInput: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 10,
      color: darkMode ? '#ffffff' : '#333',
      borderWidth: 1,
      borderColor: darkMode ? '#667eea' : '#d1d5db',
      fontSize: 14,
    },
    formLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 6,
    },
    dateTimeButton: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: darkMode ? '#667eea' : '#d1d5db',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    dateTimeButtonText: {
      color: darkMode ? '#ffffff' : '#333',
      fontSize: 14,
    },
    typeButtonsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginBottom: 10,
    },
    typeButton: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 6,
      borderWidth: 1,
      minWidth: 80,
      alignItems: 'center',
    },
    priorityButtonsContainer: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 10,
    },
    priorityButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 8,
      borderWidth: 2,
      alignItems: 'center',
    },
    buttonGroup: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 10,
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
      fontSize: 14,
    },
    buttonPrimaryText: {
      color: '#ffffff',
    },
    buttonSecondaryText: {
      color: darkMode ? '#ffffff' : '#4b5563',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 12,
      padding: 20,
      width: '80%',
      maxWidth: 300,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 20,
      textAlign: 'center',
    },
    timePickerRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      marginBottom: 20,
    },
    timePickerColumn: {
      alignItems: 'center',
    },
    timePickerLabel: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#666',
      marginBottom: 8,
    },
    timePickerInput: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      width: 80,
      textAlign: 'center',
      color: darkMode ? '#ffffff' : '#333',
      borderWidth: 1,
      borderColor: darkMode ? '#667eea' : '#d1d5db',
      fontSize: 24,
      fontWeight: 'bold',
    },
    timePickerButtons: {
      flexDirection: 'column',
      gap: 8,
    },
    timePickerButton: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
      borderRadius: 8,
      padding: 8,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>My Tasks</Text>
            <View style={styles.headerButtons}>
              <TouchableOpacity 
                style={[styles.iconButton, styles.iconButtonSecondary]} 
                onPress={() => setShowStats(!showStats)}
              >
                <Ionicons name="stats-chart" size={18} color={darkMode ? '#ffffff' : '#333'} />
                <Text style={[styles.iconButtonText, styles.iconButtonTextDark]}>Stats</Text>
              </TouchableOpacity>
              {stats.completed > 0 && (
                <TouchableOpacity 
                  style={[styles.iconButton, styles.iconButtonDanger]} 
                  onPress={bulkDeleteCompleted}
                >
                  <Ionicons name="trash" size={18} color="#ffffff" />
                  <Text style={styles.iconButtonText}>Clear</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity 
                style={styles.iconButton} 
                onPress={() => setShowAddTask(!showAddTask)}
              >
                <Ionicons name="add" size={18} color="#ffffff" />
                <Text style={styles.iconButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          {showStats && (
            <View style={styles.statsCard}>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stats.total}</Text>
                  <Text style={styles.statLabel}>Total</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#10b981' }]}>{stats.completed}</Text>
                  <Text style={styles.statLabel}>Done</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#f59e0b' }]}>{stats.pending}</Text>
                  <Text style={styles.statLabel}>Pending</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#ef4444' }]}>{stats.overdue}</Text>
                  <Text style={styles.statLabel}>Overdue</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#8b5cf6' }]}>{stats.dueToday}</Text>
                  <Text style={styles.statLabel}>Today</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#ec4899' }]}>{stats.highPriority}</Text>
                  <Text style={styles.statLabel}>High</Text>
                </View>
              </View>
              {stats.totalEstimatedTime > 0 && (
                <Text style={styles.completionText}>
                  ⏱️ {formatEstimatedTime(stats.totalEstimatedTime)} of work remaining
                </Text>
              )}
              <View style={styles.completionBar}>
                <View style={[styles.completionFill, { width: `${stats.completionRate}%` }]} />
              </View>
              <Text style={styles.completionText}>
                Completion Rate: {stats.completionRate}%
              </Text>
            </View>
          )}

          <TextInput
            placeholder="Search tasks..."
            placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />

          <View style={styles.filterContainer}>
            {['all', 'pending', 'completed', 'today', 'week', 'overdue', 'high'].map(filter => (
              <TouchableOpacity
                key={filter}
                style={[styles.filterButton, taskFilter === filter && styles.filterButtonActive]}
                onPress={() => setTaskFilter(filter)}
              >
                <Text style={[styles.filterButtonText, taskFilter === filter && styles.filterButtonTextActive]}>
                  {filter === 'week' ? 'This Week' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.sortContainer}>
            <Text style={styles.sortLabel}>Sort:</Text>
            {['deadline', 'priority', 'subject', 'created'].map(sort => (
              <TouchableOpacity
                key={sort}
                style={[styles.sortButton, sortBy === sort && styles.sortButtonActive]}
                onPress={() => setSortBy(sort)}
              >
                <Text style={[styles.sortButtonText, sortBy === sort && styles.sortButtonTextActive]}>
                  {sort.charAt(0).toUpperCase() + sort.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.subjectFilterRow}>
            <Ionicons name="funnel" size={16} color={darkMode ? '#8b9dc3' : '#666'} />
            <Text style={styles.subjectFilterLabel}>Subject:</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedSubject}
                onValueChange={(value) => setSelectedSubject(value)}
                style={styles.picker}
                dropdownIconColor={darkMode ? '#ffffff' : '#333'}
              >
                <Picker.Item label="All Subjects" value="all" />
                {subjectNames.map((subject, index) => (
                  <Picker.Item key={index} label={subject} value={subject} />
                ))}
              </Picker>
            </View>
          </View>

          {showAddTask && (
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Task Title *</Text>
              <TextInput
                placeholder="Enter task title"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newTask.title}
                onChangeText={(text) => setNewTask({ ...newTask, title: text })}
                style={styles.formInput}
              />
              
              <Text style={styles.formLabel}>Deadline *</Text>
              <TouchableOpacity 
                style={styles.dateTimeButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateTimeButtonText}>
                  📅 {newTask.deadline.toLocaleDateString()}
                </Text>
                <Ionicons name="calendar" size={20} color={darkMode ? '#667eea' : '#666'} />
              </TouchableOpacity>

              <Text style={styles.formLabel}>Time *</Text>
              <TouchableOpacity 
                style={styles.dateTimeButton}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={styles.dateTimeButtonText}>
                  🕐 {newTask.deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Ionicons name="time" size={20} color={darkMode ? '#667eea' : '#666'} />
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={newTask.deadline}
                  mode="date"
                  display="default"
                  onChange={onDateChange}
                  minimumDate={new Date()}
                />
              )}

              {showTimePicker && (
                <DateTimePicker
                  value={newTask.deadline}
                  mode="time"
                  display="default"
                  onChange={onTimeChange}
                />
              )}
              
              <Text style={styles.formLabel}>Task Type</Text>
              <View style={styles.typeButtonsContainer}>
                {['assignment', 'exam', 'project', 'reading', 'other'].map(type => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setNewTask({ ...newTask, type })}
                    style={[
                      styles.typeButton,
                      {
                        backgroundColor: newTask.type === type ? '#667eea' : (darkMode ? '#0f3460' : '#ffffff'),
                        borderColor: newTask.type === type ? '#667eea' : (darkMode ? '#667eea' : '#d1d5db'),
                      }
                    ]}
                  >
                    <Text style={{fontSize: 11, fontWeight: '600', color: newTask.type === type ? '#ffffff' : (darkMode ? '#ffffff' : '#333')}}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formLabel}>Subject</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={newTask.subject}
                  onValueChange={(value) => setNewTask({ ...newTask, subject: value })}
                  style={styles.picker}
                  dropdownIconColor={darkMode ? '#ffffff' : '#333'}
                >
                  {subjectNames.map((subject, index) => (
                    <Picker.Item key={index} label={subject} value={subject.toLowerCase()} />
                  ))}
                </Picker>
              </View>

              <Text style={styles.formLabel}>Estimated Time</Text>
              <TouchableOpacity 
                style={styles.dateTimeButton}
                onPress={() => handleTimeModalOpen(false)}
              >
                <Text style={styles.dateTimeButtonText}>
                  ⏱️ {newTask.estimatedHours}h {newTask.estimatedMinutes}m
                </Text>
                <Ionicons name="timer" size={20} color={darkMode ? '#667eea' : '#666'} />
              </TouchableOpacity>
              
              <Text style={styles.formLabel}>Notes</Text>
              <TextInput
                placeholder="Add any additional notes..."
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newTask.notes}
                onChangeText={(text) => setNewTask({ ...newTask, notes: text })}
                style={[styles.formInput, { minHeight: 70 }]}
                multiline
              />
              
              <Text style={styles.formLabel}>Priority</Text>
              <View style={styles.priorityButtonsContainer}>
                {['low', 'medium', 'high'].map(priority => (
                  <TouchableOpacity
                    key={priority}
                    onPress={() => setNewTask({ ...newTask, priority })}
                    style={[
                      styles.priorityButton,
                      {
                        backgroundColor: newTask.priority === priority 
                          ? (priority === 'high' ? '#fee2e2' : priority === 'medium' ? '#fef3c7' : '#d1fae5')
                          : (darkMode ? '#0f3460' : '#f3f4f6'),
                        borderColor: newTask.priority === priority ? '#667eea' : 'transparent'
                      }
                    ]}
                  >
                    <Text style={{textAlign: 'center', fontWeight: '600', fontSize: 13, color: darkMode ? '#ffffff' : '#333'}}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={addTask}>
                  <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Add Task</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setShowAddTask(false)}>
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {editingTask && (
            <View style={styles.formSection}>
              <Text style={{fontSize: 14, fontWeight: '600', color: darkMode ? '#ffffff' : '#333', marginBottom: 12}}>Edit Task</Text>
              
              <Text style={styles.formLabel}>Task Title</Text>
              <TextInput
                value={editingTask.title}
                onChangeText={(text) => setEditingTask({ ...editingTask, title: text })}
                style={styles.formInput}
              />
              
              <Text style={styles.formLabel}>Deadline</Text>
              <TouchableOpacity 
                style={styles.dateTimeButton}
                onPress={() => {
                  setIsEditingTime(true);
                  setShowDatePicker(true);
                }}
              >
                <Text style={styles.dateTimeButtonText}>
                  📅 {typeof editingTask.deadline === 'string' 
                    ? new Date(editingTask.deadline).toLocaleDateString() 
                    : editingTask.deadline.toLocaleDateString()}
                </Text>
                <Ionicons name="calendar" size={20} color={darkMode ? '#667eea' : '#666'} />
              </TouchableOpacity>

              <Text style={styles.formLabel}>Time</Text>
              <TouchableOpacity 
                style={styles.dateTimeButton}
                onPress={() => {
                  setIsEditingTime(true);
                  setShowTimePicker(true);
                }}
              >
                <Text style={styles.dateTimeButtonText}>
                  🕐 {typeof editingTask.deadline === 'string' 
                    ? new Date(editingTask.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : editingTask.deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Ionicons name="time" size={20} color={darkMode ? '#667eea' : '#666'} />
              </TouchableOpacity>
              
              <Text style={styles.formLabel}>Task Type</Text>
              <View style={styles.typeButtonsContainer}>
                {['assignment', 'exam', 'project', 'reading', 'other'].map(type => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setEditingTask({ ...editingTask, type })}
                    style={[
                      styles.typeButton,
                      {
                        backgroundColor: editingTask.type === type ? '#667eea' : (darkMode ? '#0f3460' : '#ffffff'),
                        borderColor: editingTask.type === type ? '#667eea' : (darkMode ? '#667eea' : '#d1d5db'),
                      }
                    ]}
                  >
                    <Text style={{fontSize: 11, fontWeight: '600', color: editingTask.type === type ? '#ffffff' : (darkMode ? '#ffffff' : '#333')}}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formLabel}>Subject</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={editingTask.subject}
                  onValueChange={(value) => setEditingTask({ ...editingTask, subject: value })}
                  style={styles.picker}
                  dropdownIconColor={darkMode ? '#ffffff' : '#333'}
                >
                  {subjectNames.map((subject, index) => (
                    <Picker.Item key={index} label={subject} value={subject.toLowerCase()} />
                  ))}
                </Picker>
              </View>
              
              <Text style={styles.formLabel}>Estimated Time</Text>
              <TouchableOpacity 
                style={styles.dateTimeButton}
                onPress={() => handleTimeModalOpen(true)}
              >
                <Text style={styles.dateTimeButtonText}>
                  ⏱️ {formatEstimatedTime(editingTask.estimatedTime || 0)}
                </Text>
                <Ionicons name="timer" size={20} color={darkMode ? '#667eea' : '#666'} />
              </TouchableOpacity>
              
              <Text style={styles.formLabel}>Notes</Text>
              <TextInput
                value={editingTask.notes || ''}
                onChangeText={(text) => setEditingTask({ ...editingTask, notes: text })}
                style={[styles.formInput, { minHeight: 70 }]}
                multiline
              />
              
              <Text style={styles.formLabel}>Priority</Text>
              <View style={styles.priorityButtonsContainer}>
                {['low', 'medium', 'high'].map(priority => (
                  <TouchableOpacity
                    key={priority}
                    onPress={() => setEditingTask({ ...editingTask, priority })}
                    style={[
                      styles.priorityButton,
                      {
                        backgroundColor: editingTask.priority === priority 
                          ? (priority === 'high' ? '#fee2e2' : priority === 'medium' ? '#fef3c7' : '#d1fae5')
                          : (darkMode ? '#0f3460' : '#f3f4f6'),
                        borderColor: editingTask.priority === priority ? '#667eea' : 'transparent'
                      }
                    ]}
                  >
                    <Text style={{textAlign: 'center', fontWeight: '600', fontSize: 13, color: darkMode ? '#ffffff' : '#333'}}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={updateTask}>
                  <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Save Changes</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setEditingTask(null)}>
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {filteredTasks.length === 0 ? (
            <Text style={styles.emptyText}>No tasks found</Text>
          ) : (
            filteredTasks.map(task => {
              const subjectColor = getSubjectColor(task.subject);
              return (
                <View
                  key={task.id}
                  style={[
                    styles.taskItem, 
                    { borderLeftColor: subjectColor },
                    task.completed && styles.taskItemCompleted,
                    !task.completed && isOverdue(task.deadline) && styles.taskItemOverdue
                  ]}
                >
                  <View style={styles.taskRow}>
                    <TouchableOpacity onPress={() => toggleTask(task.id)}>
                      <Ionicons
                        name={task.completed ? 'checkmark-circle' : 'radio-button-off'}
                        size={24}
                        color={task.completed ? '#10b981' : (isOverdue(task.deadline) ? '#ef4444' : subjectColor)}
                      />
                    </TouchableOpacity>
                    <View style={styles.taskContent}>
                      <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                        {task.title}
                      </Text>
                      {task.notes && <Text style={styles.taskMeta}>📝 {task.notes}</Text>}
                      <View style={styles.taskMetaRow}>
                        <Text style={[styles.taskBadge, {
                          backgroundColor: task.priority === 'high' ? '#fee2e2' : 
                                         task.priority === 'medium' ? '#fef3c7' : '#d1fae5',
                          color: task.priority === 'high' ? '#991b1b' : 
                                 task.priority === 'medium' ? '#92400e' : '#065f46'
                        }]}>
                          {task.priority}
                        </Text>
                        <Text style={[styles.taskBadge, {backgroundColor: '#dbeafe', color: '#1e40af'}]}>
                          {task.subject}
                        </Text>
                        {task.type && (
                          <Text style={[styles.taskBadge, {backgroundColor: '#e0e7ff', color: '#3730a3'}]}>
                            {task.type}
                          </Text>
                        )}
                        {task.estimatedTime > 0 && (
                          <Text style={[styles.taskBadge, {backgroundColor: '#fce7f3', color: '#831843'}]}>
                            ⏱️ {formatEstimatedTime(task.estimatedTime)}
                          </Text>
                        )}
                        <Text style={[styles.taskMeta, {
                          color: !task.completed && isOverdue(task.deadline) ? '#ef4444' : (darkMode ? '#8b9dc3' : '#6b7280')
                        }]}>
                          📅 {typeof task.deadline === 'string' ? task.deadline : formatDateTimeForDisplay(task.deadline)}
                        </Text>
                        <Text style={[styles.taskMeta, {
                          color: !task.completed && isOverdue(task.deadline) ? '#ef4444' : '#667eea',
                          fontWeight: '600'
                        }]}>
                          {getDaysUntil(task.deadline)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.taskActions}>
                      {!task.completed && task.estimatedTime > 0 && (
                        <TouchableOpacity onPress={() => startPomodoroWithTask(task)}>
                          <Ionicons name="timer" size={18} color="#f59e0b" />
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity onPress={() => duplicateTask(task)}>
                        <Ionicons name="copy" size={18} color="#8b5cf6" />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setEditingTask(task)}>
                        <Ionicons name="create" size={18} color="#667eea" />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => deleteTask(task.id)}>
                        <Ionicons name="trash" size={18} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Time Picker Modal */}
      <Modal
        visible={showTimeModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowTimeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set Estimated Time</Text>
            <View style={styles.timePickerRow}>
              <View style={styles.timePickerColumn}>
                <Text style={styles.timePickerLabel}>Hours</Text>
                <View style={styles.timePickerButtons}>
                  <TouchableOpacity 
                    style={styles.timePickerButton}
                    onPress={() => setTempHours(Math.min(tempHours + 1, 99))}
                  >
                    <Ionicons name="chevron-up" size={20} color={darkMode ? '#ffffff' : '#333'} />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.timePickerInput}
                    value={String(tempHours)}
                    onChangeText={(text) => {
                      const num = parseInt(text) || 0;
                      setTempHours(Math.min(Math.max(num, 0), 99));
                    }}
                    keyboardType="numeric"
                    maxLength={2}
                  />
                  <TouchableOpacity 
                    style={styles.timePickerButton}
                    onPress={() => setTempHours(Math.max(tempHours - 1, 0))}
                  >
                    <Ionicons name="chevron-down" size={20} color={darkMode ? '#ffffff' : '#333'} />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={[styles.modalTitle, { marginBottom: 0 }]}>:</Text>
              <View style={styles.timePickerColumn}>
                <Text style={styles.timePickerLabel}>Minutes</Text>
                <View style={styles.timePickerButtons}>
                  <TouchableOpacity 
                    style={styles.timePickerButton}
                    onPress={() => setTempMinutes(Math.min(tempMinutes + 5, 55))}
                  >
                    <Ionicons name="chevron-up" size={20} color={darkMode ? '#ffffff' : '#333'} />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.timePickerInput}
                    value={String(tempMinutes)}
                    onChangeText={(text) => {
                      const num = parseInt(text) || 0;
                      setTempMinutes(Math.min(Math.max(num, 0), 59));
                    }}
                    keyboardType="numeric"
                    maxLength={2}
                  />
                  <TouchableOpacity 
                    style={styles.timePickerButton}
                    onPress={() => setTempMinutes(Math.max(tempMinutes - 5, 0))}
                  >
                    <Ionicons name="chevron-down" size={20} color={darkMode ? '#ffffff' : '#333'} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            <View style={styles.buttonGroup}>
              <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={handleTimeModalSave}>
                <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Set Time</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setShowTimeModal(false)}>
                <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  ); 
}
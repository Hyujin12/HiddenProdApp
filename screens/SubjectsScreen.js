import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function SubjectsScreen() {
  const { subjects, setSubjects, tasks, setTasks, darkMode } = useAppState();
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [newSubject, setNewSubject] = useState({ 
    name: '', 
    color: '#667eea', 
    teacher: '', 
    room: '', 
    schedule: '',
    credits: '',
    notes: ''
  });
  const [expandedSubject, setExpandedSubject] = useState(null);
  const [showStats, setShowStats] = useState(false);

  const subjectColors = [
    '#667eea', '#f59e0b', '#10b981', '#ef4444', 
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
  ];

  const addSubject = () => {
    if (newSubject.name.trim() && !subjects.find(s => s.name?.toLowerCase() === newSubject.name.toLowerCase() || s === newSubject.name)) {
      const subjectToAdd = typeof subjects[0] === 'string' 
        ? newSubject.name.trim()
        : { ...newSubject, name: newSubject.name.trim(), id: Date.now() };
      
      setSubjects([...subjects, subjectToAdd]);
      setNewSubject({ name: '', color: '#667eea', teacher: '', room: '', schedule: '', credits: '', notes: '' });
      setShowAddSubject(false);
    }
  };

  const updateSubject = () => {
    if (editingSubject) {
      setSubjects(subjects.map(s => 
        (s.id === editingSubject.id || s === editingSubject.originalName) 
          ? editingSubject 
          : s
      ));
      
      // Update all tasks with the old subject name to the new one
      if (editingSubject.originalName && editingSubject.name !== editingSubject.originalName) {
        setTasks(tasks.map(task => 
          task.subject === editingSubject.originalName.toLowerCase() 
            ? { ...task, subject: editingSubject.name.toLowerCase() }
            : task
        ));
      }
      
      setEditingSubject(null);
    }
  };

  const deleteSubject = (subject) => {
    const subjectName = typeof subject === 'string' ? subject : subject.name;
    
    if (subjectName === 'General') return;
    
    const taskCount = tasks.filter(t => t.subject === subjectName.toLowerCase()).length;
    
    Alert.alert(
      'Delete Subject',
      taskCount > 0 
        ? `This will also delete ${taskCount} task(s) associated with this subject. Continue?`
        : 'Are you sure you want to delete this subject?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: () => {
            setSubjects(subjects.filter(s => {
              const name = typeof s === 'string' ? s : s.name;
              return name !== subjectName;
            }));
            setTasks(tasks.filter(t => t.subject !== subjectName.toLowerCase()));
          }
        }
      ]
    );
  };

  const getTasksBySubject = () => {
    const taskData = {};
    subjects.forEach(subject => {
      const subjectName = typeof subject === 'string' ? subject : subject.name;
      const subjectTasks = tasks.filter(t => t.subject === subjectName.toLowerCase());
      const completed = subjectTasks.filter(t => t.completed).length;
      const pending = subjectTasks.filter(t => !t.completed).length;
      const overdue = subjectTasks.filter(t => !t.completed && new Date(t.deadline) < new Date()).length;
      const highPriority = subjectTasks.filter(t => t.priority === 'high' && !t.completed).length;
      
      taskData[subjectName] = {
        total: subjectTasks.length,
        completed,
        pending,
        overdue,
        highPriority,
        completionRate: subjectTasks.length > 0 ? Math.round((completed / subjectTasks.length) * 100) : 0
      };
    });
    return taskData;
  };

  const getOverallStats = () => {
    const taskData = getTasksBySubject();
    const totalSubjects = subjects.length;
    const activeSubjects = Object.values(taskData).filter(data => data.total > 0).length;
    const totalTasks = Object.values(taskData).reduce((sum, data) => sum + data.total, 0);
    const totalCompleted = Object.values(taskData).reduce((sum, data) => sum + data.completed, 0);
    const overallCompletion = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;
    
    return { totalSubjects, activeSubjects, totalTasks, totalCompleted, overallCompletion };
  };

  const getMostProductiveSubject = () => {
    const taskData = getTasksBySubject();
    let maxCompletion = 0;
    let mostProductive = null;
    
    Object.entries(taskData).forEach(([subject, data]) => {
      if (data.total >= 3 && data.completionRate > maxCompletion) {
        maxCompletion = data.completionRate;
        mostProductive = subject;
      }
    });
    
    return mostProductive;
  };

  const taskData = getTasksBySubject();
  const overallStats = getOverallStats();
  const mostProductive = getMostProductiveSubject();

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
    headerButtons: {
      flexDirection: 'row',
      gap: 10,
    },
    addButton: {
      backgroundColor: '#667eea',
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
    },
    statsButton: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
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
    statsButtonText: {
      color: darkMode ? '#ffffff' : '#333',
      marginLeft: 5,
      fontWeight: '600',
    },
    statsCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 15,
      marginBottom: 15,
    },
    statsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 10,
    },
    statItem: {
      flex: 1,
      minWidth: '30%',
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: darkMode ? '#667eea' : '#e5e7eb',
    },
    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#667eea',
    },
    statLabel: {
      fontSize: 11,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      marginTop: 4,
      textAlign: 'center',
    },
    productiveSubject: {
      backgroundColor: darkMode ? '#0f3460' : '#ecfdf5',
      padding: 12,
      borderRadius: 8,
      marginTop: 10,
      borderLeftWidth: 4,
      borderLeftColor: '#10b981',
    },
    productiveText: {
      fontSize: 13,
      color: darkMode ? '#ffffff' : '#065f46',
      fontWeight: '600',
    },
    subjectList: {
      gap: 12,
    },
    subjectCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 15,
      borderLeftWidth: 4,
    },
    subjectHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 10,
    },
    subjectInfo: {
      flex: 1,
    },
    subjectTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 4,
    },
    subjectMeta: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      marginTop: 2,
    },
    subjectActions: {
      flexDirection: 'row',
      gap: 10,
    },
    statsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 10,
    },
    statBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 6,
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
    },
    statBadgeText: {
      fontSize: 12,
      fontWeight: '600',
    },
    progressBar: {
      height: 6,
      backgroundColor: darkMode ? '#0f3460' : '#e5e7eb',
      borderRadius: 3,
      overflow: 'hidden',
      marginTop: 10,
    },
    progressFill: {
      height: '100%',
      borderRadius: 3,
    },
    expandedContent: {
      marginTop: 15,
      paddingTop: 15,
      borderTopWidth: 1,
      borderTopColor: darkMode ? '#0f3460' : '#e5e7eb',
    },
    expandedRow: {
      flexDirection: 'row',
      marginBottom: 8,
      alignItems: 'center',
    },
    expandedLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: darkMode ? '#8b9dc3' : '#6b7280',
      width: 80,
    },
    expandedValue: {
      fontSize: 13,
      color: darkMode ? '#ffffff' : '#333',
      flex: 1,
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
    formLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 6,
    },
    colorPicker: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 12,
    },
    colorOption: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    colorOptionSelected: {
      borderColor: darkMode ? '#ffffff' : '#333',
      borderWidth: 3,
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
      paddingVertical: 20,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>My Subjects</Text>
            <View style={styles.headerButtons}>
              <TouchableOpacity style={styles.statsButton} onPress={() => setShowStats(!showStats)}>
                <Ionicons name="stats-chart" size={20} color={darkMode ? '#ffffff' : '#333'} />
                <Text style={styles.statsButtonText}>Stats</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addButton} onPress={() => setShowAddSubject(!showAddSubject)}>
                <Ionicons name="add" size={20} color="#ffffff" />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          {showStats && (
            <View style={styles.statsCard}>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{overallStats.totalSubjects}</Text>
                  <Text style={styles.statLabel}>Total Subjects</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#10b981' }]}>{overallStats.activeSubjects}</Text>
                  <Text style={styles.statLabel}>Active</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#f59e0b' }]}>{overallStats.totalTasks}</Text>
                  <Text style={styles.statLabel}>Total Tasks</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#8b5cf6' }]}>{overallStats.totalCompleted}</Text>
                  <Text style={styles.statLabel}>Completed</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#667eea' }]}>{overallStats.overallCompletion}%</Text>
                  <Text style={styles.statLabel}>Completion</Text>
                </View>
              </View>
              {mostProductive && (
                <View style={styles.productiveSubject}>
                  <Text style={styles.productiveText}>
                    🏆 Most Productive: {mostProductive}
                  </Text>
                </View>
              )}
            </View>
          )}

          {showAddSubject && (
            <View style={{ marginBottom: 15 }}>
              <Text style={styles.formLabel}>Subject Name *</Text>
              <TextInput
                placeholder="e.g., Mathematics"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newSubject.name}
                onChangeText={(text) => setNewSubject({ ...newSubject, name: text })}
                style={styles.formInput}
              />
              
              <Text style={styles.formLabel}>Color Theme</Text>
              <View style={styles.colorPicker}>
                {subjectColors.map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      newSubject.color === color && styles.colorOptionSelected
                    ]}
                    onPress={() => setNewSubject({ ...newSubject, color })}
                  >
                    {newSubject.color === color && (
                      <Ionicons name="checkmark" size={20} color="#ffffff" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formLabel}>Teacher/Professor</Text>
              <TextInput
                placeholder="Teacher's name"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newSubject.teacher}
                onChangeText={(text) => setNewSubject({ ...newSubject, teacher: text })}
                style={styles.formInput}
              />

              <Text style={styles.formLabel}>Room/Location</Text>
              <TextInput
                placeholder="e.g., Room 301"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newSubject.room}
                onChangeText={(text) => setNewSubject({ ...newSubject, room: text })}
                style={styles.formInput}
              />

              <Text style={styles.formLabel}>Schedule</Text>
              <TextInput
                placeholder="e.g., Mon/Wed 10:00 AM"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newSubject.schedule}
                onChangeText={(text) => setNewSubject({ ...newSubject, schedule: text })}
                style={styles.formInput}
              />

              <Text style={styles.formLabel}>Credits/Units</Text>
              <TextInput
                placeholder="e.g., 3"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newSubject.credits}
                onChangeText={(text) => setNewSubject({ ...newSubject, credits: text })}
                style={styles.formInput}
                keyboardType="numeric"
              />

              <Text style={styles.formLabel}>Notes</Text>
              <TextInput
                placeholder="Additional information..."
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newSubject.notes}
                onChangeText={(text) => setNewSubject({ ...newSubject, notes: text })}
                style={[styles.formInput, { minHeight: 60 }]}
                multiline
              />

              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={addSubject}>
                  <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Add Subject</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setShowAddSubject(false)}>
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {editingSubject && (
            <View style={{ marginBottom: 15, backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6', padding: 12, borderRadius: 8 }}>
              <Text style={{fontSize: 14, fontWeight: '600', color: darkMode ? '#ffffff' : '#333', marginBottom: 12}}>Edit Subject</Text>
              
              <Text style={styles.formLabel}>Subject Name</Text>
              <TextInput
                value={editingSubject.name}
                onChangeText={(text) => setEditingSubject({ ...editingSubject, name: text })}
                style={styles.formInput}
              />
              
              <Text style={styles.formLabel}>Color Theme</Text>
              <View style={styles.colorPicker}>
                {subjectColors.map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      editingSubject.color === color && styles.colorOptionSelected
                    ]}
                    onPress={() => setEditingSubject({ ...editingSubject, color })}
                  >
                    {editingSubject.color === color && (
                      <Ionicons name="checkmark" size={20} color="#ffffff" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                placeholder="Teacher"
                value={editingSubject.teacher || ''}
                onChangeText={(text) => setEditingSubject({ ...editingSubject, teacher: text })}
                style={styles.formInput}
              />
              <TextInput
                placeholder="Room"
                value={editingSubject.room || ''}
                onChangeText={(text) => setEditingSubject({ ...editingSubject, room: text })}
                style={styles.formInput}
              />
              <TextInput
                placeholder="Schedule"
                value={editingSubject.schedule || ''}
                onChangeText={(text) => setEditingSubject({ ...editingSubject, schedule: text })}
                style={styles.formInput}
              />
              <TextInput
                placeholder="Credits"
                value={editingSubject.credits || ''}
                onChangeText={(text) => setEditingSubject({ ...editingSubject, credits: text })}
                style={styles.formInput}
                keyboardType="numeric"
              />
              <TextInput
                placeholder="Notes"
                value={editingSubject.notes || ''}
                onChangeText={(text) => setEditingSubject({ ...editingSubject, notes: text })}
                style={[styles.formInput, { minHeight: 60 }]}
                multiline
              />

              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={updateSubject}>
                  <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Save Changes</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setEditingSubject(null)}>
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={styles.subjectList}>
            {subjects.length === 0 ? (
              <Text style={styles.emptyText}>No subjects added yet</Text>
            ) : (
              subjects.map((subject, index) => {
                const subjectName = typeof subject === 'string' ? subject : subject.name;
                const subjectColor = typeof subject === 'string' ? '#667eea' : subject.color;
                const data = taskData[subjectName] || { total: 0, completed: 0, pending: 0, overdue: 0, highPriority: 0, completionRate: 0 };
                const isExpanded = expandedSubject === subjectName;

                return (
                  <View key={index} style={[styles.subjectCard, { borderLeftColor: subjectColor }]}>
                    <View style={styles.subjectHeader}>
                      <View style={styles.subjectInfo}>
                        <Text style={styles.subjectTitle}>{subjectName}</Text>
                        {typeof subject === 'object' && subject.teacher && (
                          <Text style={styles.subjectMeta}>👨‍🏫 {subject.teacher}</Text>
                        )}
                        {typeof subject === 'object' && subject.schedule && (
                          <Text style={styles.subjectMeta}>📅 {subject.schedule}</Text>
                        )}
                        {typeof subject === 'object' && subject.room && (
                          <Text style={styles.subjectMeta}>📍 {subject.room}</Text>
                        )}
                      </View>
                      <View style={styles.subjectActions}>
                        <TouchableOpacity onPress={() => setExpandedSubject(isExpanded ? null : subjectName)}>
                          <Ionicons 
                            name={isExpanded ? "chevron-up" : "chevron-down"} 
                            size={20} 
                            color="#667eea" 
                          />
                        </TouchableOpacity>
                        <TouchableOpacity 
                          onPress={() => setEditingSubject({
                            ...(typeof subject === 'object' ? subject : { name: subject, color: '#667eea' }),
                            originalName: subjectName
                          })}
                        >
                          <Ionicons name="create" size={20} color="#667eea" />
                        </TouchableOpacity>
                        {subjectName !== 'General' && (
                          <TouchableOpacity onPress={() => deleteSubject(subject)}>
                            <Ionicons name="trash" size={20} color="#ef4444" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>

                    <View style={styles.statsContainer}>
                      <View style={styles.statBadge}>
                        <Text style={[styles.statBadgeText, { color: '#667eea' }]}>
                          📚 {data.total} tasks
                        </Text>
                      </View>
                      <View style={styles.statBadge}>
                        <Text style={[styles.statBadgeText, { color: '#10b981' }]}>
                          ✓ {data.completed}
                        </Text>
                      </View>
                      <View style={styles.statBadge}>
                        <Text style={[styles.statBadgeText, { color: '#f59e0b' }]}>
                          ⏳ {data.pending}
                        </Text>
                      </View>
                      {data.overdue > 0 && (
                        <View style={styles.statBadge}>
                          <Text style={[styles.statBadgeText, { color: '#ef4444' }]}>
                            ⚠️ {data.overdue} overdue
                          </Text>
                        </View>
                      )}
                      {data.highPriority > 0 && (
                        <View style={styles.statBadge}>
                          <Text style={[styles.statBadgeText, { color: '#ec4899' }]}>
                            🔥 {data.highPriority} high
                          </Text>
                        </View>
                      )}
                    </View>

                    {data.total > 0 && (
                      <>
                        <View style={styles.progressBar}>
                          <View 
                            style={[
                              styles.progressFill, 
                              { 
                                width: `${data.completionRate}%`,
                                backgroundColor: subjectColor 
                              }
                            ]} 
                          />
                        </View>
                        <Text style={[styles.subjectMeta, { marginTop: 5, textAlign: 'right' }]}>
                          {data.completionRate}% complete
                        </Text>
                      </>
                    )}

                    {isExpanded && typeof subject === 'object' && (
                      <View style={styles.expandedContent}>
                        {subject.credits && (
                          <View style={styles.expandedRow}>
                            <Text style={styles.expandedLabel}>Credits:</Text>
                            <Text style={styles.expandedValue}>{subject.credits} units</Text>
                          </View>
                        )}
                        {subject.notes && (
                          <View style={styles.expandedRow}>
                            <Text style={styles.expandedLabel}>Notes:</Text>
                            <Text style={styles.expandedValue}>{subject.notes}</Text>
                          </View>
                        )}
                        <View style={styles.expandedRow}>
                          <Text style={styles.expandedLabel}>Status:</Text>
                          <Text style={styles.expandedValue}>
                            {data.total === 0 ? 'No tasks yet' : 
                             data.completed === data.total ? '🎉 All tasks completed!' :
                             data.overdue > 0 ? `${data.overdue} overdue task(s)` :
                             `${data.pending} pending task(s)`}
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
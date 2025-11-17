import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Modal, Picker, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function NotesScreen() {
  const { notes, setNotes, subjects, darkMode } = useAppState();
  const [showAddNote, setShowAddNote] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [viewingNote, setViewingNote] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    subject: 'general',
    type: 'lecture',
    tags: [],
    color: '#667eea',
    isPinned: false
  });

  // Get subject names
  const subjectNames = subjects.map(s => typeof s === 'string' ? s : s.name);

  const noteTypes = ['lecture', 'reading', 'assignment', 'exam', 'project', 'idea', 'question'];
  const noteColors = ['#667eea', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  const addNote = () => {
    if (newNote.title.trim() && newNote.content.trim()) {
      setNotes([...notes, {
        ...newNote,
        id: Date.now(),
        createdAt: new Date(),
        updatedAt: new Date(),
        wordCount: newNote.content.trim().split(/\s+/).length
      }]);
      setNewNote({
        title: '',
        content: '',
        subject: 'general',
        type: 'lecture',
        tags: [],
        color: '#667eea',
        isPinned: false
      });
      setShowAddNote(false);
    } else {
      Alert.alert('Missing Fields', 'Please fill in title and content');
    }
  };

  const updateNote = () => {
    if (editingNote && editingNote.title.trim() && editingNote.content.trim()) {
      setNotes(notes.map(note => 
        note.id === editingNote.id 
          ? { 
              ...editingNote, 
              updatedAt: new Date(),
              wordCount: editingNote.content.trim().split(/\s+/).length
            } 
          : note
      ));
      setEditingNote(null);
    } else {
      Alert.alert('Missing Fields', 'Please fill in title and content');
    }
  };

  const deleteNote = (id) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => setNotes(notes.filter(note => note.id !== id)) }
      ]
    );
  };

  const duplicateNote = (note) => {
    setNotes([...notes, {
      ...note,
      id: Date.now(),
      title: `${note.title} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date()
    }]);
  };

  const togglePin = (id) => {
    setNotes(notes.map(note => 
      note.id === id ? { ...note, isPinned: !note.isPinned } : note
    ));
  };

  const getFilteredNotes = () => {
    let filtered = [...notes];

    if (filterSubject !== 'all') {
      filtered = filtered.filter(n => n.subject.toLowerCase() === filterSubject.toLowerCase());
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(n => n.type === filterType);
    }

    if (searchQuery) {
      filtered = filtered.filter(n => 
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (n.tags && n.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
      );
    }

    // Sorting
    if (sortBy === 'recent') {
      filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    } else if (sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === 'title') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'subject') {
      filtered.sort((a, b) => a.subject.localeCompare(b.subject));
    }

    // Pinned notes first
    const pinned = filtered.filter(n => n.isPinned);
    const unpinned = filtered.filter(n => !n.isPinned);
    return [...pinned, ...unpinned];
  };

  const getNoteStats = () => {
    const total = notes.length;
    const totalWords = notes.reduce((sum, note) => sum + (note.wordCount || 0), 0);
    const bySubject = {};
    notes.forEach(note => {
      bySubject[note.subject] = (bySubject[note.subject] || 0) + 1;
    });
    const mostActiveSubject = Object.keys(bySubject).length > 0 
      ? Object.keys(bySubject).reduce((a, b) => bySubject[a] > bySubject[b] ? a : b)
      : 'None';

    return { total, totalWords, mostActiveSubject, bySubject };
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const stats = getNoteStats();
  const filteredNotes = getFilteredNotes();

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
    iconButtonText: {
      color: '#ffffff',
      marginLeft: 5,
      fontWeight: '600',
      fontSize: 13,
    },
    iconButtonTextDark: {
      color: darkMode ? '#ffffff' : '#333',
    },
    statsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 16,
    },
    statBox: {
      flex: 1,
      minWidth: 100,
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
    },
    statValue: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#667eea',
    },
    statLabel: {
      fontSize: 11,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      marginTop: 4,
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
    filterRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
      flexWrap: 'wrap',
    },
    filterButton: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 6,
      backgroundColor: darkMode ? '#0f3460' : '#f3f4f6',
    },
    filterButtonActive: {
      backgroundColor: '#667eea',
    },
    filterButtonText: {
      fontSize: 11,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      fontWeight: '600',
    },
    filterButtonTextActive: {
      color: '#ffffff',
    },
    noteCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 12,
      marginBottom: 10,
      borderLeftWidth: 4,
    },
    noteHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    noteTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: darkMode ? '#ffffff' : '#333',
      flex: 1,
      marginRight: 8,
    },
    noteActions: {
      flexDirection: 'row',
      gap: 8,
    },
    notePreview: {
      fontSize: 13,
      color: darkMode ? '#8b9dc3' : '#6b7280',
      marginBottom: 8,
      lineHeight: 18,
    },
    noteMeta: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      alignItems: 'center',
    },
    noteBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 4,
      fontSize: 10,
      fontWeight: '600',
    },
    noteDate: {
      fontSize: 11,
      color: darkMode ? '#8b9dc3' : '#6b7280',
    },
    emptyText: {
      fontSize: 14,
      color: darkMode ? '#8b9dc3' : '#999',
      textAlign: 'center',
      paddingVertical: 20,
    },
    formSection: {
      marginBottom: 12,
    },
    formLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 6,
    },
    formInput: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 10,
      color: darkMode ? '#ffffff' : '#333',
      borderWidth: 1,
      borderColor: darkMode ? '#0f3460' : '#d1d5db',
      fontSize: 14,
    },
    textArea: {
      minHeight: 120,
      textAlignVertical: 'top',
    },
    pickerContainer: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: darkMode ? '#0f3460' : '#d1d5db',
      marginBottom: 10,
      overflow: 'hidden',
    },
    picker: {
      color: darkMode ? '#ffffff' : '#333',
      height: 40,
    },
    colorPicker: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 10,
    },
    colorOption: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    colorOptionSelected: {
      borderColor: darkMode ? '#ffffff' : '#333',
      borderWidth: 3,
    },
    typeButtons: {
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
      backgroundColor: darkMode ? '#1a1a2e' : '#f3f4f6',
      borderColor: darkMode ? '#0f3460' : '#d1d5db',
    },
    typeButtonActive: {
      backgroundColor: '#667eea',
      borderColor: '#667eea',
    },
    typeButtonText: {
      fontSize: 11,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
    },
    typeButtonTextActive: {
      color: '#ffffff',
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
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'center',
      padding: 20,
    },
    modalContent: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 12,
      padding: 20,
      maxHeight: '90%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: darkMode ? '#ffffff' : '#333',
      flex: 1,
    },
    modalContent: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 12,
      padding: 20,
      maxHeight: '90%',
    },
    noteContent: {
      fontSize: 14,
      color: darkMode ? '#ffffff' : '#333',
      lineHeight: 22,
      marginBottom: 16,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>My Notes</Text>
            <View style={styles.headerButtons}>
              <TouchableOpacity 
                style={styles.iconButton} 
                onPress={() => setShowAddNote(!showAddNote)}
              >
                <Ionicons name="add" size={18} color="#ffffff" />
                <Text style={styles.iconButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total Notes</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: '#f59e0b' }]}>{stats.totalWords}</Text>
              <Text style={styles.statLabel}>Total Words</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { fontSize: 14 }]}>{stats.mostActiveSubject}</Text>
              <Text style={styles.statLabel}>Most Active</Text>
            </View>
          </View>

          <TextInput
            placeholder="Search notes..."
            placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />

          <View style={styles.filterRow}>
            <Text style={styles.filterButtonText}>Type:</Text>
            {['all', ...noteTypes].map(type => (
              <TouchableOpacity
                key={type}
                style={[styles.filterButton, filterType === type && styles.filterButtonActive]}
                onPress={() => setFilterType(type)}
              >
                <Text style={[styles.filterButtonText, filterType === type && styles.filterButtonTextActive]}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterButtonText}>Sort:</Text>
            {['recent', 'oldest', 'title', 'subject'].map(sort => (
              <TouchableOpacity
                key={sort}
                style={[styles.filterButton, sortBy === sort && styles.filterButtonActive]}
                onPress={() => setSortBy(sort)}
              >
                <Text style={[styles.filterButtonText, sortBy === sort && styles.filterButtonTextActive]}>
                  {sort.charAt(0).toUpperCase() + sort.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={filterSubject}
              onValueChange={(value) => setFilterSubject(value)}
              style={styles.picker}
              dropdownIconColor={darkMode ? '#ffffff' : '#333'}
            >
              <Picker.Item label="All Subjects" value="all" color={darkMode ? '#ffffff' : '#333'} />
              {subjectNames.map((subject, index) => (
                <Picker.Item key={index} label={subject} value={subject} color={darkMode ? '#ffffff' : '#333'} />
              ))}
            </Picker>
          </View>

          {showAddNote && (
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Note Title *</Text>
              <TextInput
                placeholder="Enter note title"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newNote.title}
                onChangeText={(text) => setNewNote({ ...newNote, title: text })}
                style={styles.formInput}
              />

              <Text style={styles.formLabel}>Subject</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={newNote.subject}
                  onValueChange={(value) => setNewNote({ ...newNote, subject: value })}
                  style={styles.picker}
                  dropdownIconColor={darkMode ? '#ffffff' : '#333'}
                >
                  {subjectNames.map((subject, index) => (
                    <Picker.Item key={index} label={subject} value={subject.toLowerCase()} color={darkMode ? '#ffffff' : '#333'} />
                  ))}
                </Picker>
              </View>

              <Text style={styles.formLabel}>Note Type</Text>
              <View style={styles.typeButtons}>
                {noteTypes.map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.typeButton, newNote.type === type && styles.typeButtonActive]}
                    onPress={() => setNewNote({ ...newNote, type })}
                  >
                    <Text style={[styles.typeButtonText, newNote.type === type && styles.typeButtonTextActive]}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formLabel}>Color</Text>
              <View style={styles.colorPicker}>
                {noteColors.map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      newNote.color === color && styles.colorOptionSelected
                    ]}
                    onPress={() => setNewNote({ ...newNote, color })}
                  >
                    {newNote.color === color && (
                      <Ionicons name="checkmark" size={18} color="#ffffff" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formLabel}>Content *</Text>
              <TextInput
                placeholder="Write your notes here..."
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newNote.content}
                onChangeText={(text) => setNewNote({ ...newNote, content: text })}
                style={[styles.formInput, styles.textArea]}
                multiline
              />

              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={addNote}>
                  <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Add Note</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setShowAddNote(false)}>
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {filteredNotes.length === 0 ? (
            <Text style={styles.emptyText}>No notes found</Text>
          ) : (
            filteredNotes.map(note => (
              <TouchableOpacity
                key={note.id}
                style={[styles.noteCard, { borderLeftColor: note.color }]}
                onPress={() => setViewingNote(note)}
              >
                <View style={styles.noteHeader}>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    {note.isPinned && <Ionicons name="pin" size={16} color="#f59e0b" />}
                    <Text style={styles.noteTitle}>{note.title}</Text>
                  </View>
                  <View style={styles.noteActions}>
                    <TouchableOpacity onPress={() => togglePin(note.id)}>
                      <Ionicons name={note.isPinned ? "pin" : "pin-outline"} size={18} color="#667eea" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setEditingNote(note)}>
                      <Ionicons name="create" size={18} color="#667eea" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => duplicateNote(note)}>
                      <Ionicons name="copy" size={18} color="#8b5cf6" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deleteNote(note.id)}>
                      <Ionicons name="trash" size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.notePreview} numberOfLines={2}>
                  {note.content}
                </Text>

                <View style={styles.noteMeta}>
                  <Text style={[styles.noteBadge, { backgroundColor: '#dbeafe', color: '#1e40af' }]}>
                    {note.subject}
                  </Text>
                  <Text style={[styles.noteBadge, { backgroundColor: '#e0e7ff', color: '#3730a3' }]}>
                    {note.type}
                  </Text>
                  <Text style={[styles.noteBadge, { backgroundColor: '#fce7f3', color: '#831843' }]}>
                    {note.wordCount} words
                  </Text>
                  <Text style={styles.noteDate}>
                    {formatDate(note.updatedAt)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      {/* View Note Modal */}
      {viewingNote && (
        <Modal
          visible={!!viewingNote}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setViewingNote(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{viewingNote.title}</Text>
                <TouchableOpacity onPress={() => setViewingNote(null)}>
                  <Ionicons name="close" size={24} color={darkMode ? '#ffffff' : '#333'} />
                </TouchableOpacity>
              </View>

              <View style={styles.noteMeta}>
                <Text style={[styles.noteBadge, { backgroundColor: '#dbeafe', color: '#1e40af' }]}>
                  {viewingNote.subject}
                </Text>
                <Text style={[styles.noteBadge, { backgroundColor: '#e0e7ff', color: '#3730a3' }]}>
                  {viewingNote.type}
                </Text>
                <Text style={[styles.noteBadge, { backgroundColor: '#fce7f3', color: '#831843' }]}>
                  {viewingNote.wordCount} words
                </Text>
              </View>

              <ScrollView style={{ marginTop: 16, maxHeight: '70%' }} showsVerticalScrollIndicator={false}>
                <Text style={styles.noteContent}>{viewingNote.content}</Text>
              </ScrollView>

              <Text style={[styles.noteDate, { marginTop: 16 }]}>
                Created: {new Date(viewingNote.createdAt).toLocaleString()}
              </Text>
              <Text style={styles.noteDate}>
                Updated: {new Date(viewingNote.updatedAt).toLocaleString()}
              </Text>
            </View>
          </View>
        </Modal>
      )}

      {/* Edit Note Modal */}
      {editingNote && (
        <Modal
          visible={!!editingNote}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setEditingNote(null)}
        >
          <View style={styles.modalOverlay}>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: 60 }}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Edit Note</Text>
                  <TouchableOpacity onPress={() => setEditingNote(null)}>
                    <Ionicons name="close" size={24} color={darkMode ? '#ffffff' : '#333'} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.formLabel}>Note Title</Text>
                <TextInput
                  value={editingNote.title}
                  onChangeText={(text) => setEditingNote({ ...editingNote, title: text })}
                  style={styles.formInput}
                />

                <Text style={styles.formLabel}>Subject</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={editingNote.subject}
                    onValueChange={(value) => setEditingNote({ ...editingNote, subject: value })}
                    style={styles.picker}
                    dropdownIconColor={darkMode ? '#ffffff' : '#333'}
                  >
                    {subjectNames.map((subject, index) => (
                      <Picker.Item key={index} label={subject} value={subject.toLowerCase()} color={darkMode ? '#ffffff' : '#333'} />
                    ))}
                  </Picker>
                </View>

                <Text style={styles.formLabel}>Note Type</Text>
                <View style={styles.typeButtons}>
                  {noteTypes.map(type => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.typeButton, editingNote.type === type && styles.typeButtonActive]}
                      onPress={() => setEditingNote({ ...editingNote, type })}
                    >
                      <Text style={[styles.typeButtonText, editingNote.type === type && styles.typeButtonTextActive]}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.formLabel}>Color</Text>
                <View style={styles.colorPicker}>
                  {noteColors.map(color => (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color },
                        editingNote.color === color && styles.colorOptionSelected
                      ]}
                      onPress={() => setEditingNote({ ...editingNote, color })}
                    >
                      {editingNote.color === color && (
                        <Ionicons name="checkmark" size={18} color="#ffffff" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.formLabel}>Content</Text>
                <TextInput
                  value={editingNote.content}
                  onChangeText={(text) => setEditingNote({ ...editingNote, content: text })}
                  style={[styles.formInput, styles.textArea]}
                  multiline
                />

                <View style={styles.buttonGroup}>
                  <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={updateNote}>
                    <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Save Changes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setEditingNote(null)}>
                    <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  );
}
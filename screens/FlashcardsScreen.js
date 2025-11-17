import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppState } from '../AppStateContext';

export default function FlashcardsScreen() {
  const { flashcards, setFlashcards, flashcardDecks, setFlashcardDecks, subjects, darkMode } = useAppState();
  const [showAddDeck, setShowAddDeck] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [studyMode, setStudyMode] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [newDeck, setNewDeck] = useState({ name: '', subject: 'general', description: '' });
  const [newCard, setNewCard] = useState({ question: '', answer: '', deckId: null });

  const addDeck = () => {
    if (newDeck.name) {
      setFlashcardDecks([...flashcardDecks, { ...newDeck, id: Date.now(), createdAt: new Date() }]);
      setNewDeck({ name: '', subject: 'general', description: '' });
      setShowAddDeck(false);
    }
  };

  const addCard = () => {
    if (newCard.question && newCard.answer && selectedDeck) {
      setFlashcards([...flashcards, { 
        ...newCard, 
        id: Date.now(), 
        deckId: selectedDeck.id,
        mastery: 0,
        lastReviewed: null
      }]);
      setNewCard({ question: '', answer: '', deckId: null });
      setShowAddCard(false);
    }
  };

  const getCardsForDeck = (deckId) => {
    return flashcards.filter(card => card.deckId === deckId);
  };

  const startStudySession = (deck) => {
    setSelectedDeck(deck);
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setStudyMode(true);
  };

  const nextCard = () => {
    const deckCards = getCardsForDeck(selectedDeck.id);
    if (currentCardIndex < deckCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setShowAnswer(false);
    } else {
      setStudyMode(false);
    }
  };

  const markMastery = (level) => {
    const deckCards = getCardsForDeck(selectedDeck.id);
    const currentCard = deckCards[currentCardIndex];
    const updatedFlashcards = flashcards.map(card => 
      card.id === currentCard.id 
        ? { ...card, mastery: Math.min(5, card.mastery + level), lastReviewed: new Date() }
        : card
    );
    setFlashcards(updatedFlashcards);
    nextCard();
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
    addButton: {
      backgroundColor: '#667eea',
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
    deckCard: {
      backgroundColor: darkMode ? '#1a1a2e' : '#f9fafb',
      borderRadius: 8,
      padding: 15,
      marginBottom: 15,
    },
    deckTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      marginBottom: 5,
    },
    deckMeta: {
      fontSize: 12,
      color: darkMode ? '#8b9dc3' : '#666',
      marginTop: 5,
    },
    deckActions: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 10,
    },
    actionButton: {
      flex: 1,
      backgroundColor: '#667eea',
      paddingVertical: 10,
      borderRadius: 6,
      alignItems: 'center',
    },
    actionButtonSecondary: {
      backgroundColor: darkMode ? '#0f3460' : '#e5e7eb',
    },
    actionButtonText: {
      color: '#ffffff',
      fontWeight: '600',
    },
    actionButtonTextSecondary: {
      color: darkMode ? '#ffffff' : '#4b5563',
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
      paddingVertical: 40,
    },
    modalContainer: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalCard: {
      backgroundColor: darkMode ? '#0f3460' : '#ffffff',
      borderRadius: 16,
      padding: 30,
      width: '90%',
      maxWidth: 400,
      minHeight: 400,
      justifyContent: 'center',
      alignItems: 'center',
    },
    flashcardContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
    },
    questionText: {
      fontSize: 20,
      fontWeight: '600',
      color: darkMode ? '#ffffff' : '#333',
      textAlign: 'center',
      marginBottom: 20,
    },
    answerText: {
      fontSize: 16,
      color: darkMode ? '#8b9dc3' : '#666',
      textAlign: 'center',
      marginTop: 20,
    },
    masteryButtons: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 30,
    },
    masteryButton: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 8,
      backgroundColor: '#667eea',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Flashcards</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setShowAddDeck(!showAddDeck)}>
              <Ionicons name="add" size={20} color="#ffffff" />
              <Text style={styles.addButtonText}>New Deck</Text>
            </TouchableOpacity>
          </View>

          {showAddDeck && (
            <View style={{ marginBottom: 15 }}>
              <TextInput
                placeholder="Deck name"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newDeck.name}
                onChangeText={(text) => setNewDeck({ ...newDeck, name: text })}
                style={styles.formInput}
              />
              <TextInput
                placeholder="Description"
                placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
                value={newDeck.description}
                onChangeText={(text) => setNewDeck({ ...newDeck, description: text })}
                style={styles.formInput}
              />
              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={addDeck}>
                  <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Create Deck</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setShowAddDeck(false)}>
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {flashcardDecks.length === 0 ? (
            <Text style={styles.emptyText}>No flashcard decks yet. Create your first deck!</Text>
          ) : (
            flashcardDecks.map(deck => {
              const deckCards = getCardsForDeck(deck.id);
              return (
                <View key={deck.id} style={styles.deckCard}>
                  <Text style={styles.deckTitle}>{deck.name}</Text>
                  <Text style={styles.deckMeta}>{deck.description}</Text>
                  <Text style={styles.deckMeta}>📚 {deckCards.length} cards</Text>
                  <View style={styles.deckActions}>
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => startStudySession(deck)}
                      disabled={deckCards.length === 0}
                    >
                      <Text style={styles.actionButtonText}>Study</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.actionButtonSecondary]}
                      onPress={() => {
                        setSelectedDeck(deck);
                        setShowAddCard(true);
                      }}
                    >
                      <Text style={[styles.actionButtonText, styles.actionButtonTextSecondary]}>Add Card</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Add Card Modal */}
      <Modal visible={showAddCard} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={[styles.modalCard, { minHeight: 300 }]}>
            <Text style={styles.title}>Add New Card</Text>
            <TextInput
              placeholder="Question"
              placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
              value={newCard.question}
              onChangeText={(text) => setNewCard({ ...newCard, question: text })}
              style={[styles.formInput, { minHeight: 80, width: '100%' }]}
              multiline
            />
            <TextInput
              placeholder="Answer"
              placeholderTextColor={darkMode ? '#8b9dc3' : '#999'}
              value={newCard.answer}
              onChangeText={(text) => setNewCard({ ...newCard, answer: text })}
              style={[styles.formInput, { minHeight: 80, width: '100%' }]}
              multiline
            />
            <View style={styles.buttonGroup}>
              <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={addCard}>
                <Text style={[styles.buttonText, styles.buttonPrimaryText]}>Add Card</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.buttonSecondary]} 
                onPress={() => {
                  setShowAddCard(false);
                  setNewCard({ question: '', answer: '', deckId: null });
                }}
              >
                <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Study Mode Modal */}
      <Modal visible={studyMode} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalCard}>
            {selectedDeck && getCardsForDeck(selectedDeck.id).length > 0 && (
              <>
                <Text style={styles.deckMeta}>
                  Card {currentCardIndex + 1} of {getCardsForDeck(selectedDeck.id).length}
                </Text>
                <View style={styles.flashcardContent}>
                  <Text style={styles.questionText}>
                    {getCardsForDeck(selectedDeck.id)[currentCardIndex]?.question}
                  </Text>
                  <TouchableOpacity 
                    style={[styles.actionButton, { width: '100%' }]}
                    onPress={() => setShowAnswer(!showAnswer)}
                  >
                    <Text style={styles.actionButtonText}>
                      {showAnswer ? 'Hide Answer' : 'Show Answer'}
                    </Text>
                  </TouchableOpacity>
                  {showAnswer && (
                    <>
                      <Text style={styles.answerText}>
                        {getCardsForDeck(selectedDeck.id)[currentCardIndex]?.answer}
                      </Text>
                      <View style={styles.masteryButtons}>
                        <TouchableOpacity 
                          style={[styles.masteryButton, { backgroundColor: '#ef4444' }]}
                          onPress={() => markMastery(0)}
                        >
                          <Text style={styles.actionButtonText}>Hard</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={[styles.masteryButton, { backgroundColor: '#f59e0b' }]}
                          onPress={() => markMastery(1)}
                        >
                          <Text style={styles.actionButtonText}>Good</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={[styles.masteryButton, { backgroundColor: '#10b981' }]}
                          onPress={() => markMastery(2)}
                        >
                          <Text style={styles.actionButtonText}>Easy</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  )}
                </View>
                <TouchableOpacity 
                  style={[styles.button, styles.buttonSecondary, { width: '100%' }]}
                  onPress={() => setStudyMode(false)}
                >
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Exit Study Mode</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
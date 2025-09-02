import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';

const FlashcardContext = createContext();

const initialState = {
  flashcards: [],
  currentFlashcard: 0,
  isLoading: false,
  error: null,
  savedFlashcards: [],
  isGenerating: false
};

const flashcardReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_GENERATING':
      return { ...state, isGenerating: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_FLASHCARDS':
      return { ...state, flashcards: action.payload, currentFlashcard: 0 };
    
    case 'ADD_FLASHCARDS':
      return { 
        ...state, 
        flashcards: [...state.flashcards, ...action.payload],
        currentFlashcard: 0 
      };
    
    case 'SET_CURRENT_FLASHCARD':
      return { ...state, currentFlashcard: action.payload };
    
    case 'NEXT_FLASHCARD':
      return { 
        ...state, 
        currentFlashcard: Math.min(state.currentFlashcard + 1, state.flashcards.length - 1) 
      };
    
    case 'PREVIOUS_FLASHCARD':
      return { 
        ...state, 
        currentFlashcard: Math.max(state.currentFlashcard - 1, 0) 
      };
    
    case 'SET_SAVED_FLASHCARDS':
      return { ...state, savedFlashcards: action.payload };
    
    case 'ADD_SAVED_FLASHCARD':
      return { 
        ...state, 
        savedFlashcards: [...state.savedFlashcards, action.payload] 
      };
    
    case 'REMOVE_SAVED_FLASHCARD':
      return { 
        ...state, 
        savedFlashcards: state.savedFlashcards.filter(fc => fc._id !== action.payload) 
      };
    
    case 'CLEAR_FLASHCARDS':
      return { ...state, flashcards: [], currentFlashcard: 0 };
    
    default:
      return state;
  }
};

export const FlashcardProvider = ({ children }) => {
  const [state, dispatch] = useReducer(flashcardReducer, initialState);

  // Load saved flashcards on mount
  useEffect(() => {
    loadSavedFlashcards();
  }, []);

  const loadSavedFlashcards = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await axios.get('/api/flashcards');
      dispatch({ type: 'SET_SAVED_FLASHCARDS', payload: response.data.flashcards });
    } catch (error) {
      console.error('Error loading saved flashcards:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load saved flashcards' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const generateFlashcards = async (studyNotes, options = {}) => {
    try {
      dispatch({ type: 'SET_GENERATING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const response = await axios.post('/api/ai/generate-flashcards', {
        study_notes: studyNotes,
        num_questions: options.numQuestions || 5,
        category: options.category || 'general',
        difficulty: options.difficulty || 'medium',
        user_id: options.userId || 'anonymous'
      });
      
      dispatch({ type: 'SET_FLASHCARDS', payload: response.data.flashcards });
      return response.data.flashcards;
    } catch (error) {
      console.error('Error generating flashcards:', error);
      const errorMessage = error.response?.data?.error || 'Failed to generate flashcards';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_GENERATING', payload: false });
    }
  };

  const saveFlashcard = async (flashcard) => {
    try {
      const response = await axios.post('/api/flashcards', flashcard);
      dispatch({ type: 'ADD_SAVED_FLASHCARD', payload: response.data });
      return response.data;
    } catch (error) {
      console.error('Error saving flashcard:', error);
      throw error;
    }
  };

  const deleteFlashcard = async (flashcardId) => {
    try {
      await axios.delete(`/api/flashcards/${flashcardId}`);
      dispatch({ type: 'REMOVE_SAVED_FLASHCARD', payload: flashcardId });
    } catch (error) {
      console.error('Error deleting flashcard:', error);
      throw error;
    }
  };

  const updateFlashcardReview = async (flashcardId) => {
    try {
      const response = await axios.patch(`/api/flashcards/${flashcardId}/review`);
      // Update the flashcard in both arrays
      const updatedFlashcard = response.data;
      
      dispatch({ 
        type: 'SET_SAVED_FLASHCARDS', 
        payload: state.savedFlashcards.map(fc => 
          fc._id === flashcardId ? updatedFlashcard : fc
        )
      });
      
      dispatch({ 
        type: 'SET_FLASHCARDS', 
        payload: state.flashcards.map(fc => 
          fc._id === flashcardId ? updatedFlashcard : fc
        )
      });
      
      return updatedFlashcard;
    } catch (error) {
      console.error('Error updating flashcard review:', error);
      throw error;
    }
  };

  const nextFlashcard = () => {
    if (state.currentFlashcard < state.flashcards.length - 1) {
      dispatch({ type: 'NEXT_FLASHCARD' });
    }
  };

  const previousFlashcard = () => {
    if (state.currentFlashcard > 0) {
      dispatch({ type: 'PREVIOUS_FLASHCARD' });
    }
  };

  const setCurrentFlashcard = (index) => {
    if (index >= 0 && index < state.flashcards.length) {
      dispatch({ type: 'SET_CURRENT_FLASHCARD', payload: index });
    }
  };

  const clearFlashcards = () => {
    dispatch({ type: 'CLEAR_FLASHCARDS' });
  };

  const value = {
    ...state,
    generateFlashcards,
    saveFlashcard,
    deleteFlashcard,
    updateFlashcardReview,
    nextFlashcard,
    previousFlashcard,
    setCurrentFlashcard,
    clearFlashcards,
    loadSavedFlashcards
  };

  return (
    <FlashcardContext.Provider value={value}>
      {children}
    </FlashcardContext.Provider>
  );
};

export const useFlashcards = () => {
  const context = useContext(FlashcardContext);
  if (!context) {
    throw new Error('useFlashcards must be used within a FlashcardProvider');
  }
  return context;
};

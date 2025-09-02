import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFlashcards } from '../context/FlashcardContext';
import Flashcard from './Flashcard';
import { 
  ChevronLeft, 
  ChevronRight, 
  Home, 
  BookOpen,
  BarChart3,
  RotateCcw,
  CheckCircle
} from 'lucide-react';

const StudySession = () => {
  const { 
    flashcards, 
    currentFlashcard, 
    nextFlashcard, 
    previousFlashcard, 
    setCurrentFlashcard,
    saveFlashcard,
    updateFlashcardReview,
    clearFlashcards
  } = useFlashcards();
  
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyProgress, setStudyProgress] = useState({});
  const [showProgress, setShowProgress] = useState(false);
  const navigate = useNavigate();

  // Reset flip state when changing cards
  useEffect(() => {
    setIsFlipped(false);
  }, [currentFlashcard]);

  // Initialize progress tracking
  useEffect(() => {
    if (flashcards.length > 0) {
      const initialProgress = {};
      flashcards.forEach((_, index) => {
        initialProgress[index] = {
          reviewed: false,
          correct: false,
          timesReviewed: 0
        };
      });
      setStudyProgress(initialProgress);
    }
  }, [flashcards]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    if (currentFlashcard < flashcards.length - 1) {
      // Mark current card as reviewed
      updateCardProgress(currentFlashcard, true);
      nextFlashcard();
    }
  };

  const handlePrevious = () => {
    if (currentFlashcard > 0) {
      previousFlashcard();
    }
  };

  const handleSave = async (flashcard) => {
    try {
      await saveFlashcard(flashcard);
      // Update progress to show card is saved
      setStudyProgress(prev => ({
        ...prev,
        [currentFlashcard]: {
          ...prev[currentFlashcard],
          saved: true
        }
      }));
    } catch (error) {
      console.error('Failed to save flashcard:', error);
    }
  };

  const updateCardProgress = (cardIndex, reviewed) => {
    setStudyProgress(prev => ({
      ...prev,
      [cardIndex]: {
        ...prev[cardIndex],
        reviewed: reviewed,
        timesReviewed: (prev[cardIndex]?.timesReviewed || 0) + 1
      }
    }));
  };

  const markAsCorrect = (cardIndex) => {
    setStudyProgress(prev => ({
      ...prev,
      [cardIndex]: {
        ...prev[cardIndex],
        correct: true
      }
    }));
  };

  const resetSession = () => {
    setStudyProgress({});
    setCurrentFlashcard(0);
    setIsFlipped(false);
  };

  const goHome = () => {
    clearFlashcards();
    navigate('/');
  };

  if (flashcards.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <BookOpen className="h-8 w-8 text-gray-400" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Flashcards Available</h2>
        <p className="text-gray-600 mb-6">Generate some flashcards first to start studying.</p>
        <button onClick={goHome} className="btn-primary">
          Go Generate Flashcards
        </button>
      </div>
    );
  }

  const currentCard = flashcards[currentFlashcard];
  const progress = studyProgress[currentFlashcard] || {};
  const totalReviewed = Object.values(studyProgress).filter(p => p.reviewed).length;
  const totalCorrect = Object.values(studyProgress).filter(p => p.correct).length;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header with Progress */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Study Session</h1>
          <p className="text-gray-600">
            Card {currentFlashcard + 1} of {flashcards.length}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowProgress(!showProgress)}
            className="btn-secondary flex items-center space-x-2"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Progress</span>
          </button>
          
          <button
            onClick={resetSession}
            className="btn-secondary flex items-center space-x-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
          
          <button
            onClick={goHome}
            className="btn-primary flex items-center space-x-2"
          >
            <Home className="h-4 w-4" />
            <span>New Session</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm text-gray-500">
            {totalReviewed} of {flashcards.length} reviewed
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(totalReviewed / flashcards.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Progress Panel */}
      {showProgress && (
        <div className="card p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Study Progress</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{totalReviewed}</div>
              <div className="text-sm text-blue-600">Cards Reviewed</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{totalCorrect}</div>
              <div className="text-sm text-green-600">Correct Answers</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {totalReviewed > 0 ? Math.round((totalCorrect / totalReviewed) * 100) : 0}%
              </div>
              <div className="text-sm text-purple-600">Success Rate</div>
            </div>
          </div>
        </div>
      )}

      {/* Main Flashcard */}
      <div className="flex justify-center mb-8">
        <div className="w-full max-w-2xl">
          <Flashcard
            flashcard={currentCard}
            isFlipped={isFlipped}
            onFlip={handleFlip}
            onSave={handleSave}
            isSaved={progress.saved}
          />
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        <button
          onClick={handlePrevious}
          disabled={currentFlashcard === 0}
          className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        {/* Card Indicators */}
        <div className="flex space-x-2">
          {flashcards.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentFlashcard(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                index === currentFlashcard
                  ? 'bg-primary-600 scale-125'
                  : studyProgress[index]?.reviewed
                  ? 'bg-green-500'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              title={`Card ${index + 1}${studyProgress[index]?.reviewed ? ' (Reviewed)' : ''}`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          disabled={currentFlashcard === flashcards.length - 1}
          className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center space-x-4">
        {isFlipped && (
          <>
            <button
              onClick={() => markAsCorrect(currentFlashcard)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
                progress.correct
                  ? 'bg-green-100 text-green-700 border border-green-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              <CheckCircle className="h-4 w-4" />
              <span>{progress.correct ? 'Correct!' : 'Mark as Correct'}</span>
            </button>
          </>
        )}
      </div>

      {/* Study Tips */}
      <div className="mt-12 card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Study Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <strong>• Active Recall:</strong> Try to answer before flipping the card
          </div>
          <div>
            <strong>• Spaced Repetition:</strong> Review cards multiple times over days
          </div>
          <div>
            <strong>• Self-Assessment:</strong> Mark cards as correct/incorrect to track progress
          </div>
          <div>
            <strong>• Take Breaks:</strong> Study in short, focused sessions
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudySession;

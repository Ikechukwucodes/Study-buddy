import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFlashcards } from '../context/FlashcardContext';
import { BookOpen, Sparkles, ArrowRight, Loader2 } from 'lucide-react';

const Home = () => {
  const [studyNotes, setStudyNotes] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [category, setCategory] = useState('general');
  const [difficulty, setDifficulty] = useState('medium');
  const [showOptions, setShowOptions] = useState(false);
  
  const { generateFlashcards, isGenerating, error } = useFlashcards();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!studyNotes.trim()) {
      return;
    }

    try {
      await generateFlashcards(studyNotes, {
        numQuestions,
        category,
        difficulty
      });
      navigate('/study');
    } catch (error) {
      console.error('Failed to generate flashcards:', error);
    }
  };

  const sampleNotes = [
    "Photosynthesis is the process by which plants convert light energy into chemical energy. During this process, plants use sunlight, water, and carbon dioxide to produce glucose and oxygen. The process occurs in the chloroplasts of plant cells, specifically in the thylakoid membranes where chlorophyll captures light energy.",
    "The water cycle, also known as the hydrologic cycle, describes the continuous movement of water on, above, and below the surface of the Earth. Water evaporates from oceans, lakes, and rivers, forms clouds through condensation, and returns to Earth as precipitation in the form of rain, snow, or hail.",
    "Newton's three laws of motion are fundamental principles that describe the relationship between forces acting on a body and the motion of that body. The first law states that an object will remain at rest or in uniform motion unless acted upon by an external force. The second law relates force, mass, and acceleration (F = ma). The third law states that for every action, there is an equal and opposite reaction."
  ];

  const loadSampleNotes = (index) => {
    setStudyNotes(sampleNotes[index]);
    setShowOptions(true);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mb-6">
          <Sparkles className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Transform Your Study Notes into Smart Flashcards
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Paste your study material and let AI generate interactive flashcards to help you learn more effectively.
        </p>
      </div>

      {/* Main Form */}
      <div className="card p-8 mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="studyNotes" className="block text-sm font-medium text-gray-700 mb-2">
              Study Notes
            </label>
            <textarea
              id="studyNotes"
              value={studyNotes}
              onChange={(e) => setStudyNotes(e.target.value)}
              placeholder="Paste your study notes, textbook content, or any educational material here..."
              className="input-field min-h-[200px] resize-none"
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              {studyNotes.length} characters • Minimum 50 characters recommended
            </p>
          </div>

          {/* Advanced Options Toggle */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowOptions(!showOptions)}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
            >
              <span>{showOptions ? 'Hide' : 'Show'} Advanced Options</span>
              <ArrowRight className={`h-4 w-4 transition-transform duration-200 ${showOptions ? 'rotate-90' : ''}`} />
            </button>
          </div>

          {/* Advanced Options */}
          {showOptions && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label htmlFor="numQuestions" className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Questions
                </label>
                <select
                  id="numQuestions"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                  className="input-field"
                >
                  <option value={3}>3 questions</option>
                  <option value={5}>5 questions</option>
                  <option value={10}>10 questions</option>
                  <option value={15}>15 questions</option>
                </select>
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field"
                >
                  <option value="general">General</option>
                  <option value="science">Science</option>
                  <option value="math">Mathematics</option>
                  <option value="history">History</option>
                  <option value="literature">Literature</option>
                  <option value="geography">Geography</option>
                  <option value="computer-science">Computer Science</option>
                </select>
              </div>

              <div>
                <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-1">
                  Difficulty
                </label>
                <select
                  id="difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="input-field"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isGenerating || !studyNotes.trim()}
              className="btn-primary flex items-center space-x-2 px-8 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Generating Flashcards...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Generate Flashcards</span>
                </>
              )}
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}
        </form>
      </div>

      {/* Sample Notes Section */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <BookOpen className="h-5 w-5 text-primary-600" />
          <span>Try with Sample Notes</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sampleNotes.map((notes, index) => (
            <button
              key={index}
              onClick={() => loadSampleNotes(index)}
              className="text-left p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors duration-200"
            >
              <h4 className="font-medium text-gray-900 mb-2">
                Sample {index + 1}
              </h4>
              <p className="text-sm text-gray-600 line-clamp-3">
                {notes.substring(0, 100)}...
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Sparkles className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered</h3>
          <p className="text-gray-600">Advanced AI technology generates relevant questions from your study material</p>
        </div>
        
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <BookOpen className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Learning</h3>
          <p className="text-gray-600">Interactive flashcards with flip animations for better retention</p>
        </div>
        
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <ArrowRight className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Save & Review</h3>
          <p className="text-gray-600">Store your flashcards and review them anytime for continuous learning</p>
        </div>
      </div>
    </div>
  );
};

export default Home;

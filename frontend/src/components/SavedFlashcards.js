import React, { useState, useEffect } from 'react';
import { useFlashcards } from '../context/FlashcardContext';
import Flashcard from './Flashcard';
import { 
  Search, 
  Grid, 
  List, 
  Trash2, 
  BookOpen,
  Calendar,
  Tag,
  BarChart3
} from 'lucide-react';

const SavedFlashcards = () => {
  const { savedFlashcards, deleteFlashcard, updateFlashcardReview, loadSavedFlashcards } = useFlashcards();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [sortBy, setSortBy] = useState('created_at'); // 'created_at', 'times_reviewed', 'last_reviewed'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc'

  useEffect(() => {
    loadSavedFlashcards();
  }, [loadSavedFlashcards]);

  // Filter and sort flashcards
  const filteredFlashcards = savedFlashcards
    .filter(flashcard => {
      const matchesSearch = flashcard.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           flashcard.answer.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || flashcard.category === selectedCategory;
      const matchesDifficulty = selectedDifficulty === 'all' || flashcard.difficulty === selectedDifficulty;
      
      return matchesSearch && matchesCategory && matchesDifficulty;
    })
    .sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'created_at':
          aValue = new Date(a.created_at);
          bValue = new Date(b.created_at);
          break;
        case 'times_reviewed':
          aValue = a.times_reviewed || 0;
          bValue = b.times_reviewed || 0;
          break;
        case 'last_reviewed':
          aValue = new Date(a.last_reviewed || 0);
          bValue = new Date(b.last_reviewed || 0);
          break;
        default:
          aValue = a.question;
          bValue = b.question;
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleDelete = async (flashcardId) => {
    if (window.confirm('Are you sure you want to delete this flashcard?')) {
      try {
        await deleteFlashcard(flashcardId);
      } catch (error) {
        console.error('Failed to delete flashcard:', error);
      }
    }
  };

  const handleReview = async (flashcardId) => {
    try {
      await updateFlashcardReview(flashcardId);
    } catch (error) {
      console.error('Failed to update review count:', error);
    }
  };

  const getUniqueCategories = () => {
    const categories = [...new Set(savedFlashcards.map(fc => fc.category))];
    return categories.filter(cat => cat && cat !== 'general');
  };

  const getUniqueDifficulties = () => {
    return ['easy', 'medium', 'hard'];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (savedFlashcards.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <BookOpen className="h-8 w-8 text-gray-400" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Saved Flashcards</h2>
        <p className="text-gray-600 mb-6">Start generating flashcards to build your study collection.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Saved Flashcards</h1>
          <p className="text-gray-600">
            {filteredFlashcards.length} of {savedFlashcards.length} flashcards
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* View Mode Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors duration-200 ${
                viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors duration-200 ${
                viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="card p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search flashcards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field"
            >
              <option value="all">All Categories</option>
              {getUniqueCategories().map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="input-field"
            >
              <option value="all">All Difficulties</option>
              {getUniqueDifficulties().map(difficulty => (
                <option key={difficulty} value={difficulty}>
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field);
                setSortOrder(order);
              }}
              className="input-field"
            >
              <option value="created_at-desc">Newest First</option>
              <option value="created_at-asc">Oldest First</option>
              <option value="times_reviewed-desc">Most Reviewed</option>
              <option value="last_reviewed-desc">Recently Reviewed</option>
              <option value="question-asc">A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Flashcards Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFlashcards.map((flashcard) => (
            <div key={flashcard._id} className="h-80">
              <Flashcard
                flashcard={flashcard}
                isFlipped={false}
                onSave={() => {}} // Already saved
                onDelete={handleDelete}
                isSaved={true}
                showActions={true}
                className="h-full"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFlashcards.map((flashcard) => (
            <div key={flashcard._id} className="card p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {flashcard.question}
                    </h3>
                    <div className="flex space-x-2">
                      {flashcard.category && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          {flashcard.category}
                        </span>
                      )}
                      {flashcard.difficulty && (
                        <span className={`px-2 py-1 text-xs rounded ${
                          flashcard.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                          flashcard.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {flashcard.difficulty}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {flashcard.answer}
                  </p>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Created: {formatDate(flashcard.created_at)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <BarChart3 className="h-4 w-4" />
                      <span>Reviewed: {flashcard.times_reviewed || 0} times</span>
                    </div>
                    {flashcard.last_reviewed && (
                      <div className="flex items-center space-x-1">
                        <Tag className="h-4 w-4" />
                        <span>Last: {formatDate(flashcard.last_reviewed)}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleReview(flashcard._id)}
                    className="btn-secondary text-sm px-3 py-1"
                  >
                    Review
                  </button>
                  <button
                    onClick={() => handleDelete(flashcard._id)}
                    className="btn-danger text-sm px-3 py-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredFlashcards.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No flashcards found</h3>
          <p className="text-gray-600">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
};

export default SavedFlashcards;
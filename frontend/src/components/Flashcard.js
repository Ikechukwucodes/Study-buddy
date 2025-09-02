import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Bookmark, BookMarked, Eye, EyeOff } from 'lucide-react';

const Flashcard = ({ 
  flashcard, 
  isFlipped, 
  onFlip, 
  onSave, 
  onDelete, 
  isSaved = false,
  showActions = true,
  className = ""
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleFlip = () => {
    if (onFlip) {
      onFlip();
    }
  };

  const handleSave = () => {
    if (onSave) {
      onSave(flashcard);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(flashcard._id);
    }
  };

  return (
    <div 
      className={`flashcard ${isFlipped ? 'flipped' : ''} ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flashcard-inner">
        {/* Front of the card */}
        <motion.div 
          className="flashcard-face flashcard-front"
          initial={{ rotateY: 0 }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <div className="text-sm text-primary-600 font-medium mb-4 px-4 py-1 bg-primary-100 rounded-full">
              Question
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 px-4 text-center leading-relaxed">
              {flashcard.question}
            </h3>
            <button
              onClick={handleFlip}
              className="btn-primary flex items-center space-x-2"
            >
              <Eye className="h-4 w-4" />
              <span>Show Answer</span>
            </button>
          </div>
        </motion.div>

        {/* Back of the card */}
        <motion.div 
          className="flashcard-face flashcard-back"
          initial={{ rotateY: 180 }}
          animate={{ rotateY: isFlipped ? 0 : 180 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <div className="text-sm text-secondary-600 font-medium mb-4 px-4 py-1 bg-secondary-100 rounded-full">
              Answer
            </div>
            <div className="text-lg text-gray-800 mb-6 px-4 text-center leading-relaxed max-h-32 overflow-y-auto">
              {flashcard.answer}
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleFlip}
                className="btn-secondary flex items-center space-x-2"
              >
                <EyeOff className="h-4 w-4" />
                <span>Hide Answer</span>
              </button>
              {showActions && (
                <button
                  onClick={handleSave}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors duration-200 ${
                    isSaved 
                      ? 'bg-green-100 text-green-700 border border-green-200' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
                  }`}
                >
                  {isSaved ? (
                    <BookMarked className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Action buttons overlay */}
      {showActions && isHovered && (
        <motion.div 
          className="absolute top-4 right-4 flex space-x-2"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <button
            onClick={handleFlip}
            className="p-2 bg-white/90 hover:bg-white rounded-lg shadow-md transition-all duration-200 hover:scale-110"
            title="Flip card"
          >
            <RotateCcw className="h-4 w-4 text-gray-600" />
          </button>
          
          {onDelete && (
            <button
              onClick={handleDelete}
              className="p-2 bg-red-100 hover:bg-red-200 rounded-lg shadow-md transition-all duration-200 hover:scale-110"
              title="Delete card"
            >
              <svg className="h-4 w-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </motion.div>
      )}

      {/* Card metadata */}
      <div className="absolute bottom-4 left-4 text-xs text-gray-500">
        {flashcard.category && (
          <span className="inline-block px-2 py-1 bg-gray-100 rounded mr-2">
            {flashcard.category}
          </span>
        )}
        {flashcard.difficulty && (
          <span className={`inline-block px-2 py-1 rounded ${
            flashcard.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
            flashcard.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
            'bg-red-100 text-red-700'
          }`}>
            {flashcard.difficulty}
          </span>
        )}
      </div>
    </div>
  );
};

export default Flashcard;

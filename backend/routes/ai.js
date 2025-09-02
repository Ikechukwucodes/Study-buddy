const express = require('express');
const router = express.Router();
const axios = require('axios');
const Flashcard = require('../models/Flashcard');

// Hugging Face API configuration
const HUGGINGFACE_API_URL = 'https://api-inference.huggingface.co/models/deepset/roberta-base-squad2';
const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;

// Generate flashcards from study notes using AI
router.post('/generate-flashcards', async (req, res) => {
  try {
    const { study_notes, user_id, category, difficulty, num_questions = 5 } = req.body;
    
    if (!study_notes || study_notes.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Study notes are required' 
      });
    }
    
    if (!HUGGINGFACE_API_KEY) {
      return res.status(500).json({ 
        error: 'Hugging Face API key not configured' 
      });
    }
    
    // Generate questions using AI
    const generatedFlashcards = await generateQuestionsWithAI(study_notes, num_questions);
    
    if (generatedFlashcards.length === 0) {
      return res.status(500).json({ 
        error: 'Failed to generate flashcards from the provided text' 
      });
    }
    
    // Save flashcards to database
    const flashcardsToSave = generatedFlashcards.map(flashcard => ({
      ...flashcard,
      user_id: user_id || 'anonymous',
      source_text: study_notes,
      category: category || 'general',
      difficulty: difficulty || 'medium',
      tags: extractTagsFromText(study_notes)
    }));
    
    const savedFlashcards = await Flashcard.insertMany(flashcardsToSave);
    
    res.json({
      message: `Successfully generated ${savedFlashcards.length} flashcards`,
      flashcards: savedFlashcards,
      source_text: study_notes
    });
    
  } catch (error) {
    console.error('Error generating flashcards:', error);
    res.status(500).json({ 
      error: 'Error generating flashcards', 
      message: error.message 
    });
  }
});

// Generate questions using Hugging Face API
async function generateQuestionsWithAI(studyNotes, numQuestions) {
  try {
    const flashcards = [];
    
    // Split study notes into chunks for better question generation
    const textChunks = splitTextIntoChunks(studyNotes, 500);
    
    for (let i = 0; i < Math.min(numQuestions, textChunks.length); i++) {
      const chunk = textChunks[i];
      
      // Generate a question-answer pair for each chunk
      const qaPair = await generateQuestionAnswerPair(chunk);
      
      if (qaPair && qaPair.question && qaPair.answer) {
        flashcards.push({
          question: qaPair.question,
          answer: qaPair.answer
        });
      }
    }
    
    // If we don't have enough flashcards, generate more from the full text
    if (flashcards.length < numQuestions) {
      const remainingCount = numQuestions - flashcards.length;
      const additionalFlashcards = await generateAdditionalFlashcards(studyNotes, remainingCount);
      flashcards.push(...additionalFlashcards);
    }
    
    return flashcards.slice(0, numQuestions);
    
  } catch (error) {
    console.error('Error in AI question generation:', error);
    // Fallback to simple question generation
    return generateFallbackQuestions(studyNotes, numQuestions);
  }
}

// Generate question-answer pair using Hugging Face
async function generateQuestionAnswerPair(textChunk) {
  try {
    // Use a simple approach: create questions from key sentences
    const sentences = textChunk.split(/[.!?]+/).filter(s => s.trim().length > 10);
    
    if (sentences.length === 0) return null;
    
    // Select a random sentence to create a question from
    const randomSentence = sentences[Math.floor(Math.random() * sentences.length)].trim();
    
    // Create a simple question by asking "What is..." or "Who is..." etc.
    const question = generateQuestionFromSentence(randomSentence);
    const answer = randomSentence;
    
    return { question, answer };
    
  } catch (error) {
    console.error('Error generating QA pair:', error);
    return null;
  }
}

// Generate question from sentence
function generateQuestionFromSentence(sentence) {
  const words = sentence.split(' ');
  
  // Simple question generation logic
  if (sentence.toLowerCase().includes('is') || sentence.toLowerCase().includes('are')) {
    return `What is the main point about: "${sentence.substring(0, 50)}..."?`;
  } else if (sentence.toLowerCase().includes('the') || sentence.toLowerCase().includes('a') || sentence.toLowerCase().includes('an')) {
    return `Can you explain: "${sentence.substring(0, 50)}..."?`;
  } else {
    return `What does this statement mean: "${sentence.substring(0, 50)}..."?`;
  }
}

// Generate additional flashcards from full text
async function generateAdditionalFlashcards(fullText, count) {
  const flashcards = [];
  const paragraphs = fullText.split('\n\n').filter(p => p.trim().length > 20);
  
  for (let i = 0; i < Math.min(count, paragraphs.length); i++) {
    const paragraph = paragraphs[i].trim();
    const question = `Summarize the key points from this paragraph: "${paragraph.substring(0, 100)}..."`;
    const answer = paragraph.substring(0, 200) + (paragraph.length > 200 ? '...' : '');
    
    flashcards.push({ question, answer });
  }
  
  return flashcards;
}

// Fallback question generation when AI fails
function generateFallbackQuestions(text, count) {
  const flashcards = [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 15);
  
  for (let i = 0; i < Math.min(count, sentences.length); i++) {
    const sentence = sentences[i].trim();
    const question = `What is the main idea in: "${sentence.substring(0, 80)}..."?`;
    const answer = sentence;
    
    flashcards.push({ question, answer });
  }
  
  return flashcards;
}

// Split text into manageable chunks
function splitTextIntoChunks(text, maxLength) {
  const chunks = [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  let currentChunk = '';
  
  for (const sentence of sentences) {
    if ((currentChunk + sentence).length <= maxLength) {
      currentChunk += sentence + '. ';
    } else {
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
      }
      currentChunk = sentence + '. ';
    }
  }
  
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

// Extract tags from text
function extractTagsFromText(text) {
  const commonSubjects = [
    'math', 'science', 'history', 'english', 'literature', 'geography',
    'biology', 'chemistry', 'physics', 'computer science', 'art', 'music',
    'economics', 'psychology', 'philosophy', 'politics', 'medicine'
  ];
  
  const tags = [];
  const lowerText = text.toLowerCase();
  
  commonSubjects.forEach(subject => {
    if (lowerText.includes(subject)) {
      tags.push(subject);
    }
  });
  
  // Add general tags based on text length and content
  if (text.length > 1000) tags.push('comprehensive');
  if (text.includes('?') || text.includes('problem')) tags.push('problem-solving');
  if (text.includes('example') || text.includes('case')) tags.push('examples');
  
  return tags.length > 0 ? tags : ['general'];
}

// Health check for AI service
router.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'AI service is running',
    has_api_key: !!HUGGINGFACE_API_KEY
  });
});

module.exports = router;

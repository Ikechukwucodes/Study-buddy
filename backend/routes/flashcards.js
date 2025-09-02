const express = require('express');
const router = express.Router();
const Flashcard = require('../models/Flashcard');

// GET all flashcards
router.get('/', async (req, res) => {
  try {
    const { user_id, category, difficulty, limit = 50, page = 1 } = req.query;
    
    const filter = {};
    if (user_id) filter.user_id = user_id;
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    
    const options = {
      limit: parseInt(limit),
      skip: (parseInt(page) - 1) * parseInt(limit),
      sort: { created_at: -1 }
    };
    
    const flashcards = await Flashcard.find(filter, null, options);
    const total = await Flashcard.countDocuments(filter);
    
    res.json({
      flashcards,
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(total / parseInt(limit)),
        total_items: total,
        items_per_page: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching flashcards', message: error.message });
  }
});

// GET single flashcard by ID
router.get('/:id', async (req, res) => {
  try {
    const flashcard = await Flashcard.findById(req.params.id);
    if (!flashcard) {
      return res.status(404).json({ error: 'Flashcard not found' });
    }
    res.json(flashcard);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching flashcard', message: error.message });
  }
});

// POST create new flashcard
router.post('/', async (req, res) => {
  try {
    const { question, answer, user_id, source_text, category, difficulty, tags } = req.body;
    
    if (!question || !answer || !source_text) {
      return res.status(400).json({ 
        error: 'Missing required fields', 
        required: ['question', 'answer', 'source_text'] 
      });
    }
    
    const flashcard = new Flashcard({
      question,
      answer,
      user_id: user_id || 'anonymous',
      source_text,
      category: category || 'general',
      difficulty: difficulty || 'medium',
      tags: tags || []
    });
    
    const savedFlashcard = await flashcard.save();
    res.status(201).json(savedFlashcard);
  } catch (error) {
    res.status(500).json({ error: 'Error creating flashcard', message: error.message });
  }
});

// POST create multiple flashcards
router.post('/batch', async (req, res) => {
  try {
    const { flashcards } = req.body;
    
    if (!Array.isArray(flashcards) || flashcards.length === 0) {
      return res.status(400).json({ error: 'Flashcards array is required' });
    }
    
    const savedFlashcards = await Flashcard.insertMany(flashcards);
    res.status(201).json({
      message: `${savedFlashcards.length} flashcards created successfully`,
      flashcards: savedFlashcards
    });
  } catch (error) {
    res.status(500).json({ error: 'Error creating flashcards', message: error.message });
  }
});

// PUT update flashcard
router.put('/:id', async (req, res) => {
  try {
    const { question, answer, category, difficulty, tags } = req.body;
    
    const updateData = {};
    if (question) updateData.question = question;
    if (answer) updateData.answer = answer;
    if (category) updateData.category = category;
    if (difficulty) updateData.difficulty = difficulty;
    if (tags) updateData.tags = tags;
    
    const flashcard = await Flashcard.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!flashcard) {
      return res.status(404).json({ error: 'Flashcard not found' });
    }
    
    res.json(flashcard);
  } catch (error) {
    res.status(500).json({ error: 'Error updating flashcard', message: error.message });
  }
});

// PATCH update flashcard review count
router.patch('/:id/review', async (req, res) => {
  try {
    const flashcard = await Flashcard.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { times_reviewed: 1 },
        last_reviewed: new Date()
      },
      { new: true }
    );
    
    if (!flashcard) {
      return res.status(404).json({ error: 'Flashcard not found' });
    }
    
    res.json(flashcard);
  } catch (error) {
    res.status(500).json({ error: 'Error updating review count', message: error.message });
  }
});

// DELETE flashcard
router.delete('/:id', async (req, res) => {
  try {
    const flashcard = await Flashcard.findByIdAndDelete(req.params.id);
    
    if (!flashcard) {
      return res.status(404).json({ error: 'Flashcard not found' });
    }
    
    res.json({ message: 'Flashcard deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting flashcard', message: error.message });
  }
});

// DELETE multiple flashcards
router.delete('/batch', async (req, res) => {
  try {
    const { ids } = req.body;
    
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'IDs array is required' });
    }
    
    const result = await Flashcard.deleteMany({ _id: { $in: ids } });
    
    res.json({
      message: `${result.deletedCount} flashcards deleted successfully`,
      deleted_count: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting flashcards', message: error.message });
  }
});

module.exports = router;

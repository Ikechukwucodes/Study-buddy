import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './components/Home';
import StudySession from './components/StudySession';
import SavedFlashcards from './components/SavedFlashcards';
import { FlashcardProvider } from './context/FlashcardContext';
import './App.css';

function App() {
  return (
    <FlashcardProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/study" element={<StudySession />} />
              <Route path="/saved" element={<SavedFlashcards />} />
            </Routes>
          </main>
        </div>
      </Router>
    </FlashcardProvider>
  );
}

export default App;
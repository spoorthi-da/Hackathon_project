import React from 'react';
import './App.css';
import Header from './components/Header';

import Footer from './components/Footer';
import FloatingSupport from './components/FloatingSupport';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Evidence from './pages/Evidence';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<Evidence />} />
          <Route path="/evidence" element={<Evidence />} />
         
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
        <FloatingSupport />
      </BrowserRouter>
    </div>
  );
}

export default App;

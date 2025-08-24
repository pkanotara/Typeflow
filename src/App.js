import React, { useState } from "react";
import TypingTest from "./components/TypingTest";
import Results from "./components/Results";
import "./App.css";

const DURATIONS = [15, 30, 60, 120];

function App() {
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [duration, setDuration] = useState(DURATIONS[0]);

  const handleFinish = (data) => {
    setResults(data);
    setShowResults(true);
  };

  const handleRestart = () => {
    setShowResults(false);
    setResults(null);
  };

  return (
    <div className="bg-root">
      <div className="accentbar" />
      <header className="sticky-header">
        <h1>
          <span className="brand">Monkey</span>
          <span className="brand2">Type</span>
          <span className="subtitle">clone</span>
        </h1>
        <nav className="mode-bar" aria-label="Typing test duration selector">
          {DURATIONS.map((d) => (
            <button
              key={d}
              tabIndex={0}
              type="button"
              aria-pressed={duration === d}
              onClick={() => setDuration(d)}
              className={`mode-btn${duration === d ? " active" : ""}`}
              disabled={showResults}
            >
              {d}
              <span className="btn-sec">sec</span>
            </button>
          ))}
        </nav>
      </header>
      <main>
        {showResults ? (
          <Results results={results} onRestart={handleRestart} />
        ) : (
          <TypingTest onFinish={handleFinish} duration={duration} />
        )}
      </main>
      <footer>
        <span className="footer-credit">
          Inspired by Monkeytype. <span role="img" aria-label="">🐒</span>
        </span>
      </footer>
    </div>
  );
}

export default App;

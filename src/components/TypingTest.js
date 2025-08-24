import React, { useEffect, useRef, useState } from "react";
import Timer from "./Timer";

const WORDS = [
  "without", "hand", "more", "get", "same", "now", "new", "mean",
  "time", "day", "under", "see", "could", "be", "tell", "just",
  "if", "who", "by", "run", "leave", "only", "year",
  "last", "with", "over", "after", "turn", "of", "school",
  "that", "feel", "there", "place", "most", "out", "too", "life"
];

const BATCH_SIZE = 60; // Number of words per cycle (reshuffle as needed for long tests)

function shuffle(arr) {
  return arr.concat().sort(() => Math.random() - 0.5);
}

function TypingTest({ onFinish, duration }) {
  const [wordList, setWordList] = useState([]);
  const [input, setInput] = useState("");
  const [currentWord, setCurrentWord] = useState(0);
  const [typedHistory, setTypedHistory] = useState([]);
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [timerExpired, setTimerExpired] = useState(false);
  const [finishedNaturally, setFinishedNaturally] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [perSecondStats, setPerSecondStats] = useState([]);

  const inputRef = useRef();
  const cardRef = useRef();

  // Resets on duration change or Restart
  useEffect(() => {
    setWordList(shuffle(WORDS).slice(0, BATCH_SIZE));
    setInput("");
    setCurrentWord(0);
    setTypedHistory([]);
    setIsActive(false);
    setTimeLeft(duration);
    setTimerExpired(false);
    setFinishedNaturally(false);
    setHoveredIndex(null);
    setPerSecondStats([]);
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 60);
  }, [duration]);

  // Timer loop
  useEffect(() => {
    if (isActive && timeLeft > 0 && !finishedNaturally) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (isActive && (timeLeft === 0 || finishedNaturally)) finishTest();
  }, [isActive, timeLeft, finishedNaturally]);

  // Per-second WPM/accuracy log
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      const correct = typedHistory.filter(w => w && w.correct).length;
      const incorrect = typedHistory.filter(w => w && !w.correct).length;
      const charsCorrect = typedHistory.reduce((total, w, i) =>
        total + (w ?
          Array.from(w.value).filter((char, j) => wordList[i] && wordList[i][j] === char).length
          : 0)
        , 0);
      const charsTyped = typedHistory.reduce((total, w) => total + (w ? w.value.length : 0), 0);
      const elapsed = duration - timeLeft + 1;
      const wpm = elapsed > 0 ? Math.round(correct / (elapsed / 60)) : 0;
      const acc = charsTyped > 0 ? Math.round((charsCorrect / charsTyped) * 100) : 0;
      setPerSecondStats(ps => [...ps, { wpm, acc, second: duration - timeLeft, correct, incorrect }]);
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [isActive, timeLeft, typedHistory, duration, wordList]);

  function handleInput(e) {
    if (!isActive && !timerExpired && !finishedNaturally) setIsActive(true);

    const value = e.target.value;
    if (finishedNaturally) return; // Don't allow input after finished

    if (value.endsWith(" ")) {
      handleWord(value.trim());
      setInput("");
    } else {
      setInput(value);
    }
  }

  function handleWord(typedWord) {
    setTypedHistory((h) => [
      ...h,
      { value: typedWord, correct: typedWord === wordList[currentWord] }
    ]);
    // Infinite words: refill if necessary, just like Monkeytype!
    if (currentWord + 1 >= wordList.length && timeLeft > 0) {
      const newWords = shuffle(WORDS).slice(0, BATCH_SIZE);
      setWordList(newWords);
      setCurrentWord(0);
      setTypedHistory([]);
    } else if (currentWord + 1 >= wordList.length) {
      setCurrentWord(currentWord + 1);
      setFinishedNaturally(true);
      setTimeout(() => setInput(""), 1);
    } else {
      setCurrentWord((w) => w + 1);
    }
  }

  function finishTest() {
    setTimerExpired(true);
    setIsActive(false);

    let correct = 0,
      incorrect = 0,
      charCorrect = 0,
      charIncorrect = 0,
      charTotal = 0;
    typedHistory.forEach((entry, idx) => {
      if (entry) {
        if (entry.value === wordList[idx]) correct++;
        else incorrect++;
        for (let i = 0; i < entry.value.length; i++) {
          if (wordList[idx] && wordList[idx][i] === entry.value[i])
            charCorrect++;
          else charIncorrect++;
        }
        charTotal += entry.value.length;
      }
    });
    if (!finishedNaturally && input.length > 0 && currentWord < wordList.length) {
      if (input === wordList[currentWord]) correct++;
      else incorrect++;
      for (let i = 0; i < input.length; i++) {
        if (wordList[currentWord] && wordList[currentWord][i] === input[i])
          charCorrect++;
        else charIncorrect++;
      }
      charTotal += input.length;
    }

    const minutes = duration / 60;
    const wpm = Math.round(correct / minutes);
    const accuracy = charTotal > 0 ? Math.round((charCorrect / charTotal) * 100) : 0;

    onFinish({
      wpm, accuracy, correct, incorrect,
      charCorrect, charIncorrect, time: duration,
      history: perSecondStats
    });
  }

  function handleRestart() {
    setWordList(shuffle(WORDS).slice(0, BATCH_SIZE));
    setInput("");
    setCurrentWord(0);
    setTypedHistory([]);
    setIsActive(false);
    setTimeLeft(duration);
    setTimerExpired(false);
    setFinishedNaturally(false);
    setHoveredIndex(null);
    setPerSecondStats([]);
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 60);
  }

  // Keyboard accessibility
  function handleCardFocus() {
    if (inputRef.current) inputRef.current.focus();
  }

  return (
    <div
      className="testwrap"
      tabIndex={0}
      ref={cardRef}
      onFocus={handleCardFocus}
      aria-label="typing test area"
      style={{ position: "relative" }}
    >
      {finishedNaturally && (
        <div className="test-done-overlay">
          <span>Test Complete!</span>
        </div>
      )}
      <Timer timeLeft={timeLeft} />
      <div
        className="word-list-pro"
        onClick={() => inputRef.current && inputRef.current.focus()}
        tabIndex={-1}
        aria-label="words to type"
      >
        {wordList.map((word, i) => (
          <span
            key={i}
            className={
              "word" +
              (i === currentWord ? " current-pro" : "") +
              (typedHistory[i]
                ? typedHistory[i].correct
                  ? " correct"
                  : " incorrect"
                : "") +
              (typedHistory[i] && hoveredIndex === i ? " hovered-past-word" : "")
            }
            onMouseEnter={() => typedHistory[i] && setHoveredIndex(i)}
            onMouseLeave={() => hoveredIndex === i && setHoveredIndex(null)}
            onTouchStart={() => typedHistory[i] && setHoveredIndex(i)}
            onTouchEnd={() => hoveredIndex === i && setHoveredIndex(null)}
          >
            {word.split("").map((char, j) => {
              let className = "";
              if (i === currentWord && input[j]) {
                className =
                  input[j] === char
                    ? "letter correct"
                    : "letter incorrect";
              }
              return <span key={j} className={className}>{char}</span>;
            })}
          </span>
        ))}
      </div>
      <input
        ref={inputRef}
        className="typing-input-pro"
        autoFocus
        disabled={timerExpired || finishedNaturally}
        value={input}
        onChange={handleInput}
        onBlur={() => cardRef.current && cardRef.current.focus()}
        spellCheck={false}
        aria-label="typing input"
      />
      <div className="pro-stats-bar">
        <span>
          Word: {currentWord + 1 > wordList.length ? wordList.length : currentWord + 1} / {wordList.length}
        </span>
        <button className="pro-main-btn" onClick={handleRestart}>
          Restart
        </button>
        <span>Time: {timeLeft}s</span>
      </div>
    </div>
  );
}

export default TypingTest;

import React from "react";

function Timer({ timeLeft }) {
  return (
    <div style={{ textAlign: "center", marginBottom: "2.3em" }}>
      <span style={{
        fontSize: "2.3em",
        color: timeLeft < 6 ? "#ff6363" : "#ffd638",
        fontWeight: 800,
        letterSpacing: "0.1em",
        textShadow: timeLeft < 6 ? "0 3px 22px #ff636388" : ""
      }}>
        {timeLeft}s
      </span>
    </div>
  );
}

export default Timer;

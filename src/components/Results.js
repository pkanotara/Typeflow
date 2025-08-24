import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend, Filler);

function Results({ results, onRestart }) {
  const history = results.history || [];
  const wpmData = history.map(d => d.wpm);
  const accData = history.map(d => d.acc);
  const labels = history.map((d, i) => i + 1);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'WPM',
        data: wpmData,
        fill: true,
        backgroundColor: 'rgba(89,243,230,0.15)',
        borderColor: '#59f3e6',
        borderWidth: 2,
        cubicInterpolationMode: "monotone",
        pointRadius: 1.5,
        tension: 0.3,
        yAxisID: 'y',
      },
      {
        label: 'Accuracy %',
        data: accData,
        borderColor: '#ffbe40',
        borderWidth: 2,
        fill: false,
        cubicInterpolationMode: "monotone",
        pointRadius: 1.3,
        borderDash: [5,4],
        tension: 0.43,
        yAxisID: 'y1',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, labels: { color: "#fff" } },
      tooltip: { mode: 'nearest', intersect: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: "#59f3e6" },
        title: { display: true, text: 'WPM', color: "#59f3e6" }
      },
      y1: {
        beginAtZero: true,
        max: 100,
        position: 'right',
        grid: { drawOnChartArea: false },
        ticks: { color: "#ffbe40" },
        title: { display: true, text: 'Accuracy (%)', color: "#ffbe40" }
      },
      x: {
        ticks: { color: "#bdbdbd" },
        title: { display: true, text: "Seconds", color: "#fff" }
      }
    }
  };

  return (
    <div style={{
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
      alignItems: "center"
    }}>
      <h2 style={{
        color: "#ffd638",
        fontSize: "2.3em",
        letterSpacing: "0.02em",
        marginBottom: ".58em"
      }}>Results</h2>

      {/* Big numbers in tiles */}
      <div
        style={{
          display: "flex",
          gap: "2.3em",
          justifyContent: "center",
          marginBottom: "1.6em",
          flexWrap: "wrap"
        }}
      >
        <div className="result-tile">
          <div className="result-label">WPM</div>
          <div className="result-value">{results.wpm}</div>
        </div>
        <div className="result-tile">
          <div className="result-label">Accuracy</div>
          <div className="result-value">{results.accuracy}%</div>
        </div>
        <div className="result-tile">
          <div className="result-label">Correct</div>
          <div className="result-value">{results.correct}</div>
        </div>
        <div className="result-tile">
          <div className="result-label">Incorrect</div>
          <div className="result-value">{results.incorrect}</div>
        </div>
        <div className="result-tile">
          <div className="result-label">Test Time</div>
          <div className="result-value">{results.time}s</div>
        </div>
      </div>

      {/* Per-second graph */}
      <div className="results-graph-outer"
        style={{
          width: "98vw",
          maxWidth: 700,
          minHeight: 210,
          height: 260,
          margin: "1.4em auto 1.7em auto",
          background: "#16181fdd",
          borderRadius: "14px",
          boxShadow: "0 4px 34px #0009"
        }}
      >
        <Line data={chartData} options={chartOptions} />
      </div>

      <button
        onClick={onRestart}
        className="pro-main-btn"
        style={{ marginTop: "1.2em" }}>
        Try Again
      </button>
    </div>
  );
}

export default Results;

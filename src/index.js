import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./App.css";
import "./index.css"; // If you want to use inswx.css styles

const container = document.getElementById("root");
const root = createRoot(container);
root.render(<App />);

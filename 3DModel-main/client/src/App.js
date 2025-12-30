import React, { useState } from "react";
import "./App.css";
import ModelViewer from "./ModelViewer";

function Button({ children, onClick, className, disabled }) {
  return (
    <button onClick={onClick} className={`button ${className}`} disabled={disabled}>
      {children}
    </button>
  );
}

function Input({ value, onChange, placeholder, className }) {
  return (
    <input
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`input ${className}`}
    />
  );
}

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [modelUrl, setModelUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/generate-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.url) {
        setModelUrl(`http://localhost:5000${data.url}?t=${Date.now()}`);
      }
    } catch (err) {
      console.error("Error generating model:", err);
    }
    setLoading(false);
  };

  return (
    <div className="app-layout">
      <div className="left-panel">
        <h2
          style={{
            fontFamily: "Poppins, sans-serif",
            fontSize: "3rem",
            fontWeight: "900",
            background: "linear-gradient(135deg,rgb(249, 63, 175), #7873f5)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "2px",
            margin: "0",
            padding: "0.5rem 0",
          }}
        >
          model.ai
        </h2>
        <Input
          placeholder="Describe the model to generate..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="prompt-input"
        />
        <Button onClick={handleSubmit} className="generate-button" disabled={loading}>
          {loading ? "Wait..." : "Generate 3D Model"}
        </Button>
        <div className="footer">
          <p>© 2025 Saurav Kumar. All rights reserved.</p>
        </div>
      </div>

      <div className="right-panel">
        <div className="preview-container full-height">
          {modelUrl ? (
            <ModelViewer url={modelUrl} />
          ) : (
            <div className="empty-preview">No model yet</div>
          )}
        </div>
      </div>
    </div>
  );
}

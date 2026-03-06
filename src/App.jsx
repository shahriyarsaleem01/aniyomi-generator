import { useState } from "react";

export default function App() {
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeWebsite = async () => {
    if (!url) return;
    setLoading(true);
    setError("");
    setCode("");

    try {
      const response = await fetch("http://aniyomi-generator-production.up.railway.app/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (data.success) {
        setCode(data.code);
      } else {
        setError(data.error || "Something went wrong!");
      }
    } catch (err) {
      setError("Could not connect to server. Is it running?");
    }

    setLoading(false);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    alert("Code copied to clipboard!");
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: "text/plain" });
    const url2 = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url2;
    a.download = "AniyomiExtension.kt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url2);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Arial, sans-serif",
      padding: "20px"
    }}>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h1 style={{
          color: "#e94560",
          fontSize: "2.5rem",
          margin: "0",
          textShadow: "0 0 20px rgba(233,69,96,0.5)"
        }}>
          🎌 Aniyomi Extension Generator
        </h1>
        <p style={{ color: "#a8b2d8", marginTop: "10px", fontSize: "1.1rem" }}>
          Paste any anime or manga website URL and get an Aniyomi extension instantly!
        </p>
      </div>

      <div style={{
        background: "rgba(255,255,255,0.05)",
        borderRadius: "16px",
        padding: "30px",
        width: "100%",
        maxWidth: "700px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
      }}>
        <input
          type="text"
          placeholder="https://example-anime-site.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{
            width: "100%",
            padding: "14px 20px",
            borderRadius: "10px",
            border: "2px solid #e94560",
            background: "rgba(255,255,255,0.1)",
            color: "white",
            fontSize: "1rem",
            outline: "none",
            boxSizing: "border-box",
            marginBottom: "16px"
          }}
        />

        <button
          onClick={analyzeWebsite}
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "10px",
            border: "none",
            background: loading ? "#555" : "linear-gradient(90deg, #e94560, #0f3460)",
            color: "white",
            fontSize: "1.1rem",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: "bold",
            transition: "all 0.3s"
          }}
        >
          {loading ? "⏳ Analyzing website & generating extension..." : "🚀 Generate Extension"}
        </button>
      </div>

      {error && (
        <div style={{
          marginTop: "20px",
          background: "rgba(233,69,96,0.2)",
          border: "1px solid #e94560",
          borderRadius: "10px",
          padding: "16px",
          color: "#e94560",
          width: "100%",
          maxWidth: "700px"
        }}>
          ❌ {error}
        </div>
      )}

      {code && (
        <div style={{
          marginTop: "30px",
          width: "100%",
          maxWidth: "700px",
          background: "rgba(255,255,255,0.05)",
          borderRadius: "16px",
          padding: "24px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px"
          }}>
            <h2 style={{ color: "#e94560", margin: 0 }}>✅ Generated Extension Code</h2>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={copyCode}
                style={{
                  padding: "8px 20px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#e94560",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: "bold"
                }}
              >
                📋 Copy Code
              </button>
              <button
                onClick={downloadCode}
                style={{
                  padding: "8px 20px",
                  borderRadius: "8px",
                  border: "2px solid #e94560",
                  background: "#0f3460",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: "bold"
                }}
              >
                💾 Download .kt File
              </button>
            </div>
          </div>
          <pre style={{
            background: "rgba(0,0,0,0.4)",
            borderRadius: "10px",
            padding: "20px",
            color: "#a8ffa8",
            overflowX: "auto",
            fontSize: "0.85rem",
            maxHeight: "500px",
            overflowY: "auto"
          }}>
            {code}
          </pre>
        </div>
      )}
    </div>
  );
}
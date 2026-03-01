import { useState, useRef, useEffect } from "react";

// Mengambil URL dari .env, fallback ke localhost jika tidak ditemukan
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/chat";

const INITIAL_MESSAGES = [
  {
    role: "assistant",
    content: "Halo! Aku TanyaWayan 👋\n\nSiap bantu kamu belajar coding — dari algoritma, struktur data, sampai konsep framework modern. Ada yang mau ditanyain?",
  },
];

const SAMPLE_QUESTIONS = [
  "Apa itu rekursi?",
  "Jelaskan perbedaan array & linked list",
  "Apa itu Big O Notation?",
  "Cara kerja async/await?",
];

function TypingIndicator() {
  return (
    <div className="flex justify-start mb-4 items-end gap-2">
      <div
        style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "white", fontSize: 11, fontWeight: 700, flexShrink: 0,
          fontFamily: "'DM Mono', monospace",
        }}
      >TW</div>
      <div style={{
        background: "white", borderRadius: "18px 18px 18px 4px",
        padding: "12px 16px", boxShadow: "0 1px 8px rgba(0,0,0,0.08)",
        border: "1px solid #f0f0f0",
      }}>
        <div style={{ display: "flex", gap: 5, alignItems: "center", height: 16 }}>
          {[0, 150, 300].map((delay) => (
            <div
              key={delay}
              style={{
                width: 7, height: 7, borderRadius: "50%",
                background: "#a5b4fc",
                animation: "bounce 1.2s infinite",
                animationDelay: `${delay}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CodeBlock({ code, lang }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div style={{ position: "relative", margin: "8px 0", borderRadius: 10, overflow: "hidden", border: "1px solid #2d2d3a" }}>
      <div style={{ background: "#1e1e2e", padding: "6px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: "#7c7cac", fontSize: 11, fontFamily: "'DM Mono', monospace" }}>{lang || "code"}</span>
        <button onClick={handleCopy} style={{ background: "none", border: "none", color: "#7c7cac", cursor: "pointer", fontSize: 11, padding: "2px 6px", borderRadius: 4, transition: "color 0.2s" }}>
          {copied ? "✓ Copied!" : "Copy"}
        </button>
      </div>
      <pre style={{ background: "#1e1e2e", color: "#cdd6f4", padding: "14px 16px", margin: 0, fontSize: 13, overflowX: "auto", fontFamily: "'DM Mono', monospace", lineHeight: 1.6 }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderContent(content) {
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", content: content.slice(lastIndex, match.index) });
    }
    parts.push({ type: "code", lang: match[1], content: match[2].trim() });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < content.length) {
    parts.push({ type: "text", content: content.slice(lastIndex) });
  }

  return parts.map((part, i) => {
    if (part.type === "code") {
      return <CodeBlock key={i} code={part.content} lang={part.lang} />;
    }
    const lines = part.content.split("\n");
    return (
      <div key={i}>
        {lines.map((line, li) => {
          const boldRegex = /\*\*(.*?)\*\*/g;
          const segments = [];
          let last = 0;
          let bm;
          while ((bm = boldRegex.exec(line)) !== null) {
            if (bm.index > last) segments.push(<span key={last}>{line.slice(last, bm.index)}</span>);
            segments.push(<strong key={bm.index} style={{ fontWeight: 700 }}>{bm[1]}</strong>);
            last = bm.index + bm[0].length;
          }
          if (last < line.length) segments.push(<span key={last}>{line.slice(last)}</span>);
          return (
            <p key={li} style={{ margin: li === lines.length - 1 ? 0 : "0 0 4px" }}>
              {segments.length > 0 ? segments : line}
            </p>
          );
        })}
      </div>
    );
  });
}

function MessageBubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: 16, alignItems: "flex-end", gap: 8 }}>
      {!isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "white", fontSize: 11, fontWeight: 700, fontFamily: "'DM Mono', monospace",
        }}>TW</div>
      )}
      <div style={{
        maxWidth: "75%", padding: "12px 16px", borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        background: isUser ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "white",
        color: isUser ? "white" : "#1e1e2e",
        boxShadow: isUser ? "0 4px 15px rgba(99,102,241,0.35)" : "0 1px 8px rgba(0,0,0,0.08)",
        border: isUser ? "none" : "1px solid #f0f0f0",
        fontSize: 14, lineHeight: 1.65,
        fontFamily: "'DM Sans', sans-serif",
        whiteSpace: "pre-wrap"
      }}>
        {renderContent(message.content)}
      </div>
      {isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
          background: "#e8e8f0",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#6366f1", fontSize: 10, fontWeight: 700, fontFamily: "'DM Mono', monospace",
        }}>KAMU</div>
      )}
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Fungsi pengiriman pesan ke Backend
  const handleSend = async (text) => {
    if (!text.trim() || isLoading) return;
    
    const userMsg = { role: "user", content: text.trim() };
    const updatedMessages = [...messages, userMsg];
    
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // Potong pesan sambutan awal agar tidak ikut dikirim ke AI
          messages: updatedMessages.slice(1),
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil respons dari server");
      }

      const data = await response.json();
      
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);

    } catch (error) {
      console.error("Error Fetching:", error);
      setMessages((prev) => [...prev, { 
        role: "assistant", 
        content: "⚠️ Waduh, koneksi ke server terputus nih. Coba pastikan backend-nya sudah jalan ya!" 
      }]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f4f4f8; }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .message-new { animation: fadeSlideIn 0.3s ease forwards; }
        textarea:focus { outline: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 10px; }
        .sample-chip:hover { background: #ede9fe; border-color: #a78bfa; color: #5b21b6; transform: translateY(-1px); }
      `}</style>

      <div style={{ fontFamily: "'DM Sans', sans-serif", height: "100vh", display: "flex", flexDirection: "column", background: "#f4f4f8" }}>

        {/* Header */}
        <header style={{
          background: "white", borderBottom: "1px solid #ebebf0",
          padding: "0 24px", height: 64, display: "flex", alignItems: "center",
          justifyContent: "space-between", flexShrink: 0,
          boxShadow: "0 1px 12px rgba(0,0,0,0.06)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 42, height: 42, borderRadius: "50%",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", fontWeight: 700, fontSize: 13, fontFamily: "'DM Mono', monospace",
              boxShadow: "0 4px 14px rgba(99,102,241,0.4)",
            }}>TW</div>
            <div>
              <div style={{ fontWeight: 700, color: "#1e1e2e", fontSize: 16, letterSpacing: -0.3 }}>TanyaWayan</div>
              <div style={{ fontSize: 12, color: "#22c55e", fontWeight: 500, display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
                Online · Siap bantu belajar
              </div>
            </div>
          </div>
          <div style={{
            background: "#f0f0ff", border: "1px solid #e0e0ff", borderRadius: 20,
            padding: "4px 14px", fontSize: 12, color: "#6366f1", fontWeight: 600,
            fontFamily: "'DM Mono', monospace",
          }}>
            Live API
          </div>
        </header>

        {/* Quick Questions */}
        <div style={{
          background: "white", borderBottom: "1px solid #ebebf0",
          padding: "10px 24px", display: "flex", gap: 8, overflowX: "auto",
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 12, color: "#9ca3af", whiteSpace: "nowrap", alignSelf: "center", marginRight: 4 }}>Coba tanya:</span>
          {SAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              className="sample-chip"
              onClick={() => handleSend(q)}
              disabled={isLoading}
              style={{
                whiteSpace: "nowrap", fontSize: 12, padding: "5px 12px",
                borderRadius: 20, border: "1px solid #e0e0ff",
                background: "#f8f8ff", color: "#6366f1", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                transition: "all 0.15s", flexShrink: 0,
              }}
            >{q}</button>
          ))}
        </div>

        {/* Chat Area */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 16px", maxWidth: 800, margin: "0 auto", width: "100%" }}>
          {messages.map((msg, i) => (
            <div key={i} className={i === messages.length - 1 ? "message-new" : ""}>
              <MessageBubble message={msg} />
            </div>
          ))}
          {isLoading && <TypingIndicator />}
          <div ref={endRef} />
        </div>

        {/* Input Area */}
        <div style={{
          background: "white", borderTop: "1px solid #ebebf0",
          padding: "16px 24px", flexShrink: 0,
        }}>
          <div style={{
            display: "flex", gap: 12, alignItems: "flex-end",
            maxWidth: 800, margin: "0 auto",
          }}>
            <div style={{ flex: 1, position: "relative" }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Tanya apa saja tentang coding... (Enter untuk kirim)"
                rows={1}
                disabled={isLoading}
                style={{
                  width: "100%", resize: "none", padding: "12px 16px",
                  borderRadius: 16, border: "2px solid #e8e8f0",
                  fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                  color: "#1e1e2e", lineHeight: 1.5, maxHeight: 160,
                  transition: "border-color 0.2s",
                  background: isLoading ? "#f8f8fa" : "white",
                }}
                onFocus={(e) => { e.target.style.borderColor = "#6366f1"; }}
                onBlur={(e) => { e.target.style.borderColor = "#e8e8f0"; }}
              />
            </div>
            <button
              onClick={() => handleSend(input)}
              disabled={isLoading || !input.trim()}
              style={{
                width: 46, height: 46, borderRadius: 14, border: "none",
                background: isLoading || !input.trim()
                  ? "#e8e8f0"
                  : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: isLoading || !input.trim() ? "#9ca3af" : "white",
                cursor: isLoading || !input.trim() ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, transition: "all 0.2s",
                boxShadow: isLoading || !input.trim() ? "none" : "0 4px 14px rgba(99,102,241,0.4)",
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style={{ width: 20, height: 20 }}>
                <path d="M3.478 2.405a.75.75 0 0 0-.926.94l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.405Z" />
              </svg>
            </button>
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: "#c0c0cc", marginTop: 10, fontFamily: "'DM Mono', monospace" }}>
            TanyaWayan · Powered by Azure OpenAI
          </p>
        </div>
      </div>
    </>
  );
}
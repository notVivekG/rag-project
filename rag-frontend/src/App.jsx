import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { askQuestion } from './services/api'

function App() {
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleUserQuestion = async (e) => {
    e.preventDefault();

    if(!question.trim()){
      alert("Please enter a question.");
      return 
    } 

    try {
      setQuestion(question)
      setAnswer("")
      setLoading(true)

      const data = await askQuestion(question);
      
      setAnswer(data.answer);
    } catch (err) {
      setError(err.message || "Failed to reach Backend Server")
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "50px auto",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <form onSubmit={handleUserQuestion}>
      <h1>Local RAG Chatbot</h1>
      <label htmlFor="question-input" style={{ display: "block", marginBottom: "10px" }}>
        <h3>Ask a question:</h3>
      </label>
      <input
        id="question-input"
        type="text"
        placeholder="Ask a question..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        style={{
          width: "100%",
          padding: "12px",
          fontSize: "16px",
          marginBottom: "15px",
          boxSizing: "border-box",
        }}
      />

      <button
        type="submit"
        disabled={loading}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Loading..." : "Ask"}
      </button>
      </form>

      <div
        style={{
          marginTop: "30px",
          padding: "20px",
          border: "1px solid #ccc",
          borderRadius: "8px",
          minHeight: "100px",
        }}
      >
        {error && <div style={{ color: "red", marginBottom: "10px" }}>⚠️ Error: {error}</div>}
        <h3>Answer</h3>

        {answer ? (
          <ReactMarkdown>{answer}</ReactMarkdown>
        ) : (
          <p>No answer yet. Ask a question above.</p>
        )}
      </div>
    </div>
  );
}

export default App

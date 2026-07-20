import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import { askQuestion } from './services/api'

function App() {
  const [question, setQuestion] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState([])
  const [error, setError] = useState("")
  const chatStartRef = useRef(null)

  useEffect(()=>{
    chatStartRef.current?.scrollIntoView({
      behavior : "smooth",
    })
  }, [message])


  const handleUserQuestion = async (e) => {
    e.preventDefault();

    if(!question.trim()){
      setError("Please enter a question.");
      return 
    } 

    try {
      setError("")
      setLoading(true)

      const data = await askQuestion(question);

      setMessage((previous) => [
        ...previous,
        {
          role : "user",
          content : question,
        },
        {
          role : "assistant",
          content : data.answer,
          source : data.sources || []
        }
      ])

      setQuestion("")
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

      {error && (
        <div style={{
            marginTop: "20px",
            padding: "12px",
            backgroundColor: "#ffe6e6",
            color: "#b00020",
            border: "1px solid #ffb3b3",
            borderRadius: "6px",
        }}>
          {error}
        </div>
      )}

      <div
        style={{
          marginTop: "30px",
          padding: "20px",
          border: "1px solid #ccc",
          borderRadius: "8px",
          height: "400px",
          overflowY: "auto",
        }}
      >
        {
          message.length === 0 ? (<p>No conversation yet...</p>) :
          (
            message.map((item, index) => (
              <div 
              key={index} 
              ref={(el) => (chatStartRef.current = el)} 
              style={{marginBottom : "20px"}}
              >
                
                <strong>
                  {item.role === "user" ? "You" : "AI"}
                </strong>
                <ReactMarkdown>
                  {item.content}
                </ReactMarkdown>

                {item.role === "assistant" && 
                  (
                    <>
                    {item.source && item.source.length > 0 ? 
                      (
                        <>
                          <h4>Sources</h4>
                          <ul>
                            {item.source.map((source, srcIndex) => (
                              <li key={srcIndex}>
                                <strong>{source.document}</strong>
                                <br />
                                Chunk Id: {source.chunk_index}
                                <br />
                                Score: {source.score.toFixed(3)}
                                <br />
                                {source.text}
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : 
                      (<p>No sources retrieved</p>) 
                    }
                    </>
                  )
                }

                <hr />
              </div>
            ))
          )
        }
        
      </div>
    </div>
  );
}

export default App

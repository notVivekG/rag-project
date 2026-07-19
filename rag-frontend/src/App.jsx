import { useState } from 'react'
import ReactMarkdown from 'react-markdown'

function App() {
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleUserQuestion = async (e) => {
    e.preventDefault();

    if(!question.trim()) return ;

    setQuestion(question)
    setAnswer("")
    setLoading(true)

    try {
      const response = await fetch("http://localhost:5000/api/query",{
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({question}),
      })

      if(!response.ok){
        throw new Error(`Server returned status : ${response.status}`)
      }

      const data = await response.json();

      setAnswer(data.answer);
    } catch (err) {
      setError(err.message || "Failed to reach Backend Server")
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
        <h1>AI Resume Assistant</h1>
        <form onSubmit={handleUserQuestion}>
          <label htmlFor="question-input" style={{ display: "block", marginBottom: "5px" }}>
            Ask a question about Vivek's Resume:
          </label>
          <input 
            id='question-input'
            value={question}
            onChange={(e)=>{setQuestion(e.target.value)}}
            style={{marginBottom:'10px'}}
          />
          <button
            type='submit'
            disabled={loading}
          >
            {loading? "Asking..." : "Ask" }
          </button>
        </form>
      </div>
      <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
        {error && <div style={{ color: "red", marginBottom: "10px" }}>⚠️ Error: {error}</div>}
        <h3>Answer :</h3>
        {answer && (
          <div>
            <ReactMarkdown>{answer}</ReactMarkdown>
          </div>
        )}
      </div>
    </>
  )
}

export default App

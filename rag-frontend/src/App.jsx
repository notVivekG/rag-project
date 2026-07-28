import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { askQuestion } from "./services/api";

function App() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState([]);
  const [error, setError] = useState("");

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [message]);

  const handleUserQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const history = message.slice(-6);

      const data = await askQuestion(
          question,
          history
      );

      setMessage((previous) => [
        ...previous,
        {
          role: "user",
          content: question,
        },
        {
          role: "assistant",
          content: data.answer,
          source: data.sources || [],
        },
      ]);

      setQuestion("");
    } catch (err) {
      setError(err.message || "Failed to reach Backend Server");
    } finally {
      setLoading(false);
    }
  };

  function clearConversation() {
    setMessage([]);
    setQuestion("");
    setError("");
  }

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-10 px-4">
      <div className="w-full max-w-4xl bg-white rounded-none sm:rounded-2xl shadow-lg flex flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
              Resume RAG Assistant
            </h1>

            <p className="text-sm md:text-base text-gray-500 mt-2">
              Ask questions grounded in your indexed resume.
            </p>
          </div>

          <button
            onClick={clearConversation}
            disabled={message.length === 0}
            className="
              rounded-lg
              border
              border-red-300
              px-4
              py-2
              text-red-600
              hover:bg-red-50
              disabled:opacity-40
              disabled:cursor-not-allowed
              transition
            "
          >
            Clear Chat
          </button>
        </header>


        {/* Chat Area */}
        <div className="flex-1 border-t bg-slate-50 p-6 h-125 overflow-y-auto">
          {message.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-slate-700">
                  Start a Conversation
                </h2>

                <p className="mt-2 text-gray-500">
                  Ask anything about your resume.
                </p>
              </div>
            </div>
          ) : (
            message.map((item, index) => (
              <div
                key={index}
                className={`flex mb-6 ${
                  item.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[90%] md:max-w-[75%] rounded-2xl px-5 py-4 shadow-md ${
                    item.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-white border"
                  }`}
                >
                  <p
                    className={`mb-3 text-sm font-semibold ${
                      item.role === "user"
                        ? "text-blue-100"
                        : "text-gray-500"
                    }`}
                  >
                    {item.role === "user" ? "You" : "AI"}
                  </p>

                  <div className="prose max-w-none prose-sm">
                    <ReactMarkdown>
                      {item.content}
                    </ReactMarkdown>
                  </div>

                  {item.role === "assistant" &&
                  item.source &&
                  item.source.length > 0 && (
                    <details className="mt-6">
                      <summary className="cursor-pointer font-semibold text-blue-600">
                        Retrieved Sources ({item.source.length})
                      </summary>

                      <div className="space-y-3 mt-4">
                        {item.source.map((source, srcIndex) => (
                          <details
                            key={srcIndex}
                            className="rounded-xl border bg-slate-50"
                          >
                            <summary className="cursor-pointer px-4 py-3 font-medium text-sm md:text-base">
                              {source.document} • Chunk {source.chunk_index} • Score{" "}
                              {source.score.toFixed(3)}
                            </summary>

                            <div className="border-t p-4">
                              <p className="whitespace-pre-wrap text-gray-700">
                                {source.text}
                              </p>
                            </div>
                          </details>
                        ))}
                      </div>
                    </details>
                )}

                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start mb-6">
              <div className="bg-white border rounded-2xl px-5 py-4 shadow-md">
                <p className="text-sm font-semibold text-gray-500 mb-3">
                  AI
                </p>

                <div className="flex gap-2">
                  <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"></span>

                  <span
                    className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                    style={{ animationDelay: "0.15s" }}
                  ></span>

                  <span
                    className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                    style={{ animationDelay: "0.3s" }}
                  ></span>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef}></div>
        </div>

        {/* Form */}
        <div className="border-t bg-white p-4 shrink-0">
        <form onSubmit={handleUserQuestion} className="flex gap-3 items-center">
          {error && (
            <div className="mb-3 rounded-lg border border-red-300 bg-red-100 px-4 py-3 text-red-700">
              {error}
            </div>
          )}
          <input
            type="text"
            placeholder="Ask anything about the resume..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="
              flex-1
              rounded-xl
              border
              border-gray-300
              px-4
              py-3
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
            "
          />

          <button
            type="submit"
            disabled={loading}
            className="
              rounded-xl
              bg-blue-600
              px-6
              py-3
              text-white
              font-medium
              hover:bg-blue-700
              disabled:bg-gray-400
              transition
            "
          >
            Ask
          </button>
        </form>
        </div>

      </div>
    </div>
  );
}

export default App;
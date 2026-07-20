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

      const data = await askQuestion(question);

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

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-10 px-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg flex flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b px-8 py-6">
          <h1 className="text-3xl font-bold text-slate-800">
            Resume RAG Assistant
          </h1>

          <p className="text-gray-500 mt-2">
            Ask questions grounded in your indexed resume.
          </p>
        </header>

        {/* Form */}
        <div className="p-6">
          <form onSubmit={handleUserQuestion}>
            <label
              htmlFor="question-input"
              className="block mb-3 font-semibold text-slate-700"
            >
              Ask a Question
            </label>

            <input
              id="question-input"
              type="text"
              placeholder="Ask a question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="
                w-full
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
                mt-4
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
              {loading ? "Loading..." : "Ask"}
            </button>
          </form>

          {error && (
            <div className="mt-5 rounded-lg border border-red-300 bg-red-100 px-4 py-3 text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 border-t bg-slate-50 p-6 h-[500px] overflow-y-auto">
          {message.length === 0 ? (
            <p className="text-center text-gray-500">
              No conversation yet...
            </p>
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
                  className={`max-w-[75%] rounded-2xl px-5 py-4 shadow-md ${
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
                      <div className="mt-6">
                        <h3 className="mb-3 font-semibold">
                          Retrieved Sources
                        </h3>

                        <div className="space-y-3">
                          {item.source.map(
                            (source, srcIndex) => (
                              <div
                                key={srcIndex}
                                className="rounded-xl border bg-slate-50 p-4"
                              >
                                <p>
                                  <strong>Document:</strong>{" "}
                                  {source.document}
                                </p>

                                <p>
                                  <strong>Chunk:</strong>{" "}
                                  {source.chunk_index}
                                </p>

                                <p>
                                  <strong>Score:</strong>{" "}
                                  {source.score.toFixed(3)}
                                </p>

                                <hr className="my-3" />

                                <p className="whitespace-pre-wrap text-xs text-gray-700">
                                  {source.text}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            ))
          )}

          <div ref={chatEndRef}></div>
        </div>
      </div>
    </div>
  );
}

export default App;
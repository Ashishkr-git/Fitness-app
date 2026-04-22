import React, { useState, useContext, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { MessageSquare, X, Send, Loader2, Bot } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const PlannerBot = ({ onScheduleGenerated }) => {
  const { user } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // New Chat History State
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am your Executive AI. Say 'hi' to chat, or type '**Plan my day**' to generate your optimal schedule.",
    },
  ]);

  const messagesEndRef = useRef(null);

  // Auto-scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!input.trim() || !user?._id) return;

    const userMsg = input;
    setInput(""); // Clear input instantly for snappy UX
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setIsGenerating(true);

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/users/${user._id}/bot`,
        { message: userMsg },
      );

      const botReply = res.data.reply;
      setMessages((prev) => [...prev, { sender: "bot", text: botReply }]);

      // If the AI generated a planner, update the dashboard instantly!
      if (res.data.isPlanner && onScheduleGenerated) {
        onScheduleGenerated(botReply);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "System error. Disconnected from AI server." },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed z-50 font-sans bottom-6 right-6">
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-80 md:w-96 bg-white border border-gray-200 shadow-2xl flex flex-col h-[500px] animate-fadeIn">
          {/* Header */}
          <div className="flex items-center justify-between p-4 text-white bg-black">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4" />
              <h3 className="text-[10px] font-bold tracking-widest uppercase">
                Executive AI
              </h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 transition-colors hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Interface */}
          <div className="flex-1 overflow-y-auto p-4 bg-[#fafafa] space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] p-3 text-sm ${msg.sender === "user" ? "bg-black text-white" : "bg-white border border-gray-200 text-gray-800"}`}
                >
                  {msg.sender === "user" ? (
                    <p>{msg.text}</p>
                  ) : (
                    <div className="prose-sm prose text-current max-w-none">
                      <ReactMarkdown
                        components={{
                          h3: ({ node, ...props }) => (
                            <h3
                              className="pb-1 mt-4 mb-2 text-xs font-bold tracking-widest text-current uppercase border-b border-gray-200"
                              {...props}
                            />
                          ),
                          ul: ({ node, ...props }) => (
                            <ul
                              className="pl-4 space-y-1 list-disc"
                              {...props}
                            />
                          ),
                          li: ({ node, ...props }) => (
                            <li
                              className="py-0.5 text-xs font-medium"
                              {...props}
                            />
                          ),
                          strong: ({ node, ...props }) => (
                            <strong
                              className="font-bold text-current"
                              {...props}
                            />
                          ),
                          p: ({ node, ...props }) => (
                            <p
                              className="mb-2 text-xs font-medium leading-relaxed last:mb-0"
                              {...props}
                            />
                          ),
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Loading Bubble */}
            {isGenerating && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 p-3 text-gray-400 bg-white border border-gray-200">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span className="text-[10px] font-bold tracking-widest uppercase">
                    Thinking...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-100">
            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 p-3 text-xs font-medium transition-colors bg-transparent border border-gray-200 focus:outline-none focus:border-black"
              />
              <button
                type="submit"
                disabled={isGenerating || !input.trim()}
                className="flex items-center justify-center p-3 text-white transition-colors bg-black hover:bg-gray-800 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 ${isOpen ? "bg-gray-200 text-black" : "bg-black text-white"}`}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageSquare className="w-6 h-6" />
        )}
      </button>
    </div>
  );
};

export default PlannerBot;

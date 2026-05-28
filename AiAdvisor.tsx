import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, HelpCircle, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { ChatMessage } from "../types";

export default function AiAdvisor() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      role: "assistant",
      text: "Hello! I am your **Deep Learning & Computer Vision Academic Advisor**. 🎓 \n\nI can answer questions about YOLOv8, Deep SORT, Kalman Filters, or help you debug your Python tracking pipeline. If you are experiencing **webcam not opening errors**, **missing weight files**, or **slow FPS rates**, let me know and I'll write the targeted fix codes for you!",
      timestamp: new Date().toLocaleTimeString(),
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || userInput.trim();
    if (!text) return;
    if (!textToSend) setUserInput("");
    setErrorText(null);

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.map((m) => ({ role: m.role, text: m.text }))
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Internal response exception");
      }

      const assistantMsg: ChatMessage = {
        id: Math.random().toString(),
        role: "assistant",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorText(err?.message || "Failed to establish server connection. Is your API Key set in Secrets?");
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    "How does the Kalman Filter predict track paths?",
    "Why does my webcam screen display empty frames?",
    "Write Python code to trigger YOLO on GPU",
    "What is the difference between Mahalanobis and Cosine distance?"
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[550px]">
      {/* Sidebar tips */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Academic Prompt Templates</h4>
          <div className="space-y-1.5ClassName flex flex-col">
            {sampleQuestions.map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="w-full text-left p-2.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 text-xs transition-colors cursor-pointer block leading-normal font-sans"
                id={`advisor_sample_btn_${q.slice(0, 10)}`}
              >
                &ldquo;{q}&rdquo;
              </button>
            ))}
          </div>
        </div>

        <div className="bg-indigo-900 p-4 rounded-xl text-white space-y-2 shadow-md">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-200">System Information</h4>
          <p className="text-[11px] text-indigo-150 leading-relaxed">
            Requests are processed directly via high-density <strong>Gemini 3.5 Flash</strong> models server-side, protecting internal developer authorization credentials.
          </p>
        </div>
      </div>

      {/* Main chat window container */}
      <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col h-[550px] shadow-sm">
        {/* Header indicator */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-bounce"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-slate-700">Gemini 3.5 CV Lab Copilot</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">STATUS: ONLINE</span>
        </div>

        {/* Messages list pane */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
          {messages.map((m) => {
            const isUser = m.role === "user";
            return (
              <div key={m.id} className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-indigo-600"}`}>
                  {isUser ? <User size={14} /> : <Sparkles size={14} />}
                </div>

                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed border ${
                    isUser 
                      ? "bg-indigo-600 text-white border-indigo-600 rounded-tr-none" 
                      : "bg-white text-slate-800 border-slate-200 rounded-tl-none whitespace-pre-wrap shadow-sm"
                  }`}>
                    {m.text}
                  </div>
                  <span className={`text-[9px] text-slate-450 block px-1 font-mono ${isUser ? "text-right" : "text-left"}`}>
                    {m.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 mr-auto max-w-[80%]">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-205 text-indigo-600 flex items-center justify-center shrink-0">
                <Loader2 size={14} className="animate-spin text-indigo-600" />
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-xl rounded-tl-none shadow-sm flex items-center gap-2 text-xs text-slate-550">
                <Loader2 size={12} className="animate-spin text-slate-400" />
                Analyzing neural layers, writing diagnostic blocks...
              </div>
            </div>
          )}

          {errorText && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs flex gap-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
              <div className="space-y-1">
                <span className="font-semibold block">Inference Execution Exception</span>
                <p className="text-[11px] leading-relaxed">{errorText}</p>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {/* User submit text field */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Ask me: 'Explain YOLOv8 anchor-free detection' or 'Write a custom track exporter'..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-600 font-sans"
              disabled={loading}
              id="chatbot_input_text_field"
            />
            <button
              type="submit"
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0"
              disabled={loading}
              id="chatbot_send_btn"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

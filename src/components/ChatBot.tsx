import React, { useState, useEffect, useRef } from "react";
import { 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  Bookmark, 
  BookmarkCheck,
  RefreshCw,
  Sparkles,
  User,
  Bot,
  AlertCircle
} from "lucide-react";
import { BookmarkedAnswer, RecentQuestion } from "../types";

interface ChatBotProps {
  theme: "light" | "dark";
  addBookmark: (bookmark: BookmarkedAnswer) => void;
  bookmarks: BookmarkedAnswer[];
  addRecentQuestion: (question: RecentQuestion) => void;
  toast: (message: string) => void;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  id: string;
  isBookmarked?: boolean;
}

export default function ChatBot({ theme, addBookmark, bookmarks, addRecentQuestion, toast }: ChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-msg",
      role: "assistant",
      content: `Hello! I am your AI Construction Advisor powered by Gemini. 

Ask me anything about building planning, structural materials, civil code terminology, cost efficiencies, safety regulations, or brickwork.

Try selecting a quick reference topic below to get started:`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);

  // Speech Recognition state (Speech-to-Text)
  const [isRecording, setIsRecording] = useState(false);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggestion prompt questions
  const quickQuestions = [
    "What is M20 concrete ratio?",
    "Difference between OPC and PPC cement.",
    "What steel grade should I use?",
    "How is waterproofing done?",
    "What mistakes should first-time builders avoid?",
    "What safety equipment is required?"
  ];

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Web Speech - Text to Speech cleanup
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsRecording(true);
        toast("Microphone listening... Speak now!");
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage((prev) => (prev ? prev + " " + transcript : transcript));
        toast("Voice captured successfully.");
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsRecording(false);
        if (e.error === 'not-allowed') {
          toast("Microphone permission denied.");
        } else {
          toast("Speech recognition failed. Try writing instead.");
        }
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      setRecognitionInstance(rec);
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionInstance) {
      toast("Speech recognition is not supported in this browser. Please use Chrome/Safari/Edge.");
      return;
    }

    if (isRecording) {
      recognitionInstance.stop();
    } else {
      try {
        recognitionInstance.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleMessageSend = async (messageText: string) => {
    if (!messageText.trim()) return;

    window.speechSynthesis?.cancel();
    setActiveSpeechId(null);

    const userMsgId = "user-" + Date.now();
    const newUserMessage: Message = {
      id: userMsgId,
      role: "user",
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Package recent history to send to server to maintain chat context
      // Let's strip the welcome message to keep prompt compact and precise
      const chatHistory = messages
        .filter(m => m.id !== "welcome-msg")
        .map(m => ({
          role: m.role,
          content: m.content
        }))
        .slice(-6); // Only include last 6 messages to stay well within token caps

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: messageText, history: chatHistory }),
      });

      const data = await response.json();

      if (response.ok && data.text) {
        const assistantMsgId = "assist-" + Date.now();
        const assistantMsg: Message = {
          id: assistantMsgId,
          role: "assistant",
          content: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages((prev) => [...prev, assistantMsg]);
        
        // Save in global Recent Questions History
        addRecentQuestion({
          id: assistantMsgId,
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" }),
          question: messageText,
          answer: data.text.substring(0, 150) + "..."
        });
      } else {
        throw new Error(data.error || "Failed to receive a valid response from Gemini advisor.");
      }
    } catch (error: any) {
      const errorMsgId = "error-" + Date.now();
      const errorMessage: Message = {
        id: errorMsgId,
        role: "assistant",
        content: `Oops! I couldn't reach the backend server. 

**Possible Cause:** ${error.message || "Network Timeout"}

Please make sure you have set up your **GEMINI_API_KEY** under the **Settings > Secrets** panel in AI Studio. Real-time responses require a valid API key.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const speakMessage = (text: string, id: string) => {
    if (!window.speechSynthesis) {
      toast("Text-to-Speech is not supported in this browser.");
      return;
    }

    if (activeSpeechId === id) {
      window.speechSynthesis.cancel();
      setActiveSpeechId(null);
      toast("Voice playback stopped.");
      return;
    }

    window.speechSynthesis.cancel();
    
    // Strip markdown formatting characters to make speech cleaner
    const plainText = text
      .replace(/\*\*|__/g, '')
      .replace(/#+\s/g, '')
      .replace(/-\s/g, '')
      .replace(/`[^`]+`/g, (match) => match.replace(/`/g, ''));

    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.onend = () => {
      setActiveSpeechId(null);
    };
    utterance.onerror = () => {
      setActiveSpeechId(null);
    };

    setActiveSpeechId(id);
    window.speechSynthesis.speak(utterance);
    toast("Reading response out loud...");
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast("Copied advice back to clipboard!");
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const handleBookmarkToggle = (msg: Message) => {
    const isAlreadyBookmarked = bookmarks.some((b) => b.title === msg.content.substring(0, 40) + "...");
    
    if (isAlreadyBookmarked) {
      toast("This response is already bookmarked. Open Favorites inside the Header to review.");
      return;
    }

    const newBookmark: BookmarkedAnswer = {
      id: "bookmark-" + Date.now(),
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
      type: "chat",
      title: messages.find((m, idx) => m.id === msg.id && idx > 0) 
        ? messages[messages.indexOf(msg) - 1].content 
        : "Civil Engineering Concept Search",
      text: msg.content
    };

    addBookmark(newBookmark);
    toast("Added answer to civil favorites folder!");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] max-w-4xl mx-auto border rounded-2xl overflow-hidden font-sans shadow-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
      {/* Bot Chat Header */}
      <div className="px-6 py-4 border-b bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-500">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Site Operations Advisor</h3>
            <span className="text-[10px] text-emerald-500 font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              ONLINE · SECURE SERVER PROXIED
            </span>
          </div>
        </div>
        <button 
          onClick={() => {
            setMessages([messages[0]]);
            window.speechSynthesis?.cancel();
            setActiveSpeechId(null);
            toast("Cleared active conversation context.");
          }}
          className="text-xs font-semibold px-2.5 py-1.5 text-slate-500 hover:text-orange-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
        >
          Reset Logs
        </button>
      </div>

      {/* Messages Room */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-250 dark:scrollbar-thumb-slate-800">
        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          const isMsgBookmarked = bookmarks.some((b) => b.text === msg.content);

          return (
            <div key={msg.id} className={`flex gap-3 max-w-full ${isUser ? "justify-end" : "justify-start"}`}>
              {/* Bot Avatar */}
              {!isUser && (
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0 border border-slate-200 dark:border-slate-800">
                  <Bot className="h-4 w-4 text-orange-500" />
                </div>
              )}

              {/* Message Bubble */}
              <div className="flex flex-col max-w-[85%]">
                <div className={`p-4 rounded-2xl font-sans text-xs md:text-sm leading-relaxed whitespace-pre-wrap ${
                  isUser 
                    ? "bg-slate-900 dark:bg-orange-500 text-white rounded-tr-none" 
                    : "bg-slate-50 dark:bg-slate-950/40 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-850 rounded-tl-none"
                }`}>
                  {msg.content}

                  {/* Attachment/Prompt Helper on first message */}
                  {!isUser && index === 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {quickQuestions.map((q, qIdx) => (
                        <button
                          key={qIdx}
                          onClick={() => handleMessageSend(q)}
                          className={`p-2.5 text-left text-[11px] rounded-lg border font-medium transition-all ${
                            theme === "dark" 
                              ? "bg-slate-950 border-slate-850 hover:border-orange-500 text-slate-350 hover:text-white" 
                              : "bg-white border-slate-200 hover:border-orange-500 text-slate-700 hover:text-orange-500 shadow-3xs"
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Subtitle Details and Floating Actions */}
                <div className={`flex items-center gap-3 mt-1.5 text-[10px] text-slate-450 ${isUser ? "justify-end mr-1" : "justify-start ml-1"}`}>
                  <span>{msg.timestamp}</span>
                  {!isUser && index > 0 && (
                    <>
                      <button 
                        onClick={() => handleCopy(msg.content, msg.id)} 
                        className="hover:text-orange-500 p-0.5 flex items-center gap-0.5"
                        title="Copy message"
                      >
                        {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                        Copy
                      </button>
                      <button 
                        onClick={() => speakMessage(msg.content, msg.id)} 
                        className={`p-0.5 flex items-center gap-0.5 ${activeSpeechId === msg.id ? "text-orange-500 font-bold" : "hover:text-orange-500"}`}
                        title="Speak output (Text to Speech)"
                      >
                        <Volume2 className={`h-3 w-3 ${activeSpeechId === msg.id ? "animate-bounce" : ""}`} />
                        {activeSpeechId === msg.id ? "Stopping" : "Speak"}
                      </button>
                      <button 
                        onClick={() => handleBookmarkToggle(msg)} 
                        className={`p-0.5 flex items-center gap-0.5 ${isMsgBookmarked ? "text-orange-500 font-bold" : "hover:text-orange-500"}`}
                        title="Favorite Bookmark"
                      >
                        {isMsgBookmarked ? <BookmarkCheck className="h-3 w-3 text-orange-500 fill-orange-500/10" /> : <Bookmark className="h-3 w-3" />}
                        {isMsgBookmarked ? "Bookmarked" : "Bookmark"}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* User Avatar */}
              {isUser && (
                <div className="w-8 h-8 rounded-full bg-orange-500/10 dark:bg-slate-800 flex items-center justify-center text-orange-500 shrink-0 border border-orange-500/20 dark:border-orange-500/10">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 justify-start items-start">
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-slate-500 shrink-0 border border-slate-200 dark:border-slate-800">
              <Bot className="h-4 w-4 text-orange-500 animate-spin" />
            </div>
            <div className="flex flex-col max-w-[85%]">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-tl-none">
                <div className="flex items-center gap-2.5 text-slate-500 font-medium font-sans text-xs">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-orange-500" />
                  <span>Casting structural advisor assessment via Gemini...</span>
                </div>
                <div className="mt-2 space-y-1.5 opacity-60">
                  <div className="h-2 bg-slate-300 dark:bg-slate-800 rounded-full w-4/5 animate-pulse"></div>
                  <div className="h-2 bg-slate-300 dark:bg-slate-800 rounded-full w-2/3 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Footer */}
      <div className="p-4 border-t bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleMessageSend(inputMessage);
          }}
          className="flex items-center gap-2"
        >
          {/* Hands-free Voice Input (Mic) */}
          <button
            type="button"
            onClick={toggleRecording}
            className={`p-3 rounded-xl border flex items-center justify-center transition-all ${
              isRecording 
                ? "bg-rose-500 border-rose-500 text-white animate-pulse" 
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 text-slate-500 hover:text-orange-500 hover:border-orange-500"
            }`}
            title="Speak Question (Voice recognition)"
          >
            {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={isRecording ? "Listening... Speak clearly" : "Ask about curing, M20 mix ratios, AAC blocks, plinth checks..."}
            disabled={isLoading}
            className="flex-1 px-4 py-3 text-xs md:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none focus:border-orange-500 placeholder-slate-400 font-sans"
          />

          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="p-3 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-150 dark:disabled:bg-slate-800 disabled:text-slate-350 dark:disabled:text-slate-650 text-white rounded-xl shadow-md shadow-orange-500/10 flex items-center justify-center transition-all cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

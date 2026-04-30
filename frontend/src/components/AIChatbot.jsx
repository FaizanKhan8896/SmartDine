import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Sparkles, RotateCcw } from 'lucide-react';
import API from '../config/api';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hey there! 👋 I'm **SmartDine AI**, powered by **Google Gemini**.\n\nI'm not just a restaurant bot — I'm a real AI! Ask me **anything**:\n\n🍽️ Restaurant recommendations\n🧠 General knowledge, coding, math\n🌍 Travel, science, or just chat\n\nWhat's on your mind?" },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiModel, setAiModel] = useState('gemini');
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  const sendMessage = async (customMsg) => {
    const userMsg = (customMsg || input).trim();
    if (!userMsg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const history = messages.slice(1).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', content: m.content }));
      const res = await fetch(`${API}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history }),
      });
      const data = await res.json();
      if (data.model) setAiModel(data.model);
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply || "I'm sorry, I couldn't process that. Please try again!" }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting to the AI server. Please try again in a moment." }]);
    }
    setLoading(false);
  };

  const resetChat = () => {
    setMessages([
      { role: 'assistant', content: "Chat cleared! 🔄 What would you like to talk about?" },
    ]);
  };

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br />')
      .replace(/• /g, '&bull; ');
  };

  const quickActions = [
    { label: "🍝 Recommend a restaurant", msg: "Recommend me a great restaurant for tonight" },
    { label: "🧠 What can you do?", msg: "What all can you help me with? Are you a real AI?" },
    { label: "💻 Explain React hooks", msg: "Can you explain React hooks in simple terms?" },
    { label: "📅 How to book?", msg: "How do I book a table on SmartDine?" },
  ];

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shadow-2xl shadow-accent/30 hover:shadow-accent/50 transition-shadow group">
            <MessageCircle className="text-white" size={24} />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-background animate-pulse" />
            <div className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-50 w-full sm:w-[400px] h-[100dvh] sm:h-[600px] bg-surface border border-white/10 sm:rounded-3xl shadow-2xl shadow-black/40 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-accent to-accent-2 p-4 flex items-center justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl translate-x-8 -translate-y-8" />
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Sparkles className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">SmartDine AI</h3>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${aiModel === 'gemini' ? 'bg-green-300' : 'bg-yellow-300'} animate-pulse`} />
                    <span className="text-indigo-100 text-xs">
                      {aiModel === 'gemini' ? 'Powered by Gemini' : aiModel === 'offline' ? 'Offline Mode' : 'Online'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 relative z-10">
                <button onClick={resetChat} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors" title="Clear chat">
                  <RotateCcw size={14} />
                </button>
                <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${msg.role === 'user' ? 'bg-accent/20 text-accent' : 'bg-white/5 text-gray-400'}`}>
                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-accent text-white rounded-tr-md'
                      : 'bg-white/5 border border-white/8 text-gray-200 rounded-tl-md'
                  }`}>
                    <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-gray-400"><Bot size={14} /></div>
                  <div className="bg-white/5 border border-white/8 rounded-2xl rounded-tl-md px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                      <span className="text-xs text-gray-500">Gemini is thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Actions - only show after first message */}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {quickActions.map((action, i) => (
                    <button key={i} onClick={() => sendMessage(action.msg)}
                      className="px-3 py-1.5 bg-accent/10 border border-accent/20 text-accent rounded-xl text-xs font-semibold hover:bg-accent/20 transition-colors">
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/5">
              <div className="flex gap-2 items-center bg-white/5 border border-white/8 rounded-xl px-3">
                <input ref={inputRef} type="text" value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-transparent text-white text-sm py-3 outline-none placeholder-gray-500" />
                <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
                  className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white disabled:opacity-30 hover:bg-accent-2 transition-colors shrink-0">
                  <Send size={14} />
                </button>
              </div>
              <p className="text-center text-[10px] text-gray-600 mt-2">Powered by Google Gemini AI ✨</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;

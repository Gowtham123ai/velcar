import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Bot, User, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

export default function CarBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    
    const newMessages: Message[] = [
      ...messages,
      { role: 'user', parts: [{ text: userMessage }] }
    ];
    
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages,
        }),
      });

      if (!response.ok) throw new Error('Failed to get response');

      const data = await response.json();
      setMessages([
        ...newMessages,
        { role: 'model', parts: [{ text: data.text }] }
      ]);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages([
        ...newMessages,
        { role: 'model', parts: [{ text: "I'm sorry, I'm having trouble connecting right now. Please try again later." }] }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              height: isMinimized ? '64px' : '500px'
            }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className={cn(
              "mb-4 w-[350px] sm:w-[400px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-300",
              isMinimized ? "h-16" : "h-[500px]"
            )}
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-none text-white">CarBot</h3>
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-[10px] text-white/80 font-medium tracking-wide">Always online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Content */}
            {!isMinimized && (
              <>
                <div 
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50"
                  style={{ scrollbarWidth: 'thin' }}
                >
                  {messages.length === 0 && (
                    <div className="text-center py-10 space-y-4">
                      <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto">
                        <Bot className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-gray-900 font-bold text-lg">Hello there!</p>
                        <p className="text-gray-500 text-sm max-w-[200px] mx-auto leading-relaxed">
                          I'm CarBot, your AI assistant for Vel Cars. How can I help you today?
                        </p>
                      </div>
                      <div className="grid grid-cols-1 gap-2 p-2">
                        {['Latest luxury cars?', 'How to rent a car?', 'Tell me about insurance'].map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => {
                              setInput(suggestion);
                            }}
                            className="text-xs text-indigo-600 bg-white border border-indigo-100 py-2.5 px-4 rounded-xl hover:bg-indigo-50 transition-colors text-left font-medium"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {messages.map((msg, idx) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={idx}
                      className={cn(
                        "flex items-start space-x-2 max-w-[85%]",
                        msg.role === 'user' ? "ml-auto flex-row-reverse space-x-reverse" : "mr-auto"
                      )}
                    >
                      <div className={cn(
                        "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                        msg.role === 'user' ? "bg-indigo-100" : "bg-white border border-gray-100 shadow-sm"
                      )}>
                        {msg.role === 'user' ? (
                          <User className="w-3.5 h-3.5 text-indigo-600" />
                        ) : (
                          <Bot className="w-3.5 h-3.5 text-violet-600" />
                        )}
                      </div>
                      <div className={cn(
                        "p-3 rounded-2xl text-sm shadow-sm",
                        msg.role === 'user' 
                          ? "bg-indigo-600 text-white rounded-tr-none" 
                          : "bg-white text-gray-700 border border-gray-100 rounded-tl-none"
                      )}>
                        {msg.parts[0].text}
                      </div>
                    </motion.div>
                  ))}

                  {isLoading && (
                    <div className="flex items-start space-x-2">
                      <div className="w-7 h-7 bg-white border border-gray-100 shadow-sm rounded-lg flex items-center justify-center shrink-0">
                        <Bot className="w-3.5 h-3.5 text-violet-600" />
                      </div>
                      <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-tl-none shadow-sm">
                        <Loader2 className="w-4 h-4 text-violet-500 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="p-4 bg-white border-t border-gray-100 shrink-0">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend();
                    }}
                    className="flex items-center space-x-2"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 bg-gray-50 border-none focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-4 py-2.5 text-sm transition-all placeholder:text-gray-400"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || isLoading}
                      className="w-10 h-10 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white rounded-xl flex items-center justify-center transition-all shadow-lg shadow-indigo-200"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                  <p className="text-[10px] text-center text-gray-400 mt-3 font-medium">
                    Powered by Vel AI • Gemini 1.5 Flash
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setIsOpen(!isOpen);
          setIsMinimized(false);
        }}
        className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300",
          isOpen 
            ? "bg-white text-gray-900 border border-gray-100" 
            : "bg-indigo-600 text-white shadow-indigo-300 ring-4 ring-indigo-50"
        )}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <div className="relative">
            <MessageSquare className="w-6 h-6" />
            <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 border-2 border-indigo-600 rounded-full animate-bounce" />
          </div>
        )}
      </motion.button>
    </div>
  );
}

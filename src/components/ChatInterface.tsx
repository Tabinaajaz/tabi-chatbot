import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Sparkles, Brain, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getGeminiResponse } from '@/src/services/geminiService';
import { useMemory } from '@/src/hooks/useMemory';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { memories, addMemory } = useMemory();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Prepare context from memories
      const memoryContext = memories.length > 0 
        ? `\n\nContext from previous interactions: ${memories.map(m => m.fact).join('. ')}`
        : '';
      
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const responseText = await getGeminiResponse(input + memoryContext, history);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText || "I'm sorry, I couldn't process that.",
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, botMessage]);

      // Simple "learning" logic: if the user says something like "remember that...", add to memory
      if (input.toLowerCase().includes('remember that') || input.toLowerCase().includes('my name is')) {
        addMemory(input);
      }

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0502] text-white font-sans overflow-hidden">
      {/* Atmospheric Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-900/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 backdrop-blur-md bg-black/20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500/10 rounded-xl border border-orange-500/20">
            <Sparkles className="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <h1 className="text-lg font-medium tracking-tight">Aether AI</h1>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono">Neural Link Active</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="bg-white/5 border-white/10 text-white/60 gap-1 px-2 py-1">
            <Brain className="w-3 h-3" />
            {memories.length} Synapses
          </Badge>
          <Button variant="ghost" size="icon" className="text-white/40 hover:text-white hover:bg-white/5">
            <History className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Chat Area */}
      <main className="relative z-10 flex-1 overflow-hidden flex flex-col max-w-4xl mx-auto w-full">
        <ScrollArea className="flex-1 p-6" ref={scrollRef}>
          <div className="space-y-8 pb-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center border border-orange-500/20 relative"
                >
                  <Bot className="w-10 h-10 text-orange-500" />
                  <div className="absolute inset-0 rounded-full border border-orange-500/40 animate-ping" />
                </motion.div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-light tracking-tight">Welcome to the Aether</h2>
                  <p className="text-white/40 max-w-xs mx-auto text-sm leading-relaxed">
                    I am an adaptive intelligence designed to evolve through our conversations. How shall we begin?
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                  {['Tell me a story', 'Help me code', 'Analyze my data', 'Future predictions'].map((suggestion) => (
                    <Button 
                      key={suggestion}
                      variant="outline" 
                      className="bg-white/5 border-white/10 hover:bg-white/10 text-xs font-light tracking-wide py-6"
                      onClick={() => setInput(suggestion)}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <AnimatePresence mode="popLayout">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <Avatar className={`w-8 h-8 border ${message.role === 'user' ? 'border-blue-500/20' : 'border-orange-500/20'}`}>
                    <AvatarFallback className={message.role === 'user' ? 'bg-blue-500/10' : 'bg-orange-500/10'}>
                      {message.role === 'user' ? <User className="w-4 h-4 text-blue-400" /> : <Bot className="w-4 h-4 text-orange-400" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`flex flex-col max-w-[80%] ${message.role === 'user' ? 'items-end' : ''}`}>
                    <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      message.role === 'user' 
                        ? 'bg-blue-600/20 border border-blue-500/30 text-blue-50' 
                        : 'bg-white/5 border border-white/10 text-white/90 backdrop-blur-sm'
                    }`}>
                      {message.content}
                    </div>
                    <span className="text-[10px] text-white/20 mt-1 font-mono">
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4"
              >
                <Avatar className="w-8 h-8 border border-orange-500/20">
                  <AvatarFallback className="bg-orange-500/10">
                    <Bot className="w-4 h-4 text-orange-400" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex gap-1 items-center px-4 py-3 bg-white/5 border border-white/10 rounded-2xl">
                  <div className="w-1.5 h-1.5 bg-orange-500/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-orange-500/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-orange-500/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-6 pt-0">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500/20 to-blue-500/20 rounded-2xl blur opacity-30 group-focus-within:opacity-100 transition duration-500" />
            <div className="relative flex items-center bg-black/40 border border-white/10 rounded-2xl p-2 backdrop-blur-xl">
              <Input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Transmit data to Aether..."
                className="flex-1 bg-transparent border-none focus-visible:ring-0 text-white placeholder:text-white/20 px-4"
              />
              <Button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="bg-orange-500 hover:bg-orange-600 text-black rounded-xl w-10 h-10 transition-all duration-300 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <p className="text-center text-[10px] text-white/20 mt-4 tracking-widest uppercase">
            Adaptive Intelligence System v1.0.4
          </p>
        </div>
      </main>
    </div>
  );
}

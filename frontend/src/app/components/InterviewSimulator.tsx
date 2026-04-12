import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, User, Bot, Sparkles, MessageSquare } from 'lucide-react';
import { chatWithInterviewer } from '../../lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface InterviewSimulatorProps {
  onClose: () => void;
}

export function InterviewSimulator({ onClose }: InterviewSimulatorProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialisation du chat
  useEffect(() => {
    const initChat = async () => {
      setIsLoading(true);
      try {
        const response = await chatWithInterviewer([]);
        setMessages([{ role: 'assistant', content: response.response }]);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    initChat();
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatWithInterviewer(newMessages);
      setMessages([...newMessages, { role: 'assistant', content: response.response }]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/60 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-background w-full max-w-2xl h-[85vh] rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent">
              <MessageSquare className="size-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Simulateur d'Entretien</h2>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Sparkles className="size-3" />
                IA Recruteur ProPulse
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="size-5" />
          </button>
        </div>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 bg-muted/10"
        >
          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`size-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'user' ? 'bg-accent text-accent-foreground' : 'bg-muted border border-border text-muted-foreground'
                }`}>
                  {msg.role === 'user' ? <User className="size-4" /> : <Bot className="size-4" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-accent text-accent-foreground rounded-tr-none shadow-md shadow-accent/10' 
                    : 'bg-background border border-border rounded-tl-none shadow-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted/50 p-4 rounded-2xl rounded-tl-none flex gap-2">
                <div className="size-2 bg-muted-foreground/30 rounded-full animate-bounce" />
                <div className="size-2 bg-muted-foreground/30 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="size-2 bg-muted-foreground/30 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="p-6 border-t border-border bg-background">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Répondez au recruteur..."
              className="w-full pl-4 pr-12 py-4 bg-muted/30 border border-border rounded-xl focus:ring-2 focus:ring-accent/50 outline-none transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 p-2 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Send className="size-5" />
            </button>
          </div>
          <p className="text-[10px] text-center text-muted-foreground mt-3 uppercase font-bold tracking-widest">
            Appuyez sur Entrée pour envoyer
          </p>
        </form>
      </motion.div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

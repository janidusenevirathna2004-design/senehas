import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send } from "lucide-react";
import logoPath from "@assets/logo_1776706154543.jpg";

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  time: string;
}

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      text: "Welcome to Senehas! How can I help you today? 😊",
      isBot: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const getBotResponse = (msg: string) => {
    const lower = msg.toLowerCase();
    if (lower.match(/price|cost|how much/)) return "Our polos range from LKR 2,800 to LKR 3,600. Would you like to browse our collection?";
    if (lower.match(/delivery|ship|days/)) return "We offer island-wide delivery! Colombo and Western Province: 1-2 days. Outstation: 3-4 days. Free delivery on all orders!";
    if (lower.match(/size|fit/)) return "We offer sizes XS, S, M, L, XL, and XXL. Our polos are regular fit. Need help finding your size? Message us on WhatsApp!";
    if (lower.match(/contact|phone|call/)) return "You can reach us at +94 71 765 2027 (call/WhatsApp) or email info@senehas.lk";
    if (lower.match(/order|buy|purchase/)) return "Great! You can order directly by clicking 'Order Now' on any product. We'll confirm via WhatsApp!";
    if (lower.match(/color|colour/)) return "Our polos come in a range of beautiful colors from deep blacks to vibrant yellows, navies, teals, and crimsons. Each polo has 4 color options!";
    if (lower.match(/material|cotton|fabric/)) return "All Senehas polos are crafted from 100% ring-spun combed cotton — buttery soft, breathable, and long-lasting.";
    if (lower.match(/return|refund|exchange/)) return "We accept exchanges for sizing issues within 7 days. Please contact us on WhatsApp at +94 71 765 2027.";
    return "I'm not sure about that, but our team can help! Contact us at +94 71 765 2027 or info@senehas.lk";
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input.trim(),
      isBot: false,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(userMsg.text),
        isBot: true,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-24 right-6 w-80 sm:w-96 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-50 flex flex-col"
            style={{ maxHeight: 'calc(100vh - 120px)' }}
          >
            {/* Header */}
            <div className="bg-card p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={logoPath} alt="SENEHAS" className="w-8 h-8 rounded-full object-cover" />
                <div>
                  <h3 className="font-serif font-semibold text-foreground leading-none">SENEHAS Care</h3>
                  <p className="text-[10px] text-primary mt-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    Online
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/50 h-96">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex flex-col ${msg.isBot ? "items-start" : "items-end"}`}
                >
                  <div 
                    className={`max-w-[85%] p-3 rounded-2xl ${
                      msg.isBot 
                        ? "bg-secondary text-secondary-foreground rounded-tl-sm" 
                        : "bg-primary text-primary-foreground rounded-tr-sm"
                    }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 mx-1">{msg.time}</span>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex items-start">
                  <div className="bg-secondary text-secondary-foreground p-4 rounded-2xl rounded-tl-sm flex items-center gap-1">
                    <motion.div className="w-1.5 h-1.5 bg-current rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                    <motion.div className="w-1.5 h-1.5 bg-current rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                    <motion.div className="w-1.5 h-1.5 bg-current rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-3 bg-card border-t border-border flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-background border border-border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button 
                type="submit"
                disabled={!input.trim()}
                className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-xl flex items-center justify-center z-40 hover:bg-primary/90 transition-colors"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </motion.button>
    </>
  );
}

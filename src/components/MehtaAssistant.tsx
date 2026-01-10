"use client";

import React, { useState, useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User, Loader2, Minimize2, Sparkles, Truck, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore, useWishlistStore } from "@/lib/store";
import { useAuth } from "@/contexts/AuthContext";
import { getOrdersByUser } from "@/lib/firestore";
import { Order } from "@/lib/types";

export default function MehtaAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  const { user, userProfile } = useAuth();
  const { items: cartItems } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);

  useEffect(() => {
    if (user) {
      getOrdersByUser(user.uid).then(setOrderHistory).catch(console.error);
    } else {
      setOrderHistory([]);
    }
  }, [user]);

  const { messages, status, error, sendMessage } = useChat({
    api: "/api/assistant/v1",
    body: {
      context: {
        user: userProfile ? {
          name: userProfile.displayName,
          email: userProfile.email,
          role: userProfile.role,
        } : null,
        cart: cartItems.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          condition: item.condition
        })),
        wishlist: wishlistItems,
        orders: orderHistory?.slice(0, 5).map(order => ({
          id: order.orderNumber,
          status: order.status,
          total: order.total,
          items: order.items.map(i => i.productName)
        })) || []
      }
    },
    initialMessages: [
      {
        id: "welcome",
        role: "assistant",
        parts: [{ 
          type: "text", 
          text: userProfile?.role === "delivery_agent" 
            ? `Hi ${userProfile.displayName || 'Agent'}! I'm your Agent Support assistant. I can help you with delivery procedures, OTP verification, or navigating your driver dashboard. How can I help you with your deliveries today?`
            : "Hi! I'm Mehta Assistant. I can help you explore our Open Box electronics, explain our delivery policies, or answer any questions you have about Mehta's Mobiles. How can I help you today?" 
        }],
      },
    ],
  });

  const [localInput, setLocalInput] = useState("");
  const isLoading = status === "submitted" || status === "streaming";
  const isAgent = userProfile?.role === "delivery_agent";

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalInput(e.target.value);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!localInput.trim() || isLoading) return;
    
    try {
      const text = localInput;
      setLocalInput("");
      await sendMessage({
        text: text,
      });
    } catch (err) {
      console.error("Chat Error:", err);
    }
  };

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isOpen, isMinimized]);

  if (!mounted) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && !isMinimized && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[380px] h-[550px] bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col glow-sm"
          >
            <div className={cn(
              "p-4 flex items-center justify-between border-b border-white/10",
              isAgent ? "bg-gradient-to-r from-blue-600 to-indigo-700" : "bg-gradient-brand"
            )}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-primary glow-sm">
                  {isAgent ? <Truck className="w-5 h-5 text-white" /> : <Bot className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">
                    {isAgent ? "Agent Support" : "Mehta Assistant"}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] text-white/70 font-medium uppercase tracking-wider">Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMinimized(true)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/70 hover:text-white"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/70 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

              <div
                ref={chatContainerRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-mesh relative"
              >
                <AnimatePresence>
                  {showComingSoon && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 bg-card/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center mb-4 border border-accent/20">
                        <Sparkles className="w-8 h-8 text-accent animate-pulse" />
                      </div>
                      <h4 className="text-xl font-bold mb-2">AI Agent Coming Soon</h4>
                      <p className="text-sm text-muted-foreground mb-6">
                        We're currently training Mehta Assistant to better serve your electronics shopping needs. Check back soon for intelligent help!
                      </p>
                      <button 
                        onClick={() => setShowComingSoon(false)}
                        className="text-xs font-bold uppercase tracking-widest text-accent hover:underline"
                      >
                        Preview Beta (Internal Only)
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
                {messages && messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex gap-3 max-w-[85%]",
                    m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                  )}
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                      m.role === "user" 
                        ? "bg-secondary border-border text-foreground" 
                        : "bg-primary border-primary text-primary-foreground"
                    )}
                  >
                    {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                    <div
                      className={cn(
                        "p-3 rounded-2xl text-sm leading-relaxed",
                        m.role === "user"
                          ? "bg-accent text-accent-foreground rounded-tr-none shadow-sm"
                          : "bg-muted text-foreground border border-border rounded-tl-none"
                      )}
                    >
                      {m.parts.map((part, i) => (
                        part.type === 'text' ? <span key={i}>{part.text}</span> : null
                      ))}
                    </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 mr-auto max-w-[85%]">
                  <div className="w-8 h-8 rounded-full bg-primary border border-primary flex items-center justify-center text-primary-foreground shrink-0">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="p-3 rounded-2xl text-sm bg-muted text-foreground border border-border rounded-tl-none flex items-center gap-2">
                    Thinking...
                  </div>
                </div>
              )}
              {error && (
                <div className="p-2 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs text-center">
                  Something went wrong. Please try again.
                </div>
              )}
            </div>

            <form
              onSubmit={onSubmit}
              className="p-4 bg-muted/50 border-t border-border flex items-center gap-2"
            >
              <input
                value={localInput}
                onChange={onInputChange}
                placeholder="Ask me anything..."
                className="flex-1 bg-background border border-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all text-foreground"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              <button
                type="submit"
                disabled={isLoading || !localInput.trim()}
                className="p-2 bg-accent text-accent-foreground rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-accent/20"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setIsOpen(true);
          setIsMinimized(false);
        }}
        className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 relative group",
          isOpen && !isMinimized 
            ? "rotate-90 scale-0" 
            : "bg-accent text-accent-foreground animate-pulse-glow"
        )}
      >
        <Bot className="w-7 h-7" />
      </motion.button>

      {isOpen && isMinimized && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => setIsMinimized(false)}
          className="w-14 h-14 rounded-full bg-accent text-accent-foreground flex items-center justify-center shadow-2xl glow-sm animate-bounce"
        >
          <Bot className="w-7 h-7" />
        </motion.button>
      )}
    </div>
  );
}

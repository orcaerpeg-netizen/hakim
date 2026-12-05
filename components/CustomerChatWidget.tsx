"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Sparkles, CheckCheck } from "lucide-react";

interface CustomerChatWidgetProps {
  customer?: any;
  branches?: any[];
  selectedBranchId?: string;
  hasActiveSelection?: boolean;
}

export default function CustomerChatWidget({
  customer,
  branches = [],
  selectedBranchId,
  hasActiveSelection = false,
}: CustomerChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatError, setChatError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const brandName = "بيوتي صالون حكيم للسيدات VIP";
  const brandLogo = "/hakim-logo.jpg";

  useEffect(() => {
    try {
      const savedName = localStorage.getItem("hakim_chat_name") || "";
      const savedPhone = localStorage.getItem("hakim_chat_phone") || "";
      if (savedName) setGuestName(savedName);
      if (savedPhone) setGuestPhone(savedPhone);
    } catch {}
  }, []);

  const activePhone = customer?.phone || guestPhone;
  const activeName = customer?.name || guestName || "عميل VIP";

  useEffect(() => {
    if (!activePhone) return;

    let isMounted = true;
    const fetchChat = async () => {
      try {
        const res = await fetch(`/api/chat?customerPhone=${encodeURIComponent(activePhone)}`);
        const data = await res.json();
        if (data.success && isMounted) {
          setMessages(data.messages || []);
          if (!isOpen) {
            const unread = (data.messages || []).filter(
              (m: any) => m.sender === "SALON" && !m.isRead
            ).length;
            setUnreadCount(unread);
          } else {
            setUnreadCount(0);
          }
        }
      } catch {}
    };

    fetchChat();
    const poll = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchChat();
    };
    const onVisibility = () => {
      if (!document.hidden) fetchChat();
    };
    const interval = setInterval(poll, 8000);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      isMounted = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [activePhone, isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || newMessage).trim();
    if (!text) return;

    if (!activePhone) {
      setChatError("يرجى كتابة رقم الهاتف واسمك الكريم أولاً لبدء المحادثة المباشرة 💬");
      return;
    }
    setChatError(null);

    try {
      setSending(true);
      if (!customer) {
        localStorage.setItem("hakim_chat_name", guestName);
        localStorage.setItem("hakim_chat_phone", guestPhone);
      }

      const defaultBranch = selectedBranchId || branches[0]?.id || null;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: "CUSTOMER",
          senderName: activeName,
          message: text,
          customerPhone: activePhone,
          customerId: customer?.id || null,
          branchId: defaultBranch,
        }),
      });

      const data = await res.json();
      if (data.success && data.chatMessage) {
        setMessages((prev) => [...prev, data.chatMessage]);
        setNewMessage("");
      }
    } catch {
      setChatError("تعذر إرسال الرسالة، يرجى المحاولة مرة أخرى ⚠️");
    } finally {
      setSending(false);
    }
  };

  const quickChips = [
    "استفسار عن باقة العريس الملكية 🤵",
    "تأكيد موعد الحجز ومكاني في الدور 📅",
    "عنوان بيوتي صالون حكيم بحدائق القبة 📍",
    "مواعيد العمل المتاحة اليوم ⏰",
  ];

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setUnreadCount(0);
          }}
          className={`fixed ${
            hasActiveSelection ? "bottom-24 sm:bottom-20" : "bottom-5"
          } left-5 z-40 p-3.5 sm:py-3 sm:px-5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-black text-xs shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition flex items-center gap-2 border border-rose-400/50 cursor-pointer`}
          dir="rtl"
          title={`محادثة مباشرة مع ${brandName}`}
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5 text-rose-400 fill-current" />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white font-mono text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </div>
          <span className="hidden sm:inline">محادثة مباشرة مع المنسق 💬</span>
        </button>
      )}

      {isOpen && (
        <div
          className="fixed bottom-5 left-5 z-50 w-full max-w-sm sm:max-w-md h-[560px] max-h-[85vh] bg-white border border-slate-200 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-900 font-sans animate-fade-in"
          dir="rtl"
        >
          {/* Bright White Header */}
          <div className="p-3.5 border-b border-slate-100 bg-gradient-to-r from-white via-slate-50 to-rose-50/40 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-rose-500/40 shadow-sm bg-white shrink-0 p-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brandLogo} alt={brandName} className="w-full h-full object-cover rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-black text-xs sm:text-sm text-slate-900">
                    خدمة عملاء {brandName}
                  </h4>
                  <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                </div>
                <p className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  متصلون لخدمتك فوراً (حدائق القبة)
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {chatError && (
            <div className="p-3 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-between">
              <span>⚠️ {chatError}</span>
              <button onClick={() => setChatError(null)} className="text-rose-700 hover:text-rose-900 font-bold">
                ✕
              </button>
            </div>
          )}

          {!customer && !guestPhone && (
            <div className="p-4 bg-rose-50/70 border-b border-rose-200/70 space-y-2 text-xs">
              <p className="font-bold text-rose-900">
                برجاء إدخال بياناتك للتواصل المباشر مع منسقة بيوتي صالون حكيم:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="الاسم الكريم"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    if (chatError) setChatError(null);
                  }}
                  className="py-1.5 px-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-rose-500"
                />
                <input
                  type="tel"
                  placeholder="رقم الهاتف / الواتساب"
                  value={guestPhone}
                  onChange={(e) => {
                    setGuestPhone(e.target.value);
                    if (chatError) setChatError(null);
                  }}
                  className="py-1.5 px-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono text-xs focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>
          )}

          {/* Quick Action Chips */}
          <div className="p-2 border-b border-slate-100 bg-white flex gap-1.5 overflow-x-auto shrink-0 scrollbar-none">
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="py-1 px-2.5 rounded-full bg-slate-100 hover:bg-rose-50 hover:border-rose-300 text-slate-700 hover:text-rose-800 border border-slate-200 text-[10px] font-bold whitespace-nowrap transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            <div className="flex gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-900 text-rose-400 flex items-center justify-center text-xs font-black shrink-0">
                ✂️
              </div>
              <div className="max-w-[80%] rounded-2xl rounded-tr-none bg-white border border-slate-200 p-3 text-xs text-slate-700 space-y-1 shadow-sm">
                <p className="font-bold text-rose-700 text-[11px]">{brandName}</p>
                <p className="leading-relaxed">
                  أهلاً بك يا فندم في بيوتي صالون حكيم للرجال بحدائق القبة! يمكنك الاستفسار عن الباقات المتكاملة، كراسي التجميل، ومواعيد الحجز فوراً.
                </p>
                <span className="text-[9px] text-slate-400 block font-mono text-left">الآن</span>
              </div>
            </div>

            {messages.map((m) => {
              const isMe = m.sender === "CUSTOMER";
              return (
                <div
                  key={m.id}
                  className={`flex gap-2 ${isMe ? "justify-end" : "justify-start"}`}
                >
                  {!isMe && (
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-rose-400 flex items-center justify-center text-xs font-black shrink-0">
                      ✂️
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] rounded-2xl p-3 text-xs space-y-1 shadow-sm ${
                      isMe
                        ? "bg-slate-900 text-white rounded-tl-none font-medium"
                        : "bg-white border border-slate-200 text-slate-800 rounded-tr-none"
                    }`}
                  >
                    {!isMe && (
                      <p className="font-black text-rose-700 text-[10px]">{m.senderName}</p>
                    )}
                    <p className="leading-relaxed whitespace-pre-wrap">{m.message}</p>
                    <div className="flex items-center justify-between gap-2 pt-0.5 text-[9px] opacity-70 font-mono">
                      <span>
                        {new Date(m.createdAt).toLocaleTimeString("ar-EG", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {isMe && <CheckCheck className="w-3 h-3 text-rose-400" />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="اكتب استفسارك أو رسالتك لمنسقة حكيم بيوتي..."
              className="flex-1 py-2.5 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-rose-500"
            />
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs transition flex items-center justify-center gap-1.5 disabled:opacity-40 shadow-md cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 rotate-180 text-rose-400" />
              <span>إرسال</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
}

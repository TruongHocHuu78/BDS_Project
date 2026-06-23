"use client";
import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, Loader2, User } from 'lucide-react';

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [userMsgCount, setUserMsgCount] = useState(0);
    const [messages, setMessages] = useState<any[]>([]);

    const scrollRef = useRef<HTMLDivElement>(null);

    // 1. Lấy token từ localStorage
    const getToken = () => {
        if (typeof window !== "undefined") return localStorage.getItem('token');
        return null;
    };

    // 2. Lấy hoặc tạo Session ID cố định
    const getSessionId = () => {
        if (typeof window === "undefined") return "";
        let sid = localStorage.getItem('chat_session_id');
        if (!sid) {
            sid = 'guest_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('chat_session_id', sid);
        }
        return sid;
    };

    // 3. Hàm tải lịch sử chat
    const fetchChatHistory = async () => {
        const sessionId = getSessionId();
        const token = getToken();

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/chat-history-public/${sessionId}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : '',
                }
            });
            const data = await res.json();
            
            if (data && Array.isArray(data)) {
                const history = data.map((m: any) => ({
                    role: m.role,
                    text: m.content
                }));
                setMessages(history);

                const userMsgs = data.filter((m: any) => m.role === 'user').length;
                setUserMsgCount(userMsgs);
            }
        } catch (err) {
            console.error("Lỗi tải lịch sử");
        }
    };

    // 4. Polling nhận tin mới
    useEffect(() => {
        if (isOpen) {
            fetchChatHistory();
            const interval = setInterval(fetchChatHistory, 4000);
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    // Cuộn xuống cuối
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleSend = async () => {
        if (!input.trim() || isTyping) return;

        const userText = input;
        const nextCount = userMsgCount + 1;
        const sessionId = getSessionId();
        const token = getToken();

        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userText }]);
        setUserMsgCount(nextCount);
        setIsTyping(true);

        try {
            const res = await fetch('http://127.0.0.1:8000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : '',
                },
                body: JSON.stringify({
                    prompt: userText,
                    msg_count: nextCount,
                    user_id: sessionId
                })
            });

            const data = await res.json();
            if (data.answer) {
                setMessages(prev => [...prev, { role: 'bot', text: data.answer }]);
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: 'bot', text: 'Kết nối đang gặp sự cố.' }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[999]">
            <button onClick={() => setIsOpen(!isOpen)} className="w-16 h-16 bg-[#C5A059] rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-all text-white border-4 border-white">
                {isOpen ? <X size={30} /> : <MessageCircle size={30} />}
            </button>

            {isOpen && (
                <div className="absolute bottom-20 right-0 w-[400px] h-[600px] bg-white rounded-[35px] shadow-2xl flex flex-col overflow-hidden border border-gray-100 animate-in slide-in-from-bottom-5">
                    {/* Header: Luôn hiển thị chung một thương hiệu */}
                    <div className="bg-gray-900 p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-[#C5A059] rounded-full flex items-center justify-center text-white shadow-inner">
                                <Bot size={20} />
                            </div>
                            <div>
                                <h4 className="text-white font-black text-xs uppercase tracking-widest leading-none mb-1">
                                    Thiên Hà Assistant
                                </h4>
                                <span className="text-emerald-400 text-[9px] font-bold uppercase flex items-center gap-1">
                                    <span className="animate-ping w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                    Online
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 bg-gray-50/50 space-y-4">
                        {messages.length === 0 && (
                            <div className="text-center py-10">
                                <Bot className="mx-auto text-gray-300 mb-2" size={40} />
                                <p className="text-xs text-gray-400 font-medium">Chúng tôi có thể giúp gì cho bạn?</p>
                            </div>
                        )}
                        
                        {messages.map((msg, i) => {
                            const isUser = msg.role === 'user';
                            
                            return (
                                <div key={i} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                        isUser
                                        ? 'bg-[#C5A059] text-white rounded-tr-none font-medium'
                                        // Cả Bot và Staff đều dùng chung style này (màu trắng, bên trái)
                                        : 'bg-white text-gray-700 rounded-tl-none border border-gray-100'
                                    }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            );
                        })}
                        
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-gray-100">
                                    <Loader2 size={18} className="animate-spin text-[#C5A059]" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white border-t">
                        <div className="relative">
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Nhập tin nhắn..."
                                className="w-full bg-gray-100 border-none rounded-2xl py-4 pl-5 pr-14 text-sm outline-none focus:ring-2 focus:ring-[#C5A059]/30"
                            />
                            <button 
                                onClick={handleSend} 
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-gray-900 text-white rounded-xl hover:bg-[#C5A059] transition-colors shadow-lg shadow-black/10"
                            >
                                <Send size={18} />
                            </button>
                        </div>
                        <p className="text-[9px] text-gray-400 text-center mt-2 font-medium uppercase tracking-tight">Hỗ trợ trực tuyến 24/7</p>
                    </div>
                </div>
            )}
        </div>
    );
}
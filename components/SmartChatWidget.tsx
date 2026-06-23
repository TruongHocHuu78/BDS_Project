"use client";
import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, Loader2 } from 'lucide-react';

export default function SmartChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Xin chào! Tôi là trợ lý AI của Thiên Hà Group. Tôi đã học toàn bộ thông tin dự án, bạn cần hỏi gì về giá hay pháp lý không?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Gửi câu hỏi tới Backend xử lý AI
            const response = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    prompt: input,
                    history: messages.slice(-5) // Gửi kèm 5 câu hội thoại gần nhất để AI nhớ ngữ cảnh
                }),
            });

            const data = await response.json();
            
            setMessages(prev => [...prev, { 
                role: 'bot', 
                text: data.answer || "Xin lỗi, tôi đang bận xử lý dữ liệu dự án. Vui lòng thử lại sau!" 
            }]);
        } catch (error) {
            console.error("AI Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        // ... (Giữ nguyên phần giao diện CSS cũ của bạn, chỉ thay đổi phần logic hiển thị messages bên dưới)
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
             {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-4 rounded-[22px] text-sm font-medium shadow-sm leading-relaxed ${
                        msg.role === 'user' ? 'bg-[#1A1A1A] text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                    }`}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {isLoading && (
                <div className="flex justify-start animate-pulse">
                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex gap-1">
                        <span className="w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                </div>
            )}
        </div>
    );
}
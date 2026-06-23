"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Search, Loader2 } from 'lucide-react';

interface Customer {
    user_id: string;
    total_messages: number;
    unread_count: number;
    last_message_at: string;
}

interface ChatMessage {
    id: number;
    user_id: string;
    role: 'user' | 'bot' | 'staff';
    content: string;
    created_at: string;
}

export default function AdminChat() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedUser, setSelectedUser] = useState<Customer | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const getToken = () => typeof window !== "undefined" ? localStorage.getItem('token') : null;

    const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
        const token = getToken();
        const headers = {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            ...options.headers,
        };
        
        try {
            const res = await fetch(url, { ...options, headers });
            if (res.status === 401) return null;
            return res.json();
        } catch (err) {
            return null;
        }
    };

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // 1. Polling danh sách khách hàng (để biết ai vừa nhắn tin mới)
    const loadCustomers = async () => {
        const data = await fetchWithAuth('http://127.0.0.1:8000/api/customers');
        if (data && Array.isArray(data)) {
            setCustomers(data);
        }
    };

    useEffect(() => {
        loadCustomers();
        const interval = setInterval(loadCustomers, 5000); // 5 giây cập nhật danh sách 1 lần
        return () => clearInterval(interval);
    }, []);

    // 2. REAL-TIME: Polling tin nhắn chi tiết của khách hàng đang chọn
    useEffect(() => {
        let interval: NodeJS.Timeout;

        const loadMessages = async () => {
            if (!selectedUser) return;
            
            const data = await fetchWithAuth(`http://127.0.0.1:8000/api/chat-history/${selectedUser.user_id}`);
            if (data && Array.isArray(data)) {
                // Chỉ cập nhật state nếu số lượng tin nhắn thay đổi (tránh giật lag UI)
                setMessages(prev => prev.length !== data.length ? data : prev);
            }
        };

        if (selectedUser) {
            setIsLoading(true);
            loadMessages().then(() => {
                setIsLoading(false);
                loadCustomers(); // Đánh dấu đã đọc khi vừa mở
            });

            // Thiết lập vòng lặp polling mỗi 4 giây
            interval = setInterval(loadMessages, 3000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [selectedUser]);

    const handleReply = async () => {
        if (!input.trim() || !selectedUser) return;
        const content = input;
        setInput('');

        const newMessage = await fetchWithAuth('http://127.0.0.1:8000/api/reply', {
            method: 'POST',
            body: JSON.stringify({
                user_id: selectedUser.user_id,
                content: content
            })
        });

        if (newMessage && newMessage.id) {
            setMessages(prev => [...prev, newMessage]);
        }
    };

    return (
        <div className="flex h-screen bg-gray-100 p-4 gap-4 overflow-hidden text-gray-800 font-sans">
            {/* Sidebar khách hàng */}
            <div className="w-80 bg-white rounded-3xl shadow-sm flex flex-col overflow-hidden border border-gray-200">
                <div className="p-6 border-b">
                    <h2 className="text-xl font-bold tracking-tight text-gray-900">Tin nhắn</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {customers.map(customer => (
                        <div
                            key={customer.user_id}
                            onClick={() => setSelectedUser(customer)}
                            className={`p-4 mx-2 my-1 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                                selectedUser?.user_id === customer.user_id ? 'bg-[#C5A059] text-white shadow-md' : 'hover:bg-gray-50'
                            }`}
                        >
                            <div className="flex items-center gap-3 truncate">
                                <div className={`p-2 rounded-full ${selectedUser?.user_id === customer.user_id ? 'bg-white/20' : 'bg-gray-100'}`}>
                                    <User size={18} />
                                </div>
                                <div className="truncate text-left">
                                    <p className="font-bold text-sm truncate">{customer.user_id}</p>
                                    <p className={`text-[10px] ${selectedUser?.user_id === customer.user_id ? 'text-white/70' : 'text-gray-400'}`}>
                                        {customer.total_messages} tin nhắn
                                    </p>
                                </div>
                            </div>
                            {Number(customer.unread_count) > 0 && selectedUser?.user_id !== customer.user_id && (
                                <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                                    {customer.unread_count}
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Khung chat chi tiết */}
            <div className="flex-1 bg-white rounded-3xl shadow-sm flex flex-col overflow-hidden border border-gray-200">
                {selectedUser ? (
                    <>
                        <div className="p-5 border-b flex items-center gap-3 bg-white">
                            <div className="p-2 bg-gray-900 rounded-full text-white"><User size={18} /></div>
                            <div className="text-left">
                                <h4 className="font-bold text-gray-900 leading-none">{selectedUser.user_id}</h4>
                                <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">● Đang trực tiếp</span>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
                            {isLoading ? (
                                <div className="flex justify-center py-10"><Loader2 className="animate-spin text-[#C5A059]" /></div>
                            ) : (
                                messages.map((msg, i) => {
                                    const isCustomer = msg.role === 'user';
                                    const isBot = msg.role === 'bot';
                                    
                                    return (
                                        <div key={i} className={`flex ${isCustomer ? 'justify-start' : 'justify-end'}`}>
                                            <div className={`max-w-[75%] p-4 rounded-2xl text-sm shadow-sm ${
                                                isCustomer 
                                                ? 'bg-white border border-gray-200 text-gray-800 rounded-tl-none' 
                                                : isBot 
                                                    ? 'bg-[#C5A059] text-white rounded-tr-none shadow-amber-200/50' 
                                                    : 'bg-gray-900 text-white rounded-tr-none shadow-black/10'
                                            }`}>
                                                <div className={`text-[8px] uppercase font-bold mb-1 opacity-60 tracking-widest ${isCustomer ? 'text-gray-400' : 'text-white/70'}`}>
                                                    {isCustomer ? 'Khách hàng' : isBot ? '🤖 Hệ thống' : '👤 Bạn'}
                                                </div>
                                                <p className="leading-relaxed text-left">{msg.content}</p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        <div className="p-6 border-t bg-white">
                            <div className="flex gap-3 bg-gray-100 p-2 rounded-2xl border border-transparent focus-within:border-[#C5A059]/30 focus-within:bg-white transition-all shadow-inner">
                                <input
                                    className="flex-1 bg-transparent px-4 py-2 outline-none text-sm text-gray-700 placeholder:text-gray-400"
                                    placeholder="Soạn nội dung phản hồi khách hàng..."
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleReply()}
                                />
                                <button onClick={handleReply} className="bg-[#C5A059] p-3 rounded-xl text-white hover:bg-[#b08d4a] transition-all active:scale-95 shadow-lg shadow-amber-500/20">
                                    <Send size={18} />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-4">
                        <div className="p-8 bg-gray-50 rounded-full border border-dashed border-gray-200"><User size={64} className="opacity-10 text-gray-900" /></div>
                        <div className="text-center">
                            <p className="font-bold text-gray-600">Hệ thống hỗ trợ trực tuyến</p>
                            <p className="text-sm">Vui lòng chọn một cuộc hội thoại từ danh sách để bắt đầu</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
"use client";
import React, { useEffect, useState } from 'react';
import { Trash2, CheckCircle, RefreshCw, Phone, User, MessageSquare, Search } from 'lucide-react';
import { Contact } from '@/types/contact';

export default function AdminContacts() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState(true);

    // Hàm lấy Header có Token
    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    const fetchContacts = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://127.0.0.1:8000/api/contacts", {
                headers: getAuthHeaders()
            });
            if (!res.ok) throw new Error("Không thể tải dữ liệu");
            const data = await res.json();
            setContacts(data);
        } catch (error) {
            console.error("Lỗi:", error);
            alert("Lỗi tải dữ liệu. Vui lòng kiểm tra đăng nhập.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchContacts(); }, []);

    // Chức năng 1: Cập nhật trạng thái (khớp với updateStatus trong Controller)
    const handleUpdateStatus = async (id:any, newStatus:any) => {
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/contacts/${id}/status`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ status: newStatus })
            });

            if (res.ok) {
                fetchContacts(); // Tải lại danh sách sau khi sửa thành công
            } else {
                alert("Không thể cập nhật trạng thái");
            }
        } catch (error) {
            console.error("Lỗi cập nhật:", error);
        }
    };

    // Chức năng 2: Xóa liên hệ (khớp với destroy trong Controller)
    const handleDelete = async (id:any) => {
        if (!confirm("Bạn có chắc chắn muốn xóa liên hệ này?")) return;

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/contacts/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });

            if (res.ok) {
                setContacts(contacts.filter(c => c.id !== id)); // Xóa nhanh trên UI
            } else {
                alert("Xóa thất bại");
            }
        } catch (error) {
            console.error("Lỗi xóa:", error);
        }
    };

    return (
        <div className="p-8 bg-gray-50 min-h-screen font-sans">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 uppercase tracking-tight">Quản lý Liên hệ</h1>
                        <p className="text-gray-500 text-sm">Danh sách khách hàng đăng ký tư vấn</p>
                    </div>
                    <button 
                        onClick={fetchContacts} 
                        className="flex items-center gap-2 px-4 py-2 bg-white border rounded-xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCw size={18} className={`${loading ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>

                <div className="bg-white rounded-[32px] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/50 border-b border-gray-100">
                            <tr>
                                <th className="p-5 text-[10px] font-bold uppercase text-gray-400 tracking-[0.2em]">Khách hàng</th>
                                <th className="p-5 text-[10px] font-bold uppercase text-gray-400 tracking-[0.2em]">Lời nhắn</th>
                                <th className="p-5 text-[10px] font-bold uppercase text-gray-400 tracking-[0.2em]">Trạng thái</th>
                                <th className="p-5 text-[10px] font-bold uppercase text-gray-400 tracking-[0.2em] text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {contacts.map((contact) => (
                                <tr key={contact.id} className="hover:bg-gray-50/30 transition-colors">
                                    <td className="p-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-[#C5A059]/10 rounded-full flex items-center justify-center text-[#C5A059]">
                                                <User size={18} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-800">{contact.name}</p>
                                                <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
                                                    <Phone size={12} /> {contact.phone}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex gap-2">
                                            <MessageSquare size={14} className="text-gray-300 mt-1 shrink-0" />
                                            <div>
                                                <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed italic">
                                                    "{contact.message || "Khách không để lại lời nhắn"}"
                                                </p>
                                                <p className="text-[10px] text-gray-400 mt-2 font-medium">
                                                    {new Date(contact.created_at).toLocaleString('vi-VN')}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                                            contact.status === 'new' 
                                            ? 'bg-amber-100 text-amber-600 border border-amber-200' 
                                            : 'bg-emerald-100 text-emerald-600 border border-emerald-200'
                                        }`}>
                                            {contact.status === 'new' ? 'Chưa xử lý' : 'Đã phản hồi'}
                                        </span>
                                    </td>
                                    <td className="p-5 text-right">
                                        <div className="flex justify-end gap-3">
                                            {contact.status === 'new' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(contact.id, 'replied')}
                                                    className="p-2.5 text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all border border-transparent hover:border-emerald-100"
                                                    title="Đã xử lý xong"
                                                >
                                                    <CheckCircle size={20} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(contact.id)}
                                                className="p-2.5 text-rose-600 hover:bg-rose-50 rounded-2xl transition-all border border-transparent hover:border-rose-100"
                                                title="Xóa liên hệ"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {loading && (
                        <div className="p-20 flex flex-col items-center gap-4 text-gray-400 font-medium">
                            <RefreshCw className="animate-spin text-[#C5A059]" size={32} />
                            <p className="animate-pulse">Đang đồng bộ dữ liệu...</p>
                        </div>
                    )}
                    
                    {!loading && contacts.length === 0 && (
                        <div className="p-20 text-center flex flex-col items-center gap-2">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-2">
                                <Search size={32} />
                            </div>
                            <p className="text-gray-400 font-bold uppercase text-xs tracking-widest">Hộp thư trống</p>
                            <p className="text-gray-300 text-sm">Hiện chưa có khách hàng nào để lại thông tin.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
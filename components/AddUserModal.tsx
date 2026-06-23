"use client";

import React, { useState } from 'react';
import { X, User, Phone, Lock, Shield, Loader2, UserPlus } from 'lucide-react';
import toast from "react-hot-toast";

export default function AddUserModal({ isOpen, onClose, onRefresh }: any) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        password: '',
        role: 'ctv' // Mặc định là Cộng tác viên
    });

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                toast.success("Thêm thành viên thành công!");
                setFormData({ name: '', phone: '', password: '', role: 'ctv' });
                onRefresh(); // Load lại danh sách user
                onClose();
            } else {
                toast.error(result.message || "Có lỗi xảy ra");
            }
        } catch (err) {
            toast.error("Lỗi kết nối server");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl animate-in zoom-in duration-300 overflow-hidden">
                
                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Thêm thành viên</h2>
                        <p className="text-[10px] text-[#C5A059] font-bold uppercase tracking-widest mt-0.5">Hệ thống Thiên Hà Group</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors shadow-sm">
                        <X size={20} className="text-gray-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    {/* Họ tên */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Họ và tên</label>
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" size={18} />
                            <input
                                required
                                type="text"
                                placeholder="Nguyễn Văn A"
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all text-sm font-bold"
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Số điện thoại */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Số điện thoại (Tài khoản)</label>
                        <div className="relative group">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" size={18} />
                            <input
                                required
                                type="text"
                                placeholder="0901234567"
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all text-sm font-bold"
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Mật khẩu */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Mật khẩu khởi tạo</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" size={18} />
                            <input
                                required
                                type="password"
                                placeholder="••••••••"
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all text-sm font-bold"
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Vai trò */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Phân quyền</label>
                        <div className="relative group">
                            <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" size={18} />
                            <select
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all text-sm font-bold appearance-none"
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            >
                                <option value="ctv">Cộng tác viên (CTV)</option>
                                <option value="admin">Quản trị viên (Admin)</option>
                            </select>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        disabled={isLoading}
                        type="submit"
                        className="w-full bg-[#1A1A1A] text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-[#C5A059] transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-3 disabled:opacity-50 mt-4"
                    >
                        {isLoading ? <Loader2 className="animate-spin" /> : <UserPlus size={18} />}
                        Xác nhận thêm
                    </button>
                </form>
            </div>
        </div>
    );
}
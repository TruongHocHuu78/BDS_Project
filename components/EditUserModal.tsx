"use client";

import React, { useState, useEffect } from 'react';
import { X, User, Phone, Shield, Loader2, Save } from 'lucide-react';
import toast from "react-hot-toast";

export default function EditUserModal({ isOpen, onClose, userData, onRefresh }: any) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        role: 'ctv'
    });

    useEffect(() => {
        if (userData && isOpen) {
            setFormData({
                name: userData.name || '',
                phone: userData.phone || '',
                role: userData.role || 'ctv'
            });
        }
    }, [userData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/api/users/${userData.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                toast.success("Cập nhật thành viên thành công");
                onRefresh();
                onClose();
            } else {
                toast.error("Cập nhật thất bại");
            }
        } catch (err) {
            toast.error("Lỗi server");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl animate-in zoom-in duration-300">
                <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center">
                    <h2 className="text-xl font-black text-gray-900 uppercase">Chỉnh sửa thành viên</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={20} /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Họ và tên</label>
                        <input
                            value={formData.name}
                            className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-[#C5A059] font-bold text-sm"
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Số điện thoại</label>
                        <input
                            value={formData.phone}
                            className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-[#C5A059] font-bold text-sm"
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Quyền hạn</label>
                        <select
                            className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm appearance-none"
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        >
                            <option value="ctv">Cộng tác viên</option>
                            <option value="admin">Quản trị viên</option>
                        </select>
                    </div>
                    <button disabled={isLoading} type="submit" className="w-full bg-[#1A1A1A] text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-[#C5A059] transition-all flex items-center justify-center gap-2">
                        {isLoading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                        Lưu thay đổi
                    </button>
                </form>
            </div>
        </div>
    );
}
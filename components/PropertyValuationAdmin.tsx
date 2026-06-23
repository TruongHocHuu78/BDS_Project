"use client";

import React, { useState } from 'react';
import {
    Activity, Plus, Trash2, FileText,
    X, Loader2, Calendar, DollarSign
} from 'lucide-react';

export default function PropertyValuationAdmin({ property, setProperty }: any) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const resetForm = () => {
        setFormData({
            effective_date: new Date().toISOString().split('T')[0],
            total_value: '',
            highest_price: '',
            correlation: 'Ngang giá thị trường',
            valuation_time: ''
        });
    };
    // Form State
    const [formData, setFormData] = useState({
        effective_date: new Date().toISOString().split('T')[0],
        total_value: '',
        highest_price: '',
        correlation: 'Ngang giá thị trường',
        valuation_time: ''
    });
    const formatDisplay = (val: string | number) => {
        if (!val) return "";
        const num = val.toString().replace(/\D/g, ""); // Xóa hết ký tự không phải số
        return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    };

    // Chuyển chuỗi định dạng ngược lại thành số để lưu: 1.000.000 -> 1000000
    const parseNumber = (val: string) => {
        return val.replace(/\./g, "");
    };
    const formatPrice = (price: any) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://127.0.0.1:8000/api/properties/${property.id}/valuations`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const result = await response.json();
                // Cập nhật lại state property cha để hiển thị dòng mới ngay lập tức
                setProperty({
                    ...property,
                    valuations: [result.data, ...(property.valuations || [])]
                });
                setShowModal(false);
                resetForm();
            }
        } catch (err) {
            alert("Lỗi khi thêm định giá");
        } finally {
            setIsSubmitting(false);
        }
    };

    const deleteValuation = async (id: number) => {
        if (!confirm("Xóa bản định giá này?")) return;
        try {
            const token = localStorage.getItem('token');
            await fetch(`http://127.0.0.1:8000/api/valuations/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setProperty({
                ...property,
                valuations: property.valuations.filter((v: any) => v.id !== id)
            });
        } catch (err) {
            alert("Lỗi khi xóa");
        }
    };

    return (
        <section className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
            {/* HEADER BẢNG */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-orange-50 rounded-2xl">
                        <Activity className="text-orange-500" size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Lịch sử định giá</h2>
                        <p className="text-xs text-gray-400 font-medium">Quản lý các đợt thẩm định giá trị tài sản</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg shadow-black/10"
                >
                    <Plus size={16} /> Thêm định giá
                </button>
            </div>

            {/* DANH SÁCH BẢNG */}
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                        <tr>
                            <th className="px-4 py-4 rounded-l-2xl">Lần định giá</th>
                            <th className="px-4 py-4">Ngày hiệu lực</th>
                            <th className="px-4 py-4">Tổng giá</th>
                            <th className="px-4 py-4">Giá cao nhất</th>
                            <th className="px-4 py-4">Tương quan</th>
                            <th className="px-4 py-4">File PDF</th>
                            <th className="px-4 py-4 rounded-r-2xl text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {property.valuations?.length > 0 ? property.valuations.map((v: any, i: number) => (
                            <tr key={v.id || i} className="hover:bg-gray-50/80 transition-colors group">
                                <td className="px-4 py-5 font-bold text-gray-900">{v.valuation_time}</td>
                                <td className="px-4 py-5 text-gray-500 font-medium">
                                    {new Date(v.effective_date).toLocaleDateString('vi-VN')}
                                </td>
                                <td className="px-4 py-5 font-bold text-blue-600">{formatPrice(v.total_value)}</td>
                                <td className="px-4 py-5 text-gray-600 font-medium">{formatPrice(v.highest_price)}</td>
                                <td className="px-4 py-5">
                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${v.correlation?.includes('Thấp') ? 'bg-green-50 text-green-600' :
                                        v.correlation?.includes('Cao') ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'
                                        }`}>
                                        {v.correlation || 'Bình thường'}
                                    </span>
                                </td>
                                <td className="px-4 py-5">
                                    <button className="flex items-center gap-1.5 text-red-500 font-bold text-[10px] bg-red-50 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors">
                                        <FileText size={14} /> BÁO CÁO
                                    </button>
                                </td>
                                <td className="px-4 py-5 text-right">
                                    <button
                                        onClick={() => deleteValuation(v.id)}
                                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={7} className="py-20 text-center">
                                    <div className="flex flex-col items-center opacity-30">
                                        <Activity size={48} className="mb-2 text-gray-400" />
                                        <p className="italic text-sm">Chưa có dữ liệu định giá</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL FORM (Portal-like) */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-[40px] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="p-8 border-b flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">Định giá mới</h3>
                                <p className="text-xs text-gray-400">Thiết lập thông số định giá cho mã tin #{property.id}</p>
                            </div>
                            <button onClick={() => {
                                setShowModal(false);
                                resetForm(); 
                            }} className="p-2 hover:bg-white rounded-full transition-colors"><X size={20} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Ngày hiệu lực</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input type="date" required className="w-full bg-gray-50 border-none rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:ring-2 ring-orange-500/20 outline-none"
                                            value={formData.effective_date} onChange={e => setFormData({ ...formData, effective_date: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Đợt định giá</label>
                                    <input type="text" placeholder="VD: Lần 2" className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3.5 text-sm outline-none"
                                        value={formData.valuation_time} onChange={e => setFormData({ ...formData, valuation_time: e.target.value })} />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Giá định giá (VNĐ)</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text" // Chuyển sang text
                                        required
                                        placeholder="Nhập tổng giá trị..."
                                        className="w-full bg-gray-50 border-none rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold text-blue-600 outline-none"
                                        value={formatDisplay(formData.total_value)} // Hiển thị có dấu chấm
                                        onChange={e => {
                                            const rawValue = parseNumber(e.target.value); // Bỏ dấu chấm trước khi lưu vào state
                                            setFormData({ ...formData, total_value: rawValue });
                                        }}
                                    />
                                    <p className="text-[10px] text-gray-400 mt-1 ml-2 italic">
                                        {formData.total_value ? `Bằng chữ: ${new Intl.NumberFormat('vi-VN', {
                                            notation: 'compact',
                                            compactDisplay: 'long'
                                        }).format(Number(formData.total_value))}` : ""}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Giá cao nhất thị trường</label>
                                <input
                                    type="text" // Chuyển sang text
                                    placeholder="Bỏ trống nếu không có thông tin"
                                    className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3.5 text-sm outline-none"
                                    value={formatDisplay(formData.highest_price)} // Hiển thị có dấu chấm
                                    onChange={e => {
                                        const rawValue = parseNumber(e.target.value);
                                        setFormData({ ...formData, highest_price: rawValue });
                                    }}
                                />
                                <p className="text-[10px] text-gray-400 mt-1 ml-2 italic">
                                    {formData.highest_price ? `Bằng chữ: ${new Intl.NumberFormat('vi-VN', {
                                        notation: 'compact',
                                        compactDisplay: 'long'
                                    }).format(Number(formData.highest_price))}` : ""}
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Tương quan</label>
                                <select className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3.5 text-sm outline-none appearance-none"
                                    value={formData.correlation} onChange={e => setFormData({ ...formData, correlation: e.target.value })}>
                                    <option>Ngang giá thị trường</option>
                                    <option>Thấp hơn thị trường (Hời)</option>
                                    <option>Cao hơn thị trường</option>
                                </select>
                            </div>

                            <button
                                type="submit" disabled={isSubmitting}
                                className="w-full bg-black text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/10 flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : "Lưu bản định giá"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}
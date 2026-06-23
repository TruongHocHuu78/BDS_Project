"use client";
import React, { useState, useEffect } from 'react';
import { Edit3, Plus, ShieldCheck, Trash2, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminPlans() {
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentPlan, setCurrentPlan] = useState<any>({
        name: '', price: '', property_limit: '', features: []
    });

    const fetchPlans = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch("http://127.0.0.1:8000/api/plans", {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setPlans(data);
        } catch (error) {
            toast.error("Không thể tải danh sách gói");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPlans(); }, []);

    const openModal = (plan: any = null) => {
        setCurrentPlan(plan || { name: '', price: '', property_limit: '', features: [] });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        const isEdit = !!currentPlan.id;
        const token = localStorage.getItem('token');
        const url = isEdit ? `http://127.0.0.1:8000/api/plans/${currentPlan.id}` : `http://127.0.0.1:8000/api/plans`;

        try {
            const res = await fetch(url, {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(currentPlan)
            });

            if (res.ok) {
                const savedPlan = await res.json();
                // REALTIME UPDATE: Cập nhật state ngay lập tức dựa trên kết quả trả về
                setPlans(prev => isEdit
                    ? prev.map(p => p.id === savedPlan.id ? savedPlan : p)
                    : [savedPlan, ...prev]
                );
                toast.success(isEdit ? "Đã cập nhật" : "Đã thêm gói mới");
                setIsModalOpen(false);
            }
        } catch (error) {
            toast.error("Thao tác thất bại");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: any) => {
        if (!confirm("Xóa gói này sẽ ảnh hưởng đến các user đang sử dụng. Tiếp tục?")) return;

        // OPTIMISTIC UPDATE: Xóa trong UI trước
        const previousPlans = [...plans];
        setPlans(plans.filter(p => p.id !== id));
        toast.success("Đã xóa gói");

        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/plans/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error();
        } catch (error) {
            // Rollback nếu API lỗi
            setPlans(previousPlans);
            toast.error("Không thể xóa gói trên hệ thống");
        }
    };

    return (
        <div className="p-8 bg-[#F8FAFC] min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 uppercase tracking-tight">Gói Dịch Vụ</h1>
                    <p className="text-slate-500 font-medium">Cấu hình mô hình doanh thu và giới hạn hệ thống</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="group bg-slate-900 text-white px-6 py-3.5 rounded-2xl flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95"
                >
                    <div className="bg-white/20 p-1 rounded-lg group-hover:rotate-90 transition-transform">
                        <Plus size={18} />
                    </div>
                    <span className="font-bold">Tạo gói mới</span>
                </button>
            </div>

            {/* Grid Plans */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode='popLayout'>
                    {loading ? (
                        [1, 2, 3].map(i => <div key={i} className="h-[250px] bg-white rounded-[32px] animate-pulse border border-slate-100" />)
                    ) : (
                        plans.map((plan) => (
                            <motion.div
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                key={plan.id}
                                className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all group relative"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${plan.price > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400'}`}>
                                        <ShieldCheck size={28} strokeWidth={2.5} />
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => openModal(plan)} className="p-2.5 text-slate-400 hover:bg-slate-50 hover:text-blue-600 rounded-xl transition-all">
                                            <Edit3 size={18} />
                                        </button>
                                        <button onClick={() => handleDelete(plan.id)} className="p-2.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                <h2 className="text-xl font-extrabold text-slate-800 mb-1">{plan.name}</h2>
                                <div className="flex items-baseline gap-1 mb-6">
                                    <span className="text-3xl font-bold text-slate-900">
                                        {new Intl.NumberFormat('vi-VN').format(plan.price)}
                                    </span>
                                    <span className="text-slate-400 font-bold text-sm italic">VNĐ/tháng</span>
                                </div>

                                <div className="space-y-3 py-4 border-t border-slate-50">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500 font-medium uppercase text-[10px] tracking-wider">Khả năng lưu trữ</span>
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-full">{plan.property_limit} BĐS</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center z-[100] p-4">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => !isSubmitting && setIsModalOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-white p-8 rounded-[40px] w-full max-w-lg shadow-2xl relative overflow-hidden"
                        >
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-2xl font-bold text-slate-900 uppercase italic">
                                    {currentPlan.id ? 'Hiệu chỉnh gói' : 'Thiết lập gói mới'}
                                </h3>
                                <button disabled={isSubmitting} onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 gap-6">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.15em] ml-1">Định danh gói</label>
                                        <input required className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-slate-900 transition-all font-bold text-slate-800"
                                            placeholder="Ví dụ: DIAMOND PLAN" value={currentPlan.name}
                                            onChange={e => setCurrentPlan({ ...currentPlan, name: e.target.value })}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.15em] ml-1">Giá thuê (VNĐ)</label>
                                            <input required type="number" className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-slate-900 transition-all font-bold"
                                                value={currentPlan.price} onChange={e => setCurrentPlan({ ...currentPlan, price: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.15em] ml-1">Số BĐS tối đa</label>
                                            <input required type="number" className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-slate-900 transition-all font-bold"
                                                value={currentPlan.property_limit} onChange={e => setCurrentPlan({ ...currentPlan, property_limit: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 disabled:bg-slate-400 flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" /> : (currentPlan.id ? 'Xác nhận thay đổi' : 'Kích hoạt gói ngay')}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
"use client";

import React, { useState, useEffect } from 'react';
import {
    Search, Filter, MessageSquare, Phone,
    CheckCircle, Clock, XCircle, MoreHorizontal,
    ExternalLink, Loader2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AdminLeadsPage() {
    const [leads, setLeads] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const router = useRouter();

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch("http://127.0.0.1:8000/api/admin/leads", {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setLeads(data);
        } catch (error) {
            console.error("Lỗi fetch leads:", error);
            toast.error("Không thể tải danh sách khách hàng");
        } finally {
            setIsLoading(false);
        }
    };

    const updateStatus = async (id: number, newStatus: string) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/admin/leads/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (!res.ok) throw new Error("Cập nhật thất bại");

            setLeads(prevLeads =>
                prevLeads.map(lead =>
                    lead.id === id ? { ...lead, status: newStatus } : lead
                )
            );
            toast.success("Đã cập nhật trạng thái!");
        } catch (error) {
            toast.error("Có lỗi xảy ra khi cập nhật.");
        }
    };

    const getStatusLabel = (status: string) => {
        const labels: Record<string, string> = {
            'pending': 'Chờ xử lý',
            'contacted': 'Đã liên hệ',
            'closed': 'Đã chốt',
            'cancelled': 'Đã hủy'
        };
        return labels[status] || status;
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-amber-50 text-amber-600 border-amber-100';
            case 'contacted': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'closed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            default: return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    if (isLoading) return (
        <div className="h-screen flex items-center justify-center">
            <Loader2 className="animate-spin text-[#C5A059]" />
        </div>
    );

    return (
        <div className="p-8 bg-[#F8FAFC] min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-tight">Khách hàng tiềm năng</h1>
                    <p className="text-gray-500 font-medium mt-1">Quản lý các yêu cầu tư vấn từ Website Thiên Hà Group</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Tìm tên, SĐT khách..."
                            className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#C5A059]/20 outline-none w-64"
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="p-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
                        <Filter size={20} />
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50/50 border-b border-gray-100">
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Khách hàng</th>
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Bất động sản</th>
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Lời nhắn</th>
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Trạng thái</th>
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {leads.map((lead) => (
                            <tr key={lead.id} className="hover:bg-gray-50/50 transition-colors group">
                                <td className="px-6 py-5">
                                    <p className="font-bold text-gray-900">{lead.name}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{lead.phone}</p>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2">
                                        <p className="font-bold text-sm text-[#C5A059] truncate max-w-[200px]">{lead.property?.title}</p>
                                        <Link href={`/admin/dashboard/properties/${lead.property?.id}`}>
                                            <ExternalLink size={12} className="text-gray-300 hover:text-[#C5A059]" />
                                        </Link>
                                    </div>
                                    <p className="text-[10px] text-gray-400 font-medium mt-0.5 uppercase">{lead.property?.location}</p>
                                </td>
                                <td className="px-6 py-5">
                                    <p className="text-sm text-gray-600 italic line-clamp-1">"{lead.content}"</p>
                                </td>
                                <td className="px-6 py-5">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${getStatusStyle(lead.status)}`}>
                                        {getStatusLabel(lead.status)}
                                    </span>
                                </td>
                                <td className="px-6 py-5">
                                    {/* SỬA LỖI TẠI ĐÂY: Loại bỏ các thẻ div và td lồng nhau thừa thãi */}
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => router.push(`/admin/dashboard/messages?phone=${lead.phone}`)}
                                            className="p-2 bg-[#C5A059] text-white rounded-lg hover:shadow-lg transition-all"
                                            title="Nhắn tin ngay"
                                        >
                                            <MessageSquare size={16} />
                                        </button>
                                        <a
                                            href={`tel:${lead.phone}`}
                                            className="p-2 bg-gray-900 text-white rounded-lg hover:shadow-lg transition-all"
                                            title="Gọi điện"
                                        >
                                            <Phone size={16} />
                                        </a>
                                        <LeadActionMenu lead={lead} updateStatus={updateStatus} />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {leads.length === 0 && (
                    <div className="py-20 text-center text-gray-300 font-bold uppercase tracking-widest text-xs">
                        Chưa có yêu cầu tư vấn nào
                    </div>
                )}
            </div>
        </div>
    );
}

// Sub-component giữ nguyên logic nhưng đảm bảo không render thẻ td bên trong
function LeadActionMenu({ lead, updateStatus }: { lead: any, updateStatus: any }) {
    const [isOpen, setIsOpen] = useState(false);

    const statusOptions = [
        { key: 'pending', label: 'Chờ xử lý', color: 'text-amber-600', bg: 'hover:bg-amber-50' },
        { key: 'contacted', label: 'Đã liên hệ', color: 'text-blue-600', bg: 'hover:bg-blue-50' },
        { key: 'closed', label: 'Đã chốt', color: 'text-emerald-600', bg: 'hover:bg-emerald-50' },
        { key: 'cancelled', label: 'Hủy bỏ', color: 'text-red-600', bg: 'hover:bg-red-50' },
    ];

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                className={`p-2 rounded-lg border transition-all ${
                    isOpen ? 'bg-[#C5A059] border-[#C5A059] text-white shadow-lg' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
            >
                <MoreHorizontal size={16} />
            </button>

            {isOpen && (
                <div className="absolute right-0 bottom-full mb-2 w-40 bg-white shadow-2xl rounded-2xl border border-gray-100 z-[100] p-1.5 animate-in fade-in zoom-in-95 duration-200 origin-bottom-right">
                    <p className="px-3 py-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 mb-1">
                        Trạng thái
                    </p>
                    {statusOptions.map((opt) => (
                        <button
                            key={opt.key}
                            onClick={() => {
                                updateStatus(lead.id, opt.key);
                                setIsOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-[10px] font-bold uppercase rounded-xl transition-colors flex items-center justify-between ${opt.color} ${opt.bg}`}
                        >
                            {opt.label}
                            {lead.status === opt.key && <div className="w-1 h-1 rounded-full bg-current" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
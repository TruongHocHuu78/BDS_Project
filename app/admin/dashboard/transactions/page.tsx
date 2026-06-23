"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search, Download, Filter, FileText, CreditCard,
  Building, ChevronRight, DollarSign, Briefcase,
  Loader2, MoreHorizontal, ArrowUpRight, TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Tất cả');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/transactions', {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await response.json();
      setTransactions(data.data || data);
    } catch (error) {
      toast.error("Không thể tải lịch sử giao dịch");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchTransactions(); }, []);

  // --- LOGIC TÍNH TOÁN (Tối ưu hiệu năng & Chính xác 20%) ---
  const stats = useMemo(() => {
  const successItems = transactions.filter(item => item.status === 'success');

  const totalRevenue = successItems.reduce((sum, item) => sum + Number(item.price || 0), 0);

  const totalCommission = successItems.reduce((sum, item) => {
    return sum + Number(item.final_commission || 0);
  }, 0);

  return {
    revenue: totalRevenue,
    commission: totalCommission,
    count: successItems.length
  };
}, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchTab = activeTab === 'Tất cả' || t.status === activeTab;
      const matchSearch = t.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `TRX-${t.id}`.toLowerCase().includes(searchTerm.toLowerCase());
      return matchTab && matchSearch;
    });
  }, [transactions, activeTab, searchTerm]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  if (isLoading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-[#C5A059] mb-4" />
      <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-gray-300">Đang đồng bộ dòng tiền...</p>
    </div>
  );

  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">

      {/* 1. Header & Luxury Action */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-[1px] bg-[#C5A059]"></div>
            <span className="text-[#C5A059] text-[10px] font-bold uppercase tracking-[0.3em]">Financial Ledger</span>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 tracking-tighter uppercase italic">
            Giao dịch <span className="text-[#C5A059]">Hệ thống</span>
          </h1>
        </div>
        <button className="group flex items-center gap-3 px-8 py-4 bg-[#1A1A1A] text-white rounded-2xl font-bold text-[11px] tracking-[0.2em] hover:bg-[#C5A059] transition-all duration-500 shadow-2xl shadow-gray-200 uppercase">
          <Download size={16} className="group-hover:translate-y-1 transition-transform" /> Xuất dữ liệu kế toán
        </button>
      </div>

      {/* 2. Stats Summary Grid - 20% Commission Style */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatsCard
          label="Tổng Doanh Thu"
          value={formatCurrency(stats.revenue)}
          icon={<DollarSign size={22} />}
          trend="+18.4%"
          isPrimary
        />
        <StatsCard
          label="Lợi Nhuận / Hoa Hồng"
          value={formatCurrency(stats.commission)}
          icon={<TrendingUp size={22} />}
          subLabel="Hệ số chiết khấu: 20%" // Hiển thị minh bạch tỷ lệ
          color="text-[#C5A059]"
        />
        <StatsCard
          label="Số lượng hợp đồng"
          value={stats.count.toString()}
          icon={<FileText size={22} />}
          subLabel="Giao dịch thành công"
        />
      </div>

      {/* 3. Filter & Table Section */}
      <div className="bg-white rounded-[40px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden">

        <div className="p-10 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-[22px]">
            {['Tất cả', 'success', 'pending', 'cancel'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-3 rounded-[18px] text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${activeTab === tab
                  ? 'bg-white text-black shadow-lg shadow-gray-200/50'
                  : 'text-gray-400 hover:text-gray-600'
                  }`}
              >
                {tab === 'success' ? 'Hoàn tất' : tab === 'pending' ? 'Chờ duyệt' : tab === 'cancel' ? 'Bị hủy' : tab}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#C5A059] transition-colors w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tên khách hàng hoặc TRX-ID..."
              className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-transparent focus:border-[#C5A059]/20 focus:bg-white rounded-2xl text-[11px] font-bold uppercase tracking-wider outline-none transition-all shadow-inner"
            />
          </div>
        </div>

        {/* 4. Main Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-300 border-b border-gray-50">
                <th className="pl-12 py-8">Thông tin khách hàng</th>
                <th className="px-6 py-8">Sản phẩm dịch vụ</th>
                <th className="px-6 py-8 text-right">Giá trị (VND)</th>
                <th className="px-6 py-8 text-center">Trạng thái</th>
                <th className="pr-12 py-8 text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-gray-50/50 transition-all duration-300 group">
                  <td className="pl-12 py-8">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-[#1A1A1A] text-[#C5A059] rounded-2xl flex items-center justify-center font-bold text-xs shadow-xl group-hover:rotate-6 transition-all duration-500">
                        {trx.user?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 uppercase tracking-tight">{trx.user?.name}</p>
                        <p className="text-[9px] text-[#C5A059] font-bold uppercase tracking-[0.2em] mt-1">ID: TRX-{trx.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:text-[#C5A059] transition-colors">
                        <Building size={18} />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-800 uppercase leading-none">
                          {trx.plan?.name || trx.plan?.title || 'Upgrade Membership'}
                        </p>
                        <p className="text-[9px] text-gray-400 font-bold mt-1.5 uppercase tracking-tighter">
                          {new Date(trx.created_at).toLocaleString('vi-VN')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-8 text-right">
                    <span className="text-sm font-bold text-gray-900 tracking-tighter italic">
                      {formatCurrency(trx.price)}
                    </span>
                  </td>
                  <td className="px-6 py-8 text-center">
                    <StatusBadge status={trx.status} />
                  </td>
                  <td className="pr-12 py-8 text-right">
                    <button className="p-3 bg-white text-gray-300 hover:text-black hover:border-black rounded-xl border border-gray-100 transition-all shadow-sm active:scale-95">
                      <ChevronRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="py-32 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <FileText className="text-gray-200" size={32} />
            </div>
            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[0.4em]">Kho dữ liệu trống</p>
          </div>
        )}
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function StatsCard({ label, value, icon, trend, subLabel, isPrimary = false }: any) {
  return (
    <div className={`p-10 rounded-[45px] border ${isPrimary ? 'bg-[#1A1A1A] border-transparent shadow-2xl shadow-gray-300' : 'bg-white border-gray-100 shadow-sm'} group hover:border-[#C5A059]/30 transition-all duration-700 relative overflow-hidden`}>
      {isPrimary && <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/10 rounded-full blur-3xl -mr-16 -mt-16"></div>}

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-6">
          <div className={`p-4 rounded-[20px] ${isPrimary ? 'bg-[#C5A059] text-white' : 'bg-gray-50 text-gray-400 group-hover:text-[#C5A059] group-hover:bg-amber-50'} transition-all duration-500`}>
            {icon}
          </div>
          {trend && (
            <div className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center gap-1 text-[9px] font-bold tracking-widest uppercase">
              <ArrowUpRight size={12} /> {trend}
            </div>
          )}
        </div>

        <p className={`text-[10px] font-bold uppercase tracking-[0.3em] mb-2 ${isPrimary ? 'text-gray-400' : 'text-gray-400'}`}>{label}</p>
        <h4 className={`text-3xl font-bold tracking-tighter italic ${isPrimary ? 'text-white' : 'text-gray-900'}`}>{value}</h4>
        {subLabel && <p className="text-[9px] font-bold text-gray-400 uppercase mt-4 tracking-widest">{subLabel}</p>}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string, style: string }> = {
    success: { label: 'Complete', style: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    pending: { label: 'Reviewing', style: 'bg-amber-50 text-amber-600 border-amber-100' },
    cancel: { label: 'Declined', style: 'bg-rose-50 text-rose-600 border-rose-100' },
  };

  const item = config[status] || config.pending;

  return (
    <span className={`px-5 py-2 rounded-xl border text-[9px] font-bold uppercase tracking-[0.2em] ${item.style}`}>
      {item.label}
    </span>
  );
}
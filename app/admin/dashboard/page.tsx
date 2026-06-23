"use client";

import React, { useState, useEffect } from 'react';
import {
  TrendingUp, Home, Users, DollarSign, Plus,
  MapPin, Loader2, Calendar, Building2, ChevronRight, BarChart3
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN').format(value) + " đ";
  };
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        // Gọi API tổng hợp từ Controller
        const res = await fetch('http://127.0.0.1:8000/api/dashboard/summary', { headers });
        const result = await res.json();

        if (result.success) {
          setData(result.data);
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (isLoading || !data) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <Loader2 className="w-10 h-10 animate-spin text-[#C5A059]" />
    </div>
  );

  // Thống nhất cách hiển thị số tiền
  const formatBillion = (value: number) => (value / 1000000000).toFixed(1);

  return (
    <div className="p-8 bg-[#F8F9FA] min-h-screen font-sans">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-bold text-gray-800">
            Chào buổi sáng, <span className="text-[#C5A059]">{data.user?.name || "Trương Học Hữu"}</span>
          </h1>
          <p className="text-gray-500 mt-2 flex items-center gap-2 italic">
            <Calendar size={16} /> Thứ Năm, ngày 9 tháng 4 • Bạn có <span className="text-[#C5A059] font-bold">{data.stats.leadsCount} phản hồi mới</span> hôm nay.
          </p>
        </div>
        <button className="bg-[#1A1A1A] text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold hover:bg-[#C5A059] transition-all">
          <Plus size={18} /> ĐĂNG TIN MỚI
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <StatCard
          label="TỔNG GIÁ TRỊ DANH MỤC"
          value={`${formatBillion(data.stats.totalValue)} tỷ`}
          sub="DỰA TRÊN CÁC TIN ĐANG ĐĂNG"
          icon={<TrendingUp className="text-emerald-500" />}
        />
        <StatCard
          label="BẤT ĐỘNG SẢN"
          value={data.stats.listingCount}
          sub="SẢN PHẨM HIỆN CÓ"
          icon={<Home className="text-blue-500" />}
        />
        <StatCard
          label="KHÁCH HÀNG MỚI"
          value={data.stats.leadsCount}
          sub="YÊU CẦU CẦN XỬ LÝ"
          icon={<Users className="text-[#C5A059]" />}
        />
        <StatCard
          label="LỢI NHUẬN / HOA HỒNG"
          // Sử dụng toLocaleString để hiển thị dấu chấm phân cách chuẩn Tiếng Việt
          value={data.stats.commission.toLocaleString('vi-VN') + " đ"}
          sub="DỰA TRÊN GIAO DỊCH THÀNH CÔNG (20%)"
          icon={<TrendingUp className="text-[#C5A059]" />}
          highlight
        />
      </div>

      <div className="grid grid-cols-3 gap-8">
        {/* Left: Recent Properties */}
        <div className="col-span-2 bg-white rounded-[32px] p-8 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Bất động sản mới đăng</h3>
            <button className="text-[#C5A059] font-bold text-sm flex items-center">Tất cả <ChevronRight size={16} /></button>
          </div>
          <div className="space-y-4">
            {data.recent_properties.map((item: any) => (
              <div key={item.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden shadow-md">
                    <img src={item.images?.[0]?.image_url || "/placeholder.jpg"} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold group-hover:text-[#C5A059]">{item.title}</h4>
                    <p className="text-xs text-gray-400 flex items-center gap-1"><MapPin size={12} /> {item.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">{new Intl.NumberFormat('vi-VN').format(item.price)} đ</p>
                  <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-md">SẴN SÀNG</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Target Chart */}
        <div className="bg-[#1A1A1A] rounded-[32px] p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-[#C5A059] mb-4">
              <BarChart3 size={20} /> <span className="text-[10px] font-bold uppercase tracking-widest">Chỉ số tháng</span>
            </div>
            <h2 className="text-4xl font-bold mb-8 italic">Target <span className="text-[#C5A059]">85%</span></h2>

            <div className="space-y-6">
              <ProgressItem label="Tỷ lệ chốt đơn" value={75} color="bg-[#C5A059]" />
              <ProgressItem label="Khách hàng hài lòng" value={92} color="bg-emerald-500" />
            </div>
          </div>
          <TrendingUp className="absolute -bottom-10 -right-10 text-white/5 w-48 h-48" />
        </div>
      </div>
    </div>
  );
}

// Sub-components
function StatCard({ label, value, sub, icon, highlight = false }: any) {
  return (
    <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-gray-50 rounded-xl">{icon}</div>
        <div className="text-right">
          <p className={`text-2xl font-bold ${highlight ? 'text-[#C5A059]' : 'text-gray-800'}`}>{value}</p>
          <p className="text-[9px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">{sub}</p>
        </div>
      </div>
      <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">{label}</p>
    </div>
  );
}

function ProgressItem({ label, value, color }: any) {
  return (
    <div>
      <div className="flex justify-between text-[10px] font-bold uppercase mb-2 text-gray-400">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
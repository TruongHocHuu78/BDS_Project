"use client";

import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Download, 
  Calendar,
  Filter,
  PieChart,
  Activity
} from 'lucide-react';

const REPORT_STATS = [
  { id: 1, label: "Doanh thu tháng này", value: "$4.2M", trend: "+15.2%", positive: true },
  { id: 2, label: "Giao dịch thành công", value: "32", trend: "+8.5%", positive: true },
  { id: 3, label: "Tỷ lệ chốt đơn", value: "12.4%", trend: "-2.1%", positive: false },
  { id: 4, label: "Khách hàng mới", value: "156", trend: "+24%", positive: true },
];

export default function ReportsPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Báo cáo & Phân tích</h1>
          <p className="text-gray-500 mt-1 font-medium">Theo dõi hiệu suất kinh doanh và dòng tiền theo thời gian thực.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-50 transition">
            <Calendar size={18} /> 30 ngày qua
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-[#C5A059] text-white rounded-xl font-bold text-sm hover:bg-[#b08d4b] transition shadow-lg shadow-amber-200">
            <Download size={18} /> Xuất PDF
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {REPORT_STATS.map((stat) => (
          <div key={stat.id} className="bg-white p-6 rounded-[28px] border border-gray-100 shadow-sm relative overflow-hidden group">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">{stat.label}</p>
            <div className="flex items-end justify-between">
              <h4 className="text-3xl font-bold text-gray-900">{stat.value}</h4>
              <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${
                stat.positive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}>
                {stat.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.trend}
              </div>
            </div>
            {/* Background Decor */}
            <div className="absolute -right-2 -bottom-2 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <BarChart3 size={80} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Chart Placeholder */}
        <div className="xl:col-span-2 bg-white rounded-[32px] border border-gray-100 shadow-sm p-8">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                <Activity size={20} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Biểu đồ tăng trưởng doanh thu</h3>
                <p className="text-xs text-gray-500">Dữ liệu từ tháng 01/2026 - tháng 03/2026</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 rounded-lg text-xs font-bold text-gray-600">
                  <span className="w-2 h-2 rounded-full bg-[#C5A059]"></span> Dự án
               </div>
               <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 rounded-lg text-xs font-bold text-gray-600">
                  <span className="w-2 h-2 rounded-full bg-slate-900"></span> Hoa hồng
               </div>
            </div>
          </div>
          
          {/* Chart Graphic Simulation */}
          <div className="h-64 flex items-end justify-between gap-4 mt-4">
            {[40, 70, 45, 90, 65, 80, 50, 95, 75, 60, 85, 100].map((h, i) => (
              <div key={i} className="flex-1 group relative">
                <div 
                  style={{ height: `${h}%` }} 
                  className="w-full bg-gray-100 group-hover:bg-[#C5A059] rounded-t-lg transition-all duration-500 relative"
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    ${h*10}k
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 font-bold text-center mt-3">T{i+1}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Distribution Section */}
        <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-8">
          <h3 className="font-bold text-gray-900 mb-6">Phân khúc tài sản</h3>
          <div className="space-y-6">
             <DistributionItem label="Căn hộ cao cấp" value="45%" color="bg-[#C5A059]" />
             <DistributionItem label="Biệt thự nghỉ dưỡng" value="30%" color="bg-slate-900]" />
             <DistributionItem label="Nhà phố" value="15%" color="bg-gray-400" />
             <DistributionItem label="Đất nền" value="10%" color="bg-gray-200" />
          </div>

          <div className="mt-10 p-5 bg-amber-50 rounded-[24px] border border-amber-100">
            <p className="text-xs text-amber-800 font-bold mb-1 italic">"Gợi ý từ AI:"</p>
            <p className="text-xs text-amber-700 leading-relaxed">
              Phân khúc **Căn hộ cao cấp** đang có tỷ lệ sinh lời cao nhất. Bạn nên tập trung ngân sách quảng cáo vào khu vực Quận 2 trong tuần tới.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DistributionItem({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold">
        <span className="text-gray-500">{label}</span>
        <span className="text-gray-900">{value}</span>
      </div>
      <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
        <div style={{ width: value }} className={`h-full ${color} rounded-full`}></div>
      </div>
    </div>
  );
}
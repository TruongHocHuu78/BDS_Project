"use client";
import React, { useEffect, useState } from 'react';
import {
  Search, Filter, MoreVertical, Eye, CheckCircle,
  XCircle, Trash2, Phone, MessageSquare, Loader2, ArrowUpRight,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCollaborationPage() {
  const [collabs, setCollabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCollabs();
  }, [filterStatus]);

  const fetchCollabs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = filterStatus === 'all'
        ? `http://127.0.0.1:8000/api/collaborations`
        : `http://127.0.0.1:8000/api/collaborations?status=${filterStatus}`;

      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCollabs(data.data || []);
    } catch (error) {
      toast.error("Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://127.0.0.1:8000/api/collaborations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        toast.success("Đã cập nhật trạng thái");
        fetchCollabs();
      }
    } catch (error) {
      toast.error("Lỗi cập nhật");
    }
  };

  const deleteCollab = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa yêu cầu này?")) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://127.0.0.1:8000/api/collaborations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      toast.success("Đã xóa");
      fetchCollabs();
    } catch (error) {
      toast.error("Lỗi xóa");
    }
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      {/* Header & Stats */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 uppercase tracking-tight">Quản Lý Hợp Tác</h1>
          <p className="text-slate-500 text-sm">Theo dõi và phê duyệt yêu cầu từ đối tác môi giới</p>
        </div>
        <div className="flex gap-3">
          <StatCard label="Tổng cộng" value={collabs.length} color="blue" />
          <StatCard label="Chờ xử lý" value={collabs.filter((c: any) => c.status === 'pending').length} color="amber" />
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-2">
          {['all', 'pending', 'contacted', 'success', 'rejected'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase ${filterStatus === s
                  ? 'bg-[#0f172a] text-white shadow-lg'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
            >
              {s === 'all' ? 'Tất cả' : s}
            </button>
          ))}
        </div>
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Tìm theo tên đối tác hoặc BĐS..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-white rounded-[32px] shadow-xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="p-5 text-[11px] font-bold text-slate-400 uppercase">Đối tác</th>
                <th className="p-5 text-[11px] font-bold text-slate-400 uppercase">Bất động sản</th>
                <th className="p-5 text-[11px] font-bold text-slate-400 uppercase">Thế mạnh</th>
                <th className="p-5 text-[11px] font-bold text-slate-400 uppercase text-center">Trạng thái</th>
                <th className="p-5 text-[11px] font-bold text-slate-400 uppercase text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-20 text-center">
                    <Loader2 className="animate-spin mx-auto text-blue-600" size={40} />
                  </td>
                </tr>
              ) : collabs.map((item: any) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                        {item.user?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{item.user?.name}</p>
                        <p className="text-xs text-slate-400">{item.user?.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center gap-3 max-w-[200px]">
                      <img src={item.property?.images?.[0]?.image_url} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      <p className="text-xs font-semibold text-slate-600 line-clamp-1">{item.property?.title}</p>
                    </div>
                  </td>
                  <td className="p-5">
                    <p className="text-xs text-slate-500 line-clamp-2 italic leading-relaxed">
                      "{item.strengths}"
                    </p>
                  </td>
                  <td className="p-5 text-center">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="p-5 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">

                      {/* Nút: Quay về Chờ xử lý (nếu đang ở trạng thái khác) */}
                      {item.status !== 'pending' && (
                        <button
                          onClick={() => updateStatus(item.id, 'pending')}
                          className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-600 hover:text-white transition-all shadow-sm"
                          title="Đặt về Chờ xử lý"
                        >
                          <Clock size={16} />
                        </button>
                      )}

                      {/* Nút: Đã liên hệ */}
                      {item.status === 'pending' && (
                        <button
                          onClick={() => updateStatus(item.id, 'contacted')}
                          className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                          title="Đã liên hệ/Trao đổi"
                        >
                          <Phone size={16} />
                        </button>
                      )}

                      {/* Nút: Chốt thành công (Chỉ hiện khi chưa thành công) */}
                      {item.status !== 'success' && (
                        <button
                          onClick={() => updateStatus(item.id, 'success')}
                          className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                          title="Xác nhận thành công"
                        >
                          <CheckCircle size={16} />
                        </button>
                      )}

                      {/* Nút: Từ chối/Hủy */}
                      {item.status !== 'rejected' && (
                        <button
                          onClick={() => updateStatus(item.id, 'rejected')}
                          className="p-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-600 hover:text-white transition-all shadow-sm"
                          title="Từ chối yêu cầu"
                        >
                          <XCircle size={16} />
                        </button>
                      )}

                      {/* Nút: Xóa vĩnh viễn */}
                      <button
                        onClick={() => deleteCollab(item.id)}
                        className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm"
                        title="Xóa dữ liệu"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Sub-components
function StatCard({ label, value, color }: any) {
  const colors: any = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100"
  };
  return (
    <div className={`px-6 py-3 rounded-2xl border ${colors[color]} flex items-center gap-4 shadow-sm`}>
      <p className="text-[11px] font-bold uppercase tracking-widest">{label}</p>
      <span className="text-2xl font-bold">{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    pending: "bg-amber-100 text-amber-700 ring-amber-500/20",
    contacted: "bg-blue-100 text-blue-700 ring-blue-500/20",
    success: "bg-emerald-100 text-emerald-700 ring-emerald-500/20",
    rejected: "bg-red-100 text-red-700 ring-red-500/20"
  };
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ring-1 ${styles[status]}`}>
      {status}
    </span>
  );
}
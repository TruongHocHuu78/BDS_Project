"use client";
import React, { useEffect, useState } from 'react';
import { X, Handshake, Flame, ShieldCheck, Zap, Info, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CollaborationModal({ property, onClose }: any) {
  const [strengths, setStrengths] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Khóa cuộn trang cha khi mở Modal
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const suggestions = [
    "Tôi có khách nét đang tìm khu vực này",
    "Chuyên viên tư vấn khu vực này",
    "Đội ngũ marketing mạnh, cam kết đẩy tin",
    "Đã từng chốt nhiều căn tương tự"
  ];

  const handleAddSuggestion = (text: string) => {
    setStrengths(prev => prev + (prev ? '. ' : '') + text);
  };

  const handleSubmit = async () => {
    if (!agreed) return toast.error("Vui lòng xác nhận điều khoản");
    if (strengths.length < 10) return toast.error("Hãy chia sẻ thêm về thế mạnh của bạn");

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/collaborations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          property_id: property.id,
          strengths: strengths,
          agreed_terms: true
        })
      });

      if (response.ok) {
        toast.success("Yêu cầu đã được gửi!");
        onClose();
      } else {
        toast.error("Không thể gửi yêu cầu");
      }
    } catch (error) {
      toast.error("Lỗi kết nối");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-0 sm:p-4 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
      
      {/* Main Modal Container */}
      <div className="bg-white w-full max-w-2xl h-full sm:h-auto sm:max-h-[95vh] sm:rounded-[32px] overflow-hidden shadow-2xl relative flex flex-col animate-in fade-in slide-in-from-bottom-10 duration-300">
        
        {/* Nút đóng cố định */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-[100] p-2 bg-black/20 hover:bg-black/40 rounded-full text-white transition-all"
        >
          <X size={20} />
        </button>

        {/* 1. Header (Cố định) */}
        <div className="bg-[#0f172a] p-6 sm:p-10 pb-12 text-white shrink-0">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
              <Handshake size={28} />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Hợp Tác Môi Giới</h2>
          </div>
        </div>

        {/* 2. Nội dung có thể CUỘN (Scrollable Area) */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-10 -mt-8 relative z-20 pb-6 custom-scrollbar">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6 mt-2">
            
            {/* Sản phẩm */}
            <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
              <img src={property.images?.[0]?.image_url} className="h-12 w-16 rounded-lg object-cover" />
              <p className="font-bold text-slate-800 text-sm line-clamp-1">{property.title}</p>
            </div>

            {/* Hoa hồng */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-100">
                <p className="text-[10px] font-bold text-orange-600 uppercase mb-1">Hoa hồng</p>
                <p className="text-xl font-black text-orange-700">{property.commission_percent}%</p>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
                <p className="text-[10px] font-bold text-blue-600 uppercase mb-1">Ước tính</p>
                <p className="text-xl font-black text-blue-800">
                  {new Intl.NumberFormat('vi-VN').format(property.price * (property.commission_percent/100))}
                </p>
              </div>
            </div>

            {/* Input Thế mạnh */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Info size={16} className="text-blue-600" /> Thế mạnh của bạn
              </label>
              <textarea 
                className="w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm min-h-[120px] bg-slate-50/50"
                placeholder="Ví dụ: Tôi có tệp khách sẵn..."
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                {suggestions.map(s => (
                  <button key={s} onClick={() => handleAddSuggestion(s)} className="text-[10px] font-semibold bg-white border border-slate-200 px-3 py-1.5 rounded-full hover:bg-blue-50">
                    {s} +
                  </button>
                ))}
              </div>
            </div>

            {/* Cam kết */}
            <div className="grid grid-cols-3 gap-2 py-2 border-t border-slate-50">
               <TrustBadge icon={<CheckCircle2 size={16} />} title="Bảo mật" />
               <TrustBadge icon={<Zap size={16} />} title="Tốc độ" />
               <TrustBadge icon={<ShieldCheck size={16} />} title="Uy tín" />
            </div>

            {/* Checkbox */}
            <label className="flex items-start gap-3 cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-colors">
              <input 
                type="checkbox" 
                className="mt-1 h-4 w-4 accent-blue-600" 
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span className="text-[11px] text-slate-500">
                Tôi đồng ý với quy tắc cộng tác và chính sách bảo mật khách hàng.
              </span>
            </label>
          </div>
        </div>

        {/* 3. Footer (Cố định) */}
        <div className="p-6 sm:p-10 pt-4 bg-white border-t border-slate-100 flex gap-3 shrink-0">
          <button onClick={onClose} className="flex-1 py-3 font-bold text-slate-400 text-sm">Hủy</button>
          <button 
            disabled={isSubmitting || !agreed}
            onClick={handleSubmit}
            className={`flex-[2] py-3 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all ${isSubmitting || !agreed ? 'bg-slate-300' : 'bg-[#0f172a] hover:bg-blue-700'}`}
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <ArrowRight size={18} />}
            Xác Nhận Hợp Tác
          </button>
        </div>
      </div>
    </div>
  );
}

function TrustBadge({ icon, title }: any) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="text-blue-600 mb-1">{icon}</div>
      <p className="text-[9px] font-bold text-slate-800 uppercase">{title}</p>
    </div>
  );
}
"use client";
import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  // Hàm kiểm tra nhanh trước khi gửi
  const validateForm = () => {
    if (formData.name.length < 2) {
      toast.error("Vui lòng nhập họ tên hợp lệ");
      return false;
    }
    const phoneRegex = /^(0)[3|5|7|8|9][0-9]{8}$/;
    if (!phoneRegex.test(formData.phone)) {
      toast.error("Số điện thoại không đúng định dạng");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,

        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Gửi yêu cầu thành công! Chúng tôi sẽ gọi lại cho bạn.');
        setFormData({ name: '', phone: '', message: '' });
      } else {
        console.log("error ",data.error)
        toast.error(data.error || "Gửi thất bại");
      }
    } catch (error) {
      toast.error('Lỗi kết nối server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 bg-[#0F0F0F] min-h-screen text-white font-sans">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

          {/* Thông tin bên trái */}
          <div className="animate-in fade-in slide-in-from-left duration-700">
            <h1 className="text-6xl font-bold tracking-tight mb-8 leading-tight uppercase">
              Kết nối với <br />
              <span className="text-[#C5A059]">Thiên Hà Group</span>
            </h1>
            <p className="text-gray-400 text-lg mb-12 font-medium max-w-md italic">
              "Sự hài lòng của khách hàng là kim chỉ nam cho mọi hoạt động của chúng tôi."
            </p>

            <div className="space-y-10">
              {[
                { icon: <MapPin />, label: "Trụ sở chính", value: "14 Đường Số 15, Vạn Phúc City, Thủ Đức" },
                { icon: <Phone />, label: "Hotline 24/7", value: "0937.492.470" },
                { icon: <Mail />, label: "Email phản hồi", value: "contact@thienhagroup.vn" }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-6 group">
                  <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-[#C5A059] border border-white/10 group-hover:border-[#C5A059] transition-colors duration-300">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A059] mb-1">{item.label}</p>
                    <p className="text-xl font-semibold text-gray-200">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form bên phải */}
          <div className="bg-white rounded-[48px] p-10 lg:p-14 text-gray-900 shadow-2xl animate-in fade-in slide-in-from-right duration-700">
            <div className="mb-10">
              <h3 className="text-3xl font-bold uppercase tracking-tight mb-2">Gửi tư vấn</h3>
              <p className="text-gray-400 text-sm font-medium">Chúng tôi sẽ phản hồi trong vòng 15 phút làm việc.</p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-2">Họ và tên *</label>
                  <input
                    type="text" required placeholder="Nguyễn Văn A"
                    className="w-full bg-gray-50 border-gray-100 rounded-2xl p-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#C5A059]/20 transition-all"
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    value={formData.name}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-2">Số điện thoại *</label>
                  <input
                    type="tel" required placeholder="09xxx..."
                    className="w-full bg-gray-50 border-gray-100 rounded-2xl p-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#C5A059]/20 transition-all"
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    value={formData.phone}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-gray-400 ml-2">Yêu cầu cụ thể</label>
                <textarea
                  placeholder="Tôi cần tư vấn căn hộ 2PN dự án..."
                  rows={4}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  value={formData.message}
                  className="w-full bg-gray-50 border-gray-100 rounded-2xl p-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#C5A059]/20 transition-all resize-none"
                ></textarea>
              </div>

              <button
                type="submit" disabled={loading}
                className="w-full py-5 bg-[#1A1A1A] text-white rounded-[24px] font-bold uppercase tracking-widest hover:bg-[#C5A059] transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                Xác nhận gửi thông tin
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
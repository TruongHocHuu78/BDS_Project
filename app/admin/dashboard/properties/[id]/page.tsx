"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin, BedDouble, Bath, Square, ChevronLeft, Share2,
  Loader2, Edit3, Trash2, ShieldCheck, Info, Ruler,
  FileText, Activity, Layers, Calendar, Home, Navigation,
  Flag
} from 'lucide-react';
import toast from "react-hot-toast";
import EditPropertyModal from '@/components/EditPropertyModal';
import PropertyValuationAdmin from '@/components/PropertyValuationAdmin';

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [property, setProperty] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const handleDelete = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa kiệt tác này? Dữ liệu sẽ không thể khôi phục.")) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8000/api/properties/${params.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
      });
      if (response.ok) {
        toast.success("Đã gỡ bỏ tài sản khỏi hệ thống");
        router.push('/admin/dashboard/properties');
      }
    } catch (err) {
      toast.error("Lỗi kết nối server");
    }
  };
  const fetchPropertyDetail = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8000/api/properties/${params.id}`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
      });
      const result = await response.json();
      setProperty(result.data || result);
    } catch (err: any) {
      toast.error("Không thể tải thông tin chi tiết");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { if (params.id) fetchPropertyDetail(); }, [params.id]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[#C5A059]" size={48} /></div>;
  if (!property) return <div className="p-20 text-center">Không tìm thấy dữ liệu.</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* Navigation tương tự bản cũ của bạn */}
      <nav className="sticky top-0 z-[40] bg-white/90 backdrop-blur-md border-b border-gray-100 px-8 py-4">
        <div className="max-w-[1400px] mx-auto flex justify-between items-center">
          <button onClick={() => router.back()} className="flex items-center gap-2 font-bold text-xs tracking-widest text-gray-500 hover:text-black">
            <ChevronLeft size={18} /> QUAY LẠI
          </button>
          <div className="flex gap-3">
            <button onClick={() => setIsEditModalOpen(true)} className="px-6 py-2.5 bg-black text-white rounded-xl text-xs font-bold flex items-center gap-2">
              <Edit3 size={14} /> CHỈNH SỬA
            </button>
            <button onClick={handleDelete} className="p-2.5 bg-white border rounded-xl hover:bg-red-50 text-red-500 border-red-100 transition-colors">
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

          {/* CỘT TRÁI: Media & Thông tin chi tiết */}
          <div className="lg:col-span-8 space-y-10">
            {/* Gallery (Giữ nguyên logic của bạn) */}
            <section className="group relative">
              <div className="relative h-[550px] rounded-[40px] overflow-hidden shadow-2xl">
                <img
                  src={property.images?.[activeImage]?.image_url || "https://images.unsplash.com/photo-1600585154340-be6199f7d009"}
                  className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-105"
                  alt={property.title}
                />
                {/* Badge trạng thái */}
                <div className="absolute top-6 left-6 flex gap-2">
                  <span className="px-4 py-1.5 bg-white/90 backdrop-blur-md text-black rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg">
                    {property.type === 'house' ? 'Dinh thự' : 'Bất động sản'}
                  </span>
                </div>
              </div>

              {/* THÊM ĐOẠN NÀY: Thumbnail Bar để chọn ảnh */}
              <div className="flex gap-4 mt-6 overflow-x-auto pb-2 scrollbar-hide">
                {property.images?.map((img: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)} // Click để đổi ảnh
                    className={`relative min-w-[120px] h-20 rounded-2xl overflow-hidden transition-all duration-300 ${activeImage === idx
                      ? 'ring-4 ring-[#C5A059] scale-95 shadow-lg'
                      : 'opacity-50 hover:opacity-100'
                      }`}
                  >
                    <img src={img.image_url} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
              </div>
            </section>

            {/* BẢNG 1: THÔNG TIN PHÁP LÝ & QUẢN TRỊ (Ảnh 1 trong yêu cầu) */}
            <section className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-8 border-b pb-4">
                <ShieldCheck className="text-blue-600" size={24} />
                <h2 className="text-xl font-bold text-gray-800 tracking-tight">Thông tin pháp lý & quản trị</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InfoBox label="ĐƯỜNG" value={property.street || "**********"} />
                <InfoBox label="PHƯỜNG/XÃ" value={property.ward_commune} />
                <InfoBox label="KHU VỰC" value={property.city_province} />

                <InfoBox label="SỐ TỜ / SỐ THỬA" value={`${property.map_sheet_number || '***'} / ${property.lot_number || '***'}`} />
                <InfoBox label="LOẠI ĐẤT" value={property.land_type} />
                <InfoBox label="DIỆN TÍCH TỔNG" value={`${property.total_area} m²`} highlight />

                <InfoBox label="QUAN HỆ SỞ HỮU" value={property.ownership_type} />
                <InfoBox label="QUYỀN SỬ DỤNG ĐẤT" value={property.legal_status} />
                <InfoBox label="QUY HOẠCH" value={property.planning_info || "Không dính quy hoạch"} />

                <InfoBox label="CHIỀU NGANG x DÀI" value={property.width ? `${property.width}m x ${property.length}m` : "Chưa cập nhật"} />
                <InfoBox label="LỘ GIỚI" value={property.road_limit} />
                <InfoBox label="MẶT TIỀN" value={property.frontage} />
              </div>
            </section>

            {/* BẢNG 2: KÍCH THƯỚC & KẾT CẤU (Ảnh 3 trong yêu cầu) */}
            <section className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-8 border-b pb-4">
                <Home className="text-emerald-600" size={24} />
                <h2 className="text-xl font-bold text-gray-800 tracking-tight">Kích thước & Kết cấu (Nhà)</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <SmallStat label="DIỆN TÍCH SÀN" value={property.floor_area ? `${property.floor_area} m²` : "N/A"} />
                <SmallStat label="SỐ TẦNG" value={property.floors} />
                <SmallStat label="PHÒNG NGỦ" value={property.beds} />
                <SmallStat label="PHÒNG TẮM" value={property.baths} />
                <SmallStat label="NĂM XÂY DỰNG" value={property.build_year} />
                <SmallStat label="NỘI THẤT" value={property.furniture_status} />
                <SmallStat label="HIỆN TRẠNG" value={property.current_condition} />
                <SmallStat label="VỊ TRÍ" value={property.position} />
              </div>
            </section>

            {/* BẢNG 3: ĐỊNH GIÁ (Ảnh 3 phía dưới) */}
            <section className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
              <div className="mt-10">
                <PropertyValuationAdmin
                  property={property}
                  setProperty={setProperty}
                />
              </div>
            </section>
          </div>

          {/* CỘT PHẢI: Giá & Liên hệ */}
          <div className="lg:col-span-4 space-y-6">
            <div className="sticky top-28">
              <div className="bg-[#1A1A1A] text-white p-8 rounded-[40px] shadow-2xl border border-white/5">
                <p className="text-[#C5A059] text-[10px] font-bold uppercase tracking-[0.3em] mb-4">Giá niêm yết</p>
                <h2 className="text-4xl font-bold mb-2 tracking-tighter">{formatPrice(property.price)}</h2>
                {property.internal_price && (
                  <p className="text-gray-400 text-sm italic mb-8">Giá nội bộ: <span className="text-white font-bold">{formatPrice(property.internal_price)}</span></p>
                )}

                <div className="space-y-4 pt-6 border-t border-white/10">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Trạng thái:</span>
                    <span className="font-bold text-emerald-400 uppercase">{property.status}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Độ cấp thiết:</span>
                    <span className="font-bold text-amber-400 uppercase">{property.sale_urgency}</span>
                  </div>
                </div>

              </div>
              <div className="flex flex-col text-center items-center md:items-start bg-red-50 p-2 rounded-xl border border-red-100">
                <div className="text-red-500 mb-2"><Flag size={18} /></div>
                <p className="text-[10px] font-bold text-red-400 uppercase tracking-tighter">Phí môi giới</p>
                <p className="text-sm font-bold text-red-600">
                  {property.commission_percent ? `${property.commission_percent}%` : 'Liên hệ'}
                </p>
              </div>
              {/* Tag Bán gấp (Nếu có) */}
              {property.sale_urgency === 'urgent' && (
                <div className="mt-6 p-6 bg-red-50 border border-red-100 rounded-[32px] flex gap-4">
                  <div className="p-3 bg-red-500 rounded-2xl text-white shrink-0"><Navigation size={20} /></div>
                  <div>
                    <p className="text-[10px] font-bold text-red-500 uppercase">Lưu ý bán gấp</p>
                    <p className="text-sm font-bold text-red-900 leading-snug">{property.urgency_reason}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <EditPropertyModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        propertyData={property}
        onRefresh={fetchPropertyDetail}
      />
    </div>
  );
}

/* UI Helpers */
function InfoBox({ label, value, highlight }: any) {
  return (
    <div className="space-y-1.5 p-4 rounded-2xl bg-gray-50/50 border border-gray-100/50">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`text-sm font-bold tracking-tight ${highlight ? 'text-blue-600 text-lg' : 'text-gray-800'}`}>
        {value || "Chưa cập nhật"}
      </p>
    </div>
  );
}

function SmallStat({ label, value }: any) {
  return (
    <div className="p-4 rounded-xl border border-gray-50 text-center">
      <p className="text-[9px] font-bold text-gray-400 uppercase mb-1">{label}</p>
      <p className="text-sm font-bold text-gray-800">{value || "---"}</p>
    </div>
  );
}
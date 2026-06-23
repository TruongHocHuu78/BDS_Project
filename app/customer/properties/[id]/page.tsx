"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin, Square, Loader2, Ruler, ShieldCheck, FileText,
  Navigation, Layout, Landmark, CircleDollarSign,
  Lock, Calendar, Home, ArrowRight,
  Handshake
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { toast } from 'react-hot-toast';
import CollaborationModal from '@/components/CollaborationModal';

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [property, setProperty] = useState<any>(null);
  const [isLocked, setIsLocked] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [showCollabModal, setShowCollabModal] = useState(false);
  useEffect(() => {
    const fetchPropertyDetail = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://127.0.0.1:8000/api/properties/${params.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });
        const result = await response.json();
        setIsLocked(result.locked);
        setProperty(result.data);
      } catch (err) {
        console.error("Lỗi fetch chi tiết:", err);
        toast.error("Không thể tải thông tin tài sản");
      } finally {
        setIsLoading(false);
      }
    };
    if (params.id) fetchPropertyDetail();
  }, [params.id]);

  const handleUnlockProperty = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isUnlocking) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Vui lòng đăng nhập để thực hiện");
      router.push('/login');
      return;
    }

    setIsUnlocking(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/payment/unlock-property`, {
        method: 'POST',
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({ property_id: params.id })
      });

      const result = await response.json();

      if (response.ok && result.payUrl) {
        window.location.href = result.payUrl;
      } else {
        toast.error(result.message || "Không thể khởi tạo thanh toán.");
      }
    } catch (err) {
      console.error("Lỗi kết nối thanh toán:", err);
      toast.error("Lỗi kết nối đến máy chủ.");
    } finally {
      setIsUnlocking(false);
    }
  };

  const formatPrice = (price: any) => {
    if (!price || price == 0) return "Thỏa thuận";
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  if (isLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-[#C5A059]" />
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Đang trích xuất dữ liệu...</span>
    </div>
  );

  if (!property) return <div className="text-center py-20 font-bold text-gray-400 uppercase">Không tìm thấy dữ liệu tài sản</div>;
  console.log({ property })
  return (
    <div className="min-h-screen bg-[#FDFDFD] pb-20">
      <Navbar />

      <main className="max-w-[1400px] mx-auto px-4 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

          {/* CỘT TRÁI: HÌNH ẢNH & THÔNG TIN KỸ THUẬT */}
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-4">
              <div className="relative h-[550px] rounded-[40px] overflow-hidden bg-gray-100 group">
                {property.images && property.images.length > 0 ? (
                  <img
                    src={property.images[activeImage]?.image_url}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    alt={property.title}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">Chưa có hình ảnh</div>
                )}
                {isLocked && <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] pointer-events-none" />}
              </div>

              <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                {property.images?.map((img: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`min-w-[120px] h-24 rounded-2xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-[#C5A059] scale-95' : 'border-transparent opacity-50 hover:opacity-100'}`}
                  >
                    <img src={img.image_url} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-10 rounded-[45px] shadow-sm border border-gray-100">
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-[#C5A059]/10 text-[#C5A059] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                    {property.type === 'house' ? 'Nhà ở' : 'Đất nền'}
                  </span>
                  <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                    {property.status === 'available' ? 'Đang bán' : 'Đã giao dịch'}
                  </span>
                </div>
                <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">{property.title}</h1>
                <div className="flex items-start gap-2 text-gray-500">
                  <MapPin size={20} className="text-[#C5A059] mt-1 shrink-0" />
                  <span className="text-lg">
                    {isLocked ? (
                      <span className="flex flex-wrap items-center gap-x-2">
                        <span className="blur-[6px] select-none">Địa chỉ cụ thể,</span>
                        {property.ward_commune}, {property.district}, {property.city_province}
                      </span>
                    ) : (
                      `${property.street ? property.street + ', ' : ''}${property.ward_commune}, ${property.district}, ${property.city_province}`
                    )}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-y border-gray-50">
                <StatBox label="Diện tích tổng" value={`${property.total_area} m²`} icon={<Square size={20} />} />
                <StatBox label="Kích thước" value={property.width ? `${property.width}m x ${property.length}m` : '---'} icon={<Ruler size={20} />} />
                <StatBox label="Kết cấu" value={property.floors > 0 ? `${property.floors} Tầng` : 'Đất trống'} icon={<Home size={20} />} />
                <StatBox label="Loại đất" value={property.land_type || 'Thổ cư'} icon={<Landmark size={20} />} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-b border-gray-50">
                <StatBox label="Phòng ngủ" value={property.beds || 0} icon={<Layout size={20} />} />
                <StatBox label="Pháp lý" value={property.legal_status} icon={<ShieldCheck size={20} />} />
                <StatBox label="Hướng" value={property.direction || 'Chưa rõ'} icon={<Navigation size={20} />} />
                <StatBox label="Lộ giới" value={property.road_limit || '---'} icon={<ArrowRight size={20} />} />
              </div>

              <div className="mt-12 space-y-12">
                <div className="bg-[#F8F9FA] p-8 rounded-[35px] border border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <FileText size={22} className="text-blue-600" /> Hồ sơ quy hoạch chi tiết
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DetailItem label="Số tờ / Số thửa" value={isLocked ? "LOCKED" : `${property.map_sheet_number} / ${property.lot_number}`} isLocked={isLocked} />
                    <DetailItem label="Hiện trạng" value={property.current_condition} />
                    <DetailItem label="Thông tin quy hoạch" value={isLocked ? "Vui lòng mở khóa để xem chi tiết quy hoạch 1/500" : property.planning_info} isLocked={isLocked} fullWidth />
                  </div>
                </div>

                <ValuationSection
                  valuations={property.valuations}
                  isLocked={isLocked}
                  onUnlock={handleUnlockProperty}
                  isUnlocking={isUnlocking}
                />

                <div className="prose max-w-none">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Mô tả từ chính chủ</h3>
                  <div className="text-gray-600 leading-relaxed whitespace-pre-line text-base bg-amber-50/30 p-6 rounded-3xl">
                    {property.description || "Không có mô tả chi tiết cho tài sản này."}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: GIÁ & HÀNH ĐỘNG */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              <div className="bg-white p-8 rounded-[40px] shadow-xl shadow-gray-200/50 border border-gray-100">
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Giá bán công khai</span>
                    {property.sale_urgency === 'urgent' && (
                      <span className="bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-md animate-pulse">BÁN GẤP</span>
                    )}
                  </div>
                  <h2 className="text-4xl font-bold text-[#C5A059] tracking-tight">{formatPrice(property.price)}</h2>
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-50 mb-8">
                  <PriceRow label="Giá nội bộ" value={formatPrice(property.internal_price)} isLocked={isLocked} />
                  <PriceRow label="Phí môi giới" value={`${property.commission_percent}%`} color="text-red-600" />
                  <PriceRow label="Năm xây dựng" value={property.build_year || '---'} />
                </div>

                {isLocked ? (
                  <div className="space-y-3">
                    <button
                      onClick={handleUnlockProperty}
                      disabled={isUnlocking}
                      className="w-full bg-[#C5A059] hover:bg-black text-white py-5 rounded-[20px] font-bold text-sm uppercase tracking-widest transition-all shadow-lg shadow-amber-200 flex flex-col items-center justify-center gap-1"
                    >
                      {isUnlocking ? (
                        <Loader2 className="animate-spin" size={20} />
                      ) : (
                        <>
                          <div className="flex items-center gap-2">
                            <Lock size={18} />
                            <span>Mở khóa tài sản này</span>
                          </div>
                          <span className="text-[10px] opacity-80 font-medium lowercase">
                            Phí: {new Intl.NumberFormat('vi-VN').format(property.unlock_price || 50000)}đ
                          </span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => router.push('/customer/pricing')}
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 py-4 rounded-[20px] font-bold text-[11px] uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                    >
                      <ShieldCheck size={16} className="text-[#C5A059]" /> Nâng cấp gói hội viên Pro
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCollabModal(true)}
                    className="w-full bg-black hover:bg-blue-700 text-white py-5 rounded-[20px] font-bold text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3"
                  >
                    <Handshake size={18} /> Gửi yêu cầu hợp tác
                  </button>
                )}
                <p className="text-center text-[10px] text-gray-400 mt-4 font-medium uppercase tracking-tighter">
                  {isLocked ? "Bạn cần gói Pro để xem số điện thoại và địa chỉ" : "Dữ liệu được xác thực bởi Thiên Hà Group"}
                </p>
              </div>

              <div className="bg-gray-900 p-8 rounded-[40px] text-white relative overflow-hidden group">
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-[#C5A059] rounded-lg">
                      <CircleDollarSign size={20} className="text-white" />
                    </div>
                    <span className="text-sm font-bold text-gray-300">Giá chủ mong muốn</span>
                  </div>
                  <p className={`text-3xl font-bold tracking-tight ${isLocked ? 'blur-[10px] opacity-50' : ''}`}>
                    {formatPrice(property.desired_price)}
                  </p>
                </div>
                {isLocked && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                    <span className="bg-white/10 backdrop-blur-md px-4 py-1 rounded-full text-[9px] font-bold uppercase">Chỉ dành cho VIP</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      {showCollabModal && (
        <CollaborationModal
          property={property}
          onClose={() => setShowCollabModal(false)}
        />
      )}
    </div>
  );
}

/* COMPONENTS HỖ TRỢ */

function StatBox({ label, value, icon }: any) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="text-[#C5A059] mb-3 p-3 bg-amber-50 rounded-2xl">{icon}</div>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-base font-bold text-gray-900">{value || '---'}</p>
    </div>
  );
}

function DetailItem({ label, value, isLocked, fullWidth }: any) {
  return (
    <div className={`bg-white p-5 rounded-2xl border border-gray-100 flex justify-between items-center ${fullWidth ? 'md:col-span-2' : ''}`}>
      <div>
        <p className="text-[9px] font-bold text-gray-400 uppercase mb-1 tracking-widest">{label}</p>
        <p className={`text-sm font-bold text-gray-800 ${isLocked ? 'blur-[5px] select-none' : ''}`}>
          {value || "Chưa cập nhật"}
        </p>
      </div>
      {isLocked && <Lock size={16} className="text-gray-200" />}
    </div>
  );
}

function PriceRow({ label, value, isLocked, color = "text-gray-800" }: any) {
  return (
    <div className="flex justify-between items-center py-1">
      <span className="text-sm font-medium text-gray-400">{label}</span>
      <span className={`text-sm font-bold ${color} ${isLocked ? 'blur-[5px]' : ''}`}>
        {value}
      </span>
    </div>
  );
}

function ValuationSection({ valuations, isLocked, onUnlock, isUnlocking }: { valuations: any[], isLocked: boolean, onUnlock: any, isUnlocking: boolean }) {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
        <Calendar size={22} className="text-[#C5A059]" /> Lịch sử định giá chuyên gia
      </h3>

      <div className="relative">
        <div className={`overflow-hidden rounded-[30px] border border-gray-100 bg-white ${isLocked ? 'opacity-20 blur-[4px] grayscale pointer-events-none select-none' : ''}`}>
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Thời điểm</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Lần ĐG</th>
                <th className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Giá trị định giá</th>
                <th className="px-6 py-4 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tương quan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(valuations?.length > 0 ? valuations : [1, 2]).map((val: any, idx: number) => (
                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-5 text-sm font-bold text-gray-600">
                    {val.effective_date ? new Date(val.effective_date).toLocaleDateString('vi-VN') : '---'}
                  </td>
                  <td className="px-6 py-5 text-xs font-medium text-gray-400">{val.valuation_time || `Lần ${idx + 1}`}</td>
                  <td className="px-6 py-5 text-right text-sm font-bold text-[#C5A059]">
                    {val.total_value ? new Intl.NumberFormat('vi-VN').format(val.total_value) + ' ₫' : '---'}
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className="text-[10px] font-bold px-3 py-1 bg-blue-50 text-blue-600 rounded-full">
                      {val.correlation || 'Ổn định'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {isLocked && (
          <div className="absolute inset-0 flex items-center justify-center z-30">
            <div className="bg-white/90 backdrop-blur-md p-8 rounded-[35px] shadow-2xl border border-amber-100 text-center max-w-sm">
              <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CircleDollarSign className="text-amber-600" size={30} />
              </div>
              <h4 className="font-bold text-gray-900 mb-2 uppercase tracking-tighter">Biến động giá trị</h4>
              <p className="text-xs text-gray-500 mb-6 leading-relaxed">Thiên Hà Group cung cấp lịch sử định giá độc quyền để bạn không bao giờ mua hớ.</p>
              <button
                onClick={onUnlock}
                disabled={isUnlocking}
                className="bg-black text-white px-8 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-transform flex items-center justify-center gap-2 mx-auto"
              >
                {isUnlocking ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />}
                Mở khóa dữ liệu
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search, MapPin, BedDouble, Bath, Square, Heart,
  Loader2, Filter, RefreshCcw, DollarSign, Ruler, FileCheck, AlertCircle, Flame
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function PropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const router = useRouter();
  const searchParams = useSearchParams();
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  if (!token && typeof window !== "undefined") {
    router.push("/login");
  }

  // 1. State Bộ lọc mở rộng theo Schema mới
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    location: "Tất cả",
    type: "all",
    minPrice: "",
    maxPrice: "",
    legal: "Tất cả", // Thêm lọc pháp lý
    urgency: "all"   // Thêm lọc bán gấp
  });

  const fetchProperties = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`http://127.0.0.1:8000/api/properties`, {
        headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" }
      });
      if (!response.ok) throw new Error("Không thể tải dữ liệu");
      const result = await response.json();
      setProperties(result.data || result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchProperties(); }, []);

  // 2. Logic lọc phía Client nâng cao
  const filteredProperties = useMemo(() => {
    return properties.filter((item) => {
      const matchSearch = filters.search === "" ||
        item.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.district?.toLowerCase().includes(filters.search.toLowerCase());

      const matchLocation = filters.location === "Tất cả" || item.city_province === filters.location;
      const matchType = filters.type === "all" || item.type === filters.type;

      const price = parseFloat(item.price);
      const min = filters.minPrice ? parseFloat(filters.minPrice) * 1000000 : 0; // Giả định nhập triệu đơn vị
      const max = filters.maxPrice ? parseFloat(filters.maxPrice) * 1000000 : Infinity;
      const matchPrice = price >= min && price <= max;

      const matchLegal = filters.legal === "Tất cả" || item.legal_status === filters.legal;
      const matchUrgency = filters.urgency === "all" || item.sale_urgency === filters.urgency;

      return matchSearch && matchLocation && matchType && matchPrice && matchLegal && matchUrgency;
    });
  }, [properties, filters]);

  const resetFilters = () => {
    setFilters({ search: "", location: "Tất cả", type: "all", minPrice: "", maxPrice: "", legal: "Tất cả", urgency: "all" });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <main className="p-4 md:p-8 max-w-[1600px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 mt-4">

          {/* SIDEBAR BỘ LỌC */}
          <aside className="w-full lg:w-80 flex-shrink-0">
            <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 sticky top-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-bold text-gray-900 flex items-center gap-2">
                  <Filter size={18} className="text-[#C5A059]" /> BỘ LỌC TÌM KIẾM
                </h2>
                <button onClick={resetFilters} className="text-[10px] font-bold text-gray-400 hover:text-red-500 uppercase flex items-center gap-1">
                  <RefreshCcw size={12} /> Làm mới
                </button>
              </div>

              {/* TÌM KIẾM THEO KHU VỰC/DỰ ÁN */}
              <div className="mb-6">
                <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block tracking-widest">Khu vực / Tên dự án</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Quận, phường, đường..."
                    className="w-full bg-gray-50 border-none rounded-2xl py-3 pl-10 pr-4 text-xs focus:ring-2 ring-[#C5A059]/20"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
                </div>
              </div>

              {/* PHÂN LOẠI NHANH */}
              <div className="mb-6">
                <label className="text-[10px] font-bold text-gray-400 uppercase mb-3 block tracking-widest">Loại hình</label>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setFilters({ ...filters, type: 'house' })} className={`py-2 rounded-xl text-[10px] font-bold border ${filters.type === 'house' ? 'bg-black text-white' : 'bg-gray-50 text-gray-500'}`}>NHÀ Ở</button>
                  <button onClick={() => setFilters({ ...filters, type: 'land' })} className={`py-2 rounded-xl text-[10px] font-bold border ${filters.type === 'land' ? 'bg-black text-white' : 'bg-gray-50 text-gray-500'}`}>ĐẤT NỀN</button>
                </div>
              </div>

              {/* PHÁP LÝ (Dựa trên ảnh 1) */}
              <div className="mb-6">
                <label className="text-[10px] font-bold text-gray-400 uppercase mb-3 block tracking-widest">Pháp lý sản phẩm</label>
                <select
                  className="w-full bg-gray-50 border-none rounded-xl py-3 text-xs font-bold"
                  value={filters.legal}
                  onChange={(e) => setFilters({ ...filters, legal: e.target.value })}
                >
                  <option>Tất cả</option>
                  <option>Sổ hồng riêng</option>
                  <option>Hợp đồng mua bán</option>
                  <option>Giấy tờ khác</option>
                </select>
              </div>

              {/* CHỈ XEM HÀNG NGỘP/GẤP */}
              <div className="mb-6">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-gray-300 text-[#C5A059] focus:ring-[#C5A059]"
                    checked={filters.urgency === 'urgent'}
                    onChange={(e) => setFilters({ ...filters, urgency: e.target.checked ? 'urgent' : 'all' })}
                  />
                  <span className="text-[11px] font-bold text-gray-600 group-hover:text-red-500 transition-colors">CHỈ XEM TIN BÁN GẤP</span>
                </label>
              </div>

              {/* KHOẢNG GIÁ */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase block tracking-widest">Khoảng giá (Triệu VNĐ)</label>
                <div className="flex items-center gap-2">
                  <input type="number" placeholder="Từ" className="w-full bg-gray-50 border-none rounded-xl py-2 text-xs text-center" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
                  <span className="text-gray-300">-</span>
                  <input type="number" placeholder="Đến" className="w-full bg-gray-50 border-none rounded-xl py-2 text-xs text-center" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
                </div>
              </div>
            </div>
          </aside>

          {/* DANH SÁCH SẢN PHẨM */}
          <div className="flex-1">
            <div className="mb-6 flex justify-between items-center px-2">
              <h3 className="text-xl font-bold text-gray-900 uppercase italic">
                {isLoading ? "Đang tìm kiếm..." : `${filteredProperties.length} Tuyệt tác tìm thấy`}
              </h3>
            </div>

            {isLoading ? (
              <div className="py-40 flex flex-col items-center gap-3">
                <Loader2 className="animate-spin text-[#C5A059]" size={32} />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Đang tải quỹ căn...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProperties.map((item) => (
                  <PropertyCard key={item.id} data={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function PropertyCard({ data }: { data: any }) {
  const router = useRouter();
  const isLocked = data.is_locked;

  
  const formatVND = (price: number) => {
    if (!price) return "Liên hệ";
    if (price >= 1000000000) return `${(price / 1000000000).toFixed(2)} Tỷ`;
    return `${(price / 1000000).toFixed(0)} Triệu`;
  };

  // Logic gọi API thanh toán MoMo
  const handleUnlock = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Rất quan trọng để không bị nhảy vào trang chi tiết

    // Kiểm tra token trước khi gửi
    const token = localStorage.getItem("token");
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/payment/unlock-property`, {
        method: 'POST',
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "Accept": "application/json", // THÊM DÒNG NÀY ĐỂ TRÁNH REDIRECT GÂY LỖI GET
        },
        body: JSON.stringify({ property_id: data.id })
      });

      // Nếu server trả về lỗi 405 hoặc lỗi khác, ta sẽ đọc được nội dung JSON thay vì trang HTML lỗi
      const result = await response.json();

      if (response.ok && result.payUrl) {
        window.location.href = result.payUrl;
      } else {
        alert(result.message || "Không thể khởi tạo thanh toán. Vui lòng thử lại.");
      }
    } catch (err) {
      console.error("Lỗi kết nối thanh toán:", err);
      alert("Lỗi kết nối đến máy chủ.");
    }
  };
console.log({data});
  const displayImage = data.images?.find((img: any) => img.is_thumbnail)?.image_url
    || data.images?.[0]?.image_url
    || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1000";

  return (
    <div
      onClick={() => !isLocked && router.push(`/customer/properties/${data.id}`)}
      className={`group bg-white rounded-[35px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 relative cursor-pointer`}
    >
      {/* Badge Hoa hồng */}
      <div className="absolute top-4 right-4 z-30">
        <div className="bg-red-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
          <Flame size={14} className="text-orange-400" />
          {data.commission_percent || 0}%
        </div>
      </div>

      {/* OVERLAY KHI BỊ KHÓA */}
      {isLocked && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/60 backdrop-blur-[12px] p-6 text-center">
          <div className="p-3 bg-gray-900 rounded-full mb-3 text-white">
            <DollarSign size={24} />
          </div>
          <p className="text-[11px] font-bold text-gray-900 uppercase mb-4 tracking-tighter">
            Nội dung dành cho hội viên
          </p>

          <div className="flex flex-col gap-2 w-full max-w-[180px]">
            {/* Nút Mở khóa lẻ */}
            <button
              onClick={handleUnlock}
              className="bg-[#C5A059] hover:bg-[#b08d4a] text-white py-2.5 rounded-xl text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-2"
            >
              Mở khóa lẻ: {formatVND(data.unlock_price || 50000)}
            </button>

            <div className="flex items-center gap-2 my-1">
              <div className="h-[1px] bg-gray-300 flex-1"></div>
              <span className="text-[9px] text-gray-500 font-bold">HOẶC</span>
              <div className="h-[1px] bg-gray-300 flex-1"></div>
            </div>

            {/* Nút Nâng cấp gói */}
            <button
              onClick={(e) => { e.stopPropagation(); router.push('/customer/services'); }}
              className="bg-black text-white py-2.5 rounded-xl text-[10px] font-bold uppercase hover:bg-gray-800 transition-all"
            >
              Nâng cấp Premium (Xem tất cả)
            </button>
          </div>
        </div>
      )}

      {/* THUMBNAIL */}
      <div className={`relative h-60 overflow-hidden ${isLocked ? 'grayscale-[0.8] opacity-50' : ''}`}>
        <img
          src={displayImage}
          alt={data.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        {!isLocked && (
          <div className="absolute bottom-4 left-4">
            <div className="bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-2xl text-white font-bold text-base border border-white/10">
              {formatVND(data.price)}
            </div>
          </div>
        )}
      </div>

      {/* INFO CONTENT */}
      <div className="p-6">
        <div className="flex items-center gap-1 text-[#C5A059] text-[9px] font-bold mb-2 uppercase tracking-widest">
          <MapPin size={12} /> {isLocked ? "TP. Hồ Chí Minh (Ẩn số nhà)" : (data.ward_commune || data.city_province)}
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-4 line-clamp-1 group-hover:text-[#C5A059] transition-colors leading-tight">
          {data.title}
        </h3>

        {!isLocked ? (
          <div className="grid grid-cols-3 gap-2 py-4 border-y border-gray-50 mb-4">
            <div className="flex flex-col items-center gap-1">
              <Square size={14} className="text-gray-300" />
              <span className="text-[10px] font-bold text-gray-700">{data.total_area} m²</span>
            </div>
            <div className="flex flex-col items-center gap-1 border-x border-gray-100">
              <Ruler size={14} className="text-gray-300" />
              <span className="text-[10px] font-bold text-gray-700">{data.width}x{data.length}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <FileCheck size={14} className="text-gray-300" />
              <span className="text-[10px] font-bold text-blue-500 uppercase">{data.legal_status || "Sổ hồng"}</span>
            </div>
          </div>
        ) : (
          <div className="py-8 flex items-center justify-center border-t border-gray-50">
            <span className="text-[10px] text-gray-300 italic">Dữ liệu thông số đã được ẩn</span>
          </div>
        )}
      </div>
    </div>
  );
}
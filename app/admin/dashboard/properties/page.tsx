// "use client";

// import React, { useState, useEffect } from 'react';
// import {
//   Search,
//   SlidersHorizontal,
//   MapPin,
//   BedDouble,
//   Bath,
//   Square,
//   Heart,
//   ChevronDown,
//   Loader2
// } from 'lucide-react';
// import AddPropertyModal from '@/components/AddPropertyModal';
// import Link from 'next/link';

// export default function PropertiesPage() {
//   // 1. Quản lý trạng thái dữ liệu
//   const [properties, setProperties] = useState<any[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [filters, setFilters] = useState({
//     search: "",
//     type: "Tất cả",
//     status: "Tất cả",
//     urgency: "Tất cả",
//     priceRange: "Tất cả",
//     location: "Tất cả"
//   });
//   // 2. Gọi API từ Laravel
//   const typeOptions = ["Tất cả", "house", "land"];
//   const statusOptions = ["Tất cả", "available", "sold", "renting"];
//   const urgencyOptions = ["Tất cả", "urgent", "market_price", "desired"];
//   const priceOptions = ["Tất cả", "Dưới 2 tỷ", "2 - 5 tỷ", "5 - 10 tỷ", "Trên 10 tỷ"];
//   const fetchProperties = async () => {
//     try {
//       setIsLoading(true);

//       // 1. Lấy token từ localStorage
//       const token = localStorage.getItem('token');

//       // 2. Gọi API với Header Authorization
//       const response = await fetch('http://127.0.0.1:8000/api/properties', {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           'Authorization': `Bearer ${token}` // <--- QUAN TRỌNG NHẤT
//         }
//       });

//       if (response.status === 401) {
//         throw new Error("Phiên làm việc hết hạn. Vui lòng đăng nhập lại.");
//       }

//       if (!response.ok) throw new Error("Không thể tải dữ liệu");

//       const result = await response.json();
//       setProperties(result.data || result);
//     } catch (err: any) {
//       setError(err.message);
//     } finally {
//       setIsLoading(false);
//     }
//   };
//   useEffect(() => {
//     fetchProperties();
//   }, []);
//   const filteredProperties = properties.filter((item) => {
//     const matchSearch = item.title.toLowerCase().includes(filters.search.toLowerCase()) ||
//       item.location.toLowerCase().includes(filters.search.toLowerCase());
//     const matchType = filters.type === "Tất cả" || item.type === filters.type;
//     const matchStatus = filters.status === "Tất cả" || item.status === filters.status;
//     const matchUrgency = filters.urgency === "Tất cả" || item.sale_urgency === filters.urgency;

//     // Logic lọc giá (Ví dụ quy đổi sang tỷ)
//     let matchPrice = true;
//     const priceInBillion = item.price / 1000000000;
//     if (filters.priceRange === "Dưới 2 tỷ") matchPrice = priceInBillion < 2;
//     else if (filters.priceRange === "2 - 5 tỷ") matchPrice = priceInBillion >= 2 && priceInBillion <= 5;
//     else if (filters.priceRange === "5 - 10 tỷ") matchPrice = priceInBillion >= 5 && priceInBillion <= 10;
//     else if (filters.priceRange === "Trên 10 tỷ") matchPrice = priceInBillion > 10;

//     return matchSearch && matchType && matchStatus && matchUrgency && matchPrice;
//   });

//   return (
//     <div className="min-h-screen bg-[#F8FAFC]">
//       <main className="p-8 max-w-[1600px] mx-auto">
//         {/* Header & Filter Section */}
//         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
//           <div>
//             <h1 className="text-3xl font-bold text-gray-900 tracking-tight uppercase">Danh sách tài sản</h1>
//             <p className="text-gray-500 mt-1 font-medium">
//               {isLoading ? "Đang cập nhật dữ liệu..." : `Hiện có ${properties.length} bất động sản trong hệ thống`}
//             </p>
//           </div>

//           <div className="flex items-center gap-3">

//             <div className="h-10 w-[1px] bg-gray-200 mx-1"></div>
//             <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white rounded-xl font-bold text-sm hover:bg-gray-800 transition shadow-lg shadow-gray-200">
//               Thêm tài sản mới
//             </button>
//           </div>
//         </div>

//         {/* Quick Filter Bar */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mb-10 bg-white p-4 rounded-[24px] shadow-sm border border-gray-100">
//           {/* Search input */}
//           <div className="relative lg:col-span-1">
//             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
//             <input
//               type="text"
//               placeholder="Tìm tên, địa chỉ..."
//               className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-50 border-none text-sm focus:ring-2 focus:ring-[#C5A059]/20 outline-none transition-all"
//               value={filters.search}
//               onChange={(e) => setFilters({ ...filters, search: e.target.value })}
//             />
//           </div>

//           <FilterSelect
//             label="Loại hình"
//             value={filters.type}
//             options={typeOptions}
//             onChange={(v) => setFilters({ ...filters, type: v })}
//           />

//           <FilterSelect
//             label="Mức giá"
//             value={filters.priceRange}
//             options={priceOptions}
//             onChange={(v) => setFilters({ ...filters, priceRange: v })}
//           />

//           <FilterSelect
//             label="Trạng thái"
//             value={filters.status}
//             options={statusOptions}
//             onChange={(v) => setFilters({ ...filters, status: v })}
//           />

//           <FilterSelect
//             label="Độ cấp thiết"
//             value={filters.urgency}
//             options={urgencyOptions}
//             onChange={(v) => setFilters({ ...filters, urgency: v })}
//           />
//         </div>

//         {/* Trạng thái Loading / Error */}
//         {isLoading ? (
//           <div className="flex flex-col items-center justify-center py-20 gap-4">
//             <Loader2 className="w-10 h-10 animate-spin text-[#C5A059]" />
//             <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Đang tải dữ liệu thiên hà...</p>
//           </div>
//         ) : error ? (
//           <div className="bg-red-50 text-red-600 p-6 rounded-3xl text-center border border-red-100">
//             {error}. Vui lòng kiểm tra lại kết nối API.
//           </div>
//         ) : (
//           /* Properties Grid */
//           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
//             {filteredProperties.map((item) => (
//               <PropertyCard key={item.id} data={item} />
//             ))}
//           </div>
//         )}
//       </main>
//       <AddPropertyModal
//         isOpen={isModalOpen}
//         onClose={() => setIsModalOpen(false)}
//         onRefresh={fetchProperties}
//       />
//     </div>

//   );
// }

// /* UI Components */

// function FilterSelect({
//   label,
//   value,
//   options,
//   onChange
// }: {
//   label: string
//   value: string
//   options: string[]
//   onChange: (v: string) => void
// }) {

//   return (
//     <select
//       value={value}
//       onChange={(e) => onChange(e.target.value)}
//       className="bg-white p-3 px-4 rounded-2xl border border-gray-100 shadow-sm text-sm font-bold"
//     >
//       {options.map((op) => (
//         <option key={op}>{op}</option>
//       ))}
//     </select>
//   );
// }

// function PropertyCard({ data }: { data: any }) {
//   // Helper để format giá tiền từ số thành chuỗi $2,450,000
//   const formatPrice = (price: number) => {
//     return new Intl.NumberFormat('en-US', {
//       style: 'currency',
//       currency: 'VND',
//       maximumFractionDigits: 0
//     }).format(price);
//   };

//   // Lấy ảnh thumbnail từ mảng images (quan hệ 1-N từ Laravel)
//   const displayImage = data.images?.find((img: any) => img.is_thumbnail)?.image_url
//     || data.images?.[0]?.image_url
//     || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1000";

//   return (
//     <Link href={`/admin/dashboard/properties/${data.id}`}>
//       <div className="group bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
//         {/* Image Container */}
//         <div className="relative h-72 overflow-hidden">
//           <img
//             src={displayImage}
//             alt={data.title}
//             className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
//           />
//           <div className="absolute top-5 left-5">
//             <span className="bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-sm">
//               {data.tag || "Căn hộ"}
//             </span>
//           </div>
//           <button className="absolute top-5 right-5 p-2.5 bg-black/20 backdrop-blur-md rounded-full text-white hover:bg-[#C5A059] transition-colors">
//             <Heart size={18} />
//           </button>
//           <div className="absolute bottom-5 left-5">
//             <div className="bg-black/50 backdrop-blur-lg px-4 py-2 rounded-2xl text-white font-bold text-lg border border-white/10">
//               {formatPrice(data.price)}
//             </div>
//           </div>
//         </div>

//         {/* Content */}
//         <div className="p-7">
//           <div className="flex items-center gap-1 text-gray-400 text-[10px] font-bold mb-2 uppercase tracking-widest">
//             <MapPin size={14} className="text-[#C5A059]" /> {data.location}
//           </div>
//           <h3 className="text-xl font-bold text-gray-900 mb-6 group-hover:text-[#C5A059] transition-colors line-clamp-1">
//             {data.title}
//           </h3>

//           <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100/50">
//             <div className="flex flex-col items-center gap-1">
//               <BedDouble size={18} className="text-gray-600" />
//               <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">{data.beds} Phòng ngủ</span>
//             </div>
//             <div className="w-[1px] h-8 bg-gray-200"></div>
//             <div className="flex flex-col items-center gap-1">
//               <Bath size={18} className="text-gray-600" />
//               <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">{data.baths} Phòng tắm</span>
//             </div>
//             <div className="w-[1px] h-8 bg-gray-200"></div>
//             <div className="flex flex-col items-center gap-1">
//               <Square size={18} className="text-gray-600" />
//               <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">{data.area}</span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </Link>
//   );
// }
"use client";

import React, { useState, useEffect } from 'react';
import {
  Search, MapPin, BedDouble, Bath, Square, Heart, Loader2,
  Ruler, FileText, AlertCircle, Trash2, Plus, FileSpreadsheet,
  Flame
} from 'lucide-react';
import AddPropertyModal from '@/components/AddPropertyModal';
import Link from 'next/link';
import ImportExcelModal from '@/components/ImportExcelModal';
import { toast } from 'react-hot-toast';

export default function PropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: "",
    type: "Tất cả",
    status: "Tất cả",
    urgency: "Tất cả",
    priceRange: "Tất cả",
  });

  const typeOptions = ["Tất cả", "house", "land"];
  const statusOptions = ["Tất cả", "available", "sold", "renting"];
  const urgencyOptions = ["Tất cả", "urgent", "market_price", "desired"];
  const priceOptions = ["Tất cả", "Dưới 2 tỷ", "2 - 5 tỷ", "5 - 10 tỷ", "Trên 10 tỷ"];

  // 1. Lấy danh sách tài sản
  const fetchProperties = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/properties', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      if (!response.ok) throw new Error("Không thể tải dữ liệu");
      const result = await response.json();
      setProperties(result.data || result);
    } catch (err: any) {
      setError(err.message);
      toast.error("Lỗi: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchProperties(); }, []);

  // 2. Hàm xóa tài sản
  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Chặn không cho Link nhảy trang

    if (!window.confirm("Bạn có chắc chắn muốn xóa tài sản này? Hành động này không thể hoàn tác.")) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8000/api/properties/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        toast.success("Đã xóa tài sản thành công");
        fetchProperties(); // Refresh danh sách
      } else {
        const result = await response.json();
        toast.error(result.message || "Lỗi khi xóa tài sản");
      }
    } catch (error) {
      toast.error("Không thể kết nối đến máy chủ");
    }
  };

  // 3. Logic lọc dữ liệu
  const filteredProperties = properties.filter((item) => {
    const matchSearch = (item.title?.toLowerCase() || "").includes(filters.search.toLowerCase()) ||
      (item.district?.toLowerCase() || "").includes(filters.search.toLowerCase());
    const matchType = filters.type === "Tất cả" || item.type === filters.type;
    const matchStatus = filters.status === "Tất cả" || item.status === filters.status;
    const matchUrgency = filters.urgency === "Tất cả" || item.sale_urgency === filters.urgency;

    let matchPrice = true;
    const priceInBillion = item.price / 1000000000;
    if (filters.priceRange === "Dưới 2 tỷ") matchPrice = priceInBillion < 2;
    else if (filters.priceRange === "2 - 5 tỷ") matchPrice = priceInBillion >= 2 && priceInBillion <= 5;
    else if (filters.priceRange === "5 - 10 tỷ") matchPrice = priceInBillion >= 5 && priceInBillion <= 10;
    else if (filters.priceRange === "Trên 10 tỷ") matchPrice = priceInBillion > 10;

    return matchSearch && matchType && matchStatus && matchUrgency && matchPrice;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <main className="p-8 max-w-[1600px] mx-auto">
        {/* Header Area */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight uppercase">Bất Động Sản Hệ Thống</h1>
            <p className="text-gray-500 mt-1 font-medium italic">
              {isLoading ? "Đang truy xuất..." : `Tìm thấy ${filteredProperties.length} kết quả phù hợp`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsImportOpen(true)}
              className="px-5 py-3 bg-white border border-gray-200 text-gray-700 rounded-2xl font-bold hover:bg-gray-50 transition flex items-center gap-2 shadow-sm"
            >
              <FileSpreadsheet size={18} /> Import Excel
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-[#1A1A1A] text-white rounded-2xl font-bold hover:bg-black transition shadow-xl flex items-center gap-2"
            >
              <Plus size={18} /> Đăng tin mới
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mb-10 bg-white p-5 rounded-[28px] shadow-sm border border-gray-100">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text" placeholder="Quận, phường, tên đường..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-50 text-sm outline-none focus:ring-2 focus:ring-blue-500/10"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <FilterSelect label="Loại" value={filters.type} options={typeOptions} onChange={(v: string) => setFilters({ ...filters, type: v })} />
          <FilterSelect label="Giá" value={filters.priceRange} options={priceOptions} onChange={(v: string) => setFilters({ ...filters, priceRange: v })} />
          <FilterSelect label="Trạng thái" value={filters.status} options={statusOptions} onChange={(v: string) => setFilters({ ...filters, status: v })} />
          <FilterSelect label="Cấp thiết" value={filters.urgency} options={urgencyOptions} onChange={(v: string) => setFilters({ ...filters, urgency: v })} />
        </div>

        {/* List Area */}
        {isLoading ? (
          <div className="flex flex-col items-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-xs font-bold text-gray-400 tracking-widest uppercase">Đang tải dữ liệu...</span>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <p className="text-red-500 font-bold">{error}</p>
            <button onClick={fetchProperties} className="mt-4 text-blue-600 underline text-sm">Thử lại</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredProperties.map((item) => (
              <PropertyCard
                key={item.id}
                data={item}
                onDelete={(e) => handleDelete(item.id, e)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      <ImportExcelModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onRefresh={fetchProperties}
      />
      <AddPropertyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRefresh={fetchProperties}
      />
    </div>
  );
}

// Sub-Component: FilterSelect
function FilterSelect({ label, value, options, onChange }: any) {
  return (
    <div className="flex flex-col gap-1">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-white p-3 px-4 rounded-xl border border-gray-100 shadow-sm text-sm font-semibold text-gray-700 outline-none focus:border-blue-500 transition-colors"
      >
        <option value="" disabled>{label}</option>
        {options.map((op: string) => <option key={op} value={op}>{op}</option>)}
      </select>
    </div>
  );
}

// Sub-Component: PropertyCard
function PropertyCard({ data, onDelete }: { data: any, onDelete: (e: any) => void }) {
  const formatVND = (price: number) => {
    if (price >= 1000000000) return `${(price / 1000000000).toFixed(2)} tỷ`;
    if (price >= 1000000) return `${(price / 1000000).toFixed(0)} triệu`;
    return `${price.toLocaleString()} đ`;
  };

  const displayImage = data.images?.find((img: any) => img.is_thumbnail)?.image_url
    || data.images?.[0]?.image_url
    || "https://via.placeholder.com/400x300?text=No+Image";

  return (
    <Link href={`/admin/dashboard/properties/${data.id}`}>
      <div className="group bg-white rounded-[40px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 relative">

        {/* Nút xóa (Bay lơ lửng) */}
        <button
          onClick={onDelete}
          className="absolute top-4 right-4 z-20 p-3 bg-white/90 backdrop-blur-md rounded-full text-red-500 shadow-sm hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100"
          title="Xóa tài sản"
        >
          <Trash2 size={18} />
        </button>

        <div className="relative h-64 overflow-hidden">
          <img src={displayImage} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />

          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {data.sale_urgency === 'urgent' && (
              <span className="bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter flex items-center gap-1 shadow-lg">
                <AlertCircle size={12} /> Bán gấp
              </span>
            )}
            <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-gray-900 shadow-sm uppercase">
              {data.land_type || "BĐS"}
            </span>
            <div className="bg-red-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
              <Flame
                size={14}
                className="text-orange-400 drop-shadow-[0_0_4px_rgba(255,100,0,0.8)]"
              />
              {data.commission_percent || 0}%
            </div>
          </div>

          <div className="absolute bottom-4 left-4">
            <div className="bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-2xl text-white font-bold text-lg border border-white/10">
              {formatVND(data.price)}
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-1 text-[#C5A059] text-[10px] font-bold uppercase mb-2">
            <MapPin size={12} /> {data.ward_commune || "N/A"}, {data.district || "N/A"}
          </div>

          <h3 className="text-lg font-bold text-gray-900 mb-4 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors h-12">
            {data.title}
          </h3>

          <div className="grid grid-cols-3 gap-2 py-3 border-y border-gray-50 mb-4">
            <div className="flex flex-col items-center">
              <Square size={16} className="text-gray-400 mb-1" />
              <span className="text-[11px] font-bold">{data.total_area || 0} m²</span>
            </div>
            <div className="flex flex-col items-center border-x border-gray-100">
              <Ruler size={16} className="text-gray-400 mb-1" />
              <span className="text-[11px] font-bold">
                {data.width && data.length ? `${data.width}x${data.length}` : "N/A"}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <FileText size={16} className="text-gray-400 mb-1" />
              <span className="text-[11px] font-bold text-blue-500 truncate w-full text-center px-1">
                {data.legal_status || "Sổ hồng"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-gray-400">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1"><BedDouble size={14} /> <span className="text-[11px] font-bold">{data.beds || 0}</span></div>
              <div className="flex items-center gap-1"><Bath size={14} /> <span className="text-[11px] font-bold">{data.baths || 0}</span></div>
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest bg-gray-50 px-2 py-1 rounded-md text-gray-500 border border-gray-100">
              {data.status || 'available'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
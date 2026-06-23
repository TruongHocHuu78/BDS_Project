"use client";

import React, { useState } from 'react';
import {
    X, Upload, Plus, Loader2, MapPin, DollarSign,
    BedDouble, Bath, Square, ShieldCheck, Ruler,
    Home, Info, FileText, Calendar, Layout, Trash2
} from 'lucide-react';
import toast from "react-hot-toast";

export default function AddPropertyModal({ isOpen, onClose, onRefresh }: any) {
    const [isLoading, setIsLoading] = useState(false);
    const [images, setImages] = useState<{ image_url: string, public_id: string }[]>([]);

    const [formData, setFormData] = useState({
        // Thông tin cơ bản
        title: '',
        description: '',
        price: '',
        internal_price: '',
        desired_price: '',
        type: 'house',
        commission_percent: '0',
        // Địa chỉ
        city_province: 'Thành phố Hồ Chí Minh',
        district: '',
        ward_commune: '',
        street: '',
        old_address: '',

        // Pháp lý & Quy hoạch
        map_sheet_number: '',
        lot_number: '',
        land_type: 'Đất ở đô thị',
        ownership_type: 'Chính chủ',
        legal_status: 'Sổ hồng riêng',
        planning_info: 'Không dính quy hoạch',
        road_limit: '',
        frontage: '',

        // Kích thước & Kết cấu
        total_area: '',
        floor_area: '',
        width: '',
        length: '',
        beds: '0',
        baths: '0',
        total_rooms: '0',
        floors: '0',
        build_year: new Date().getFullYear().toString(),
        furniture_status: 'Chưa cập nhật',
        current_condition: 'Nhà trống',
        position: 'Khu dân cư',

        // Trạng thái & Chiến lược
        status: 'available',
        sale_urgency: 'market_price',
        urgency_reason: '',
        view_price: '0',
    });

    if (!isOpen) return null;

    const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;
        toast.loading("Đang tải ảnh lên...", { id: "uploading" });
        try {
            for (let i = 0; i < files.length; i++) {
                const dataUpload = new FormData();
                dataUpload.append("file", files[i]);
                dataUpload.append("upload_preset", "unsigned_upload");
                const res = await fetch(`https://api.cloudinary.com/v1_1/dhr4kekdx/image/upload`, { method: "POST", body: dataUpload });
                const data = await res.json();
                setImages((prev) => [...prev, { image_url: data.secure_url, public_id: data.public_id }]);
            }
            toast.success("Tải ảnh thành công", { id: "uploading" });
        } catch (error) {
            toast.error("Lỗi khi tải ảnh", { id: "uploading" });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (images.length === 0) return toast.error("Vui lòng tải ít nhất 1 hình ảnh");
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const payload = {
                ...formData,
                price: parseFloat(formData.price || "0"),
                commission_percent: parseFloat(formData.commission_percent || "0"),
                internal_price: parseFloat(formData.internal_price || "0"),
                desired_price: parseFloat(formData.desired_price || "0"),
                total_area: parseFloat(formData.total_area || "0"),
                floor_area: parseFloat(formData.floor_area || "0"),
                width: parseFloat(formData.width || "0"),
                length: parseFloat(formData.length || "0"),
                beds: parseInt(formData.beds),
                baths: parseInt(formData.baths),
                total_rooms: parseInt(formData.total_rooms),
                floors: parseInt(formData.floors),
                view_price: parseFloat(formData.view_price || "0"),
                images: images
            };

            const response = await fetch('http://127.0.0.1:8000/api/properties', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                toast.success("Đăng tin thành công 🎉");
                onRefresh();
                onClose();
            } else {
                const errorData = await response.json();
                toast.error(errorData.message || "Lỗi dữ liệu đầu vào");
            }
        } catch (err) {
            toast.error("Lỗi kết nối server");
        } finally { setIsLoading(false); }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all">
            <div className="bg-white w-full max-w-6xl max-h-[95vh] overflow-hidden rounded-[3rem] shadow-2xl flex flex-col animate-in zoom-in duration-200">

                {/* Header */}
                <div className="px-10 py-6 border-b border-gray-100 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Đăng Tin Tài Sản</h2>
                        <p className="text-sm text-gray-500">Vui lòng điền đầy đủ các thông tin chi tiết dưới đây</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-gray-100 rounded-full transition-colors"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-12">

                    {/* 1. HÌNH ẢNH */}
                    <section>
                        <SectionTitle icon={<Upload size={18} />} title="Bộ sưu tập hình ảnh" />
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mt-4">
                            {images.map((img, idx) => (
                                <div key={idx} className="relative aspect-square rounded-3xl overflow-hidden border group">
                                    <img src={img.image_url} className="w-full h-full object-cover" alt="" />
                                    <button
                                        type="button"
                                        onClick={() => setImages(images.filter((_, i) => i !== idx))}
                                        className="absolute top-2 right-2 bg-red-500/80 backdrop-blur-md text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                            <label className="aspect-square border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-[#C5A059] transition-all">
                                <Plus size={32} className="text-gray-300" />
                                <span className="text-[10px] font-bold text-gray-400 mt-2 uppercase">Thêm ảnh</span>
                                <input type="file" multiple className="hidden" onChange={handleUploadImage} />
                            </label>
                        </div>
                    </section>

                    {/* 2. THÔNG TIN CHÍNH & GIÁ */}
                    <section>
                        <SectionTitle icon={<Home size={18} />} title="Thông tin cơ bản & Giá" />
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-4">
                            <div className="md:col-span-8">
                                <InputGroup label="Tiêu đề bài đăng" value={formData.title} onChange={(v: any) => setFormData({ ...formData, title: v })} placeholder="VD: Nhà phố 3 lầu hẻm xe hơi đường Lê Văn Sỹ..." />
                            </div>
                            <div className="md:col-span-4">
                                <SelectGroup label="Loại hình" value={formData.type} options={[{ v: 'house', l: 'Nhà phố' }, { v: 'land', l: 'Đất trống' }]} onChange={(v: any) => setFormData({ ...formData, type: v })} />
                            </div>
                            <div className="md:col-span-4">
                                <InputGroup label="Giá bán công khai" type="number" value={formData.price} onChange={(v: any) => setFormData({ ...formData, price: v })} placeholder="VND" />
                            </div>
                            {/* Ô HOA HỒNG MỚI */}
                            <div className="md:col-span-3">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-red-500 uppercase ml-1 tracking-tight">
                                        % Hoa hồng môi giới
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            step="0.1"
                                            value={formData.commission_percent}
                                            onChange={(e) => setFormData({ ...formData, commission_percent: e.target.value })}
                                            className="w-full px-5 py-4 bg-red-50/30 border border-red-100 rounded-2xl text-sm font-black text-red-600 focus:border-red-500 focus:ring-4 focus:ring-red-500/5 outline-none transition-all"
                                            placeholder="VD: 1, 3, 5..."
                                        />
                                        <span className="absolute right-10 top-1/2 -translate-y-1/2 font-bold text-red-500">%</span>
                                    </div>
                                </div>
                            </div>
                            <div className="md:col-span-4">
                                <InputGroup label="Giá nội bộ (Bảo mật)" type="number" value={formData.internal_price} onChange={(v: any) => setFormData({ ...formData, internal_price: v })} placeholder="VND" />
                            </div>
                            <div className="md:col-span-4">
                                <InputGroup label="Giá mong muốn" type="number" value={formData.desired_price} onChange={(v: any) => setFormData({ ...formData, desired_price: v })} placeholder="VND" />
                            </div>
                        </div>
                    </section>

                    {/* 3. VỊ TRÍ CHI TIẾT */}
                    <section className="bg-gray-50 p-8 rounded-[2.5rem]">
                        <SectionTitle icon={<MapPin size={18} />} title="Vị trí & Địa chỉ" />
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-4">
                            <InputGroup label="Tỉnh/Thành phố" value={formData.city_province} onChange={(v: any) => setFormData({ ...formData, city_province: v })} />
                            <InputGroup label="Quận/Huyện" value={formData.district} onChange={(v: any) => setFormData({ ...formData, district: v })} />
                            <InputGroup label="Phường/Xã" value={formData.ward_commune} onChange={(v: any) => setFormData({ ...formData, ward_commune: v })} />
                            <InputGroup label="Tên đường" value={formData.street} onChange={(v: any) => setFormData({ ...formData, street: v })} />
                            <div className="md:col-span-4">
                                <InputGroup label="Địa chỉ cũ (Nếu có)" value={formData.old_address} onChange={(v: any) => setFormData({ ...formData, old_address: v })} />
                            </div>
                        </div>
                    </section>

                    {/* 4. PHÁP LÝ & QUY HOẠCH */}
                    <section>
                        <SectionTitle icon={<ShieldCheck size={18} />} title="Pháp lý & Quy hoạch" />
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-4">
                            <InputGroup label="Số tờ bản đồ" value={formData.map_sheet_number} onChange={(v: any) => setFormData({ ...formData, map_sheet_number: v })} />
                            <InputGroup label="Số thửa đất" value={formData.lot_number} onChange={(v: any) => setFormData({ ...formData, lot_number: v })} />
                            <SelectGroup label="Loại đất" value={formData.land_type} options={['Đất nông nghiệp', 'Đất ở đô thị', 'Đất ở nông thôn', 'Đất trồng cây']} onChange={(v: any) => setFormData({ ...formData, land_type: v })} />
                            <SelectGroup label="Pháp lý" value={formData.legal_status} options={['Sổ hồng riêng', 'Sổ đỏ', 'HĐMB', 'Giấy tay', 'Giấy tờ khác']} onChange={(v: any) => setFormData({ ...formData, legal_status: v })} />
                            <InputGroup label="Tình trạng quy hoạch" value={formData.planning_info} onChange={(v: any) => setFormData({ ...formData, planning_info: v })} />
                            <InputGroup label="Lộ giới / Đường" value={formData.road_limit} onChange={(v: any) => setFormData({ ...formData, road_limit: v })} />
                            <InputGroup label="Mặt tiền" value={formData.frontage} onChange={(v: any) => setFormData({ ...formData, frontage: v })} />
                            <SelectGroup label="Hình thức sở hữu" value={formData.ownership_type} options={['Cá nhân', 'Đồng sở hữu', 'Ủy quyền', 'Khác']} onChange={(v: any) => setFormData({ ...formData, ownership_type: v })} />
                        </div>
                    </section>

                    {/* 5. KÍCH THƯỚC & KẾT CẤU */}
                    <section className="bg-[#C5A059]/5 p-8 rounded-[2.5rem] border border-[#C5A059]/10">
                        <SectionTitle icon={<Ruler size={18} />} title="Kích thước & Kết cấu" />
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mt-4">
                            <InputGroup label="Ngang (m)" type="number" value={formData.width} onChange={(v: any) => setFormData({ ...formData, width: v })} />
                            <InputGroup label="Dài (m)" type="number" value={formData.length} onChange={(v: any) => setFormData({ ...formData, length: v })} />
                            <InputGroup label="Diện tích tổng (m²)" type="number" value={formData.total_area} onChange={(v: any) => setFormData({ ...formData, total_area: v })} />
                            <InputGroup label="Diện tích sàn (m²)" type="number" value={formData.floor_area} onChange={(v: any) => setFormData({ ...formData, floor_area: v })} />
                            <InputGroup label="Số tầng" type="number" value={formData.floors} onChange={(v: any) => setFormData({ ...formData, floors: v })} />

                            <InputGroup label="Phòng ngủ" type="number" value={formData.beds} onChange={(v: any) => setFormData({ ...formData, beds: v })} />
                            <InputGroup label="Phòng tắm" type="number" value={formData.baths} onChange={(v: any) => setFormData({ ...formData, baths: v })} />
                            <InputGroup label="Tổng số phòng" type="number" value={formData.total_rooms} onChange={(v: any) => setFormData({ ...formData, total_rooms: v })} />
                            <InputGroup label="Năm xây dựng" type="number" value={formData.build_year} onChange={(v: any) => setFormData({ ...formData, build_year: v })} />
                            <SelectGroup label="Vị trí" value={formData.position} options={['Khu dân cư', 'Mặt tiền kinh doanh', 'Hẻm xe hơi', 'Hẻm cụt']} onChange={(v: any) => setFormData({ ...formData, position: v })} />

                            <div className="md:col-span-2">
                                <InputGroup label="Hiện trạng nội thất" value={formData.furniture_status} onChange={(v: any) => setFormData({ ...formData, furniture_status: v })} />
                            </div>
                            <div className="md:col-span-3">
                                <InputGroup label="Hiện trạng nhà" value={formData.current_condition} onChange={(v: any) => setFormData({ ...formData, current_condition: v })} />
                            </div>
                        </div>
                    </section>

                    {/* 6. CHIẾN LƯỢC BÁN & MÔ TẢ */}
                    <section>
                        <SectionTitle icon={<Layout size={18} />} title="Chiến lược & Mô tả bổ sung" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                            <SelectGroup label="Động lực bán" value={formData.sale_urgency} options={[{ v: 'market_price', l: 'Giá thị trường' }, { v: 'urgent', l: 'Bán gấp (Ngộp)' }, { v: 'desired', l: 'Bán thong thả' }]} onChange={(v: any) => setFormData({ ...formData, sale_urgency: v })} />
                            {formData.sale_urgency === 'urgent' && (
                                <div className="md:col-span-2">
                                    <InputGroup label="Lý do bán gấp" value={formData.urgency_reason} onChange={(v: any) => setFormData({ ...formData, urgency_reason: v })} placeholder="VD: Giải quyết nợ ngân hàng..." />
                                </div>
                            )}
                            <div className={formData.sale_urgency === 'urgent' ? 'md:col-span-3' : 'md:col-span-2'}>
                                <InputGroup label="Phí xem nhà (Nếu có)" type="number" value={formData.view_price} onChange={(v: any) => setFormData({ ...formData, view_price: v })} />
                            </div>
                        </div>
                        <div className="mt-6">
                            <label className="text-[10px] font-bold text-gray-400 uppercase ml-1 tracking-widest">Mô tả chi tiết nội dung tin đăng</label>
                            <textarea
                                className="w-full mt-2 p-6 bg-gray-50 rounded-[2rem] border border-gray-100 outline-none text-sm font-medium focus:ring-2 focus:ring-[#C5A059]/20 transition-all min-h-[150px]"
                                placeholder="Nhập mô tả thêm về tiện ích xung quanh, phong thủy..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                    </section>

                    {/* Nút gửi */}
                    <div className="sticky bottom-0 pt-4 bg-white">
                        <button
                            disabled={isLoading}
                            type="submit"
                            className="w-full bg-black text-white py-6 rounded-[2rem] font-bold text-lg flex items-center justify-center gap-3 hover:bg-[#C5A059] shadow-xl hover:shadow-[#C5A059]/20 transition-all disabled:bg-gray-400"
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : <><Plus size={24} /> XÁC NHẬN ĐĂNG TIN</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* --- Sub-Components --- */

function SectionTitle({ icon, title }: any) {
    return (
        <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#C5A059]/10 text-[#C5A059] rounded-xl">{icon}</div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">{title}</h3>
        </div>
    );
}

function InputGroup({ label, value, onChange, type = "text", placeholder = "" }: any) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-gray-500 uppercase ml-1 tracking-tight">{label}</label>
            <input
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl text-sm font-bold focus:border-[#C5A059] focus:ring-4 focus:ring-[#C5A059]/5 outline-none transition-all placeholder:text-gray-300"
            />
        </div>
    );
}

function SelectGroup({ label, value, options, onChange }: any) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-gray-500 uppercase ml-1 tracking-tight">{label}</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl text-sm font-bold outline-none focus:border-[#C5A059] transition-all appearance-none cursor-pointer"
            >
                {options.map((opt: any) => (
                    typeof opt === 'string'
                        ? <option key={opt} value={opt}>{opt}</option>
                        : <option key={opt.v} value={opt.v}>{opt.l}</option>
                ))}
            </select>
        </div>
    );
}
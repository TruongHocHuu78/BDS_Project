"use client";

import React, { useState, useEffect } from 'react';
import {
    X, Save, Loader2, Upload, MapPin, DollarSign,
    BedDouble, Bath, Square, Tag, Trash2, Plus,
    Info, Layout, Activity, AlertCircle, ShieldCheck, Ruler, Home
} from 'lucide-react';
import toast from "react-hot-toast";

export default function EditPropertyModal({ isOpen, onClose, propertyData, onRefresh }: any) {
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
        commission_percent: '',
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
        build_year: '',
        furniture_status: 'Chưa cập nhật',
        current_condition: 'Nhà trống',
        position: 'Khu dân cư',

        // Trạng thái & Chiến lược
        status: 'available',
        sale_urgency: 'market_price',
        urgency_reason: '',
        view_price: '0',
    });

    // Đồng bộ dữ liệu từ propertyData vào Form khi mở Modal
    useEffect(() => {
        if (propertyData && isOpen) {
            setFormData({
                title: propertyData.title || '',
                commission_percent: propertyData.commission_percent?.toString() || '',
                description: propertyData.description || '',
                price: propertyData.price?.toString() || '',
                internal_price: propertyData.internal_price?.toString() || '',
                desired_price: propertyData.desired_price?.toString() || '',
                type: propertyData.type || 'house',
                city_province: propertyData.city_province || 'Thành phố Hồ Chí Minh',
                district: propertyData.district || '',
                ward_commune: propertyData.ward_commune || '',
                street: propertyData.street || '',
                old_address: propertyData.old_address || '',
                map_sheet_number: propertyData.map_sheet_number || '',
                lot_number: propertyData.lot_number || '',
                land_type: propertyData.land_type || 'Đất ở đô thị',
                ownership_type: propertyData.ownership_type || 'Chính chủ',
                legal_status: propertyData.legal_status || 'Sổ hồng riêng',
                planning_info: propertyData.planning_info || 'Không dính quy hoạch',
                road_limit: propertyData.road_limit || '',
                frontage: propertyData.frontage || '',
                total_area: propertyData.total_area?.toString() || '',
                floor_area: propertyData.floor_area?.toString() || '',
                width: propertyData.width?.toString() || '',
                length: propertyData.length?.toString() || '',
                beds: propertyData.beds?.toString() || '0',
                baths: propertyData.baths?.toString() || '0',
                total_rooms: propertyData.total_rooms?.toString() || '0',
                floors: propertyData.floors?.toString() || '0',
                build_year: propertyData.build_year?.toString() || '',
                furniture_status: propertyData.furniture_status || 'Chưa cập nhật',
                current_condition: propertyData.current_condition || 'Nhà trống',
                position: propertyData.position || 'Khu dân cư',
                status: propertyData.status || 'available',
                sale_urgency: propertyData.sale_urgency || 'market_price',
                urgency_reason: propertyData.urgency_reason || '',
                view_price: propertyData.view_price?.toString() || '0',
            });
            setImages(propertyData.images || []);
        }
    }, [propertyData, isOpen]);

    if (!isOpen) return null;

    const handleUploadImage = async (e: any) => {
        const files = e.target.files;
        if (!files.length) return;
        toast.loading("Đang cập nhật hình ảnh...", { id: "uploading" });
        try {
            for (let file of files) {
                const data = new FormData();
                data.append("file", file);
                data.append("upload_preset", "unsigned_upload");
                const res = await fetch(`https://api.cloudinary.com/v1_1/dhr4kekdx/image/upload`, { method: "POST", body: data });
                const result = await res.json();
                setImages((prev) => [...prev, { image_url: result.secure_url, public_id: result.public_id }]);
            }
            toast.success("Đã thêm ảnh vào bộ sưu tập", { id: "uploading" });
        } catch (error) {
            toast.error("Lỗi tải ảnh");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const payload = {
                ...formData,
                price: parseFloat(formData.price) || 0,
                internal_price: parseFloat(formData.internal_price) || 0,
                commission_percent: parseFloat(formData.commission_percent) || 0,
                desired_price: parseFloat(formData.desired_price) || 0,
                total_area: parseFloat(formData.total_area) || 0,
                floor_area: parseFloat(formData.floor_area) || 0,
                width: parseFloat(formData.width) || 0,
                length: parseFloat(formData.length) || 0,
                beds: parseInt(formData.beds) || 0,
                baths: parseInt(formData.baths) || 0,
                total_rooms: parseInt(formData.total_rooms) || 0,
                floors: parseInt(formData.floors) || 0,
                view_price: parseFloat(formData.view_price) || 0,
                images: images
            };

            const response = await fetch(`http://127.0.0.1:8000/api/properties/${propertyData.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                toast.success("Đã cập nhật thay đổi thành công ✨");
                onRefresh();
                onClose();
            } else {
                const errorData = await response.json();
                toast.error(errorData.message || "Cập nhật thất bại");
            }
        } catch (err) {
            toast.error("Lỗi kết nối server");
        } finally { setIsLoading(false); }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="bg-white w-full max-w-6xl max-h-[95vh] overflow-hidden rounded-[40px] shadow-2xl flex flex-col animate-in zoom-in duration-300">

                {/* Header */}
                <div className="px-10 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#C5A059] rounded-2xl flex items-center justify-center text-white shadow-lg">
                            <Activity size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">Cập nhật thông tin tài sản</h2>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-gray-100 rounded-full transition-all"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-12">

                    {/* 1. HÌNH ẢNH */}
                    <section>
                        <SectionTitle title="Hình ảnh tài sản" icon={<Upload size={18} />} />
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mt-6">
                            {images.map((img, idx) => (
                                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border group">
                                    <img src={img.image_url} className="w-full h-full object-cover" alt="" />
                                    <button type="button" onClick={() => setImages(images.filter((_, i) => i !== idx))} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12} /></button>
                                </div>
                            ))}
                            <label className="aspect-square border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-all">
                                <Plus size={24} className="text-gray-400" />
                                <input type="file" multiple className="hidden" onChange={handleUploadImage} />
                            </label>
                        </div>
                    </section>

                    {/* 2. THÔNG TIN CƠ BẢN & GIÁ */}
                    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-3"><SectionTitle title="Thông tin cơ bản & Giá" icon={<DollarSign size={18} />} /></div>
                        <div className="md:col-span-2"><InputGroup label="Tiêu đề" value={formData.title} onChange={(v: any) => setFormData({ ...formData, title: v })} /></div>
                        <SelectGroup label="Loại hình" value={formData.type} options={['house', 'land']} onChange={(v: any) => setFormData({ ...formData, type: v })} />
                        <InputGroup label="Giá công khai" type="number" value={formData.price} onChange={(v: any) => setFormData({ ...formData, price: v })} />
                        {/* Ô HOA HỒNG MỚI THÊM */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-red-500 uppercase ml-1 tracking-tighter">
                                % Hoa hồng (Môi giới)
                            </label>
                            <div className="relative">
                                <input
                                    type="number"
                                    step="0.1"
                                    value={formData.commission_percent}
                                    onChange={(e) => setFormData({ ...formData, commission_percent: e.target.value })}
                                    className="w-full px-5 py-3.5 bg-red-50/50 border border-red-100 rounded-2xl text-sm font-black text-red-600 focus:ring-2 focus:ring-red-500/20 outline-none transition-all"
                                    placeholder="VD: 3"
                                />
                                <span className="absolute right-10 top-1/2 -translate-y-1/2 font-bold text-red-500">%</span>
                            </div>
                        </div>
                        <InputGroup label="Giá nội bộ" type="number" value={formData.internal_price} onChange={(v: any) => setFormData({ ...formData, internal_price: v })} />
                        <InputGroup label="Giá kỳ vọng" type="number" value={formData.desired_price} onChange={(v: any) => setFormData({ ...formData, desired_price: v })} />

                    </section>

                    {/* 3. VỊ TRÍ & ĐỊA CHÍ */}
                    <section className="bg-gray-50 p-8 rounded-[32px] grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="md:col-span-4"><SectionTitle title="Vị trí chi tiết" icon={<MapPin size={18} />} /></div>
                        <InputGroup label="Quận/Huyện" value={formData.district} onChange={(v: any) => setFormData({ ...formData, district: v })} />
                        <InputGroup label="Phường/Xã" value={formData.ward_commune} onChange={(v: any) => setFormData({ ...formData, ward_commune: v })} />
                        <InputGroup label="Tên đường" value={formData.street} onChange={(v: any) => setFormData({ ...formData, street: v })} />
                        <InputGroup label="Địa chỉ cũ" value={formData.old_address} onChange={(v: any) => setFormData({ ...formData, old_address: v })} />
                    </section>

                    {/* 4. PHÁP LÝ */}
                    <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="md:col-span-4"><SectionTitle title="Thông tin Pháp lý" icon={<ShieldCheck size={18} />} /></div>
                        <InputGroup label="Số tờ" value={formData.map_sheet_number} onChange={(v: any) => setFormData({ ...formData, map_sheet_number: v })} />
                        <InputGroup label="Số thửa" value={formData.lot_number} onChange={(v: any) => setFormData({ ...formData, lot_number: v })} />
                        <SelectGroup label="Loại đất" value={formData.land_type} options={['Đất ở đô thị', 'Đất trồng cây', 'Đất nông nghiệp']} onChange={(v: any) => setFormData({ ...formData, land_type: v })} />
                        <SelectGroup label="Pháp lý" value={formData.legal_status} options={['Sổ hồng riêng', 'Sổ đỏ', 'HĐMB']} onChange={(v: any) => setFormData({ ...formData, legal_status: v })} />
                    </section>

                    {/* 5. KÍCH THƯỚC & KẾT CẤU */}
                    <section className="bg-[#C5A059]/5 p-8 rounded-[32px] border border-[#C5A059]/10 grid grid-cols-2 md:grid-cols-5 gap-6">
                        <div className="md:col-span-5"><SectionTitle title="Kích thước & Kết cấu" icon={<Ruler size={18} />} /></div>
                        <InputGroup label="Ngang (m)" type="number" value={formData.width} onChange={(v: any) => setFormData({ ...formData, width: v })} />
                        <InputGroup label="Dài (m)" type="number" value={formData.length} onChange={(v: any) => setFormData({ ...formData, length: v })} />
                        <InputGroup label="Diện tích tổng" type="number" value={formData.total_area} onChange={(v: any) => setFormData({ ...formData, total_area: v })} />
                        <InputGroup label="Diện tích sàn" type="number" value={formData.floor_area} onChange={(v: any) => setFormData({ ...formData, floor_area: v })} />
                        <InputGroup label="Số tầng" type="number" value={formData.floors} onChange={(v: any) => setFormData({ ...formData, floors: v })} />
                        <InputGroup label="Phòng ngủ" type="number" value={formData.beds} onChange={(v: any) => setFormData({ ...formData, beds: v })} />
                        <InputGroup label="Phòng tắm" type="number" value={formData.baths} onChange={(v: any) => setFormData({ ...formData, baths: v })} />
                        <InputGroup label="Năm xây dựng" value={formData.build_year} onChange={(v: any) => setFormData({ ...formData, build_year: v })} />
                        <SelectGroup label="Vị trí" value={formData.position} options={['Khu dân cư', 'Mặt tiền', 'Hẻm']} onChange={(v: any) => setFormData({ ...formData, position: v })} />
                        <SelectGroup label="Hiện trạng" value={formData.current_condition} options={['Nhà trống', 'Đang ở', 'Đang cho thuê']} onChange={(v: any) => setFormData({ ...formData, current_condition: v })} />
                    </section>

                    {/* 6. CHIẾN LƯỢC BÁN */}
                    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-3"><SectionTitle title="Trạng thái & Chiến lược" icon={<AlertCircle size={18} />} /></div>
                        <SelectGroup label="Trạng thái" value={formData.status} options={['available', 'sold', 'renting']} onChange={(v: any) => setFormData({ ...formData, status: v })} />
                        <SelectGroup label="Động lực bán" value={formData.sale_urgency} options={['market_price', 'urgent', 'desired']} onChange={(v: any) => setFormData({ ...formData, sale_urgency: v })} />
                        <InputGroup label="Phí xem tin" type="number" value={formData.view_price} onChange={(v: any) => setFormData({ ...formData, view_price: v })} />
                        {formData.sale_urgency === 'urgent' && (
                            <div className="md:col-span-3"><InputGroup label="Lý do bán gấp" value={formData.urgency_reason} onChange={(v: any) => setFormData({ ...formData, urgency_reason: v })} /></div>
                        )}
                    </section>

                    <textarea className="w-full p-6 bg-gray-50 rounded-3xl border border-gray-100 outline-none text-sm font-medium" rows={4} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Mô tả bổ sung..." />

                    {/* Footer Actions */}
                    <div className="flex gap-4 sticky bottom-0 bg-white py-4 border-t">
                        <button type="button" onClick={onClose} className="flex-1 py-4 font-bold text-gray-400 hover:bg-gray-100 rounded-2xl transition-all">HỦY BỎ</button>
                        <button disabled={isLoading} type="submit" className="flex-[2] bg-black text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#C5A059] transition-all">
                            {isLoading ? <Loader2 className="animate-spin" /> : <><Save size={18} /> LƯU THAY ĐỔI</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* Helper Components */
function SectionTitle({ title, icon }: any) {
    return (
        <div className="flex items-center gap-2 text-[#C5A059]">
            {icon}
            <h3 className="text-xs font-bold uppercase tracking-widest">{title}</h3>
        </div>
    );
}

function InputGroup({ label, value, onChange, type = "text" }: any) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase ml-1 tracking-tighter">{label}</label>
            <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-[#C5A059]/20 transition-all" />
        </div>
    );
}

function SelectGroup({ label, value, options, onChange }: any) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase ml-1 tracking-tighter">{label}</label>
            <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold outline-none">
                {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
            </select>
        </div>
    );
}
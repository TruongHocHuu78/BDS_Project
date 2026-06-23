"use client";

import React, { useState, useRef } from 'react';
import { 
    X, FileSpreadsheet, Download, 
    CheckCircle2, AlertCircle, Loader2, FileUp 
} from 'lucide-react';
import toast from "react-hot-toast";
import * as XLSX from 'xlsx';

interface ImportExcelModalProps {
    isOpen: boolean;
    onClose: () => void;
    onRefresh: () => void;
}

export default function ImportExcelModal({ isOpen, onClose, onRefresh }: ImportExcelModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    // --- HÀM RESET FILE (THÊM MỚI) ---
    const resetFile = () => {
        setFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = ""; // Quan trọng: xóa giá trị input để có thể chọn lại cùng 1 file
        }
    };

    // Cập nhật hàm onClose để xóa file khi đóng modal
    const handleClose = () => {
        resetFile();
        onClose();
    };

    const validateAndSetFile = (selectedFile: File) => {
        if (!selectedFile.name.match(/\.(xlsx|xls|csv)$/)) {
            toast.error("Vui lòng chọn định dạng file Excel (.xlsx, .xls, .csv)");
            return;
        }
        setFile(selectedFile);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) validateAndSetFile(selectedFile);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) validateAndSetFile(droppedFile);
    };

    const downloadTemplate = () => {
        const templateData = [
            {
                "tieu_de": "Nhà phố mặt tiền Quận 1",
                "mo_ta": "Nhà đẹp, nội thất cao cấp...",
                "gia_ban": 15000000000,
                "gia_noi_bo": 14500000000,
                "hoa_hong": 1,
                "loai_hinh": "Nhà",
                "quan_huyen": "Quận 1",
                "phuong_xa": "Bến Nghé",
                "ten_duong": "Lê Lợi",
                "ngang": 5,
                "dai": 20,
                "dien_tich_tong": 100,
            }
        ];
        const ws = XLSX.utils.json_to_sheet(templateData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "DanhSachBDS");
        XLSX.writeFile(wb, "mau_import_bat_dong_san.xlsx");
    };

    const handleUpload = async () => {
        if (!file) return toast.error("Vui lòng chọn file trước khi xác nhận");

        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://127.0.0.1:8000/api/properties/import-excel', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                },
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                toast.success(result.message || "Import dữ liệu thành công! 🎉");
                onRefresh();
                
                // --- THỰC HIỆN XÓA FILE SAU KHI XONG ---
                resetFile(); 
                onClose();
            } else {
                toast.error(result.message || "Đã xảy ra lỗi khi import");
            }
        } catch (error) {
            toast.error("Không thể kết nối đến máy chủ");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md transition-all">
            <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
                
                {/* Header - Thay onClose bằng handleClose */}
                <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-white">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-50 text-green-600 rounded-2xl">
                            <FileSpreadsheet size={28} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 uppercase tracking-tight">Nhập file Excel</h3>
                            <p className="text-xs text-gray-400 font-bold uppercase">Hệ thống Thiên Hà</p>
                        </div>
                    </div>
                    <button onClick={handleClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-10 space-y-8">
                    <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 flex gap-4">
                        <AlertCircle className="text-blue-500 shrink-0" size={20} />
                        <div className="space-y-1">
                            <p className="text-sm font-bold text-blue-900">Lưu ý quan trọng</p>
                            <p className="text-xs text-blue-700 leading-relaxed">
                                Vui lòng sử dụng file mẫu chuẩn để đảm bảo dữ liệu được nhận diện chính xác.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <button 
                            onClick={downloadTemplate}
                            className="flex items-center justify-between p-5 bg-gray-50 border border-gray-100 rounded-2xl hover:bg-white hover:border-[#C5A059] hover:shadow-lg transition-all group"
                        >
                            <div className="flex items-center gap-3">
                                <Download size={20} className="text-gray-400 group-hover:text-[#C5A059]" />
                                <span className="text-sm font-bold text-gray-600">Tải xuống file mẫu (.xlsx)</span>
                            </div>
                            <span className="text-[10px] font-bold text-gray-300 uppercase group-hover:text-[#C5A059]">Free Template</span>
                        </button>

                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`relative border-2 border-dashed rounded-[2.5rem] p-10 flex flex-col items-center justify-center cursor-pointer transition-all
                                ${isDragging ? 'border-[#C5A059] bg-[#C5A059]/10 scale-[1.02]' : ''}
                                ${file ? 'border-green-400 bg-green-50/30' : 'border-gray-200 hover:border-[#C5A059] bg-gray-50/30'}
                            `}
                        >
                            <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls, .csv" onChange={handleFileChange} />
                            
                            {file ? (
                                <>
                                    <CheckCircle2 size={40} className="text-green-500 mb-3" />
                                    <p className="text-sm font-bold text-gray-700">{file.name}</p>
                                    <p className="text-[10px] text-gray-400 mt-1 uppercase">Sẵn sàng để tải lên</p>
                                    {/* Thêm nút xóa nhanh file nếu muốn */}
                                    <button 
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); resetFile(); }}
                                        className="mt-2 text-[10px] text-red-500 font-bold hover:underline"
                                    >
                                        XÓA FILE
                                    </button>
                                </>
                            ) : (
                                <>
                                    <FileUp size={40} className={`${isDragging ? 'text-[#C5A059]' : 'text-gray-300'} mb-3 transition-colors`} />
                                    <p className="text-sm font-bold text-gray-500 text-center">
                                        {isDragging ? 'Thả file vào đây' : <>Kéo thả hoặc <span className="text-[#C5A059] underline">chọn file Excel</span></>}
                                    </p>
                                    <p className="text-[10px] text-gray-300 mt-2 uppercase">Hỗ trợ XLSX, XLS tối đa 10MB</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-8 bg-gray-50/50 border-t border-gray-100 flex gap-4">
                    <button onClick={handleClose} className="flex-1 py-4 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">
                        HỦY BỎ
                    </button>
                    <button 
                        disabled={!file || isUploading}
                        onClick={handleUpload}
                        className="flex-[2] bg-black text-white py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-[#C5A059] disabled:bg-gray-300 shadow-xl transition-all"
                    >
                        {isUploading ? (
                            <><Loader2 className="animate-spin" size={18} /> ĐANG XỬ LÝ...</>
                        ) : (
                            <>XÁC NHẬN IMPORT</>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { X, Loader2, Send, Upload, Tag, CheckCircle2, AlertCircle, Sparkles, Type } from 'lucide-react';
import dynamic from 'next/dynamic';
import toast from "react-hot-toast";

const ReactQuill = dynamic(
  async () => {
    const { default: RQ } = await import("react-quill-new");
    return RQ;
  },
  { ssr: false, loading: () => <div className="h-[400px] bg-gray-50 animate-pulse rounded-[32px] border border-gray-100" /> }
);

import 'react-quill-new/dist/quill.snow.css';

export default function CreatePostModal({ isOpen, onClose, onSuccess }: any) {
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'Thị trường',
    image: '',
    content: ''
  });

  // Tự động tạo Slug chuẩn SEO từ Tiêu đề
  useEffect(() => {
    const slug = formData.title
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/([^0-9a-z-\s])/g, '')
      .replace(/(\s+)/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    setFormData(prev => ({ ...prev, slug }));
  }, [formData.title]);

  // Phân tích SEO thời gian thực
  const seoStats = useMemo(() => {
    const textOnly = formData.content.replace(/<[^>]*>/g, '');
    const wordCount = textOnly.trim() ? textOnly.trim().split(/\s+/).length : 0;
    return {
      wordCount,
      hasH2: formData.content.includes('<h2>'),
      hasImages: formData.content.includes('<img'),
      titleLength: formData.title.length,
      isGoodTitle: formData.title.length >= 40 && formData.title.length <= 70,
      isGoodLength: wordCount >= 300
    };
  }, [formData.content, formData.title]);

  const modules = {
    toolbar: [
      [{ 'header': [2, 3, false] }],
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link', 'image'],
      ['clean']
    ],
  };

  const handleUploadMainImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "unsigned_upload");

    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/dhr4kekdx/image/upload`, { 
        method: "POST", 
        body: data 
      });
      const fileData = await res.json();
      setFormData(prev => ({ ...prev, image: fileData.secure_url }));
      toast.success("Đã tải ảnh đại diện dự án");
    } catch (error) {
      toast.error("Lỗi tải ảnh");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image) return toast.error("Cần có ảnh bìa để xuất bản");
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://127.0.0.1:8000/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        toast.success("Bài viết đã được đưa lên hệ thống!");
        setFormData({ title: '', slug: '', category: 'Thị trường', image: '', content: '' });
        onSuccess();
        onClose();
      }
    } catch (error) {
      toast.error("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-[#1A1A1A]/80 backdrop-blur-md">
      <div className="bg-[#FFFFFF] w-full max-w-[1400px] h-full overflow-hidden rounded-[48px] shadow-2xl flex flex-col animate-in slide-in-from-bottom-8 duration-500">
        
        {/* Top Navigation Bar */}
        <div className="px-10 py-6 border-b border-gray-50 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#1A1A1A] rounded-2xl flex items-center justify-center">
              <Sparkles className="text-[#C5A059]" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1A1A1A] uppercase tracking-tighter">Biên tập nội dung cao cấp</h2>
              <p className="text-[10px] text-[#C5A059] font-bold uppercase tracking-[0.3em]">Thiên Hà Group Creative Studio</p>
            </div>
          </div>
          <button onClick={onClose} className="w-12 h-12 flex items-center justify-center hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-all">
            <X size={28} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <form onSubmit={handleSubmit} className="p-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Main Content Area */}
            <div className="lg:col-span-8 space-y-10">
              
              {/* Title Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Type size={16} className="text-[#C5A059]" />
                  <label className="text-[11px] font-bold uppercase text-gray-400 tracking-widest">Tiêu đề bản tin (H1 SEO)</label>
                </div>
                <input
                  required
                  placeholder="Tiêu đề hấp dẫn thu hút nhà đầu tư..."
                  className="w-full text-4xl font-bold placeholder:text-gray-100 outline-none border-b-2 border-gray-50 focus:border-[#C5A059] pb-4 transition-all uppercase tracking-tighter"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <span>Slug:</span>
                  <span className="text-[#C5A059]">{formData.slug || 'chua-co-slug'}</span>
                </div>
              </div>

              {/* Category & Layout Info */}
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase text-gray-400 tracking-[0.2em]">Phân loại thị trường</label>
                  <select
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-gray-700 appearance-none border border-transparent focus:border-[#C5A059] transition-all cursor-pointer"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Thị trường">Phân tích thị trường</option>
                    <option value="Dự án">Tiến độ dự án</option>
                    <option value="Phong thủy">Kiến thức phong thủy</option>
                    <option value="Sự kiện">Sự kiện & Legacy</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                   <p className="text-[10px] text-gray-400 font-medium italic">* Vui lòng sử dụng ngôn từ chuyên nghiệp, sang trọng.</p>
                </div>
              </div>

              {/* Editor */}
              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase text-gray-400 tracking-[0.2em]">Nội dung truyền thông</label>
                <div className="rounded-[32px] border border-gray-100 overflow-hidden shadow-sm bg-white luxury-editor">
                  <ReactQuill
                    theme="snow"
                    modules={modules}
                    value={formData.content}
                    onChange={(content) => setFormData({ ...formData, content })}
                    className="min-h-[500px]"
                    placeholder="Bắt đầu soạn thảo câu chuyện của bạn..."
                  />
                </div>
              </div>
            </div>

            {/* Sidebar Tools */}
            <div className="lg:col-span-4 space-y-8">
              
              {/* Image Box */}
              <div className="bg-[#1A1A1A] p-8 rounded-[40px] text-white">
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] mb-6 text-[#C5A059]">Ảnh bìa Legacy</h3>
                <label className="relative group block aspect-[4/3] rounded-[24px] overflow-hidden bg-white/5 border-2 border-dashed border-white/10 hover:border-[#C5A059] transition-all cursor-pointer">
                  {isUploading ? (
                    <div className="absolute inset-0 flex items-center justify-center"><Loader2 className="animate-spin text-[#C5A059]" /></div>
                  ) : formData.image ? (
                    <img src={formData.image} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                      <Upload className="text-white/20" size={32} />
                      <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">Upload High-Res Image</span>
                    </div>
                  )}
                  <input type="file" className="hidden" accept="image/*" onChange={handleUploadMainImage} />
                </label>
              </div>

              {/* SEO Scoreboard */}
              <div className="bg-gray-50 p-8 rounded-[40px] space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-[#1A1A1A]">SEO Scoreboard</h3>
                  <Tag size={16} className="text-[#C5A059]" />
                </div>
                
                <div className="space-y-4">
                  <SEOCheck label="Độ dài tiêu đề" active={seoStats.isGoodTitle} />
                  <SEOCheck label="Cấu trúc thẻ H2" active={seoStats.hasH2} />
                  <SEOCheck label="Ảnh minh họa bài viết" active={seoStats.hasImages} />
                  <SEOCheck label="Nội dung tối thiểu (300 từ)" active={seoStats.isGoodLength} />
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-bold uppercase text-gray-400">Thống kê:</span>
                    <span className={`text-xl font-bold ${seoStats.isGoodLength ? 'text-green-600' : 'text-[#C5A059]'}`}>
                      {seoStats.wordCount} <small className="text-[10px] uppercase">Từ</small>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4 pt-4">
                <button
                  type="submit"
                  disabled={loading || isUploading}
                  className="w-full bg-[#1A1A1A] text-white py-6 rounded-3xl font-bold uppercase tracking-[0.3em] hover:bg-[#C5A059] transition-all shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                  Xuất bản ngay
                </button>
              </div>

            </div>
          </form>
        </div>
      </div>
      
      <style jsx global>{`
        .luxury-editor .ql-toolbar { border: none !important; background: #fdfdfd; padding: 15px !important; border-bottom: 1px solid #f1f1f1 !important; }
        .luxury-editor .ql-container { border: none !important; font-family: 'Inter', sans-serif !important; font-size: 16px !important; }
        .luxury-editor .ql-editor { min-height: 400px; padding: 30px !important; line-height: 1.8; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
      `}</style>
    </div>
  );
}

function SEOCheck({ label, active }: { label: string, active: boolean }) {
  return (
    <div className="flex items-center justify-between group">
      <span className={`text-[11px] font-bold uppercase tracking-tight ${active ? 'text-gray-900' : 'text-gray-300'}`}>{label}</span>
      {active ? (
        <CheckCircle2 size={18} className="text-green-500" />
      ) : (
        <AlertCircle size={18} className="text-gray-200 group-hover:text-amber-400 transition-colors" />
      )}
    </div>
  );
}
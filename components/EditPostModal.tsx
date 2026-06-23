"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { X, Loader2, Save, Upload, Tag, CheckCircle2, AlertCircle } from 'lucide-react';
import dynamic from 'next/dynamic';
import toast from "react-hot-toast";

const ReactQuill = dynamic(
  async () => {
    const { default: RQ } = await import("react-quill-new");
    return RQ;
  },
  { ssr: false, loading: () => <div className="h-[400px] bg-gray-50 animate-pulse rounded-3xl" /> }
);

import 'react-quill-new/dist/quill.snow.css';

export default function EditPostModal({ isOpen, onClose, onSuccess, post }: any) {
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Thị trường',
    image: '',
    content: ''
  });

  // Theo dõi thông số SEO
  const seoStats = useMemo(() => {
    const text = formData.content.replace(/<[^>]*>/g, ''); // Loại bỏ tag HTML để đếm chữ
    return {
      wordCount: text.trim() ? text.trim().split(/\s+/).length : 0,
      hasH2: formData.content.includes('<h2>'),
      hasLinks: formData.content.includes('<a href'),
      hasImages: formData.content.includes('<img'),
      titleLength: formData.title.length
    };
  }, [formData]);

  useEffect(() => {
    if (isOpen && post) {
      setFormData({
        title: post.title || '',
        category: post.category || 'Thị trường',
        image: post.image || '',
        content: post.content || ''
      });
    }
  }, [post, isOpen]);

  // Cấu hình Toolbar chuẩn SEO
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [2, 3, 4, false] }], // Ưu tiên H2, H3 cho chuẩn cấu trúc SEO
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link', 'image', 'video'], // Link nội bộ cực kỳ quan trọng
      [{ 'align': [] }, { 'color': [] }],
      ['blockquote', 'clean']
    ],
  }), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://127.0.0.1:8000/api/posts/${post.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        toast.success("Cập nhật bài viết thành công!");
        onSuccess();
        onClose();
      }
    } catch (error) {
      toast.error("Lỗi cập nhật bài viết");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !post) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative bg-[#F8FAFC] w-full max-w-6xl max-h-[95vh] overflow-y-auto rounded-[40px] shadow-2xl animate-in zoom-in duration-300">
        
        {/* Header */}
        <div className="sticky top-0 bg-white/90 backdrop-blur-md z-10 px-8 py-5 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-gray-900 uppercase italic tracking-tight">Biên tập nội dung chuẩn SEO</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-full transition-all"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* CỘT TRÁI: NHẬP LIỆU CHÍNH */}
          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-[#C5A059] ml-2 tracking-widest">Tiêu đề bài viết (H1)</label>
                <input
                  required
                  className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl outline-none font-bold text-lg focus:ring-2 focus:ring-[#C5A059]/20 transition-all"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-2 tracking-widest">Chuyên mục</label>
                <select
                  className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl outline-none font-bold cursor-pointer"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Thị trường">Thị trường</option>
                  <option value="Dự án">Dự án</option>
                  <option value="Phong thủy">Phong thủy</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-gray-400 ml-2 tracking-widest">Nội dung bài viết (Tối ưu cấu trúc H2-H4)</label>
              <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm">
                <ReactQuill
                  theme="snow"
                  modules={modules}
                  value={formData.content}
                  onChange={(content) => setFormData({ ...formData, content })}
                  className="min-h-[500px]"
                />
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: CÔNG CỤ SEO & ẢNH */}
          <div className="lg:col-span-1 space-y-6">
            {/* SEO Score Card */}
            <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-gray-900">
                <Tag size={16} className="text-[#C5A059]" /> SEO Analyzer
              </h3>
              
              <div className="space-y-3">
                <SEOCheckItem label="Tiêu đề tối ưu (40-70)" active={seoStats.titleLength >= 40 && seoStats.titleLength <= 70} />
                <SEOCheckItem label="Sử dụng thẻ H2" active={seoStats.hasH2} />
                <SEOCheckItem label="Có hình ảnh minh họa" active={seoStats.hasImages} />
                <SEOCheckItem label="Chèn liên kết (Links)" active={seoStats.hasLinks} />
                <SEOCheckItem label="Độ dài: >300 từ" active={seoStats.wordCount >= 300} />
              </div>

              <div className="pt-4 border-t border-gray-50">
                <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase">
                  <span>Tổng số từ:</span>
                  <span className="text-blue-600">{seoStats.wordCount} từ</span>
                </div>
              </div>
            </div>

            {/* Thumbnail Card */}
            <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-4">Ảnh đại diện bài viết</label>
                <div className="relative group rounded-2xl overflow-hidden aspect-video bg-gray-50 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-amber-50 hover:border-[#C5A059] transition-all">
                    {formData.image ? (
                        <>
                            <img src={formData.image} className="absolute inset-0 w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <Upload className="text-white" />
                            </div>
                        </>
                    ) : (
                        <Upload size={24} className="text-gray-300" />
                    )}
                    <input type="file" className="hidden" />
                </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-4">
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#1A1A1A] text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-[#C5A059] transition-all flex items-center justify-center gap-3"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />} Lưu bài viết
                </button>
                <button type="button" onClick={onClose} className="w-full py-4 text-[10px] font-black uppercase text-gray-400 hover:text-red-500 transition-colors">
                    Hủy bỏ thay đổi
                </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}

// Sub-component cho SEO Checklist
function SEOCheckItem({ label, active }: { label: string, active: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-[11px] font-bold ${active ? 'text-gray-700' : 'text-gray-400'}`}>{label}</span>
      {active ? (
        <CheckCircle2 size={16} className="text-green-500" />
      ) : (
        <AlertCircle size={16} className="text-amber-400" />
      )}
    </div>
  );
}
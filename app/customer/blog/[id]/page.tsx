"use client";
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Calendar, Share2, ChevronLeft, Loader2, Clock, Globe, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import 'react-quill-new/dist/quill.snow.css';

interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  image: string;
  category: string;
  created_at: string;
}

export default function PostDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/posts/${id}`);
        const data = await res.json();
        setPost(data);
      } catch (error) {
        console.error("Lỗi lấy chi tiết bài viết:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchPost();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-[#C5A059]" size={40} />
    </div>
  );

  if (!post) return <div className="text-center py-40 font-bold uppercase tracking-widest">Không tìm thấy nội dung bài viết</div>;

  return (
    <main className="bg-white pb-32 font-sans selection:bg-[#C5A059] selection:text-white">
      {/* 1. Breadcrumb & Meta Header (SEO Context) */}
      <section className="pt-32 pb-12 px-6 max-w-[1200px] mx-auto">
        <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 mb-10">
          <Link href="/" className="hover:text-[#C5A059] transition-colors">Trang chủ</Link>
          <span className="text-gray-200">/</span>
          <Link href="/customer/blog" className="hover:text-[#C5A059] transition-colors">Tin tức</Link>
          <span className="text-gray-200">/</span>
          <span className="text-[#C5A059] truncate max-w-[200px]">{post.category}</span>
        </nav>

        <div className="max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-10 h-[1px] bg-[#C5A059]"></span>
            <span className="text-[#C5A059] text-[11px] font-bold uppercase tracking-[0.4em]">
              {post.category}
            </span>
          </div>

          {/* H1 chính cho SEO - Chứa từ khóa chính */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-[#1A1A1A] leading-[1.1] tracking-tighter mb-10 uppercase italic">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-8 text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em]">
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-[#C5A059]" /> 
              {new Date(post.created_at).toLocaleDateString('vi-VN')}
            </div>
            <div className="flex items-center gap-2">
              <Globe size={14} className="text-[#C5A059]" /> 
              Thiên Hà Group News
            </div>
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-[#C5A059]" /> 
              5 phút đọc
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Image (Tối ưu Alt cho SEO) */}
      <section className="max-w-[1400px] mx-auto px-6 mb-20">
        <div className="relative aspect-[21/9] w-full rounded-[40px] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)]">
          <img 
            src={post.image || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750'} 
            alt={`Hình ảnh: ${post.title} - Thiên Hà Group`} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>
      </section>

      {/* 3. Main Content (Editorial Layout) */}
      <section className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Social Share (Sticky) */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-40 flex flex-col items-center gap-6">
              <button className="w-12 h-12 rounded-full border border-gray-100 flex items-center justify-center hover:bg-[#1A1A1A] hover:text-white transition-all shadow-sm">
                <Share2 size={16} />
              </button>
              <div className="w-[1px] h-20 bg-gray-100"></div>
            </div>
          </div>

          {/* Bài viết chính */}
          <article className="lg:col-span-8">
            <div 
              className="ql-editor !p-0 luxury-article prose prose-2xl max-w-none 
              prose-headings:text-[#1A1A1A] prose-headings:font-bold prose-headings:uppercase prose-headings:tracking-tighter
              prose-p:text-gray-600 prose-p:leading-[1.9] prose-p:text-xl prose-p:font-medium
              prose-img:rounded-[32px] prose-img:shadow-2xl prose-img:my-16
              prose-strong:text-[#1A1A1A] prose-strong:font-bold
              prose-a:text-[#C5A059] prose-a:no-underline hover:prose-a:underline"
              dangerouslySetInnerHTML={{ __html: post.content }} 
            />
            
            {/* Tag tự động dựa trên category */}
            <div className="mt-20 pt-10 border-t border-gray-100 flex flex-wrap gap-4">
               <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-2">Tên thẻ bài viết:</span>
               <span className="text-[10px] font-bold px-6 py-2 bg-gray-50 rounded-full text-[#1A1A1A] hover:bg-[#C5A059] hover:text-white transition-all cursor-pointer uppercase tracking-widest">
                 #{post.category}
               </span>
               <span className="text-[10px] font-bold px-6 py-2 bg-gray-50 rounded-full text-[#1A1A1A] hover:bg-[#C5A059] hover:text-white transition-all cursor-pointer uppercase tracking-widest">
                 #ThienHaGroup
               </span>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
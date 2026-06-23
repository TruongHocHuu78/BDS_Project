"use client";
import React, { useState, useEffect } from 'react';
import { Calendar, ArrowUpRight, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface Post {
  id: number;
  title: string;
  image: string;
  category: string;
  created_at: string;
  description?: string;
}

export default function NewsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/api/posts');
        const data = await res.json();
        setPosts(data);
      } catch (error) {
        console.error("Lỗi lấy bài viết:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white">
      <Loader2 className="animate-spin text-[#C5A059] mb-4" size={48} />
      <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gray-400">Thiên Hà Group</p>
    </div>
  );

  return (
    <div className="pt-40 pb-32 bg-[#FFFFFF] font-sans">
      <div className="max-w-[1600px] mx-auto px-8 md:px-16">
        
        {/* Header Section */}
        <div className="relative mb-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-12">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-[1px] bg-[#C5A059]"></div>
                <span className="text-[#C5A059] text-[11px] font-bold uppercase tracking-[0.4em]">Insights & Magazine</span>
              </div>
              <h1 className="text-6xl md:text-8xl font-bold text-[#1A1A1A] tracking-tighter leading-[0.9] uppercase">
                TÂM ĐIỂM <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C5A059] to-[#E2C285]">KIẾN TẠO</span>
              </h1>
            </div>
            
            <div className="max-w-sm text-right md:text-left border-l-2 border-gray-100 pl-8 py-2">
              <p className="text-gray-400 text-sm leading-relaxed font-medium">
                Nơi cập nhật những xu hướng bất động sản mới nhất, phân tích thị trường chuyên sâu và những đặc quyền dành riêng cho khách hàng của Thiên Hà Group.
              </p>
            </div>
          </div>
          {/* Chữ nền trang trí ẩn sau */}
          <div className="absolute -top-10 -left-10 text-[15vw] font-bold text-gray-50/50 select-none -z-0 pointer-events-none">
            THIENHA
          </div>
        </div>

        {/* Grid Posts */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-20">
          {posts.map((post, index) => (
            <article key={post.id} className="group relative">
              <Link href={`/customer/blog/${post.id}`} className="block">
                
                {/* Image Frame */}
                <div className="relative aspect-[3/4] rounded-[32px] overflow-hidden mb-10 bg-gray-100 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] group-hover:shadow-[0_40px_80px_-15px_rgba(197,160,89,0.2)] transition-all duration-700">
                  <img 
                    src={post.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c'} 
                    className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-[1.5s] ease-out" 
                    alt={post.title} 
                  />
                  
                  {/* Badge & Date */}
                  <div className="absolute top-8 left-8 flex items-center gap-2">
                    <span className="bg-white/10 backdrop-blur-xl border border-white/20 text-white px-5 py-2 rounded-full text-[9px] font-bold uppercase tracking-widest">
                      {post.category || 'Legacy'}
                    </span>
                  </div>

                  {/* Date Overlay */}
                  <div className="absolute bottom-8 left-8 text-white/90">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
                      <Calendar size={14} className="text-[#C5A059]" />
                      {new Date(post.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </div>
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-[#1A1A1A]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>

                {/* Content */}
                <div className="px-2">
                  <h3 className="text-2xl font-bold text-[#1A1A1A] mb-4 leading-tight group-hover:text-[#C5A059] transition-colors duration-300">
                    {post.title}
                  </h3>
                  
                  <div className="flex items-center justify-between group/btn">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 group-hover:text-[#1A1A1A] transition-all">
                      Đọc bản tin chi tiết
                    </span>
                    <div className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center group-hover:bg-[#1A1A1A] group-hover:border-[#1A1A1A] transition-all duration-500">
                      <ArrowUpRight size={18} className="text-gray-400 group-hover:text-[#C5A059] transition-colors" />
                    </div>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {/* Empty State */}
        {!loading && posts.length === 0 && (
          <div className="py-40 flex flex-col items-center justify-center border-t border-gray-100 mt-20">
            <Sparkles className="text-gray-100 mb-6" size={60} />
            <p className="text-gray-400 font-bold uppercase tracking-[0.4em] text-xs">Không tìm thấy bài viết nào phù hợp</p>
          </div>
        )}
      </div>
    </div>
  );
}
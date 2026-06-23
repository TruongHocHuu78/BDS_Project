"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, ImageIcon, Clock } from 'lucide-react';

// --- QUAN TRỌNG: Import CSS của Quill để hiển thị đúng định dạng nội dung ---
import 'react-quill-new/dist/quill.snow.css';

interface Post {
    id: number;
    title: string;
    content: string;
    image: string | null;
    category: string;
    created_at: string;
}

export default function PostDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) fetchPostDetail();
    }, [params.id]);

    const fetchPostDetail = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/posts/${params.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Không tìm thấy bài viết");
            const data = await res.json();
            setPost(data);
        } catch (error) {
            console.error("Lỗi:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center bg-[#F8FAFC]">
            <div className="animate-pulse text-[#C5A059] font-bold uppercase tracking-tighter">Đang tải nội dung...</div>
        </div>
    );

    if (!post) return <div className="text-center py-20 uppercase font-bold">Không tìm thấy bài viết</div>;

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8">
            <button 
                onClick={() => router.back()}
                className="mb-8 flex items-center gap-2 text-gray-400 hover:text-black transition-colors font-bold uppercase text-xs"
            >
                <ArrowLeft size={16} /> Quay lại danh sách
            </button>

            <div className="max-w-4xl mx-auto">
                <header className="mb-10 text-center">
                    <span className="bg-[#C5A059] text-white px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 inline-block">
                        {post.category}
                    </span>
                    <h1 className="text-3xl md:text-5xl font-bold text-gray-900 leading-tight mb-6 uppercase">
                        {post.title}
                    </h1>
                    <div className="flex items-center justify-center gap-6 text-xs font-bold text-gray-400 uppercase">
                        <span className="flex items-center gap-1"><Calendar size={14}/> {new Date(post.created_at).toLocaleDateString('vi-VN')}</span>
                    </div>
                </header>

                {post.image && (
                    <div className="w-full aspect-video rounded-[32px] overflow-hidden mb-12 shadow-xl">
                        <img src={post.image} alt="" className="w-full h-full object-cover" />
                    </div>
                )}

                {/* --- PHẦN HIỂN THỊ NỘI DUNG --- */}
                <article className="bg-white p-8 md:p-16 rounded-[40px] border border-gray-100 shadow-sm">
                    {/* Sử dụng ql-editor (class của Quill) kết hợp với prose (của Tailwind) 
                        để giữ nguyên định dạng soạn thảo.
                    */}
                    <div 
                        className="ql-editor prose prose-lg max-w-none 
                        prose-headings:text-gray-900 prose-headings:font-bold
                        prose-p:text-gray-600 prose-p:leading-relaxed
                        prose-li:text-gray-600
                        prose-strong:text-black"
                        dangerouslySetInnerHTML={{ __html: post.content }}
                    />
                </article>
            </div>
        </div>
    );
}
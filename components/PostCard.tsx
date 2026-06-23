"use client";
import React from 'react';
import { Trash2, Edit3, Image as ImageIcon } from 'lucide-react';
import { useRouter } from 'next/navigation'; // Import useRouter

interface Post {
    id: number;
    image?: string;
    category: string;
    title: string;
    created_at: string;
}

interface PostCardProps {
    post: Post;
    onDelete: (id: number) => void;
    onEdit: () => void; 
}

const PostCard = ({ post, onDelete ,onEdit}: PostCardProps) => {
    const router = useRouter();

    // Hàm chuyển hướng đến trang chi tiết
    const goToDetail = () => {
        router.push(`/admin/dashboard/posts/${post.id}`); 
        // Giả sử cấu trúc thư mục của bạn là app/admin/blog/[id]/page.tsx
    };

    return (
        <div className="bg-white p-4 rounded-[28px] border border-gray-100 shadow-sm flex items-center justify-between group hover:border-[#C5A059]/30 transition-all cursor-pointer">
            
            {/* Vùng click để xem chi tiết */}
            <div className="flex items-center gap-6 flex-1" onClick={goToDetail}>
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
                    {post.image ? (
                        <img src={post.image} className="w-full h-full object-cover" alt={post.title} />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                            <ImageIcon />
                        </div>
                    )}
                </div>
                <div>
                    <span className="text-[10px] font-bold uppercase text-[#C5A059] tracking-widest">
                        {post.category}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 mt-1 group-hover:text-[#C5A059] transition-colors">
                        {post.title}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 italic">
                        Cập nhật: {new Date(post.created_at).toLocaleDateString('vi-VN')}
                    </p>
                </div>
            </div>

            {/* Các nút chức năng (ngăn chặn nổi bọt sự kiện để không bị nhảy trang khi bấm xóa/sửa) */}
            <div className="flex gap-2 pr-4 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                <button 
                    className="p-3 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition"
                    onClick={onEdit} // Logic sửa tại đây
                >
                    <Edit3 size={18} />
                </button>
                <button
                    onClick={() => onDelete(post.id)}
                    className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </div>
    );
};

export default PostCard;
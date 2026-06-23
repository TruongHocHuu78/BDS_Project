"use client";
import React, { useState, useEffect } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import CreatePostModal from '@/components/CreatePostModal';
import PostCard from '@/components/PostCard'; // Import component mới
import EditPostModal from '@/components/EditPostModal';
import toast from 'react-hot-toast';

export default function AdminBlogPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<any>(null); // Lưu bài viết đang được chọn để sửa

    // Hàm khi click nút sửa trên Card
    const handleEditClick = (post: any) => {
        setSelectedPost(post);
        setIsEditModalOpen(true);
    };
    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://127.0.0.1:8000/api/posts', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setPosts(data);
        } catch (error) {
            console.error("Lỗi:", error);
        } finally {
            setLoading(false);
        }
    };

    const deletePost = async (id: number) => {
        if (!confirm("Xác nhận xóa bài viết này?")) return;
        try {
            const token = localStorage.getItem('token');
            await fetch(`http://127.0.0.1:8000/api/posts/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setPosts(posts.filter((p) => p.id !== id));
            toast.success("Xóa bài viết thành công!");
        } catch (error) {
            toast.error("Xóa thất bại");
        }
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center">
            <Loader2 className="animate-spin text-[#C5A059]" />
        </div>
    );

    return (
        <div className="p-8 bg-[#F8FAFC] min-h-screen">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 uppercase">Quản lý bài viết</h1>
                    <p className="text-gray-500 text-sm font-medium">Tạo và chỉnh sửa nội dung tin tức cho Website</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="bg-[#1A1A1A] text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-gray-800 transition">
                    <Plus size={20} /> Viết bài mới
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {posts && posts.length > 0 ? (
                    posts.map((post) => (
                        // Thêm kiểm tra post && post.id
                        post && post.id ? (
                            <PostCard
                                key={post.id}
                                post={post}
                                onDelete={deletePost}
                                onEdit={() => handleEditClick(post)}
                            />
                        ) : null
                    ))
                ) : (
                    <p className="text-center py-20 text-gray-400 font-bold uppercase tracking-widest">
                        Chưa có bài viết nào
                    </p>
                )}
            </div>

            <CreatePostModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchPosts}
            />
            <EditPostModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedPost(null);
                }}
                onSuccess={fetchPosts}
                post={selectedPost}
            />
        </div>
    );
}
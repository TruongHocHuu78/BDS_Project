"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    Search,
    Menu,
    X,
    Bell,
    Home,
    PlusCircle,
    ChevronDown,
    LogOut,
    User
} from 'lucide-react';

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [token, setToken] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [keyword, setKeyword] = useState("");
    const pathname = usePathname();
    const router = useRouter();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [isNotiOpen, setIsNotiOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [planName, setPlanName] = useState("");
    // Xử lý scroll và fetch user cùng lúc để tối ưu
    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        const hasTokenCookie = document.cookie.includes("token=");

        if (!hasTokenCookie) {
            localStorage.removeItem("token");
            localStorage.removeItem("role");
        }
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            setToken(storedToken);
            fetch("http://127.0.0.1:8000/api/me", {
                headers: { Authorization: `Bearer ${storedToken}` }
            })
                .then(res => res.json())
                .then(data => {
                    setName(data.name);
                    setPlanName(data.plan_name);
                    console.log(data);
                })

                .catch(err => console.error("Lỗi fetch user:", err));
        }
        
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    const fetchNotifications = async () => {
        const storedToken = localStorage.getItem("token");
        if (!storedToken) return;
        try {
            const res = await fetch("http://127.0.0.1:8000/api/notifications", {
                headers: { Authorization: `Bearer ${storedToken}` }
            });
            const data = await res.json();
            setNotifications(data);
            setUnreadCount(data.filter((n: any) => !n.is_read).length);
        } catch (err) {
            console.error("Lỗi fetch thông báo:", err);
        }
    };
    useEffect(() => {
        if (token) {
            fetchNotifications();
            // Có thể dùng setInterval để check thông báo mới mỗi 1 phút
            const interval = setInterval(fetchNotifications, 60000);
            return () => clearInterval(interval);
        }
    }, [token]);
    const markAsRead = async () => {
        const storedToken = localStorage.getItem("token");
        if (!storedToken || unreadCount === 0) return;

        try {
            const res = await fetch("http://127.0.0.1:8000/api/notifications/mark-all-read", {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${storedToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (res.ok) {
                // Cập nhật UI ngay lập tức sau khi API thành công
                setUnreadCount(0);
                setNotifications(prev =>
                    prev.map(n => ({ ...n, is_read: 1 }))
                );
            }
        } catch (err) {
            console.error("Lỗi cập nhật trạng thái đã đọc:", err);
        }
    };
    const handleLogout = () => {
        localStorage.removeItem("token");
        document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        window.location.href = "/login";
    };

    const navLinks = [
        { name: 'Trang chủ', href: '/' },
        { name: 'Tài sản', href: '/customer/properties' },
        { name: 'Gói Dịch vụ', href: '/customer/services' },
        { name: 'Tin tức', href: '/customer/blog' },
        { name: 'Liên hệ', href: '/customer/contact' },
    ];

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 font-sans ${isScrolled
                ? 'bg-white/90 backdrop-blur-md shadow-md py-3'
                : 'bg-transparent py-5'
                }`}
        >
            <div className="max-w-[1600px] mx-auto px-6 md:px-12 flex items-center justify-between">

                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group transition-transform active:scale-95">
                    <div className="w-10 h-10 bg-[#1A1A1A] rounded-xl flex items-center justify-center group-hover:bg-[#C5A059] group-hover:rotate-6 transition-all duration-300 shadow-lg">
                        <Home className="text-white" size={22} />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xl font-extrabold tracking-tight text-gray-900 leading-none">
                            THIÊN HÀ<span className="text-[#C5A059]">GROUP</span>
                        </span>
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Bất Động Sản</span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`relative text-sm font-bold uppercase tracking-wider transition-all duration-300 group ${pathname === link.href ? 'text-[#C5A059]' : 'text-gray-600 hover:text-[#C5A059]'
                                }`}
                        >
                            {link.name}
                            {/* Animated Underline */}
                            <span className={`absolute -bottom-1 left-1/2 w-0 h-0.5 bg-[#C5A059] transition-all duration-300 -translate-x-1/2 group-hover:w-full ${pathname === link.href ? 'w-full' : ''}`}></span>
                        </Link>
                    ))}
                </nav>

                {/* Right Actions */}
                <div className="flex items-center gap-3 md:gap-5">
                    {/* Search Bar */}
                    <div className="hidden sm:flex items-center bg-gray-100/80 border border-transparent focus-within:border-[#C5A059] focus-within:bg-white rounded-full px-4 py-1.5 transition-all duration-300">
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            className="bg-transparent outline-none text-sm w-32 md:w-48 text-gray-700"
                        />
                        <button
                            onClick={() => router.push(`/customer/properties?search=${keyword}`)}
                            className="text-gray-500 hover:text-[#C5A059] transition-colors"
                        >
                            <Search size={18} />
                        </button>
                    </div>

                    {/* Notifications */}
                    {/* Notifications */}
                    <div className="relative">
                        <button
                            onClick={() => {
                                setIsNotiOpen(!isNotiOpen);
                                if (!isNotiOpen) markAsRead(); // Đánh dấu đọc hết khi mở
                            }}
                            className="relative p-2 text-gray-600 hover:bg-[#C5A059]/10 hover:text-[#C5A059] rounded-full transition-all"
                        >
                            <Bell size={20} />
                            {unreadCount > 0 && (
                                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white font-bold">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {/* Dropdown Thông báo */}
                        {isNotiOpen && (
                            <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in duration-200 z-[110]">
                                <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                                    <h3 className="font-bold text-sm text-gray-800">Thông báo của bạn</h3>
                                    <span
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            markAsRead();
                                        }}
                                        className="text-[10px] text-blue-600 font-bold uppercase cursor-pointer hover:underline"
                                    >
                                        Đánh dấu đã đọc
                                    </span>                                </div>

                                <div className="max-h-[400px] overflow-y-auto">
                                    {notifications.length > 0 ? (
                                        notifications.map((noti) => (
                                            <div
                                                key={noti.id}
                                                className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${!noti.is_read ? 'bg-blue-50/30' : ''}`}
                                            >
                                                <div className="flex gap-3">
                                                    <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${noti.type === 'success' ? 'bg-emerald-500' :
                                                        noti.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                                                        }`} />
                                                    <div>
                                                        <p className="text-xs font-bold text-gray-900 mb-1">{noti.title}</p>
                                                        <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{noti.message}</p>
                                                        <p className="text-[9px] text-gray-400 mt-2 font-medium">
                                                            {new Date(noti.created_at).toLocaleDateString('vi-VN')}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-10 text-center">
                                            <Bell size={32} className="mx-auto text-gray-200 mb-2" />
                                            <p className="text-xs text-gray-400">Chưa có thông báo nào</p>
                                        </div>
                                    )}
                                </div>

                                <Link
                                    href="/profile?tab=notifications"
                                    className="block p-3 text-center text-[11px] font-bold text-[#C5A059] hover:bg-[#C5A059]/5 transition-colors"
                                    onClick={() => setIsNotiOpen(false)}
                                >
                                    XEM TẤT CẢ THÔNG BÁO
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Thêm một lớp Overlay trong suốt để click ra ngoài thì đóng dropdown */}
                    {isNotiOpen && (
                        <div className="fixed inset-0 z-[105]" onClick={() => setIsNotiOpen(false)} />
                    )}

                    <div className="h-6 w-[1px] bg-gray-200 mx-1 hidden md:block"></div>

                    {/* User Profile */}
                    <div className="flex items-center gap-3">
                        {token ? (
                            <div className="flex items-center gap-3 group relative">
                                {/* Khu vực thông tin: Click vào đây để vào Profile */}
                                <Link
                                    href="/profile"
                                    className="flex items-center gap-3 hover:opacity-80 transition-all cursor-pointer"
                                >
                                    <div className="text-right hidden sm:block">
                                        <p className="text-[10px] font-extrabold text-[#C5A059] leading-none uppercase mb-1">
                                            {planName}
                                        </p>
                                        <p className="text-xs font-bold text-gray-900 leading-tight uppercase tracking-tight">
                                            {name}
                                        </p>
                                        <span className="text-[9px] font-bold text-[#C5A059] uppercase tracking-widest opacity-70">
                                            Xem hồ sơ
                                        </span>
                                    </div>

                                    {/* Avatar hoặc Icon Profile */}
                                    <div className="w-9 h-9 bg-[#C5A059]/10 rounded-full flex items-center justify-center text-[#C5A059] border border-[#C5A059]/20 group-hover:bg-[#C5A059] group-hover:text-white transition-all">
                                        <User size={16} /> {/* Thay ChevronDown bằng User để trực quan hơn */}
                                    </div>
                                </Link>

                                {/* Nút Đăng xuất riêng biệt (để tránh bị nhảy vào trang Profile khi logout) */}
                                <div className="border-l border-gray-100 pl-3 hidden sm:block">
                                    <button
                                        onClick={handleLogout}
                                        className="p-2 text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
                                        title="Đăng xuất"
                                    >
                                        <LogOut size={14} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="px-5 py-2 text-sm font-bold text-white bg-[#1A1A1A] hover:bg-[#C5A059] rounded-full transition-all duration-300 shadow-md hover:shadow-lg active:scale-95"
                            >
                                Đăng nhập
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="lg:hidden p-2 text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Drawer */}
            {isMobileMenuOpen && (
                <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-t border-gray-100 p-6 shadow-2xl animate-in slide-in-from-top duration-300">
                    <nav className="flex flex-col gap-4">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`text-base font-bold transition-colors ${pathname === link.href ? 'text-[#C5A059]' : 'text-gray-800'
                                    }`}
                            >
                                {link.name}
                            </Link>
                        ))}
                        <button className="w-full mt-2 py-4 bg-[#1A1A1A] hover:bg-[#C5A059] text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]">
                            <PlusCircle size={20} /> ĐĂNG TIN MIỄN PHÍ
                        </button>
                    </nav>
                </div>
            )}
        </header>
    );
}
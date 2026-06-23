"use client";

import React, { useState, useEffect } from 'react';
import { Lock, ArrowRight, Building2, EyeOff, Eye, Phone, ArrowLeft, Key, Loader2 } from 'lucide-react';
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type AuthMode = 'login' | 'forgot-password' | 'reset-password';

export default function LoginPage() {
    const router = useRouter();
    
    // --- States chung ---
    const [mode, setMode] = useState<AuthMode>('login');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // --- States Form ---
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // --- Logic Gửi OTP (Quên mật khẩu) ---
    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("http://127.0.0.1:8000/api/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success("Mã xác thực đã được gửi đến email của bạn");
                setMode('reset-password');
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Lỗi server");
        } finally {
            setLoading(false);
        }
    };

    // --- Logic Đặt lại mật khẩu mới ---
    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            return toast.error("Mật khẩu xác nhận không khớp");
        }
        setLoading(true);
        try {
            const res = await fetch("http://127.0.0.1:8000/api/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone, otp, password, password_confirmation: confirmPassword })
            });
            if (res.ok) {
                toast.success("Đổi mật khẩu thành công 🎉");
                setMode('login');
                setPassword("");
            } else {
                const data = await res.json();
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Lỗi server");
        } finally {
            setLoading(false);
        }
    };

    // --- Logic Đăng nhập (Nguyên bản của bạn) ---
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("http://127.0.0.1:8000/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone, password })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success("Đăng nhập thành công 🎉");
                document.cookie = `token=${data.token}; path=/`;
                document.cookie = `role=${data.user.role}; path=/`;
                localStorage.setItem("token", data.token);
                router.push(data.user.role === "admin" ? "/admin/dashboard" : "/customer/properties");
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Lỗi server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans">
            {/* Background Image với Overlay */}
            <div
                className="absolute inset-0 bg-cover bg-center z-0 transition-transform duration-1000 scale-105"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')" }}
            >
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"></div>
            </div>

            {/* Login Card */}
            <div className="relative z-10 w-full max-w-[450px] px-6">
                <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-10 border border-white/20">
                    
                    {/* Nút quay lại (Chỉ hiện khi không ở mode login) */}
                    {mode !== 'login' && (
                        <button 
                            onClick={() => setMode('login')}
                            className="flex items-center text-xs font-bold text-[#C5A059] mb-4 hover:gap-2 transition-all"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1" /> QUAY LẠI ĐĂNG NHẬP
                        </button>
                    )}

                    {/* Logo & Header */}
                    <div className="flex flex-col items-center mb-10">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-amber-200/50 bg-[#C5A059]">
                            <Building2 className="text-white w-8 h-8" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
                            {mode === 'login' ? 'THIÊN HÀ GROUP' : mode === 'forgot-password' ? 'QUÊN MẬT KHẨU' : 'ĐẶT LẠI MẬT KHẨU'}
                        </h2>
                        <p className="text-gray-500 text-sm mt-2 font-medium text-center">
                            {mode === 'login' && 'Đăng nhập để quản lý tài sản của bạn'}
                            {mode === 'forgot-password' && 'Nhập số điện thoại để nhận mã xác thực OTP'}
                            {mode === 'reset-password' && 'Vui lòng nhập OTP và mật khẩu mới của bạn'}
                        </p>
                    </div>

                    <form 
                        className="space-y-5" 
                        onSubmit={mode === 'login' ? handleLogin : (mode === 'forgot-password' ? handleForgotPassword : handleResetPassword)}
                    >
                        {/* Phone Field (Dùng cho cả 3 mode) */}
                        {mode !== 'reset-password' && (
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 ml-1">Số điện thoại</label>
                                <div className="relative group">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                    <input
                                        required
                                        type="tel"
                                        placeholder="0937xxxxxx"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#C5A059]/20 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Mode: Login */}
                        {mode === 'login' && (
                            <div className="space-y-2">
                                <div className="flex justify-between items-center px-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600">Mật khẩu</label>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                    <input
                                        required
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#C5A059]/20 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#C5A059] transition-colors"
                                    >
                                        {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                                    </button>
                                </div>
                                <button 
                                    type="button" 
                                    onClick={() => setMode('forgot-password')}
                                    className="text-xs font-semibold text-[#C5A059] hover:underline"
                                >
                                    Quên mật khẩu?
                                </button>
                            </div>
                        )}

                        {/* Mode: Reset Password (OTP + New Pass) */}
                        {mode === 'reset-password' && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 ml-1">Mã OTP</label>
                                    <div className="relative">
                                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            required
                                            placeholder="Nhập 6 chữ số"
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 ml-1">Mật khẩu mới</label>
                                    <input
                                        required
                                        type="password"
                                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 ml-1">Xác nhận mật khẩu</label>
                                    <input
                                        required
                                        type="password"
                                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full bg-[#1A1A1A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 group mt-4 disabled:opacity-70"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    {mode === 'login' ? 'Tiếp Tục' : mode === 'forgot-password' ? 'Nhận mã OTP' : 'Đổi mật khẩu'}
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Bottom Link */}
                    {mode === 'login' && (
                        <div className="mt-8 text-center text-sm text-gray-500">
                            Chưa có tài khoản đại lý? {' '}
                            <button 
                                onClick={() => router.push("/register")} 
                                className="font-bold text-gray-900 hover:text-[#C5A059] transition-colors"
                            >
                                Đăng ký ngay
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
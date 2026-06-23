"use client";

import React, { useState } from 'react';
import { Phone, Lock, Key, ArrowLeft, Loader2, Eye, EyeOff, Building2, CheckCircle2 } from 'lucide-react';
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [step, setStep] = useState(1); // 1: Nhập phone, 2: Nhập OTP & Pass mới
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    const [formData, setFormData] = useState({
        phone: "",
        otp: "",
        password: "",
        password_confirmation: ""
    });

    // Gửi yêu cầu lấy OTP
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("http://127.0.0.1:8000/api/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: formData.phone })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success("Mã xác thực đã được gửi đến Email của bạn! 🎉");
                setStep(2);
            } else {
                toast.error(data.message || "Số điện thoại không tồn tại");
            }
        } catch (error) {
            toast.error("Lỗi kết nối server");
        } finally {
            setLoading(false);
        }
    };

    // Gửi yêu cầu đổi mật khẩu
    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.password_confirmation) {
            return toast.error("Mật khẩu xác nhận không khớp");
        }
        if (formData.password.length < 6) {
            return toast.error("Mật khẩu phải ít nhất 6 ký tự");
        }
        setLoading(true);
        try {
            const res = await fetch("http://127.0.0.1:8000/api/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                toast.success("Đổi mật khẩu thành công! Đang chuyển hướng...");
                setTimeout(() => router.push("/login"), 2000);
            } else {
                toast.error(data.message || "Mã OTP không chính xác");
            }
        } catch (error) {
            toast.error("Lỗi kết nối server");
        } finally {
            setLoading(false);
        }
    };

    // Gửi lại OTP
    const handleResendOtp = async () => {
        toast.promise(
            fetch("http://127.0.0.1:8000/api/resend-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: formData.phone })
            }),
            {
                loading: 'Đang gửi lại mã...',
                success: 'Mã mới đã được gửi!',
                error: 'Không thể gửi mã, thử lại sau.',
            }
        );
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans">
            {/* Background Image giống trang Login */}
            <div 
                className="absolute inset-0 bg-cover bg-center z-0 scale-105"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')" }}
            >
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[3px]"></div>
            </div>

            <div className="relative z-10 w-full max-w-[450px] px-6">
                <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-10 border border-white/20">
                    
                    {/* Nút quay lại thiết kế tinh tế hơn */}
                    <button 
                        onClick={() => step === 1 ? router.push("/login") : setStep(1)} 
                        className="flex items-center text-xs font-bold text-gray-400 hover:text-[#C5A059] mb-8 transition-colors group"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> 
                        QUAY LẠI {step === 2 && "BƯỚC 1"}
                    </button>

                    {/* Header */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 bg-[#C5A059] rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-amber-200/50">
                            {step === 1 ? <Building2 className="text-white w-8 h-8" /> : <CheckCircle2 className="text-white w-8 h-8" />}
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight text-center uppercase">
                            {step === 1 ? "Khôi phục mật khẩu" : "Đặt mật khẩu mới"}
                        </h2>
                        <p className="text-gray-500 text-sm mt-2 text-center font-medium px-4">
                            {step === 1 
                                ? "Nhập số điện thoại đăng ký để nhận mã xác thực OTP." 
                                : "Mã đã được gửi! Vui lòng kiểm tra email của bạn."}
                        </p>
                    </div>

                    <form onSubmit={step === 1 ? handleSendOtp : handleResetPassword} className="space-y-5">
                        {step === 1 ? (
                            /* BƯỚC 1: NHẬP SỐ ĐIỆN THOẠI */
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 ml-1">Số điện thoại cá nhân</label>
                                <div className="relative group">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                    <input
                                        required
                                        type="tel"
                                        placeholder="0937xxxxxx"
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#C5A059]/20 transition-all"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    />
                                </div>
                            </div>
                        ) : (
                            /* BƯỚC 2: NHẬP OTP & PASSWORD MỚI */
                            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                {/* Ô Nhập OTP */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 ml-1">Mã xác thực OTP</label>
                                    <div className="relative group">
                                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                        <input
                                            required
                                            type="text"
                                            placeholder="Nhập 6 số"
                                            maxLength={6}
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#C5A059]/20 transition-all tracking-[0.5em] font-bold"
                                            value={formData.otp}
                                            onChange={(e) => setFormData({...formData, otp: e.target.value})}
                                        />
                                    </div>
                                </div>

                                {/* Ô Mật khẩu mới */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 ml-1">Mật khẩu mới</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                        <input
                                            required
                                            type={showPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#C5A059]/20 transition-all"
                                            value={formData.password}
                                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#C5A059] transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Ô Xác nhận mật khẩu */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 ml-1">Xác nhận mật khẩu mới</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                        <input
                                            required
                                            type={showConfirmPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#C5A059]/20 transition-all"
                                            value={formData.password_confirmation}
                                            onChange={(e) => setFormData({...formData, password_confirmation: e.target.value})}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#C5A059] transition-colors"
                                        >
                                            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <button 
                                        type="button" 
                                        onClick={handleResendOtp} 
                                        className="text-xs font-bold text-[#C5A059] hover:underline transition-all"
                                    >
                                        Chưa nhận được mã? Gửi lại
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Nút Submit */}
                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full bg-[#1A1A1A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 group mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    {step === 1 ? "Gửi mã xác thực" : "Xác nhận đổi mật khẩu"}
                                    <CheckCircle2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
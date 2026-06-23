"use client";

import React, { useState } from 'react';
import { Lock, ArrowRight, Building2, User, Phone, CheckCircle, RefreshCw, EyeOff, Eye, Loader2, Mail } from 'lucide-react';
import Link from 'next/link';
import toast from "react-hot-toast";
export default function RegisterPage() {
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [otp, setOtp] = useState("");
    const [emailVerify, setEmailVerify] = useState("");
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        password: '',
    });

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            // Thay URL này bằng endpoint Laravel thật của bạn (VD: http://127.0.0.1:8000/api/register)
            const response = await fetch('http://127.0.0.1:8000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (response.ok) {
                setIsSubmitted(true);
            }
            if (!response.ok) {
                // Lấy lỗi từ validation của Laravel nếu có
                const errorMessage = data.errors ? Object.values(data.errors).flat()[0] : data.message;
                throw new Error(errorMessage as string || "Có lỗi xảy ra khi đăng ký.");
            } else {
                toast.success("Đăng ký thành công 🎉");
            }
            setEmailVerify(formData.email);
            setIsSubmitted(true);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (isSubmitted) return <VerifyModal email={emailVerify} />;
    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans py-12">
            <div
                className="absolute inset-0 bg-cover bg-center z-0"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')" }}
            >
                <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[3px]"></div>
            </div>

            <div className="relative z-10 w-full max-w-[500px] px-6">
                <div className="bg-white/95 backdrop-blur-md rounded-[40px] shadow-2xl p-10 border border-white/20">

                    {/* Header */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-14 h-14 bg-[#C5A059] rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-amber-200/50">
                            <Building2 className="text-white w-7 h-7" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight text-center uppercase">Gia Nhập Thiên Hà Group</h2>
                        <p className="text-gray-500 text-[10px] mt-2 font-medium uppercase tracking-[0.2em] text-center">Đối tác kinh doanh chiến lược</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl text-center font-bold">
                            {error}
                        </div>
                    )}

                    <form className="space-y-4" onSubmit={handleRegister}>
                        {/* Họ tên */}
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 ml-1">Họ và tên</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                <input
                                    type="text"
                                    required
                                    placeholder="Nguyễn Văn A"
                                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all text-sm"
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 ml-1">Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059]" />
                                <input
                                    type="email"
                                    required
                                    placeholder="example@gmail.com"
                                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all text-sm"
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>
                        {/* Số điện thoại */}
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 ml-1">Số điện thoại</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                <input
                                    type="tel"
                                    required
                                    placeholder="0901 234 567"
                                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all text-sm"
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Mật khẩu */}
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 ml-1">Mật khẩu</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    placeholder="••••••••"
                                    className="w-full pl-11 pr-12 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all text-sm"
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#C5A059] transition-colors"
                                >
                                    {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#1A1A1A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#C5A059] active:scale-[0.98] transition-all shadow-xl shadow-gray-200 group mt-6 disabled:opacity-70"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    Đăng Ký Ngay
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-gray-500 font-medium">
                        Đã có tài khoản? {' '}
                        <Link href="/login" className="font-bold text-gray-900 hover:text-[#C5A059] transition-colors underline underline-offset-4">
                            Đăng nhập
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
function VerifyModal({ email }: { email: string }) {
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [timeLeft, setTimeLeft] = useState(300);

    // Hàm chuyển đổi giây thành định dạng MM:SS
    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Effect chạy bộ đếm ngược
    React.useEffect(() => {
        if (timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);
    const handleVerify = async () => {
        if (otp.length < 6) {
            toast.error("Vui lòng nhập đủ 6 số");
            return;
        }
        if (timeLeft <= 0) {
            toast.error("Mã xác nhận đã hết hạn. Vui lòng thử lại!");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch("http://127.0.0.1:8000/api/verify-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp })
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("Xác minh thành công 🎉");
                setTimeout(() => {
                    window.location.href = "/login";
                }, 1500);
            } else {
                toast.error(data.message || "Mã xác nhận không đúng");
            }
        } catch (error) {
            toast.error("Có lỗi xảy ra, vui lòng thử lại");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"></div>

            <div className="relative bg-white/95 backdrop-blur-xl rounded-[40px] shadow-2xl w-full max-w-[450px] p-10 border border-white/20 animate-in fade-in zoom-in duration-300">

                {/* Header */}
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
                        <Mail className="text-[#C5A059] w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 tracking-tight uppercase">Xác Thực Email</h2>
                    <p className="text-gray-500 text-[11px] mt-2 font-medium uppercase tracking-[0.15em] text-center">
                        Mã bảo mật đã được gửi đến
                    </p>
                    <span className="text-gray-900 font-bold text-sm mt-1">{email}</span>
                </div>

                <div className="space-y-6">
                    {/* Input OTP */}
                    <div className="relative">
                        <input
                            type="text"
                            maxLength={6}
                            value={otp}
                            disabled={timeLeft <= 0}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                            placeholder="· · · · · ·"
                            className={`w-full text-center text-3xl tracking-[0.8em] font-black py-5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] transition-all
                                ${timeLeft <= 0 ? 'opacity-50 cursor-not-allowed' : 'text-gray-800'}`}
                        />
                    </div>

                    {/* Bộ đếm ngược thời gian hết hạn */}
                    <div className="flex flex-col items-center gap-1">
                        <div className={`flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider ${timeLeft > 30 ? 'text-gray-400' : 'text-red-500 animate-pulse'}`}>
                            <RefreshCw className={`w-3 h-3 ${timeLeft > 0 ? 'animate-spin-slow' : ''}`} />
                            {timeLeft > 0 ? (
                                <span>Mã hết hạn sau: <span className="text-gray-900">{formatTime(timeLeft)}</span></span>
                            ) : (
                                <span className="text-red-600">Mã xác nhận đã hết hạn</span>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={handleVerify}
                            disabled={loading || otp.length < 6 || timeLeft <= 0}
                            className="w-full bg-[#1A1A1A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#C5A059] active:scale-[0.98] transition-all shadow-xl shadow-gray-200 disabled:opacity-50 disabled:bg-gray-400"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                "Xác Nhận Ngay"
                            )}
                        </button>

                        {/* Nút quay lại nếu mã hết hạn */}
                        {timeLeft <= 0 && (
                            <button
                                onClick={() => window.location.reload()}
                                className="text-[11px] font-bold text-[#C5A059] uppercase tracking-widest hover:underline transition-all"
                            >
                                Thử đăng ký lại
                            </button>
                        )}
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                    <p className="text-[10px] text-gray-400 uppercase tracking-tighter">
                        Hệ thống bảo mật Thiên Hà Group
                    </p>
                </div>
            </div>
        </div>
    );
}
"use client";
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Crown, ArrowRight, Star, Sparkles, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import Link from 'next/link';

export default function PaymentSuccessPage() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // Hiệu ứng pháo hoa màu Vàng & Trắng bạc
        const end = Date.now() + 3 * 1000;
        const colors = ['#D4AF37', '#F5E3B5', '#FFFFFF'];

        (function frame() {
            confetti({
                particleCount: 2,
                angle: 60,
                spread: 55,
                origin: { x: 0, y: 0.8 },
                colors: colors
            });
            confetti({
                particleCount: 2,
                angle: 120,
                spread: 55,
                origin: { x: 1, y: 0.8 },
                colors: colors
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }, []);

    if (!mounted) return null;

    return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6 overflow-hidden relative">
            {/* Hiệu ứng ánh sáng nền */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#D4AF37]/10 blur-[120px] rounded-full" />
            
            <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-lg w-full relative z-10"
            >
                {/* Main Card */}
                <div className="bg-[#0A0A0B] border border-[#D4AF37]/30 rounded-[40px] p-10 shadow-2xl shadow-[#D4AF37]/5 text-center relative overflow-hidden">
                    
                    {/* Pattern ẩn */}
                    <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />

                    {/* Icon thành công rực rỡ */}
                    <motion.div 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="relative inline-block mb-8"
                    >
                        <div className="w-24 h-24 bg-gradient-to-tr from-[#D4AF37] to-[#F5E3B5] rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(212,175,55,0.3)]">
                            <Check size={48} className="text-black" strokeWidth={3} />
                        </div>
                        <motion.div 
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute -inset-4 border border-dashed border-[#D4AF37]/30 rounded-full" 
                        />
                        <Sparkles className="absolute -top-2 -right-2 text-[#D4AF37] animate-pulse" />
                    </motion.div>

                    <motion.h1 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tighter"
                    >
                        NÂNG CẤP <span className="bg-gradient-to-r from-[#D4AF37] to-[#F5E3B5] bg-clip-text text-transparent">THÀNH CÔNG</span>
                    </motion.h1>

                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-gray-500 font-medium mb-10"
                    >
                        Chào mừng bạn gia nhập cộng đồng môi giới thượng lưu. Gói đặc quyền của bạn đã sẵn sàng sử dụng.
                    </motion.p>

                    {/* Bento Info Box */}
                    <div className="grid grid-cols-2 gap-4 mb-10 text-left">
                        
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                            <div className="flex items-center gap-2 text-[#D4AF37] mb-1">
                                <ShieldCheck size={14} />
                                <span className="text-[10px] font-bold uppercase tracking-widest">Trạng thái</span>
                            </div>
                            <p className="text-white font-bold text-sm">Đang kích hoạt</p>
                        </div>
                    </div>

                    {/* Nút hành động */}
                    <div className="space-y-4">
                        <Link href="/customer/properties" className="block">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full bg-gradient-to-r from-[#D4AF37] to-[#AA8939] text-black font-bold py-5 rounded-2xl uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 group shadow-xl shadow-[#D4AF37]/20"
                            >
                                Truy cập Sản Phẩm
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </motion.button>
                        </Link>
                        
                        <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">
                            Hệ thống sẽ tự động cập nhật sau vài giây
                        </p>
                    </div>
                </div>

                {/* Footer Decor */}
                <div className="mt-8 flex justify-center gap-6 opacity-40">
                    <Star size={16} className="text-[#D4AF37]" />
                    <Star size={16} className="text-[#D4AF37]" />
                    <Star size={16} className="text-[#D4AF37]" />
                </div>
            </motion.div>
        </div>
    );
}
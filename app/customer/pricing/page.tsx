"use client";

import React from 'react';
import { XCircle, ArrowLeft, RefreshCw, PhoneCall, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function PaymentFailed() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-[#FBFBFB] flex items-center justify-center px-6 font-sans">
            {/* Background Decor */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -right-[10%] w-[500px] h-[500px] bg-[#C5A059]/5 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-[10%] -left-[10%] w-[500px] h-[500px] bg-[#1A1A1A]/5 rounded-full blur-3xl"></div>
            </div>

            <div className="relative z-10 max-w-2xl w-full text-center">
                {/* Icon Section with Animation */}
                <div className="mb-8 relative inline-block">
                    <div className="absolute inset-0 animate-ping bg-red-100 rounded-full opacity-20"></div>
                    <div className="relative bg-white p-6 rounded-[40px] shadow-2xl border border-red-50/50">
                        <XCircle size={80} className="text-red-500 stroke-[1.5]" />
                    </div>
                </div>

                {/* Content */}
                <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
                    <h1 className="text-[#1A1A1A] text-xs font-bold uppercase tracking-[0.5em] mb-4 flex items-center justify-center gap-2">
                        <ShieldAlert size={14} className="text-[#C5A059]" /> Giao dịch tạm gián đoạn
                    </h1>
                    
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                        Nhịp Nghỉ Trên Hành Trình <br />
                        <span className="text-[#C5A059] italic font-serif">Sở Hữu Thịnh Vượng</span>
                    </h2>

                    <p className="text-gray-500 text-lg mb-10 max-w-lg mx-auto leading-relaxed">
                        Kết nối với cổng thanh toán MoMo hiện chưa hoàn tất. Tài sản của bạn vẫn đang được chúng tôi ưu tiên giữ chỗ trong ít phút tới.
                    </p>

                    {/* Transaction Details Box */}
                    <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-xl shadow-gray-200/50 mb-10 text-left relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <RefreshCw size={100} />
                        </div>
                        
                        <div className="flex flex-col gap-4">
                            <div className="flex justify-between border-b border-gray-50 pb-4">
                                <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Trạng thái</span>
                                <span className="text-red-500 font-bold uppercase text-[10px] bg-red-50 px-3 py-1 rounded-full">Chưa thanh toán</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Lý do phổ biến</span>
                                <span className="text-gray-700 font-medium text-sm italic">Số dư không đủ hoặc hết thời gian chờ</span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link href="/customer/services" className="w-full sm:w-auto bg-white border border-gray-200 hover:border-[#C5A059] text-gray-900 px-10 py-5 rounded-2xl font-bold text-xs uppercase tracking-[0.2em] transition-all duration-500 flex items-center justify-center gap-3 active:scale-95">
                            <ArrowLeft size={18} /> Quay lại
                        </Link>
                    </div>

                    {/* Support Contact */}
                    <div className="mt-12 pt-8 border-t border-gray-100">
                        <p className="text-gray-400 text-sm mb-4 font-medium italic">
                            Bạn cần hỗ trợ ưu tiên để không bỏ lỡ cơ hội đầu tư?
                        </p>
                        <a href="tel:1900xxxx" className="inline-flex items-center gap-2 text-[#C5A059] font-bold text-sm uppercase tracking-widest hover:underline decoration-2 underline-offset-8">
                            <PhoneCall size={16} /> Hotline Concierge: 1900 88 99 88
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
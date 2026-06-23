"use client";

import React, { useState, useEffect } from 'react';
import { Search, MapPin, Home, Star, ArrowRight, PlayCircle, ShieldCheck, Globe } from 'lucide-react';
import { useSearchParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function HomePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");

  useEffect(() => {
    const error = searchParams.get("error");
    if (error === "no_permission") toast.error("Bạn không có quyền truy cập!");
    if (error === "login_required") toast.error("Vui lòng đăng nhập trước!");
  }, [searchParams]);

  // Cấu hình hiệu ứng xuất hiện chung
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.25, 1, 0.5, 1] }
    }
  };

  return (
    <div className="relative w-full overflow-hidden font-sans selection:bg-[#C5A059] selection:text-white bg-white">

      {/* 1. HERO SECTION */}
      <section className="relative h-screen min-h-[750px] flex items-center justify-center">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1920&q=80"
            alt="Luxury Villa"
            className="w-full h-full object-cover scale-110 animate-[kenburns_20s_ease_infinite]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60 shadow-inner"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2 }}
          >
            <span className="inline-flex items-center gap-2 px-5 py-2 mb-8 border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-[0.4em] bg-white/5 backdrop-blur-md text-[#C5A059]">
              <ShieldCheck size={14} /> Tinh hoa bất động sản
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter mb-8 leading-[1.05]">
              Nâng Tầm <span className="text-[#C5A059] italic font-serif">Vị Thế</span> <br />
              Kiến Tạo <span className="underline decoration-[#C5A059]/40 underline-offset-4">Gia Tộc</span>
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="bg-white/95 backdrop-blur-xl p-2 md:p-3 rounded-2xl md:rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.3)] max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-2 group border border-white"
          >
            <div className="flex-1 flex items-center gap-4 px-6 py-4 w-full">
              <MapPin className="text-[#C5A059]" size={22} />
              <input
                type="text"
                placeholder="Khu vực bạn quan tâm?"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-transparent border-none outline-none text-gray-900 font-bold w-full text-sm md:text-base"
              />
            </div>
            <button
              onClick={() => router.push(`/customer/properties?location=${location}&type=${type}`)}
              className="w-full md:w-auto bg-[#1A1A1A] hover:bg-[#C5A059] text-white px-12 py-5 rounded-xl md:rounded-[32px] font-bold uppercase tracking-widest text-xs transition-all duration-500 shadow-xl flex items-center justify-center gap-2"
            >
              <Search size={18} /> Tìm kiếm
            </button>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURED PROJECTS SECTION - Chạy khi cuộn tới */}
      <section className="py-32 bg-[#FBFBFB] px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.3 }} // Lướt tới (hiện 30%) mới chạy
            variants={fadeInUp}
            className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8"
          >
            <div className="max-w-2xl">
              <h2 className="text-[#C5A059] text-xs font-bold uppercase tracking-[0.5em] mb-4">Exclusive Collection</h2>
              <h3 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
                Dự án độc bản <span className="text-[#C5A059]">vượt thời gian</span>
              </h3>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Card chính - Hiện ra từ bên trái */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 1 }}
              className="lg:col-span-8 group relative rounded-[48px] overflow-hidden shadow-2xl h-[650px] cursor-pointer"
            >
              <img src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]" alt="Project" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
              <div className="absolute bottom-12 left-12 right-12 text-white">
                <h4 className="text-4xl md:text-5xl font-bold mb-4">The Golden Riverfront</h4>
                <button className="bg-[#C5A059] px-8 py-4 rounded-full font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                  <PlayCircle size={18} /> Virtual Tour 3D
                </button>
              </div>
            </motion.div>

            {/* Card phụ - Hiện ra từ bên phải */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 1 }}
              className="lg:col-span-4"
            >
              <div className="bg-[#1A1A1A] rounded-[48px] p-12 text-white h-full border border-white/5 relative overflow-hidden group">
                <Globe className="absolute -right-10 -top-10 text-white/5 w-64 h-64 group-hover:rotate-45 transition-transform duration-1000" />
                <h4 className="text-2xl font-bold mb-6 relative z-10">Tại sao chọn <span className="text-[#C5A059]">Thiên Hà?</span></h4>
                <div className="space-y-8 relative z-10">
                  <div>
                    <p className="text-4xl font-bold text-[#C5A059]">12,000+</p>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mt-2">Giao dịch thành công</p>
                  </div>
                  <div className="w-full h-[1px] bg-white/10"></div>
                  <div>
                    <p className="text-4xl font-bold text-[#C5A059]">$4.5B+</p>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mt-2">Tài sản quản lý</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. CLIENT BENEFITS SECTION - Từng thẻ nảy lên khi cuộn tới */}
      <section className="py-32 bg-white px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.5 }}
            variants={fadeInUp}
            className="text-center mb-24"
          >
            <h2 className="text-[#C5A059] text-xs font-bold uppercase tracking-[0.5em] mb-4">Đặc quyền thượng lưu</h2>
            <h3 className="text-4xl md:text-5xl font-bold text-gray-900">Giá trị khác biệt tại <span className="font-serif italic">Thiên Hà Group</span></h3>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: ShieldCheck, title: "Pháp lý minh bạch", desc: "Mọi tài sản đều được thẩm định nghiêm ngặt, an toàn tuyệt đối." },
              { icon: Star, title: "Trải nghiệm cá nhân", desc: "Tư vấn 1-1, tìm ra viên kim cương phù hợp nhất với vị thế của bạn.", offset: true },
              { icon: Globe, title: "Mạng lưới độc quyền", desc: "Quyền truy cập vào danh mục bất động sản Off-market giới hạn." }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 100 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{
                  duration: 0.8,
                  delay: idx * 0.2, // Hiệu ứng đuổi nhau (Stagger)
                  ease: "easeOut"
                }}
                className={`group p-8 bg-white border border-gray-100 rounded-3xl hover:border-[#C5A059]/30 transition-all duration-500 hover:shadow-2xl ${item.offset ? 'md:-translate-y-8' : ''}`}
              >
                <div className="w-16 h-16 bg-[#F9F6F0] rounded-2xl flex items-center justify-center mb-8 group-hover:bg-[#C5A059] transition-colors">
                  <item.icon className="text-[#C5A059] group-hover:text-white transition-colors" size={32} />
                </div>
                <h4 className="text-xl font-bold mb-4 text-gray-900 uppercase">{item.title}</h4>
                <p className="text-gray-500 text-sm font-medium">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      {/* 3. NÂNG CẤP: NETWORK BENEFITS SECTION */}
      <section className="py-32 bg-white px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.3 }}
            variants={fadeInUp}
            className="text-center mb-24"
          >
            <h2 className="text-[#C5A059] text-xs font-bold uppercase tracking-[0.5em] mb-4">Hệ sinh thái kết nối</h2>
            <h3 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Tại sao <span className="font-bold italic">Môi giới & Nhà đầu tư</span> chọn chúng tôi?
            </h3>
            <p className="text-gray-500 max-w-2xl mx-auto font-medium">
              Thiên Hà Group cung cấp nền tảng công nghệ tối ưu, xóa bỏ rào cản thông tin và kết nối trực tiếp các chuyên gia bất động sản hàng đầu.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: ShieldCheck,
                title: "Nguồn hàng sơ cấp",
                desc: "Tiếp cận kho dự án độc quyền trực tiếp từ chủ đầu tư với chính sách chiết khấu ưu tiên."
              },
              {
                icon: Globe,
                title: "Mạng lưới Listing",
                desc: "Hệ thống cộng tác viên rộng khắp, hỗ trợ đẩy hàng và tìm kiếm sản phẩm nhanh chóng trong 24h."
              },
              {
                icon: Star,
                title: "Thẩm định độc lập",
                desc: "Đội ngũ pháp lý riêng biệt kiểm tra mọi dự án, đảm bảo an toàn tuyệt đối trước khi niêm yết."
              },
              {
                icon: PlayCircle,
                title: "Công nghệ Real-tour",
                desc: "Tích hợp VR 360 và Video Drone giúp môi giới tư vấn khách hàng từ xa một cách chân thực nhất."
              },
              {
                icon: Home,
                title: "Quản lý giỏ hàng",
                desc: "Dashboard thông minh giúp theo dõi trạng thái căn, booking và quản lý khách hàng Real-time."
              },
              {
                icon: Search,
                title: "Match-making AI",
                desc: "Tự động gợi ý sản phẩm phù hợp với khẩu vị đầu tư của khách hàng dựa trên dữ liệu phân tích."
              }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.1 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.1,
                  ease: "easeOut"
                }}
                className="group p-10 bg-[#FBFBFB] border border-gray-100 rounded-[32px] hover:bg-white hover:border-[#C5A059]/30 transition-all duration-500 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)]"
              >
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:bg-[#C5A059] transition-all duration-500 group-hover:rotate-[10deg]">
                  <item.icon className="text-[#C5A059] group-hover:text-white transition-colors" size={28} />
                </div>
                <h4 className="text-lg font-bold mb-4 text-gray-900 group-hover:text-[#C5A059] transition-colors">{item.title}</h4>
                <p className="text-gray-500 text-sm leading-relaxed font-medium">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Call to Action cho Môi giới */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false }}
            className="mt-20 p-12 bg-[#1A1A1A] rounded-[40px] text-center relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C5A059] opacity-10 blur-[100px]"></div>
            <h4 className="text-white text-2xl md:text-3xl font-bold mb-6 relative z-10">Bạn là môi giới chuyên nghiệp?</h4>
            <p className="text-white/60 mb-10 max-w-xl mx-auto relative z-10 text-sm md:text-base">
              Gia nhập mạng lưới 5000+ đối tác của Thiên Hà Group để nhận bảng hàng mới nhất và mức hoa hồng hấp dẫn nhất thị trường.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center relative z-10">
              <button className="bg-[#C5A059] text-white px-10 py-5 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300">
                Đăng ký đối tác
              </button>
              <button className="border border-white/20 text-white px-10 py-5 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all duration-300">
                Tìm hiểu chính sách
              </button>
            </div>
          </motion.div>
        </div>
      </section>
      <style jsx global>{`
        @keyframes kenburns {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
// components/Footer.tsx
import { Building2, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-gray-300 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-1">
          <div className="flex items-center gap-2 mb-4 text-white">
            <Building2 className="w-6 h-6 text-[#C5A059]" />
            <span className="text-xl font-bold tracking-tight">THIÊN HÀ GROUP</span>
          </div>
          <p className="text-sm leading-relaxed">
            Nâng tầm trải nghiệm bất động sản thượng lưu với những giải pháp quản lý thông minh nhất.
          </p>
        </div>
        
        <div>
          <h4 className="text-white font-bold mb-4">Khám phá</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-[#C5A059] transition">Dự án mới</a></li>
            <li><a href="#" className="hover:text-[#C5A059] transition">Tin tức thị trường</a></li>
            <li><a href="#" className="hover:text-[#C5A059] transition">Chính sách đại lý</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-4">Hỗ trợ</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-[#C5A059] transition">Trung tâm trợ giúp</a></li>
            <li><a href="#" className="hover:text-[#C5A059] transition">Điều khoản dịch vụ</a></li>
            <li><a href="#" className="hover:text-[#C5A059] transition">Bảo mật</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-4">Liên hệ</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#C5A059]" /> 1900 1234</li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#C5A059]" /> contact@luxestate.vn</li>
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#C5A059]" /> 1 Hoa Lài, Phường 7, Phú Nhuận</li>
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#C5A059]" /> 14 Đường Số 15, Khu đô Thị Vạn Phúc, Thủ Đức</li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-slate-800 text-center text-xs">
        © 2026 LuxEstate Premium. All rights reserved.
      </div>
    </footer>
  );
}
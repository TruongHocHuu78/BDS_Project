"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Home, Users, BarChart3, Building2, CreditCard, Circle, Mail, Phone, MessageCircle, Handshake } from "lucide-react";
import { useState } from "react";

const MENU_ITEMS = [
  { icon: <LayoutDashboard size={20} />, label: "Tổng quan", href: "/admin/dashboard" },
  { icon: <Home size={20} />, label: "Tài sản của tôi", href: "/admin/dashboard/properties" },
  { icon: <Users size={20} />, label: "Khách hàng", href: "/admin/dashboard/users" },
  { icon: <BarChart3 size={20} />, label: "Bài viết", href: "/admin/dashboard/posts" },
  { icon: <Building2 size={20} />, label: "Gói dịch vụ", href: "/admin/dashboard/plans" },
  { icon: <CreditCard size={20} />, label: "Giao dịch", href: "/admin/dashboard/transactions" },
  { icon: <Handshake size={20} />, label: "Hợp tác", href: "/admin/dashboard/collaborations" },
  { icon: <Mail size={20} />, label: "Tư vấn", href: "/admin/dashboard/leads" },
  { icon: <Phone size={20} />, label: "Liên hệ", href: "/admin/dashboard/contacts" },
  { icon: <MessageCircle size={20} />, label: "Chat", href: "/admin/dashboard/chat" },
];

export default function Sidebar() {
  const pathname = usePathname();
const [searchTerm, setSearchTerm] = useState("");
  return (
    <aside className="w-72 bg-white border-r border-gray-200 hidden lg:flex flex-col shrink-0">
      

      <nav className="flex-1 px-4 space-y-1">
        {MENU_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold text-sm transition-all ${isActive
                  ? "bg-[#C5A059] text-white shadow-lg shadow-amber-200"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
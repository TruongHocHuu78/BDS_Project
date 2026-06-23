"use client";

import React from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { useEffect, useState } from "react";

export default function DashboardHeader() {
  const [name, setName] = useState("");
  useEffect(() => {

    const fetchUser = async () => {
      const token = localStorage.getItem("token");

      const res = await fetch("http://127.0.0.1:8000/api/me", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();
      setName(data.name);
    };

    fetchUser();

  }, []);
  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-30">
      {/* Search Bar */}
      <div className="relative w-full max-w-md group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#C5A059] transition-colors" />
        <input
          type="text"
          placeholder="Tìm mã dự án, tên chủ nhà hoặc vị trí..."
          className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-transparent rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059] outline-none transition-all"
        />
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-5">
        {/* Notifications */}
        <button className="relative p-2.5 bg-gray-50 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-[#C5A059] transition-all">
          <Bell size={20} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-5 border-l border-gray-100 cursor-pointer group">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-900 group-hover:text-[#C5A059] transition-colors">{name}</p>
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Premium Agent</p>
          </div>

          <div className="relative">
            <div className="w-11 h-11 rounded-xl bg-[#C5A059] border-2 border-white shadow-sm flex items-center justify-center text-white font-bold">
              {name}
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
          </div>

          <ChevronDown size={16} className="text-gray-400 group-hover:text-gray-600 transition-transform group-hover:rotate-180" />
        </div>
      </div>
    </header>
  );
}
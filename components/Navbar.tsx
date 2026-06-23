"use client";

import Link from 'next/link';
import { User, Building2, ChevronLeft, Share2, Heart } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

export default function Navbar() {
    const router = useRouter();

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-[1400px] mx-auto px-6 h-15 flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-2 font-bold text-sm hover:text-[#C5A059] transition">
            <ChevronLeft size={20} /> QUAY LẠI
          </button>
          
        </div>
      </nav>
  );
}
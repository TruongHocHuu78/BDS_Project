// Trong file Header.tsx hoặc nơi chứa thanh Search
"use client";
import { Search, X } from "lucide-react";

export default function SearchBar({ searchTerm, setSearchTerm }: any) {
  return (
    <div className="relative w-full max-w-md group">
      <Search 
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#C5A059] transition-colors" 
        size={18} 
      />
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Tìm kiếm tài sản, địa điểm..."
        className="w-full pl-12 pr-10 py-3 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-[#C5A059]/30 focus:ring-4 focus:ring-[#C5A059]/5 transition-all font-medium text-sm"
      />
      {searchTerm && (
        <button 
          onClick={() => setSearchTerm("")}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
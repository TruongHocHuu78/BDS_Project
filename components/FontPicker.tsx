// components/FontPicker.tsx
"use client";
import { useFont } from '@/context/FontContext';
import { Type } from 'lucide-react';

const fonts = [
  { name: 'Hiện đại (Inter)', value: 'Inter' },
  { name: 'Cổ điển (Playfair Display)', value: '"Playfair Display"' },
  { name: 'Sang trọng (Montserrat)', value: 'Montserrat' },
  { name: 'Tối giản (Roboto)', value: 'Roboto' },
];

export default function FontPicker() {
  const { font, setFont } = useFont();

  return (
    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-3 text-gray-900 font-bold">
        <Type size={18} />
        <span>Cài đặt Phông chữ</span>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {fonts.map((f) => (
          <button
            key={f.value}
            onClick={() => setFont(f.value)}
            className={`text-left px-4 py-2 rounded-xl text-sm transition-all ${
              font === f.value 
              ? 'bg-[#C5A059] text-white font-bold' 
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
            style={{ fontFamily: f.value }}
          >
            {f.name}
          </button>
        ))}
      </div>
    </div>
  );
}
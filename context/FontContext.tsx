// context/FontContext.tsx
"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';

const FontContext = createContext({
  font: 'Inter',
  setFont: (font: string) => {},
});

export const FontProvider = ({ children }: { children: React.ReactNode }) => {
  const [font, setFont] = useState('Inter');

  // Load font từ localStorage khi khởi tạo
  useEffect(() => {
    const savedFont = localStorage.getItem('app-font');
    if (savedFont) setFont(savedFont);
  }, []);

  // Cập nhật phông chữ vào thẻ html hoặc body
  useEffect(() => {
    document.documentElement.style.setProperty('--font-family-base', font);
    localStorage.setItem('app-font', font);
  }, [font]);

  return (
    <FontContext.Provider value={{ font, setFont }}>
      <div style={{ fontFamily: `var(--font-family-base), sans-serif` }}>
        {children}
      </div>
    </FontContext.Provider>
  );
};

export const useFont = () => useContext(FontContext);
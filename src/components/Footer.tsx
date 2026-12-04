import React from 'react';
import { BrandLeafIcon } from './LeafDivider';

export function Footer() {
  return (
    <footer className="bg-[#C2DBA9] border-t border-[#8DB67B]/60 py-12">
      <div className="max-w-6xl mx-auto px-6 md:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#235224]">
            <BrandLeafIcon className="w-4 h-4 text-[#3A7936]" />
            <span className="font-editorial font-bold text-[18px]">GreenIndia</span>
          </div>
          <p className="text-[12.5px] text-[#355233] mt-2">
            Growing greener cities, one drive at a time.
          </p>
        </div>
        <p className="text-[12.5px] text-[#355233]">
          © 2026 GreenIndia. Made with soil, sunscreen and a lot of volunteers.
        </p>
      </div>
    </footer>
  );
}

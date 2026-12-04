import React from 'react';
import type { PageKey } from '../data/greenIndiaData';
import { useAuth } from '../context/AuthContext';
import { BrandLeafIcon } from './LeafDivider';

interface NavbarProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  onJoinDrive: () => void;
  onOpenAccount: () => void;
}

const NAV_ITEMS: Array<{ key: PageKey; label: string }> = [
  { key: 'home', label: 'HOME' },
  { key: 'about', label: 'ABOUT' },
  { key: 'programs', label: 'PROGRAMS' },
  { key: 'planet', label: 'OUR PLANET' },
  { key: 'donate', label: 'DONATE' },
];

export function Navbar({
  activePage,
  onNavigate,
  onJoinDrive,
  onOpenAccount,
}: NavbarProps) {
  const { user, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-[#E6F1D8]/92 backdrop-blur-md border-b border-[#8DB67B]/50">
      <div className="max-w-6xl mx-auto px-6 md:px-10 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-[#235224] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandLeafIcon className="w-4 h-4 text-[#3A7936]" />
          <span className="font-editorial font-bold text-[20px] tracking-tight">
            GreenIndia
          </span>
        </button>

        {/* Zone 2: Clean Single-line Nav Links */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`text-[11.5px] font-semibold tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                  isActive
                    ? 'text-[#235224] border-[#387634]'
                    : 'text-[#31582F] border-transparent hover:text-[#235224] hover:border-[#8DB67B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`text-[11.5px] font-semibold tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                activePage === 'admin'
                  ? 'text-[#235224] border-[#387634]'
                  : 'text-[#31582F] border-transparent hover:text-[#235224] hover:border-[#8DB67B]'
              }`}
            >
              ADMIN
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAccount}
            className="text-[11.5px] font-semibold tracking-[0.14em] uppercase text-[#31582F] hover:text-[#235224] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#8DB67B]"
          >
            {user ? 'MY PASS' : 'SIGN IN'}
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAccount}
            className="md:hidden text-[11px] font-semibold tracking-[0.12em] uppercase text-[#235224] whitespace-nowrap cursor-pointer"
          >
            {user ? 'PASS' : 'SIGN IN'}
          </button>
          <button
            type="button"
            onClick={onJoinDrive}
            className="bg-[#387634] hover:bg-[#2C6128] text-white text-[11.5px] font-semibold tracking-[0.14em] uppercase px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            JOIN A DRIVE
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav className="md:hidden border-t border-[#CFE0BC]/70 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto bg-[#E6F1D8]/95">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={`text-[10.5px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap shrink-0 px-1.5 py-1 border-b-2 ${
                isActive
                  ? 'text-[#235224] border-[#387634]'
                  : 'text-[#3B6239] border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        {isAdmin && (
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`text-[10.5px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap shrink-0 px-1.5 py-1 border-b-2 ${
              activePage === 'admin'
                ? 'text-[#235224] border-[#387634]'
                : 'text-[#3B6239] border-transparent'
            }`}
          >
            ADMIN
          </button>
        )}
      </nav>
    </header>
  );
}

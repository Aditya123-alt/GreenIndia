import React, { useState } from 'react';
import { PLANET_FACTS } from '../data/greenIndiaData';
import { LeafBulletIcon, LeafDivider } from './LeafDivider';
import { PlanetGlobe } from './PlanetGlobe';

export function PlanetView() {
  const [withGreenery, setWithGreenery] = useState(true);

  return (
    <section className="bg-[#F7FAEE] py-16 md:py-24 min-h-[78vh] flex items-center">
      <div className="max-w-6xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center w-full">
        {/* Left Transparent Floating 3D Globe (No Box!) */}
        <div className="lg:col-span-6">
          <PlanetGlobe withGreenery={withGreenery} />
        </div>

        {/* Right Editorial & Controls */}
        <div className="lg:col-span-6">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            OUR PLANET
          </p>
          <h1 className="font-editorial text-4xl md:text-[42px] leading-[1.12] font-bold text-[#235224] mt-2 text-balance">
            A world with trees is a world that breathes.
          </h1>
          <LeafDivider />
          <p className="text-[#41573E] text-[15.5px] leading-[1.7] mt-3 max-w-lg">
            Drag the globe to turn it. Then switch the greenery off to see what we stand
            to lose.
          </p>

          {/* Toggle Buttons */}
          <div className="mt-7 flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() => setWithGreenery(true)}
              className={`text-[11.5px] font-bold tracking-[0.14em] uppercase px-5 py-3 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                withGreenery
                  ? 'bg-[#387634] border-[#387634] text-white shadow-sm'
                  : 'bg-white/70 border-[#387634]/50 text-[#235224] hover:bg-[#E6F1D8]'
              }`}
            >
              WITH GREENERY
            </button>
            <button
              type="button"
              onClick={() => setWithGreenery(false)}
              className={`text-[11.5px] font-bold tracking-[0.14em] uppercase px-5 py-3 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                !withGreenery
                  ? 'bg-[#8E4B23] border-[#8E4B23] text-white shadow-sm'
                  : 'bg-white/70 border-[#387634]/50 text-[#235224] hover:bg-[#E6F1D8]'
              }`}
            >
              WITHOUT GREENERY
            </button>
          </div>

          {!withGreenery && (
            <p className="mt-4 text-xs text-[#8E3219] bg-[#FDF3EE] border border-[#E5B8A5] rounded-xl px-4 py-3 max-w-lg">
              Without canopy cover, cities heat up by 3–5°C, topsoil erodes during monsoons,
              and coastal shores lose their natural storm barrier.
            </p>
          )}

          {/* 4 Leaf Bullet Facts */}
          <ul className="mt-8 space-y-4">
            {PLANET_FACTS.map((fact) => (
              <li key={fact} className="flex items-start gap-3 text-[15px] text-[#354E33]">
                <LeafBulletIcon className="w-4 h-4 mt-1 shrink-0" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

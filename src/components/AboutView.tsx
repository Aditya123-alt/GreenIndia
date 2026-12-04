import React from 'react';
import { IMAGES } from '../data/greenIndiaData';
import { LeafDivider } from './LeafDivider';
import { BeachCleanupIllustration } from './TreeIllustrations';

export function AboutView() {
  return (
    <div className="bg-[#F7FAEE] py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        {/* About Us Intro */}
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            ABOUT US
          </p>
          <h1 className="font-editorial text-4xl md:text-[44px] leading-[1.12] font-bold text-[#235224] mt-2 text-balance">
            Rooted in neighbourhoods, not boardrooms.
          </h1>
          <LeafDivider />
          <p className="text-[#41573E] text-[15.5px] leading-[1.75] mt-4">
            GreenIndia is a volunteer-powered non-profit. We believe a healthier city begins
            with people who show up, so every drive is open to anyone, with no experience
            needed. We stay long after the photo is taken, caring for each sapling and
            counting every kilo we collect.
          </p>
        </div>

        {/* Two Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          <article className="soft-card soft-card-hover overflow-hidden">
            <div className="aspect-[16/10] overflow-hidden border-b border-[#8DB67B]/35">
              <img
                src={IMAGES.communityPark}
                alt="Volunteers planting native trees in a neighbourhood plot"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
            </div>
            <div className="p-7">
              <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
                URBAN TREE PLANTATION
              </p>
              <h2 className="font-editorial text-2xl font-bold text-[#235224] mt-1.5">
                Shade for every street
              </h2>
              <p className="text-[14.5px] text-[#4C6049] leading-[1.7] mt-2.5">
                We turn bare plots, roadsides and school grounds into native-species canopies,
                and we look after each sapling for three years, because a tree is only planted
                once it survives.
              </p>
            </div>
          </article>

          <article className="soft-card soft-card-hover overflow-hidden">
            <div className="aspect-[16/10] overflow-hidden border-b border-[#8DB67B]/35">
              {IMAGES.shorelineBeach ? (
                <img
                  src={IMAGES.shorelineBeach}
                  alt="Volunteers cleaning plastic waste along the coastline"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_20%] block"
                />
              ) : (
                <BeachCleanupIllustration />
              )}
            </div>
            <div className="p-7">
              <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
                BEACH CLEAN-UPS
              </p>
              <h2 className="font-editorial text-2xl font-bold text-[#235224] mt-1.5">
                Cleaner shores, shared data
              </h2>
              <p className="text-[14.5px] text-[#4C6049] leading-[1.7] mt-2.5">
                Every weekend, volunteers clear plastic from the shoreline. We sort and weigh
                what we find, so local authorities get real numbers and the fix goes beyond
                the sand.
              </p>
            </div>
          </article>
        </div>

        {/* In The Field Bento Gallery */}
        <div className="mt-24">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            IN THE FIELD
          </p>
          <h2 className="font-editorial text-3xl md:text-[38px] leading-[1.15] font-bold text-[#235224] mt-2">
            Life on a drive.
          </h2>
          <LeafDivider />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-10">
            <div className="md:col-span-6 overflow-hidden rounded-2xl border border-[#D4E2C4]/80 shadow-[0_14px_30px_-14px_rgba(35,82,36,0.14)] min-h-[340px]">
              <img
                src={IMAGES.fieldMass}
                alt="Mass community plantation drive across grassy plains"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block hover:scale-[1.02] transition-transform duration-300"
              />
            </div>

            <div className="md:col-span-3 flex flex-col gap-5">
              <div className="overflow-hidden rounded-2xl border border-[#D4E2C4]/80 shadow-[0_14px_30px_-14px_rgba(35,82,36,0.14)] flex-1 min-h-[160px]">
                <img
                  src={IMAGES.womenCare}
                  alt="Community members caring for an established tree"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#D4E2C4]/80 shadow-[0_14px_30px_-14px_rgba(35,82,36,0.14)] flex-1 min-h-[160px]">
                <img
                  src={IMAGES.whiteShirts}
                  alt="Volunteers planting a sapling together"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
            </div>

            <div className="md:col-span-3 overflow-hidden rounded-2xl border border-[#D4E2C4]/80 shadow-[0_14px_30px_-14px_rgba(35,82,36,0.14)] min-h-[340px]">
              <img
                src={IMAGES.spadesDigging}
                alt="Volunteers smiling with digging tools on soil"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

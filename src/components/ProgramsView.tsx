import React from 'react';
import { LocateFixed } from 'lucide-react';
import { MAJOR_INDIAN_CITIES, useLocationContext } from '../context/LocationContext';
import {
  type DriveItem,
  HOW_WE_WORK,
  IMAGES,
  NATIVE_TREES,
  PROGRAMS,
} from '../data/greenIndiaData';
import { LeafDivider } from './LeafDivider';
import { BeachCleanupIllustration, TreeIllustration } from './TreeIllustrations';

interface ProgramsViewProps {
  drives: DriveItem[];
  onReserveDrive: (driveId?: number) => void;
}

export function ProgramsView({ drives, onReserveDrive }: ProgramsViewProps) {
  const {
    permissionStatus,
    userCoords,
    selectedCity,
    setSelectedCity,
    requestLocation,
    nearestCityName,
  } = useLocationContext();

  const getNearestProgramDrive = (kicker: string, fallbackSlug: string) => {
    const byProgram = drives.filter((d) => d.programType === kicker);
    return byProgram[0] ?? drives.find((d) => d.slug === fallbackSlug) ?? drives[0];
  };

  return (
    <div>
      {/* Our Programs */}
      <section className="bg-[#E6F1D8] py-16 md:py-24 border-b border-[#D2E2BE]/70">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
                OUR PROGRAMS
              </p>
              <h1 className="font-editorial text-4xl md:text-[42px] leading-[1.15] font-bold text-[#235224] mt-2">
                Three ways to grow something good.
              </h1>
              <LeafDivider />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={requestLocation}
                disabled={permissionStatus === 'requesting'}
                className={`inline-flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  selectedCity === 'nearby' && userCoords
                    ? 'bg-[#387634] text-white shadow-sm'
                    : 'bg-white border border-[#BFD5AE] text-[#235224] hover:bg-[#F7FAEE]'
                }`}
              >
                <LocateFixed className="w-4 h-4" />
                {permissionStatus === 'requesting'
                  ? 'Detecting...'
                  : userCoords
                    ? `Nearby${nearestCityName ? ` · ${nearestCityName}` : ''}`
                    : 'Find near me'}
              </button>

              <select
                aria-label="Choose Indian city for programs"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-white border border-[#BFD5AE] text-[#235224] text-xs font-semibold px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-[#387634] cursor-pointer"
              >
                <option value="all">All 15 Indian Cities</option>
                {userCoords && <option value="nearby">Nearest to me</option>}
                {MAJOR_INDIAN_CITIES.map((hub) => (
                  <option key={hub.city} value={hub.city}>
                    {hub.city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-10">
            {PROGRAMS.map((prog, index) => {
              const matchedDrive = getNearestProgramDrive(prog.kicker, prog.driveSlug);
              const programCities = drives
                .filter((d) => d.programType === prog.kicker)
                .map((d) => d.city)
                .slice(0, 5);

              return (
                <article
                  key={prog.kicker}
                  className="soft-card soft-card-hover overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden border-b border-[#8DB67B]/35">
                      {index === 0 && (
                        <img
                          src={IMAGES.communityPark}
                          alt="Urban Canopy community plantation"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      )}
                      {index === 1 &&
                        (IMAGES.shorelineBeach ? (
                          <img
                            src={IMAGES.shorelineBeach}
                            alt="Shoreline Guardians weekend beach clean-up"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-[center_20%] block"
                          />
                        ) : (
                          <BeachCleanupIllustration />
                        ))}
                      {index === 2 && (
                        <img
                          src={IMAGES.schoolEco}
                          alt="Green Schools eco-club plantation"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      )}
                    </div>
                    <div className="p-7">
                      <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
                        {prog.kicker}
                      </p>
                      <h2 className="font-editorial text-2xl font-bold text-[#235224] mt-1.5">
                        {prog.title}
                      </h2>
                      <p className="text-[14px] text-[#4C6049] leading-[1.7] mt-2.5">
                        {prog.description}
                      </p>

                      {matchedDrive && (
                        <div className="mt-4 pt-3.5 border-t border-[#E6F1D8] text-xs text-[#3A7434]">
                          <p className="font-semibold">
                            Nearest drive: {matchedDrive.city} ({matchedDrive.dayNum}{' '}
                            {matchedDrive.monthLabel}
                            {typeof matchedDrive.distanceKm === 'number' &&
                            matchedDrive.distanceKm > 0
                              ? ` · ${matchedDrive.distanceKm.toLocaleString('en-IN')} km`
                              : ''}
                            )
                          </p>
                          {programCities.length > 0 && (
                            <p className="text-[#5A7057] mt-1">
                              Active in {programCities.join(' · ')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-7 pb-7">
                    <button
                      type="button"
                      onClick={() => onReserveDrive(matchedDrive?.id)}
                      className="font-editorial font-bold text-[14.5px] text-[#235224] border-b-2 border-[#D99B26] pb-0.5 hover:text-[#387634] transition-colors cursor-pointer"
                    >
                      Volunteer{matchedDrive ? ` in ${matchedDrive.city}` : ' for this'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Know Your Trees */}
      <section className="bg-[#F7FAEE] py-20 md:py-24 border-b border-[#DCE7CE]/70">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            KNOW YOUR TREES
          </p>
          <h2 className="font-editorial text-3xl md:text-[38px] leading-[1.15] font-bold text-[#235224] mt-2">
            Meet the species behind the canopy.
          </h2>
          <LeafDivider />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-10">
            {NATIVE_TREES.map((tree) => (
              <article
                key={tree.id}
                className="soft-card soft-card-hover overflow-hidden"
              >
                <div className="aspect-[240/165] overflow-hidden">
                  <TreeIllustration id={tree.id} />
                </div>
                <div className="p-6">
                  <h3 className="font-editorial text-lg font-bold text-[#235224]">
                    {tree.name}
                  </h3>
                  <p className="text-xs italic text-[#5B6F58] mt-0.5">
                    {tree.scientificName}
                  </p>
                  <p className="text-[13.5px] text-[#41573E] leading-[1.65] mt-3">
                    {tree.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How We Work */}
      <section className="bg-[#E6F1D8] py-20 md:py-24">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            HOW WE WORK
          </p>
          <h2 className="font-editorial text-3xl md:text-[38px] leading-[1.15] font-bold text-[#235224] mt-2">
            Listen. Act. Stay.
          </h2>
          <LeafDivider />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-10">
            {HOW_WE_WORK.map((item) => (
              <div
                key={item.step}
                className="soft-card soft-card-hover p-7"
              >
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
                  {item.step}
                </p>
                <h3 className="font-editorial text-[21px] font-bold text-[#235224] mt-3 leading-snug">
                  {item.title}
                </h3>
                <p className="text-[14px] text-[#4C6049] leading-[1.7] mt-2.5">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

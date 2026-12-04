import React, { useState } from 'react';
import { LocateFixed, MapPin } from 'lucide-react';
import { MAJOR_INDIAN_CITIES, useLocationContext } from '../context/LocationContext';
import {
  type CommunityStats,
  type DriveItem,
  IMAGES,
  NATIVE_TREES,
  type PageKey,
  type TreeSpecies,
} from '../data/greenIndiaData';
import { LeafDivider } from './LeafDivider';
import { SaplingChat } from './SaplingChat';
import { TreeIllustration } from './TreeIllustrations';

interface HomeViewProps {
  drives: DriveItem[];
  stats: CommunityStats;
  onNavigate: (page: PageKey) => void;
  onReserveDrive: (driveId?: number) => void;
}

const FEATURED_CITIES = [
  'Mumbai',
  'Pune',
  'Delhi',
  'Bengaluru',
  'Kolkata',
  'Patna',
  'Jaipur',
  'Noida',
  'Thane',
  'Dehradun',
  'Himachal',
  'Jammu',
];

export function HomeView({
  drives,
  stats,
  onNavigate,
  onReserveDrive,
}: HomeViewProps) {
  const [selectedSpecies, setSelectedSpecies] = useState<TreeSpecies | null>(null);
  const [showAllDrives, setShowAllDrives] = useState(false);
  const {
    permissionStatus,
    userCoords,
    selectedCity,
    locationNotice,
    setSelectedCity,
    requestLocation,
    nearestCityName,
  } = useLocationContext();

  const visibleDrives = showAllDrives ? drives : drives.slice(0, 6);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-[#E6F1D8] pt-14 pb-20 md:pt-20 md:pb-24">
        <div className="max-w-6xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
              GREENINDIA · COMMUNITY-LED ENVIRONMENTAL ACTION
            </p>
            <h1 className="font-editorial text-[44px] sm:text-[56px] lg:text-[62px] leading-[1.06] font-bold text-[#235224] mt-4 text-balance">
              Growing <em className="italic font-semibold">greener</em> cities, one drive at a
              time.
            </h1>
            <p className="text-[#41573E] text-[15.5px] leading-[1.7] max-w-lg mt-5">
              We plant native trees where cities need shade and clear plastic from the
              coastline we share. Ordinary neighbours, real soil, lasting change.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onReserveDrive()}
                className="bg-[#E8A631] hover:bg-[#D99722] text-[#233F1C] text-[11.5px] font-bold tracking-[0.14em] uppercase px-6 py-3.5 rounded-xl shadow-[0_8px_20px_-8px_rgba(217,151,34,0.6)] hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
              >
                JOIN A DRIVE
              </button>
              <button
                type="button"
                onClick={() => onNavigate('programs')}
                className="border border-[#387634]/70 text-[#235224] hover:bg-[#D8E9C5] text-[11.5px] font-bold tracking-[0.14em] uppercase px-6 py-3.5 rounded-xl transition-all cursor-pointer whitespace-nowrap"
              >
                SEE OUR PROGRAMS
              </button>
            </div>
          </div>

          {/* Right 3-Photo Softly Framed Collage */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white p-2 rounded-2xl border border-[#D4E2C4]/80 shadow-[0_16px_36px_-14px_rgba(35,82,36,0.16)] aspect-[16/9.2] overflow-hidden">
              <img
                src={IMAGES.communityPark}
                alt="Community volunteers planting tree saplings in an urban park"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-xl block"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-2 rounded-2xl border border-[#D4E2C4]/80 shadow-[0_14px_30px_-14px_rgba(35,82,36,0.15)] aspect-[4/3] overflow-hidden">
                <img
                  src={IMAGES.schoolEco}
                  alt="Schoolchildren planting a native sapling together"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-xl block"
                />
              </div>
              <div className="bg-white p-2 rounded-2xl border border-[#D4E2C4]/80 shadow-[0_14px_30px_-14px_rgba(35,82,36,0.15)] aspect-[4/3] overflow-hidden">
                <img
                  src={IMAGES.whiteShirts}
                  alt="Volunteers planting a sapling in sunlit soil"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-xl block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stat Bar */}
      <section className="bg-[#ABD093] border-y border-[#8DB67B]/60 py-8">
        <div className="max-w-6xl mx-auto px-6 md:px-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="font-editorial text-2xl md:text-[32px] font-bold text-[#235224] tabular-nums">
              {stats.treesPlanted.toLocaleString('en-IN')}+
            </div>
            <div className="text-[12.5px] text-[#355233] mt-1">Trees planted and tracked</div>
          </div>
          <div>
            <div className="font-editorial text-2xl md:text-[32px] font-bold text-[#235224] tabular-nums">
              {stats.beachCleanups}
            </div>
            <div className="text-[12.5px] text-[#355233] mt-1">Beach clean-ups held</div>
          </div>
          <div>
            <div className="font-editorial text-2xl md:text-[32px] font-bold text-[#235224] tabular-nums">
              {stats.plasticTonnes} t
            </div>
            <div className="text-[12.5px] text-[#355233] mt-1">Plastic waste removed</div>
          </div>
          <div>
            <div className="font-editorial text-2xl md:text-[32px] font-bold text-[#235224] tabular-nums">
              {stats.volunteers.toLocaleString('en-IN')}+
            </div>
            <div className="text-[12.5px] text-[#355233] mt-1">Volunteers on the ground</div>
          </div>
        </div>
      </section>

      {/* Ask Sapling Interactive AI Assistant */}
      <SaplingChat />

      {/* Upcoming Drives Across Major Indian Cities */}
      <section className="bg-[#F7FAEE] py-20 md:py-24 border-b border-[#DCE7CE]/70">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
                UPCOMING DRIVES ACROSS INDIA
              </p>
              <h2 className="font-editorial text-3xl md:text-[38px] leading-[1.15] font-bold text-[#235224] mt-2">
                Come and get your hands in the soil.
              </h2>
              <LeafDivider />
            </div>

            {/* Location Permission & City Selector */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={requestLocation}
                disabled={permissionStatus === 'requesting'}
                className={`inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  selectedCity === 'nearby' && userCoords
                    ? 'bg-[#387634] text-white shadow-sm'
                    : 'bg-white border border-[#BFD5AE] text-[#235224] hover:bg-[#E6F1D8]'
                }`}
              >
                <LocateFixed className="w-4 h-4" />
                {permissionStatus === 'requesting'
                  ? 'Detecting location...'
                  : userCoords
                    ? `Nearby${nearestCityName ? ` · ${nearestCityName}` : ''}`
                    : 'Use my location'}
              </button>

              <select
                aria-label="Filter drives by major Indian city"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-white border border-[#BFD5AE] text-[#235224] text-xs font-semibold px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-[#387634] cursor-pointer"
              >
                <option value="all">All 15 Indian Cities</option>
                {userCoords && (
                  <option value="nearby">Nearest to my location</option>
                )}
                {MAJOR_INDIAN_CITIES.map((hub) => (
                  <option key={hub.city} value={hub.city}>
                    {hub.city}, {hub.state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick City Filter Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCity('all')}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                selectedCity === 'all'
                  ? 'bg-[#235224] text-white'
                  : 'bg-[#E6F1D8]/80 text-[#2E482C] hover:bg-[#D8E9C5]'
              }`}
            >
              All India
            </button>
            {FEATURED_CITIES.map((city) => {
              const isActive = selectedCity.toLowerCase() === city.toLowerCase();
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#387634] text-white'
                      : 'bg-[#E6F1D8]/80 text-[#2E482C] hover:bg-[#D8E9C5]'
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>

          {locationNotice && (
            <p className="mt-4 text-xs text-[#3A7434] font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{locationNotice}</span>
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-8">
            {visibleDrives.map((drive) => {
              const isSelectedCity =
                selectedCity !== 'all' &&
                selectedCity !== 'nearby' &&
                drive.city.toLowerCase() === selectedCity.toLowerCase();

              return (
                <div
                  key={drive.id}
                  className={`soft-card soft-card-hover p-7 flex flex-col justify-between ${
                    isSelectedCity ? 'ring-2 ring-[#387634]/70 border-[#387634]' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-13 h-14 bg-[#E6F1D8] rounded-xl flex flex-col items-center justify-center shrink-0">
                        <span className="font-editorial text-[19px] font-bold text-[#235224] leading-none tabular-nums">
                          {drive.dayNum}
                        </span>
                        <span className="text-[10px] font-semibold tracking-wider text-[#3A7434] mt-1">
                          {drive.monthLabel}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#3A7434] text-right pt-1">
                        {drive.city}, {drive.state}
                      </span>
                    </div>

                    <h3 className="font-editorial text-[21px] font-bold text-[#235224] mt-5">
                      {drive.title}
                    </h3>
                    <p className="text-[13px] font-medium text-[#3A7434] mt-1.5">
                      {drive.location}
                      {typeof drive.distanceKm === 'number' && drive.distanceKm > 0
                        ? ` · ${drive.distanceKm.toLocaleString('en-IN')} km away`
                        : isSelectedCity
                          ? ' · Selected city'
                          : ''}
                    </p>
                    <p className="text-[14px] text-[#52654F] mt-2 leading-relaxed">
                      {drive.timeAndNote}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onReserveDrive(drive.id)}
                      className="font-editorial font-bold text-[14.5px] text-[#235224] border-b-2 border-[#D99B26] pb-0.5 hover:text-[#387634] transition-colors cursor-pointer"
                    >
                      Reserve a spot
                    </button>
                    <span className="text-[11.5px] text-[#667B62] tabular-nums">
                      {Math.max(0, drive.capacity - drive.reservedSpots)} spots left
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {drives.length > 6 && (
            <div className="mt-9 text-center">
              <button
                type="button"
                onClick={() => setShowAllDrives((prev) => !prev)}
                className="border border-[#387634]/70 text-[#235224] hover:bg-[#E6F1D8] text-[11.5px] font-bold tracking-[0.14em] uppercase px-6 py-3 rounded-xl transition-all cursor-pointer"
              >
                {showAllDrives
                  ? 'Show top 6 movements'
                  : `View all ${drives.length} Indian city drives`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Our Trees Strip */}
      <section className="bg-[#E6F1D8] py-20 md:py-24">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            OUR TREES
          </p>
          <h2 className="font-editorial text-3xl md:text-[38px] leading-[1.15] font-bold text-[#235224] mt-2">
            Native species we plant.
          </h2>
          <LeafDivider />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 mt-10">
            {NATIVE_TREES.map((tree) => {
              const isSelected = selectedSpecies?.id === tree.id;
              return (
                <button
                  key={tree.id}
                  type="button"
                  onClick={() =>
                    setSelectedSpecies((curr) => (curr?.id === tree.id ? null : tree))
                  }
                  className={`soft-card soft-card-hover text-left overflow-hidden cursor-pointer ${
                    isSelected ? 'ring-2 ring-[#387634] border-[#387634]' : ''
                  }`}
                >
                  <div className="aspect-[240/165] overflow-hidden">
                    <TreeIllustration id={tree.id} />
                  </div>
                  <div className="p-4">
                    <div className="font-editorial font-bold text-[15.5px] text-[#235224]">
                      {tree.name}
                    </div>
                    <div className="text-[11.5px] italic text-[#5B6F58] mt-0.5">
                      {tree.scientificName}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedSpecies && (
            <div className="mt-6 soft-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-editorial font-bold text-lg text-[#235224]">
                  {selectedSpecies.name}{' '}
                  <span className="italic font-normal text-sm text-[#5B6F58]">
                    ({selectedSpecies.scientificName})
                  </span>
                </div>
                <p className="text-sm text-[#41573E] mt-1">{selectedSpecies.description}</p>
                <p className="text-xs text-[#3A7434] mt-1.5 font-medium">
                  {selectedSpecies.ecologicalNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('programs')}
                className="text-xs font-semibold tracking-[0.12em] uppercase text-[#235224] border border-[#387634]/70 rounded-xl px-4 py-2.5 hover:bg-[#E6F1D8] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                All species details
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Full-Bleed Banner: Many hands make a forest */}
      <section className="relative min-h-[360px] flex items-center justify-center overflow-hidden">
        <img
          src={IMAGES.fieldMass}
          alt="Students and volunteers planting trees across an open field"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#20441E]/65 via-[#264D24]/60 to-[#1C3B1A]/75"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-2xl mx-auto px-6 py-20 text-center text-white">
          <h2 className="font-editorial text-3xl md:text-[44px] font-bold leading-tight">
            Many hands make a forest.
          </h2>
          <LeafDivider centered />
          <p className="text-[15.5px] text-[#EDF5E6] leading-relaxed max-w-md mx-auto mt-3">
            Students, families and neighbours plant side by side, and we stay to care for
            every sapling.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('donate')}
            className="mt-8 bg-[#E8A631] hover:bg-[#D99722] text-[#233F1C] text-[11.5px] font-bold tracking-[0.14em] uppercase px-7 py-3.5 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            SUPPORT THE NEXT DRIVE
          </button>
        </div>
      </section>

      {/* Explore GreenIndia: Start where your heart is */}
      <section className="bg-[#F7FAEE] py-20 md:py-24">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            EXPLORE GREENINDIA
          </p>
          <h2 className="font-editorial text-3xl md:text-[38px] leading-[1.15] font-bold text-[#235224] mt-2">
            Start where your heart is.
          </h2>
          <LeafDivider />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-10">
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="soft-card soft-card-hover overflow-hidden text-left cursor-pointer group"
            >
              <div className="aspect-[16/10] overflow-hidden border-b border-[#8DB67B]/35">
                <img
                  src={IMAGES.womenCare}
                  alt="Women caring for a native tree"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
                  WHO WE ARE
                </p>
                <h3 className="font-editorial text-xl font-bold text-[#235224] mt-1.5">
                  Our story
                </h3>
                <p className="text-[14px] text-[#52654F] mt-2 leading-relaxed">
                  The people and principles behind every drive.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('planet')}
              className="soft-card soft-card-hover overflow-hidden text-left cursor-pointer group"
            >
              <div className="aspect-[16/10] overflow-hidden border-b border-[#8DB67B]/35">
                <img
                  src={IMAGES.communityPark}
                  alt="Volunteers planting saplings together"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
                  WHY IT MATTERS
                </p>
                <h3 className="font-editorial text-xl font-bold text-[#235224] mt-1.5">
                  Our planet in 3D
                </h3>
                <p className="text-[14px] text-[#52654F] mt-2 leading-relaxed">
                  Spin the globe and see what greenery does for the world.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('donate')}
              className="soft-card soft-card-hover overflow-hidden text-left cursor-pointer group"
            >
              <div className="aspect-[16/10] overflow-hidden border-b border-[#8DB67B]/35">
                <img
                  src={IMAGES.fieldMass}
                  alt="Large community plantation drive"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
                  SUPPORT US
                </p>
                <h3 className="font-editorial text-xl font-bold text-[#235224] mt-1.5">
                  Donate
                </h3>
                <p className="text-[14px] text-[#52654F] mt-2 leading-relaxed">
                  Help us plant, protect and clean.
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

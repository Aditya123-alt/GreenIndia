import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider, useLocationContext } from './context/LocationContext';
import type { CommunityStats, DriveItem, PageKey } from './data/greenIndiaData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { AboutView } from './components/AboutView';
import { ProgramsView } from './components/ProgramsView';
import { PlanetView } from './components/PlanetView';
import { DonateView } from './components/DonateView';
import { AdminView } from './components/AdminView';
import { AccountModal, DriveModal } from './components/Modals';

const DEFAULT_STATS: CommunityStats = {
  treesPlanted: 48000,
  beachCleanups: 215,
  plasticTonnes: 96,
  volunteers: 12400,
  totalPledgedInr: 0,
  pledgeCount: 0,
};

function GreenIndiaApp() {
  const [activePage, setActivePage] = useState<PageKey>('home');
  const [drives, setDrives] = useState<DriveItem[]>([]);
  const [stats, setStats] = useState<CommunityStats>(DEFAULT_STATS);
  const [reserveModalDriveId, setReserveModalDriveId] = useState<number | null | undefined>(
    undefined,
  );
  const [accountOpen, setAccountOpen] = useState(false);
  const { sortAndAnnotateDrives } = useLocationContext();

  const sortedDrives = useMemo(() => sortAndAnnotateDrives(drives), [drives, sortAndAnnotateDrives]);

  const fetchPublicData = useCallback(async () => {
    try {
      const [drivesRes, statsRes] = await Promise.all([
        fetch('/api/drives'),
        fetch('/api/stats'),
      ]);
      if (drivesRes.ok) {
        const dJson = (await drivesRes.json()) as { drives?: DriveItem[] };
        if (dJson.drives) setDrives(dJson.drives);
      }
      if (statsRes.ok) {
        const sJson = (await statsRes.json()) as { stats?: CommunityStats };
        if (sJson.stats) setStats(sJson.stats);
      }
    } catch {
      // Keep default state gracefully if network momentarily unavailable
    }
  }, []);

  useEffect(() => {
    void fetchPublicData();
  }, [fetchPublicData]);

  const handleNavigate = (page: PageKey) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReserve = (driveId?: number) => {
    setReserveModalDriveId(driveId ?? sortedDrives[0]?.id ?? null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAEE] text-[#235224]">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onJoinDrive={() => handleOpenReserve()}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView
            drives={sortedDrives}
            stats={stats}
            onNavigate={handleNavigate}
            onReserveDrive={handleOpenReserve}
          />
        )}
        {activePage === 'about' && <AboutView />}
        {activePage === 'programs' && (
          <ProgramsView drives={sortedDrives} onReserveDrive={handleOpenReserve} />
        )}
        {activePage === 'planet' && <PlanetView />}
        {activePage === 'donate' && (
          <DonateView onPledged={() => void fetchPublicData()} />
        )}
        {activePage === 'admin' && (
          <AdminView onDataChanged={() => void fetchPublicData()} />
        )}
      </main>

      <Footer />

      {reserveModalDriveId !== undefined && (
        <DriveModal
          drives={sortedDrives}
          initialDriveId={reserveModalDriveId}
          onClose={() => setReserveModalDriveId(undefined)}
          onReserved={() => void fetchPublicData()}
        />
      )}

      {accountOpen && (
        <AccountModal
          onClose={() => setAccountOpen(false)}
          onChanged={() => void fetchPublicData()}
          onOpenAdmin={() => handleNavigate('admin')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LocationProvider>
        <GreenIndiaApp />
      </LocationProvider>
    </AuthProvider>
  );
}

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MAJOR_INDIAN_CITIES } from '../context/LocationContext';
import type { DriveItem } from '../data/greenIndiaData';
import { LeafDivider } from './LeafDivider';

interface AdminReservation {
  id: number;
  driveId: number;
  volunteerName: string;
  volunteerEmail: string;
  participants: number;
  notes: string | null;
  createdAt: string;
  driveTitle: string;
  dayNum: string;
  monthLabel: string;
  location: string;
  city: string;
  state: string;
  programType: string;
}

interface AdminDonation {
  id: number;
  amountInr: number;
  frequency: string;
  donorName: string;
  donorEmail: string;
  createdAt: string;
}

interface AdminOverviewResponse {
  reservations: AdminReservation[];
  donations: AdminDonation[];
  drives: DriveItem[];
  totalUsers: number;
}

interface AdminViewProps {
  onDataChanged: () => void;
}

type AdminTab = 'bookings' | 'donations' | 'drives';

export function AdminView({ onDataChanged }: AdminViewProps) {
  const { user, idToken, isAdmin, signInWithGoogle, getFreshToken } = useAuth();
  const [tab, setTab] = useState<AdminTab>('bookings');
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [capacityDrafts, setCapacityDrafts] = useState<Record<number, number>>({});
  const [savingDriveId, setSavingDriveId] = useState<number | null>(null);

  const [showNewDriveForm, setShowNewDriveForm] = useState(false);
  const [newCityPreset, setNewCityPreset] = useState(MAJOR_INDIAN_CITIES[0].city);
  const [newTitle, setNewTitle] = useState('');
  const [newDayNum, setNewDayNum] = useState('10');
  const [newMonthLabel, setNewMonthLabel] = useState('JAN');
  const [newProgramType, setNewProgramType] = useState<'PLANT' | 'CLEAN' | 'TEACH'>('PLANT');
  const [newTimeAndNote, setNewTimeAndNote] = useState('7:30 am · saplings and tools provided');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCapacity, setNewCapacity] = useState(45);
  const [creatingDrive, setCreatingDrive] = useState(false);

  const loadOverview = useCallback(async () => {
    const token = idToken || (await getFreshToken());
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json()) as AdminOverviewResponse & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Could not load admin dashboard.');
      }
      setData(json);
      const drafts: Record<number, number> = {};
      for (const d of json.drives) {
        drafts[d.id] = d.capacity;
      }
      setCapacityDrafts(drafts);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken, idToken]);

  useEffect(() => {
    if (user && isAdmin) {
      void loadOverview();
    }
  }, [user, isAdmin, loadOverview]);

  const handleDeleteBooking = async (reservationId: number) => {
    const token = (await getFreshToken()) || idToken;
    if (!token) return;
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/reservations/${reservationId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Could not remove booking.');
      }
      setConfirmDeleteId(null);
      setStatusMessage('Booking removed and spots returned to drive capacity.');
      await loadOverview();
      onDataChanged();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to remove booking.');
    }
  };

  const handleUpdateCapacity = async (driveId: number) => {
    const token = (await getFreshToken()) || idToken;
    const nextCap = capacityDrafts[driveId];
    if (!token || !Number.isInteger(nextCap)) return;
    setSavingDriveId(driveId);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/drives/${driveId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ capacity: nextCap }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update capacity.');
      }
      setStatusMessage('Drive capacity updated in PostgreSQL.');
      await loadOverview();
      onDataChanged();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update capacity.');
    } finally {
      setSavingDriveId(null);
    }
  };

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = (await getFreshToken()) || idToken;
    const preset = MAJOR_INDIAN_CITIES.find((c) => c.city === newCityPreset);
    if (!token || !preset) return;

    setCreatingDrive(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/admin/drives', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newTitle.trim(),
          dayNum: newDayNum.trim(),
          monthLabel: newMonthLabel.trim(),
          programType: newProgramType,
          timeAndNote: newTimeAndNote.trim(),
          location: newLocation.trim(),
          city: preset.city,
          state: preset.state,
          latitude: preset.lat,
          longitude: preset.lng,
          description: newDescription.trim(),
          capacity: Number(newCapacity),
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Could not create city drive.');
      }
      setNewTitle('');
      setNewLocation('');
      setNewDescription('');
      setShowNewDriveForm(false);
      setStatusMessage(`Added new ${preset.city} drive to Cloud SQL.`);
      await loadOverview();
      onDataChanged();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create drive.');
    } finally {
      setCreatingDrive(false);
    }
  };

  const filteredBookings = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.reservations.filter((r) => {
      const matchesCity =
        cityFilter === 'all' || r.city.toLowerCase() === cityFilter.toLowerCase();
      if (!matchesCity) return false;
      if (!q) return true;
      return (
        r.volunteerName.toLowerCase().includes(q) ||
        r.volunteerEmail.toLowerCase().includes(q) ||
        r.driveTitle.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q)
      );
    });
  }, [data, searchQuery, cityFilter]);

  const totalBookedSpots = useMemo(
    () => (data?.reservations ?? []).reduce((sum, r) => sum + r.participants, 0),
    [data],
  );

  const totalPledgedInr = useMemo(
    () => (data?.donations ?? []).reduce((sum, d) => sum + d.amountInr, 0),
    [data],
  );

  if (!user) {
    return (
      <section className="bg-[#F7FAEE] py-20">
        <div className="max-w-xl mx-auto px-6">
          <div className="soft-card p-8 md:p-10 text-center">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
              ORGANIZER PORTAL
            </p>
            <h1 className="font-editorial text-3xl font-bold text-[#235224] mt-2">
              Admin Sign-In Required
            </h1>
            <p className="text-sm text-[#4C6049] leading-relaxed mt-3">
              Sign in with your authorized organizer Google account to view volunteer
              bookings, donations, and Indian city drives.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="mt-6 bg-[#387634] hover:bg-[#2C6128] text-white text-xs font-semibold tracking-[0.14em] uppercase px-6 py-3.5 rounded-xl cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="bg-[#F7FAEE] py-20">
        <div className="max-w-xl mx-auto px-6">
          <div className="soft-card p-8 md:p-10 text-center">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8E3219]">
              RESTRICTED AREA
            </p>
            <h1 className="font-editorial text-3xl font-bold text-[#235224] mt-2">
              Organizer Access Only
            </h1>
            <p className="text-sm text-[#4C6049] leading-relaxed mt-3">
              Signed in as {user.email}. This dashboard is restricted to the authorized
              GreenIndia administrator account.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-[#F7FAEE] py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
              ORGANIZER OPERATIONS · CLOUD SQL POSTGRESQL
            </p>
            <h1 className="font-editorial text-3xl md:text-[42px] leading-[1.12] font-bold text-[#235224] mt-2">
              GreenIndia Admin Dashboard
            </h1>
            <LeafDivider />
            <p className="text-sm text-[#4C6049] mt-2">
              Signed in as {user.email} · Managing all bookings, pledges, and Indian city
              movements.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-white border border-[#BFD5AE] hover:bg-[#E6F1D8] text-[#235224] text-xs font-semibold tracking-[0.1em] uppercase px-4 py-2.5 rounded-xl transition-colors cursor-pointer self-start md:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>

        {/* Overview KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          <div className="soft-card p-6">
            <div className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#3A7434]">
              Total Bookings
            </div>
            <div className="font-editorial text-3xl font-bold text-[#235224] mt-2 tabular-nums">
              {data?.reservations.length ?? 0}
            </div>
            <div className="text-xs text-[#546B50] mt-1 tabular-nums">
              {totalBookedSpots} volunteer spots reserved
            </div>
          </div>

          <div className="soft-card p-6">
            <div className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#3A7434]">
              Gift Pledges
            </div>
            <div className="font-editorial text-3xl font-bold text-[#235224] mt-2 tabular-nums">
              ₹{totalPledgedInr.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-[#546B50] mt-1 tabular-nums">
              {data?.donations.length ?? 0} supporter pledges
            </div>
          </div>

          <div className="soft-card p-6">
            <div className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#3A7434]">
              Indian City Drives
            </div>
            <div className="font-editorial text-3xl font-bold text-[#235224] mt-2 tabular-nums">
              {data?.drives.length ?? 0}
            </div>
            <div className="text-xs text-[#546B50] mt-1">
              Active movements across India
            </div>
          </div>

          <div className="soft-card p-6">
            <div className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#3A7434]">
              Volunteer Accounts
            </div>
            <div className="font-editorial text-3xl font-bold text-[#235224] mt-2 tabular-nums">
              {data?.totalUsers ?? 0}
            </div>
            <div className="text-xs text-[#546B50] mt-1">
              Signed-in community members
            </div>
          </div>
        </div>

        {(error || statusMessage) && (
          <div
            className={`mt-6 rounded-xl px-4 py-3 text-xs font-medium border ${
              error
                ? 'bg-[#FDF3EE] border-[#E5B8A5] text-[#8E3219]'
                : 'bg-[#E6F1D8] border-[#9EC18B] text-[#235224]'
            }`}
          >
            {error || statusMessage}
          </div>
        )}

        {/* Section Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#DCE7CE] pb-4">
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`text-xs font-semibold tracking-[0.1em] uppercase px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${
              tab === 'bookings'
                ? 'bg-[#387634] text-white'
                : 'bg-[#E6F1D8]/80 text-[#2E482C] hover:bg-[#D8E9C5]'
            }`}
          >
            All Bookings ({data?.reservations.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setTab('donations')}
            className={`text-xs font-semibold tracking-[0.1em] uppercase px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${
              tab === 'donations'
                ? 'bg-[#387634] text-white'
                : 'bg-[#E6F1D8]/80 text-[#2E482C] hover:bg-[#D8E9C5]'
            }`}
          >
            Donations ({data?.donations.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setTab('drives')}
            className={`text-xs font-semibold tracking-[0.1em] uppercase px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${
              tab === 'drives'
                ? 'bg-[#387634] text-white'
                : 'bg-[#E6F1D8]/80 text-[#2E482C] hover:bg-[#D8E9C5]'
            }`}
          >
            City Drives ({data?.drives.length ?? 0})
          </button>
        </div>

        {/* Tab 1: All Bookings */}
        {tab === 'bookings' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#5A7057] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by volunteer name, email, drive, or city..."
                  className="w-full bg-white border border-[#C7D8BC] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#235224] focus:outline-none focus:border-[#387634]"
                />
              </div>
              <select
                aria-label="Filter bookings by city"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="bg-white border border-[#C7D8BC] rounded-xl px-4 py-2.5 text-sm text-[#235224] focus:outline-none focus:border-[#387634]"
              >
                <option value="all">All Indian Cities</option>
                {MAJOR_INDIAN_CITIES.map((c) => (
                  <option key={c.city} value={c.city}>
                    {c.city}
                  </option>
                ))}
              </select>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="soft-card p-8 text-center text-sm text-[#546B50]">
                {loading
                  ? 'Loading bookings...'
                  : 'No bookings match the current filter.'}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="soft-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="font-editorial text-lg font-bold text-[#235224]">
                          {booking.volunteerName}
                        </span>
                        <span className="text-xs text-[#546B50]">
                          {booking.volunteerEmail}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#3A7434]">
                        {booking.dayNum} {booking.monthLabel} · {booking.driveTitle} ·{' '}
                        {booking.city}, {booking.state}
                      </p>
                      <p className="text-xs text-[#546B50]">
                        {booking.participants}{' '}
                        {booking.participants === 1 ? 'spot' : 'spots'} · Booked{' '}
                        {new Date(booking.createdAt).toLocaleDateString('en-IN')}
                        {booking.notes ? ` · Note: ${booking.notes}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {confirmDeleteId === booking.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleDeleteBooking(booking.id)}
                            className="bg-[#8E3219] text-white text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
                          >
                            Confirm Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="bg-[#E6F1D8] text-[#235224] text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer"
                          >
                            Keep
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(booking.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E3219] hover:bg-[#FDF3EE] px-3 py-2 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Donations */}
        {tab === 'donations' && (
          <div className="mt-6 space-y-3">
            {!data?.donations.length ? (
              <div className="soft-card p-8 text-center text-sm text-[#546B50]">
                No donation pledges recorded yet.
              </div>
            ) : (
              data.donations.map((donation) => (
                <div
                  key={donation.id}
                  className="soft-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-editorial text-lg font-bold text-[#235224]">
                      {donation.donorName}
                    </div>
                    <div className="text-xs text-[#546B50] mt-0.5">
                      {donation.donorEmail} · {donation.frequency} ·{' '}
                      {new Date(donation.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  <div className="font-editorial text-2xl font-bold text-[#387634] tabular-nums">
                    ₹{donation.amountInr.toLocaleString('en-IN')}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: City Drives */}
        {tab === 'drives' && (
          <div className="mt-6 space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowNewDriveForm((v) => !v)}
                className="inline-flex items-center gap-2 bg-[#387634] hover:bg-[#2C6128] text-white text-xs font-semibold tracking-[0.12em] uppercase px-4 py-2.5 rounded-xl cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {showNewDriveForm ? 'Close Form' : 'Add Indian City Drive'}
              </button>
            </div>

            {showNewDriveForm && (
              <form onSubmit={handleCreateDrive} className="soft-card p-6 md:p-7 space-y-4">
                <h2 className="font-editorial text-xl font-bold text-[#235224]">
                  Create New City Movement
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                      Indian City
                    </label>
                    <select
                      value={newCityPreset}
                      onChange={(e) => setNewCityPreset(e.target.value)}
                      className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                    >
                      {MAJOR_INDIAN_CITIES.map((c) => (
                        <option key={c.city} value={c.city}>
                          {c.city}, {c.state}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                      Program
                    </label>
                    <select
                      value={newProgramType}
                      onChange={(e) =>
                        setNewProgramType(e.target.value as 'PLANT' | 'CLEAN' | 'TEACH')
                      }
                      className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                    >
                      <option value="PLANT">PLANT · Urban Canopy</option>
                      <option value="CLEAN">CLEAN · Shoreline Guardians</option>
                      <option value="TEACH">TEACH · Green Schools</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                      Capacity
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={newCapacity}
                      onChange={(e) => setNewCapacity(Number(e.target.value))}
                      className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                      Drive Title
                    </label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Aarey Native Sapling Drive"
                      className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                      Day
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={2}
                      value={newDayNum}
                      onChange={(e) => setNewDayNum(e.target.value)}
                      className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                      Month
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={3}
                      value={newMonthLabel}
                      onChange={(e) => setNewMonthLabel(e.target.value.toUpperCase())}
                      className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                      Location Venue
                    </label>
                    <input
                      type="text"
                      required
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="Aarey Park Plot, Mumbai"
                      className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                      Time & Volunteer Note
                    </label>
                    <input
                      type="text"
                      required
                      value={newTimeAndNote}
                      onChange={(e) => setNewTimeAndNote(e.target.value)}
                      className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2E482C] mb-1">
                    Brief Description
                  </label>
                  <input
                    type="text"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Native plantation and three-year neighbourhood care."
                    className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3 py-2 text-sm text-[#235224]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creatingDrive}
                  className="bg-[#387634] hover:bg-[#2C6128] text-white text-xs font-semibold tracking-[0.14em] uppercase px-6 py-3 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {creatingDrive ? 'Publishing Drive...' : 'Publish Drive'}
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(data?.drives ?? []).map((drive) => (
                <div
                  key={drive.id}
                  className="soft-card p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#3A7434]">
                      <span>
                        {drive.dayNum} {drive.monthLabel} · {drive.programType}
                      </span>
                      <span>
                        {drive.city}, {drive.state}
                      </span>
                    </div>
                    <h3 className="font-editorial text-xl font-bold text-[#235224] mt-2">
                      {drive.title}
                    </h3>
                    <p className="text-xs text-[#546B50] mt-1">
                      {drive.location} · {drive.timeAndNote}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E6F1D8] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#235224] tabular-nums">
                      {drive.reservedSpots} / {drive.capacity} spots booked
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-[#546B50]" htmlFor={`cap-${drive.id}`}>
                        Capacity:
                      </label>
                      <input
                        id={`cap-${drive.id}`}
                        type="number"
                        min={5}
                        max={500}
                        value={capacityDrafts[drive.id] ?? drive.capacity}
                        onChange={(e) =>
                          setCapacityDrafts((prev) => ({
                            ...prev,
                            [drive.id]: Number(e.target.value),
                          }))
                        }
                        className="w-20 border border-[#C7D8BC] bg-[#F9FBF5] rounded-lg px-2.5 py-1 text-xs text-[#235224] tabular-nums"
                      />
                      <button
                        type="button"
                        disabled={savingDriveId === drive.id}
                        onClick={() => void handleUpdateCapacity(drive.id)}
                        className="bg-[#E6F1D8] hover:bg-[#D5E6C3] text-[#235224] text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer disabled:opacity-50"
                      >
                        {savingDriveId === drive.id ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

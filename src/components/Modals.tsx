import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { DriveItem } from '../data/greenIndiaData';

interface DriveModalProps {
  drives: DriveItem[];
  initialDriveId?: number | null;
  onClose: () => void;
  onReserved: () => void;
}

export function DriveModal({
  drives,
  initialDriveId,
  onClose,
  onReserved,
}: DriveModalProps) {
  const { user, idToken, signInWithGoogle, authError } = useAuth();
  const [selectedDriveId, setSelectedDriveId] = useState<number>(
    initialDriveId || drives[0]?.id || 1,
  );
  const [volunteerName, setVolunteerName] = useState(user?.displayName || '');
  const [participants, setParticipants] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user?.displayName && !volunteerName) {
      setVolunteerName(user.displayName);
    }
  }, [user, volunteerName]);

  const activeDrive = drives.find((d) => d.id === selectedDriveId) || drives[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    let token = idToken;
    if (!user || !token) {
      token = await signInWithGoogle();
      if (!token) {
        setError('Please sign in with Google to reserve your volunteer spot.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/drives/reserve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          driveId: selectedDriveId,
          volunteerName: volunteerName.trim() || user?.displayName || 'Volunteer',
          participants,
          notes: notes.trim(),
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not complete reservation.');
      }

      setSuccessMsg(
        `Spot confirmed for ${activeDrive?.title}! Check "MY PASS" anytime to manage your booking.`,
      );
      onReserved();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Reservation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#142613]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-drive-title"
    >
      <div className="bg-white rounded-2xl border border-[#B9CFAF] max-w-lg w-full p-7 md:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close reservation dialog"
          className="absolute top-5 right-5 text-[#43643E] hover:text-[#235224] p-1.5 rounded-lg hover:bg-[#F2F7EB] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
          VOLUNTEER RESERVATION
        </p>
        <h3
          id="reserve-drive-title"
          className="font-editorial text-2xl font-bold text-[#235224] mt-1"
        >
          Reserve your spot
        </h3>

        {!user && (
          <div className="mt-4 bg-[#E6F1D8] border border-[#BFD5AE] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#2E482C]">
              Sign in with Google to save your drive pass and receive updates.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="bg-[#387634] hover:bg-[#2C6128] text-white text-[11px] font-semibold tracking-[0.12em] uppercase px-4 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              Sign in with Google
            </button>
          </div>
        )}

        {(error || authError) && (
          <div className="mt-4 bg-[#FDF3EE] border border-[#E5B8A5] rounded-xl text-[#8E3219] px-4 py-2.5 text-xs">
            {error || authError}
          </div>
        )}

        {successMsg ? (
          <div className="mt-5 space-y-4">
            <div className="bg-[#E6F1D8] border border-[#8DB67B] rounded-xl p-4 text-sm text-[#235224]">
              {successMsg}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-[#387634] hover:bg-[#2C6128] text-white text-xs font-semibold tracking-[0.14em] uppercase py-3.5 rounded-xl cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#2E482C] mb-1.5">
                Select drive
              </label>
              <select
                value={selectedDriveId}
                onChange={(e) => setSelectedDriveId(Number(e.target.value))}
                className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3.5 py-2.5 text-sm text-[#235224] focus:outline-none focus:border-[#387634]"
              >
                {drives.map((d) => {
                  const left = Math.max(0, d.capacity - d.reservedSpots);
                  const distLabel =
                    typeof d.distanceKm === 'number' && d.distanceKm > 0
                      ? ` · ${d.distanceKm} km`
                      : '';
                  return (
                    <option key={d.id} value={d.id}>
                      {d.city} · {d.dayNum} {d.monthLabel} · {d.title}
                      {distLabel} ({left} spots left)
                    </option>
                  );
                })}
              </select>
              {activeDrive && (
                <p className="text-xs text-[#546B50] mt-1.5">
                  {activeDrive.location} ({activeDrive.city}, {activeDrive.state}) ·{' '}
                  {activeDrive.timeAndNote}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2E482C] mb-1.5">
                  Your name
                </label>
                <input
                  type="text"
                  required
                  value={volunteerName}
                  onChange={(e) => setVolunteerName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3.5 py-2.5 text-sm text-[#235224] focus:outline-none focus:border-[#387634]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E482C] mb-1.5">
                  Participants
                </label>
                <select
                  value={participants}
                  onChange={(e) => setParticipants(Number(e.target.value))}
                  className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3.5 py-2.5 text-sm text-[#235224] focus:outline-none focus:border-[#387634]"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'person' : 'people'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2E482C] mb-1.5">
                Notes (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bringing family, glove size, or questions..."
                className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-3.5 py-2.5 text-sm text-[#235224] focus:outline-none focus:border-[#387634]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#387634] hover:bg-[#2C6128] text-white text-xs font-semibold tracking-[0.14em] uppercase py-3.5 rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? 'Confirming...'
                : user
                  ? 'Confirm Reservation'
                  : 'Sign In & Confirm Spot'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface AccountModalProps {
  onClose: () => void;
  onChanged: () => void;
  onOpenAdmin?: () => void;
}

interface ActivityData {
  reservations: Array<{
    id: number;
    driveTitle: string;
    dayNum: string;
    monthLabel: string;
    timeAndNote: string;
    location: string;
    participants: number;
  }>;
  donations: Array<{
    id: number;
    amountInr: number;
    frequency: string;
    createdAt: string;
  }>;
}

export function AccountModal({ onClose, onChanged, onOpenAdmin }: AccountModalProps) {
  const { user, idToken, isAdmin, signInWithGoogle, signOut, authError } = useAuth();
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadActivity = async (token: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/my/activity', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as ActivityData & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not load activity.');
      setActivity({
        reservations: data.reservations ?? [],
        donations: data.donations ?? [],
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load volunteer pass.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && idToken) {
      void loadActivity(idToken);
    }
  }, [user, idToken]);

  const handleCancelReservation = async (id: number) => {
    if (!idToken) return;
    try {
      const res = await fetch(`/api/drives/reserve/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) throw new Error('Could not cancel reservation.');
      await loadActivity(idToken);
      onChanged();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to cancel.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#142613]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="volunteer-pass-title"
    >
      <div className="bg-white rounded-2xl border border-[#B9CFAF] max-w-lg w-full p-7 md:p-8 shadow-2xl relative max-h-[85vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close volunteer pass"
          className="absolute top-5 right-5 text-[#43643E] hover:text-[#235224] p-1.5 rounded-lg hover:bg-[#F2F7EB] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#3A7434]">
          VOLUNTEER PASS
        </p>
        <h3
          id="volunteer-pass-title"
          className="font-editorial text-2xl font-bold text-[#235224] mt-1"
        >
          {user ? user.displayName || user.email : 'Sign in to GreenIndia'}
        </h3>

        {!user ? (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-[#435641] leading-relaxed">
              Sign in with your Google account to view your reserved drives, manage group
              spots, and track your gift pledges.
            </p>
            {authError && (
              <div className="bg-[#FDF3EE] border border-[#E5B8A5] rounded-xl text-[#8E3219] px-3.5 py-2.5 text-xs">
                {authError}
              </div>
            )}
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full bg-[#387634] hover:bg-[#2C6128] text-white text-xs font-semibold tracking-[0.14em] uppercase py-3.5 rounded-xl cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-6">
            <div className="flex items-center justify-between border-b border-[#E3ECD8] pb-3 gap-3">
              <span className="text-xs text-[#546B50] truncate">{user.email}</span>
              <div className="flex items-center gap-3 shrink-0">
                {isAdmin && onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin();
                    }}
                    className="text-xs font-semibold text-[#387634] hover:underline cursor-pointer"
                  >
                    Admin Dashboard
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="text-xs font-semibold text-[#8E3219] hover:underline cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-[#FDF3EE] border border-[#E5B8A5] rounded-xl text-[#8E3219] px-3.5 py-2.5 text-xs">
                {error}
              </div>
            )}

            {loading ? (
              <p className="text-sm text-[#546B50]">Loading your volunteer records...</p>
            ) : (
              <>
                <div>
                  <h4 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#3A7434] mb-2.5">
                    Reserved Drives
                  </h4>
                  {activity?.reservations.length ? (
                    <div className="space-y-2.5">
                      {activity.reservations.map((r) => (
                        <div
                          key={r.id}
                          className="border border-[#D5E2C6] bg-[#F9FBF5] rounded-xl p-3.5 flex items-start justify-between gap-3"
                        >
                          <div>
                            <div className="font-editorial font-bold text-[#235224] text-base">
                              {r.dayNum} {r.monthLabel} · {r.driveTitle}
                            </div>
                            <div className="text-xs text-[#546B50] mt-0.5">
                              {r.location} · {r.participants}{' '}
                              {r.participants === 1 ? 'spot' : 'spots'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleCancelReservation(r.id)}
                            className="text-xs text-[#8E3219] hover:underline shrink-0 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#546B50]">
                      You have not reserved a drive spot yet.
                    </p>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#3A7434] mb-2.5">
                    Your Gift Pledges
                  </h4>
                  {activity?.donations.length ? (
                    <div className="space-y-2">
                      {activity.donations.map((d) => (
                        <div
                          key={d.id}
                          className="border border-[#D5E2C6] bg-[#F9FBF5] rounded-xl px-4 py-2.5 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-[#235224] tabular-nums">
                            ₹{d.amountInr.toLocaleString('en-IN')} · {d.frequency}
                          </span>
                          <span className="text-[#546B50]">
                            {new Date(d.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#546B50]">No gift pledges recorded yet.</p>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

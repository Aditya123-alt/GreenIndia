import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { IMAGES } from '../data/greenIndiaData';
import { LeafBulletIcon, LeafDivider } from './LeafDivider';

interface DonateViewProps {
  onPledged: () => void;
}

const PRESET_AMOUNTS = [500, 1000, 2500] as const;

export function DonateView({ onPledged }: DonateViewProps) {
  const { user, idToken, signInWithGoogle } = useAuth();
  const [selectedPreset, setSelectedPreset] = useState<number | 'other'>(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [frequency, setFrequency] = useState<'One-time' | 'Monthly'>('One-time');
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    id: number;
    amountInr: number;
    frequency: string;
  } | null>(null);

  useEffect(() => {
    if (user?.displayName && !fullName) setFullName(user.displayName);
    if (user?.email && !email) setEmail(user.email);
  }, [user, fullName, email]);

  const effectiveAmount =
    selectedPreset === 'other' ? Number(customAmount) : selectedPreset;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setReceipt(null);

    if (!Number.isFinite(effectiveAmount) || effectiveAmount < 50) {
      setError('Please choose or enter an amount of at least ₹50.');
      return;
    }

    if (!fullName.trim() || !email.trim()) {
      setError('Please enter your full name and email address.');
      return;
    }

    let token = idToken;
    if (!user || !token) {
      token = await signInWithGoogle();
      if (!token) {
        setError('Please sign in with Google to record your gift pledge.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amountInr: effectiveAmount,
          frequency,
          donorName: fullName.trim(),
          donorEmail: email.trim(),
        }),
      });

      const data = (await res.json()) as {
        donation?: { id: number; amountInr: number; frequency: string };
        error?: string;
      };

      if (!res.ok || !data.donation) {
        throw new Error(data.error || 'Could not record your pledge.');
      }

      setReceipt(data.donation);
      onPledged();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit pledge.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-[#F7FAEE] py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Info + Photo */}
        <div className="lg:col-span-5">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            DONATE
          </p>
          <h1 className="font-editorial text-4xl md:text-[42px] leading-[1.12] font-bold text-[#235224] mt-2 text-balance">
            Help us plant, protect and clean.
          </h1>
          <LeafDivider />
          <p className="text-[#41573E] text-[15.5px] leading-[1.7] mt-3">
            Your gift supports saplings, tools, gloves and the aftercare that keeps every tree
            alive.
          </p>

          <ul className="mt-6 space-y-3.5 text-[14.5px] text-[#354E33]">
            <li className="flex items-start gap-3">
              <LeafBulletIcon className="w-4 h-4 mt-1 shrink-0" />
              <span>Choose a one-time or monthly gift.</span>
            </li>
            <li className="flex items-start gap-3">
              <LeafBulletIcon className="w-4 h-4 mt-1 shrink-0" />
              <span>Pledge now. Our team emails you secure payment details.</span>
            </li>
            <li className="flex items-start gap-3">
              <LeafBulletIcon className="w-4 h-4 mt-1 shrink-0" />
              <span>Ask Sapling anything about how gifts are used.</span>
            </li>
          </ul>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[#D4E2C4]/80 shadow-[0_14px_30px_-14px_rgba(35,82,36,0.14)] aspect-[4/3]">
            <img
              src={IMAGES.womenCare}
              alt="Community members tending a native tree"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover block"
            />
          </div>
        </div>

        {/* Right Pledge Form Card */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="soft-card p-7 md:p-9"
          >
            <div>
              <label className="block text-[13px] font-semibold text-[#235224] mb-3">
                Choose an amount (₹)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {PRESET_AMOUNTS.map((amt) => {
                  const active = selectedPreset === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setSelectedPreset(amt)}
                      className={`py-3 text-[13.5px] font-bold rounded-xl border transition-all cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#387634] border-[#387634] text-white shadow-sm'
                          : 'bg-[#F9FBF5] border-[#C7D8BC] text-[#235224] hover:border-[#387634]'
                      }`}
                    >
                      ₹{amt.toLocaleString('en-IN')}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedPreset('other')}
                  className={`py-3 text-[13.5px] font-semibold rounded-xl border transition-all cursor-pointer ${
                    selectedPreset === 'other'
                      ? 'bg-[#387634] border-[#387634] text-white shadow-sm'
                      : 'bg-[#F3F6EE] border-[#C7D8BC] text-[#5B6F58] hover:border-[#387634]'
                  }`}
                >
                  Other
                </button>
              </div>

              {selectedPreset === 'other' && (
                <div className="mt-3">
                  <input
                    type="number"
                    min={50}
                    step={50}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Enter amount in ₹ (e.g. 5000)"
                    className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-4 py-2.5 text-sm text-[#235224] focus:outline-none focus:border-[#387634]"
                  />
                </div>
              )}
            </div>

            <div className="mt-6">
              <label
                htmlFor="donate-frequency"
                className="block text-[13px] font-semibold text-[#235224] mb-2"
              >
                Frequency
              </label>
              <select
                id="donate-frequency"
                value={frequency}
                onChange={(e) =>
                  setFrequency(e.target.value === 'Monthly' ? 'Monthly' : 'One-time')
                }
                className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-4 py-2.5 text-[14px] text-[#235224] focus:outline-none focus:border-[#387634]"
              >
                <option value="One-time">One-time</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <div>
                <label
                  htmlFor="donate-name"
                  className="block text-[13px] font-semibold text-[#235224] mb-2"
                >
                  Full name
                </label>
                <input
                  id="donate-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-4 py-2.5 text-[14px] text-[#235224] focus:outline-none focus:border-[#387634]"
                />
              </div>
              <div>
                <label
                  htmlFor="donate-email"
                  className="block text-[13px] font-semibold text-[#235224] mb-2"
                >
                  Email
                </label>
                <input
                  id="donate-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#C7D8BC] bg-[#F9FBF5] rounded-xl px-4 py-2.5 text-[14px] text-[#235224] focus:outline-none focus:border-[#387634]"
                />
              </div>
            </div>

            {error && (
              <div className="mt-4 bg-[#FDF3EE] border border-[#E5B8A5] rounded-xl text-[#8E3219] px-4 py-2.5 text-xs">
                {error}
              </div>
            )}

            {receipt && (
              <div className="mt-4 bg-[#E6F1D8] border border-[#8DB67B] rounded-xl p-4 text-sm text-[#235224]">
                Thank you! Pledge #{receipt.id} for{' '}
                <strong className="tabular-nums">
                  ₹{receipt.amountInr.toLocaleString('en-IN')}
                </strong>{' '}
                ({receipt.frequency}) has been saved to your Volunteer Pass.
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-7 bg-[#387634] hover:bg-[#2C6128] text-white text-[12px] font-bold tracking-[0.14em] uppercase py-3.5 rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'RECORDING PLEDGE...' : 'PLEDGE YOUR GIFT'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

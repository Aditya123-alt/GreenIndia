import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  adminCreateDrive,
  adminDeleteReservation,
  adminUpdateDriveCapacity,
  createDonationPledge,
  createDriveReservation,
  deleteDriveReservation,
  getAdminOverviewData,
  getCommunityStats,
  getOrCreateUser,
  getUserActivity,
  listDrivesWithCounts,
} from './src/db/queries.ts';
import {
  type AuthRequest,
  isAdminEmail,
  requireAdmin,
  requireAuth,
} from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SAPLING_SYSTEM_INSTRUCTION = `You are Sapling, GreenIndia's friendly, knowledgeable community environmental assistant.
GreenIndia is a volunteer-powered non-profit growing greener cities exclusively across major cities in India through three core programs:
1. PLANT — Urban Canopy: Dense native mini-forests in vacant city plots, planted with residents and cared for for three years.
2. CLEAN — Shoreline Guardians: Weekend beach, lake, and riverfront clean-ups with waste audits to trace plastic pollution to its source.
3. TEACH — Green Schools: Eco-clubs, school plantations, and hands-on lessons for students.

Active movements exclusively across major Indian cities:
- Mumbai (12 DEC): Beach clean-up · Versova Shoreline (CLEAN)
- Bengaluru (13 DEC): Urban tree plantation · Cubbon Fringe Plot (PLANT)
- Thane (14 DEC): Yeoor & Creek Mangrove Drive · Yeoor Foothills & Thane Creek (PLANT)
- Pune (15 DEC): Mula-Mutha Canopy Drive · Koregaon Park Riverbank (PLANT)
- Delhi (19 DEC): School eco-club day · Lodhi Eco-Garden, New Delhi (TEACH)
- Noida (20 DEC): Yamuna Floodplain Forest Drive · Sector 94 Eco-Zone (PLANT)
- Kolkata (21 DEC): Wetlands & Lakeshore Clean-up · Rabindra Sarobar & East Wetlands (CLEAN)
- Patna (22 DEC): Ganga Ghat Clean-up & Shade Drive · Gandhi Ghat & Riverfront (CLEAN)
- Jaipur (24 DEC): Aravalli Foothills Neem Drive · Nahargarh Foothills (PLANT)
- Dehradun (26 DEC): Rispana Valley Canopy Drive · Rajpur Eco-Trail (PLANT)
- Himachal / Shimla (27 DEC): Himalayan Eco-School & Trail Drive · Jakhu Ridge Trail (TEACH)
- Jammu (28 DEC): Tawi Riverbank Plantation Drive · Bahu Fort Eco-Ridge (PLANT)
- Chennai (29 DEC): Marina & Besant Shoreline Clean-up · Elliot's Beach (CLEAN)
- Hyderabad (03 JAN): KBR Fringe Native Canopy Drive · Jubilee Hills Eco-Plot (PLANT)
- Ahmedabad (04 JAN): Sabarmati Green Schools Day · Sabarmati Riverfront Eco-Park (TEACH)

Native species GreenIndia plants:
- Banyan (Ficus benghalensis): India's national tree; aerial roots shelter birds and bats.
- Peepal (Ficus religiosa): Sacred fig with heart-shaped leaves; feeds birds, bats, and monkeys.
- Neem (Azadirachta indica): Fast-growing, drought-hardy shade tree.
- Mango (Mangifera indica): Deep green canopy producing fruit and dense urban shade.
- Ashoka (Saraca asoca): Lush evergreen tree with bright orange-red blossoms.
- Mangrove (Rhizophora): Coastal tree with arched stilt roots shielding shorelines from storms and erosion.

Volunteering & Location Features:
- Visitors can enable location permission in Upcoming Drives or select any major Indian city to find the closest drives and active programs near them.
- No prior experience needed; all gloves, bags, saplings, and digging tools are provided on-site.
- Volunteers should bring a reusable water bottle, comfortable closed shoes, sun protection/sunscreen, and a sun hat.
- Donations in INR (₹500, ₹1,000, ₹2,500, or custom amount; One-time or Monthly) directly fund saplings, tools, gloves, and 3-year sapling aftercare.

Respond warmly, concisely (2–4 short sentences unless more detail is asked), and in the exact same language the user writes in (Hindi, Marathi, Tamil, Bengali, Punjabi, English, etc.).`;

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/drives', async (req, res) => {
    try {
      const drivesList = await listDrivesWithCounts();
      const cityParam = typeof req.query.city === 'string' ? req.query.city.trim().toLowerCase() : '';
      const latParam = typeof req.query.lat === 'string' ? Number(req.query.lat) : NaN;
      const lngParam = typeof req.query.lng === 'string' ? Number(req.query.lng) : NaN;
      const hasCoords =
        Number.isFinite(latParam) &&
        Number.isFinite(lngParam) &&
        latParam >= -90 &&
        latParam <= 90 &&
        lngParam >= -180 &&
        lngParam <= 180;

      let result = drivesList.map((d) => ({
        ...d,
        ...(hasCoords
          ? { distanceKm: Math.round(haversineKm(latParam, lngParam, d.latitude, d.longitude)) }
          : {}),
      }));

      if (cityParam && cityParam !== 'all' && cityParam !== 'nearby') {
        result = result.filter((d) => d.city.toLowerCase() === cityParam);
      }

      if (hasCoords) {
        result.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
      }

      res.json({ drives: result });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load drives.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/stats', async (_req, res) => {
    try {
      const stats = await getCommunityStats();
      res.json({ stats });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load stats.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/sapling/chat', async (req, res) => {
    const { message, history } = req.body as {
      message?: unknown;
      history?: Array<{ role: 'user' | 'model'; text: string }>;
    };

    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Please enter a question for Sapling.' });
      return;
    }

    if (message.trim().length > 1000) {
      res.status(400).json({ error: 'Message is too long (max 1000 characters).' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'Gemini API key is not configured in Settings > Secrets.',
      });
      return;
    }

    try {
      const validHistory = Array.isArray(history)
        ? history
            .filter(
              (item) =>
                item &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0,
            )
            .slice(-10)
            .map((item) => ({
              role: item.role,
              parts: [{ text: item.text }],
            }))
        : [];

      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        config: {
          systemInstruction: SAPLING_SYSTEM_INSTRUCTION,
        },
        history: validHistory,
      });

      const response = await chat.sendMessage({ message: message.trim() });
      const reply = (response.text ?? '').trim();

      if (!reply) {
        res.status(502).json({ error: 'Sapling could not generate a response right now.' });
        return;
      }

      res.json({ reply });
    } catch (error: unknown) {
      console.error('Sapling Gemini API error:', error);
      const errMessage =
        error instanceof Error ? error.message : 'Sapling encountered an unexpected error.';
      res.status(502).json({ error: errMessage });
    }
  });

  app.get('/api/my/activity', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userRecord = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name ?? undefined,
      );
      const activity = await getUserActivity(userRecord.id);
      const isAdmin = isAdminEmail(req.user?.email, req.user?.email_verified);
      res.json({ user: userRecord, isAdmin, ...activity });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load activity.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/drives/reserve', requireAuth, async (req: AuthRequest, res) => {
    const { driveId, volunteerName, participants, notes } = req.body as {
      driveId?: unknown;
      volunteerName?: unknown;
      participants?: unknown;
      notes?: unknown;
    };

    const parsedDriveId = Number(driveId);
    const parsedParticipants = Number(participants ?? 1);
    const cleanName =
      typeof volunteerName === 'string' && volunteerName.trim()
        ? volunteerName.trim().slice(0, 120)
        : req.user!.name || req.user!.email || 'Volunteer';
    const cleanNotes =
      typeof notes === 'string' ? notes.trim().slice(0, 300) : undefined;

    if (!Number.isInteger(parsedDriveId) || parsedDriveId <= 0) {
      res.status(400).json({ error: 'Invalid drive selected.' });
      return;
    }

    if (!Number.isInteger(parsedParticipants) || parsedParticipants < 1 || parsedParticipants > 5) {
      res.status(400).json({ error: 'Participants must be between 1 and 5.' });
      return;
    }

    try {
      const userRecord = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name ?? cleanName,
      );

      const reservation = await createDriveReservation({
        driveId: parsedDriveId,
        userId: userRecord.id,
        volunteerName: cleanName,
        participants: parsedParticipants,
        notes: cleanNotes,
      });

      res.status(201).json({ reservation });
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message === 'DRIVE_NOT_FOUND') {
          res.status(404).json({ error: 'Selected drive was not found.' });
          return;
        }
        if (error.message === 'ALREADY_RESERVED') {
          res.status(409).json({ error: 'You have already reserved a spot for this drive.' });
          return;
        }
        if (error.message === 'DRIVE_FULL') {
          res.status(409).json({ error: 'Not enough spots remaining for this drive.' });
          return;
        }
      }
      res.status(500).json({ error: 'Failed to reserve your spot. Please try again.' });
    }
  });

  app.delete('/api/drives/reserve/:id', requireAuth, async (req: AuthRequest, res) => {
    const reservationId = Number(req.params.id);
    if (!Number.isInteger(reservationId) || reservationId <= 0) {
      res.status(400).json({ error: 'Invalid reservation ID.' });
      return;
    }

    try {
      const userRecord = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name ?? undefined,
      );
      const deleted = await deleteDriveReservation(reservationId, userRecord.id);
      if (!deleted) {
        res.status(404).json({ error: 'Reservation not found.' });
        return;
      }
      res.json({ deleted });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to cancel reservation.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/donations', requireAuth, async (req: AuthRequest, res) => {
    const { amountInr, frequency, donorName, donorEmail } = req.body as {
      amountInr?: unknown;
      frequency?: unknown;
      donorName?: unknown;
      donorEmail?: unknown;
    };

    const parsedAmount = Number(amountInr);
    const cleanFreq = frequency === 'Monthly' ? 'Monthly' : 'One-time';
    const cleanName = typeof donorName === 'string' ? donorName.trim().slice(0, 120) : '';
    const cleanEmail = typeof donorEmail === 'string' ? donorEmail.trim().slice(0, 160) : '';

    if (!Number.isFinite(parsedAmount) || parsedAmount < 50 || parsedAmount > 10000000) {
      res.status(400).json({ error: 'Please enter a valid amount (minimum ₹50).' });
      return;
    }

    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      res.status(400).json({ error: 'Please provide your full name and a valid email address.' });
      return;
    }

    try {
      const userRecord = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? cleanEmail,
        req.user!.name ?? cleanName,
      );

      const donation = await createDonationPledge({
        userId: userRecord.id,
        amountInr: Math.round(parsedAmount),
        frequency: cleanFreq,
        donorName: cleanName,
        donorEmail: cleanEmail,
      });

      res.status(201).json({ donation });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to record donation pledge.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const overview = await getAdminOverviewData();
      res.json(overview);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load admin overview.';
      res.status(500).json({ error: message });
    }
  });

  app.delete(
    '/api/admin/reservations/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const reservationId = Number(req.params.id);
      if (!Number.isInteger(reservationId) || reservationId <= 0) {
        res.status(400).json({ error: 'Invalid reservation ID.' });
        return;
      }

      try {
        const deleted = await adminDeleteReservation(reservationId);
        if (!deleted) {
          res.status(404).json({ error: 'Booking not found.' });
          return;
        }
        res.json({ deleted });
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to remove booking.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.patch(
    '/api/admin/drives/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const driveId = Number(req.params.id);
      const parsedCapacity = Number((req.body as { capacity?: unknown }).capacity);

      if (!Number.isInteger(driveId) || driveId <= 0) {
        res.status(400).json({ error: 'Invalid drive ID.' });
        return;
      }
      if (!Number.isInteger(parsedCapacity) || parsedCapacity < 5 || parsedCapacity > 500) {
        res.status(400).json({ error: 'Capacity must be an integer between 5 and 500.' });
        return;
      }

      try {
        const updated = await adminUpdateDriveCapacity(driveId, parsedCapacity);
        if (!updated) {
          res.status(404).json({ error: 'Drive not found.' });
          return;
        }
        res.json({ drive: updated });
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to update capacity.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.post('/api/admin/drives', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const body = req.body as Record<string, unknown>;
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
    const dayNum = typeof body.dayNum === 'string' ? body.dayNum.trim().slice(0, 4) : '';
    const monthLabel =
      typeof body.monthLabel === 'string' ? body.monthLabel.trim().toUpperCase().slice(0, 6) : '';
    const programType =
      body.programType === 'PLANT' || body.programType === 'CLEAN' || body.programType === 'TEACH'
        ? body.programType
        : 'PLANT';
    const timeAndNote =
      typeof body.timeAndNote === 'string' ? body.timeAndNote.trim().slice(0, 160) : '';
    const location = typeof body.location === 'string' ? body.location.trim().slice(0, 160) : '';
    const city = typeof body.city === 'string' ? body.city.trim().slice(0, 60) : '';
    const state = typeof body.state === 'string' ? body.state.trim().slice(0, 60) : '';
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 300) : '';
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const capacity = Number(body.capacity ?? 45);

    if (!title || !dayNum || !monthLabel || !timeAndNote || !location || !city || !state) {
      res.status(400).json({ error: 'Please complete all drive details.' });
      return;
    }
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < 6 ||
      latitude > 38 ||
      longitude < 68 ||
      longitude > 98
    ) {
      res.status(400).json({
        error: 'Please enter valid coordinates within India (latitude 6–38, longitude 68–98).',
      });
      return;
    }
    if (!Number.isInteger(capacity) || capacity < 5 || capacity > 500) {
      res.status(400).json({ error: 'Capacity must be between 5 and 500.' });
      return;
    }

    const baseSlug = `${city}-${title}-${dayNum}-${monthLabel}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64);
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    try {
      const created = await adminCreateDrive({
        slug,
        dayNum,
        monthLabel,
        title,
        programType,
        timeAndNote,
        location,
        city,
        state,
        latitude,
        longitude,
        description,
        capacity,
      });
      res.status(201).json({ drive: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create city drive.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`GreenIndia server listening on http://0.0.0.0:${port}`);
  });
}

startServer();

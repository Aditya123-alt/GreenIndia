import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { donations, driveReservations, drives, users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName || null,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to sync volunteer profile.', { cause: error });
  }
}

export async function listDrivesWithCounts() {
  try {
    const rows = await db
      .select({
        id: drives.id,
        slug: drives.slug,
        dayNum: drives.dayNum,
        monthLabel: drives.monthLabel,
        title: drives.title,
        programType: drives.programType,
        timeAndNote: drives.timeAndNote,
        location: drives.location,
        city: drives.city,
        state: drives.state,
        latitude: drives.latitude,
        longitude: drives.longitude,
        description: drives.description,
        capacity: drives.capacity,
        reservedSpots: sql<number>`coalesce(sum(${driveReservations.participants}), 0)::int`,
      })
      .from(drives)
      .leftJoin(driveReservations, eq(drives.id, driveReservations.driveId))
      .groupBy(drives.id)
      .orderBy(drives.id);

    return rows;
  } catch (error) {
    console.error('Database query failed in listDrivesWithCounts:', error);
    throw new Error('Failed to load upcoming drives.', { cause: error });
  }
}

export async function getCommunityStats() {
  try {
    const [resCountRow] = await db
      .select({
        totalParticipants: sql<number>`coalesce(sum(${driveReservations.participants}), 0)::int`,
      })
      .from(driveReservations);

    const [donationRow] = await db
      .select({
        totalPledgedInr: sql<number>`coalesce(sum(${donations.amountInr}), 0)::int`,
        pledgeCount: sql<number>`count(*)::int`,
      })
      .from(donations);

    return {
      treesPlanted: 48000,
      beachCleanups: 215,
      plasticTonnes: 96,
      volunteers: 12400 + (resCountRow?.totalParticipants ?? 0),
      totalPledgedInr: donationRow?.totalPledgedInr ?? 0,
      pledgeCount: donationRow?.pledgeCount ?? 0,
    };
  } catch (error) {
    console.error('Database query failed in getCommunityStats:', error);
    throw new Error('Failed to load community impact stats.', { cause: error });
  }
}

export async function createDriveReservation(params: {
  driveId: number;
  userId: number;
  volunteerName: string;
  participants: number;
  notes?: string;
}) {
  try {
    const [drive] = await db.select().from(drives).where(eq(drives.id, params.driveId));
    if (!drive) {
      throw new Error('DRIVE_NOT_FOUND');
    }

    const [existing] = await db
      .select()
      .from(driveReservations)
      .where(
        and(
          eq(driveReservations.driveId, params.driveId),
          eq(driveReservations.userId, params.userId),
        ),
      );

    if (existing) {
      throw new Error('ALREADY_RESERVED');
    }

    const [countRow] = await db
      .select({
        total: sql<number>`coalesce(sum(${driveReservations.participants}), 0)::int`,
      })
      .from(driveReservations)
      .where(eq(driveReservations.driveId, params.driveId));

    const currentTotal = countRow?.total ?? 0;
    if (currentTotal + params.participants > drive.capacity) {
      throw new Error('DRIVE_FULL');
    }

    const [inserted] = await db
      .insert(driveReservations)
      .values({
        driveId: params.driveId,
        userId: params.userId,
        volunteerName: params.volunteerName,
        participants: params.participants,
        notes: params.notes || null,
      })
      .returning();

    return inserted;
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      ['DRIVE_NOT_FOUND', 'ALREADY_RESERVED', 'DRIVE_FULL'].includes(error.message)
    ) {
      throw error;
    }
    console.error('Database query failed in createDriveReservation:', error);
    throw new Error('Could not complete spot reservation.', { cause: error });
  }
}

export async function deleteDriveReservation(reservationId: number, userId: number) {
  try {
    const deleted = await db
      .delete(driveReservations)
      .where(
        and(
          eq(driveReservations.id, reservationId),
          eq(driveReservations.userId, userId),
        ),
      )
      .returning();

    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database query failed in deleteDriveReservation:', error);
    throw new Error('Could not cancel reservation.', { cause: error });
  }
}

export async function createDonationPledge(params: {
  userId: number;
  amountInr: number;
  frequency: string;
  donorName: string;
  donorEmail: string;
}) {
  try {
    const [inserted] = await db
      .insert(donations)
      .values({
        userId: params.userId,
        amountInr: params.amountInr,
        frequency: params.frequency,
        donorName: params.donorName,
        donorEmail: params.donorEmail,
      })
      .returning();

    return inserted;
  } catch (error) {
    console.error('Database query failed in createDonationPledge:', error);
    throw new Error('Could not record donation pledge.', { cause: error });
  }
}

export async function getUserActivity(userId: number) {
  try {
    const myReservations = await db
      .select({
        id: driveReservations.id,
        driveId: driveReservations.driveId,
        volunteerName: driveReservations.volunteerName,
        participants: driveReservations.participants,
        notes: driveReservations.notes,
        createdAt: driveReservations.createdAt,
        driveTitle: drives.title,
        dayNum: drives.dayNum,
        monthLabel: drives.monthLabel,
        timeAndNote: drives.timeAndNote,
        location: drives.location,
        city: drives.city,
        state: drives.state,
      })
      .from(driveReservations)
      .innerJoin(drives, eq(driveReservations.driveId, drives.id))
      .where(eq(driveReservations.userId, userId))
      .orderBy(desc(driveReservations.createdAt));

    const myDonations = await db
      .select()
      .from(donations)
      .where(eq(donations.userId, userId))
      .orderBy(desc(donations.createdAt));

    return { reservations: myReservations, donations: myDonations };
  } catch (error) {
    console.error('Database query failed in getUserActivity:', error);
    throw new Error('Failed to load volunteer activity.', { cause: error });
  }
}

export async function getAdminOverviewData() {
  try {
    const allReservations = await db
      .select({
        id: driveReservations.id,
        driveId: driveReservations.driveId,
        volunteerName: driveReservations.volunteerName,
        volunteerEmail: users.email,
        participants: driveReservations.participants,
        notes: driveReservations.notes,
        createdAt: driveReservations.createdAt,
        driveTitle: drives.title,
        dayNum: drives.dayNum,
        monthLabel: drives.monthLabel,
        location: drives.location,
        city: drives.city,
        state: drives.state,
        programType: drives.programType,
      })
      .from(driveReservations)
      .innerJoin(drives, eq(driveReservations.driveId, drives.id))
      .innerJoin(users, eq(driveReservations.userId, users.id))
      .orderBy(desc(driveReservations.createdAt));

    const allDonations = await db
      .select({
        id: donations.id,
        amountInr: donations.amountInr,
        frequency: donations.frequency,
        donorName: donations.donorName,
        donorEmail: donations.donorEmail,
        createdAt: donations.createdAt,
      })
      .from(donations)
      .orderBy(desc(donations.createdAt));

    const allDrives = await listDrivesWithCounts();

    const [usersCountRow] = await db
      .select({ totalUsers: sql<number>`count(*)::int` })
      .from(users);

    return {
      reservations: allReservations,
      donations: allDonations,
      drives: allDrives,
      totalUsers: usersCountRow?.totalUsers ?? 0,
    };
  } catch (error) {
    console.error('Database query failed in getAdminOverviewData:', error);
    throw new Error('Failed to load admin overview.', { cause: error });
  }
}

export async function adminDeleteReservation(reservationId: number) {
  try {
    const deleted = await db
      .delete(driveReservations)
      .where(eq(driveReservations.id, reservationId))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database query failed in adminDeleteReservation:', error);
    throw new Error('Could not remove reservation.', { cause: error });
  }
}

export async function adminUpdateDriveCapacity(driveId: number, capacity: number) {
  try {
    const updated = await db
      .update(drives)
      .set({ capacity })
      .where(eq(drives.id, driveId))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database query failed in adminUpdateDriveCapacity:', error);
    throw new Error('Could not update drive capacity.', { cause: error });
  }
}

export async function adminCreateDrive(params: {
  slug: string;
  dayNum: string;
  monthLabel: string;
  title: string;
  programType: string;
  timeAndNote: string;
  location: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  description: string;
  capacity: number;
}) {
  try {
    const [inserted] = await db.insert(drives).values(params).returning();
    return inserted;
  } catch (error) {
    console.error('Database query failed in adminCreateDrive:', error);
    throw new Error('Could not create new city drive.', { cause: error });
  }
}


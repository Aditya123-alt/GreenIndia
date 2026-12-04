import { relations } from 'drizzle-orm';
import { doublePrecision, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const drives = pgTable('drives', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  dayNum: text('day_num').notNull(),
  monthLabel: text('month_label').notNull(),
  title: text('title').notNull(),
  programType: text('program_type').notNull(),
  timeAndNote: text('time_and_note').notNull(),
  location: text('location').notNull(),
  city: text('city').notNull().default('Mumbai'),
  state: text('state').notNull().default('Maharashtra'),
  latitude: doublePrecision('latitude').notNull().default(19.076),
  longitude: doublePrecision('longitude').notNull().default(72.8777),
  description: text('description').notNull().default(''),
  capacity: integer('capacity').notNull().default(40),
  createdAt: timestamp('created_at').defaultNow(),
});

export const driveReservations = pgTable('drive_reservations', {
  id: serial('id').primaryKey(),
  driveId: integer('drive_id')
    .references(() => drives.id)
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  volunteerName: text('volunteer_name').notNull(),
  participants: integer('participants').notNull().default(1),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const donations = pgTable('donations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  amountInr: integer('amount_inr').notNull(),
  frequency: text('frequency').notNull(),
  donorName: text('donor_name').notNull(),
  donorEmail: text('donor_email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  reservations: many(driveReservations),
  donations: many(donations),
}));

export const drivesRelations = relations(drives, ({ many }) => ({
  reservations: many(driveReservations),
}));

export const driveReservationsRelations = relations(driveReservations, ({ one }) => ({
  drive: one(drives, {
    fields: [driveReservations.driveId],
    references: [drives.id],
  }),
  user: one(users, {
    fields: [driveReservations.userId],
    references: [users.id],
  }),
}));

export const donationsRelations = relations(donations, ({ one }) => ({
  user: one(users, {
    fields: [donations.userId],
    references: [users.id],
  }),
}));

import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Users table mapped to Firebase Auth UID
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name'),
  grade: text('grade'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relational study session records stored in Cloud SQL PostgreSQL
export const studyRecords = pgTable('study_records', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  subject: text('subject').notNull(),
  topic: text('topic').notNull(),
  focusMinutes: integer('focus_minutes').default(0),
  xpEarned: integer('xp_earned').default(0),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Workspace integration logs (Gmail dispatches, Calendar sync, Sheets exports, Classroom assignments)
export const workspaceLogs = pgTable('workspace_logs', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  service: text('service').notNull(), // 'gmail' | 'calendar' | 'sheets' | 'classroom'
  action: text('action').notNull(),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow(),
});

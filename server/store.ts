import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface ParentFamily {
  familyId: string;
  parentEmail: string;
  hashedPin: string; // SHA-256 or salt-hashed PIN
  students: {
    studentId: string;
    studentName: string;
    grade: string;
    avatar?: string;
  }[];
  createdAt: number;
  /** WhatsApp number in international format, digits only (e.g. 919876543210) */
  parentPhone?: string;
  weeklyReportEnabled?: boolean;
  lastWeeklyReportAt?: number;
}

export interface PairingCodeRecord {
  code: string;
  familyId: string;
  studentId: string;
  studentName: string;
  grade: string;
  expiresAt: number;
}

export interface PairedDevice {
  deviceToken: string;
  familyId: string;
  studentId: string;
  studentName: string;
  grade: string;
  lastActive: number;
  online: boolean;
  userAgent?: string;
}

export interface StudentLockState {
  isLocked: boolean;
  studentId: string;
  familyId: string;
  lockedAt: number;
  endsAt: number | null; // null means "until parent unlocks"
  reason: string;
  createdBy: 'parent' | 'auto_schedule';
  allowedTabs: string[];
  pin?: string;
  hashedPin?: string;
}

export interface StudentTelemetryRecord {
  studentId: string;
  date: string;
  studyMinutes: number;
  quizzesTaken: number;
  averageScore: number;
  completedGoals: number;
  distractionEvents: number;
  lastActive: number;
  recentActivity: {
    title: string;
    category: string;
    timestamp: number;
  }[];
}

export interface TableRoomRecord {
  code: string;
  title: string;
  subject: string;
  hostId: string;
  hostName: string;
  createdAt: number;
  members: {
    id: string;
    name: string;
    grade: string;
    joinedAt: number;
    lastPing: number;
    status: 'studying' | 'break' | 'away';
  }[];
  timer: {
    durationMinutes: number;
    startedAt: number | null;
    isRunning: boolean;
    remainingSeconds: number;
  };
  messages: {
    id: string;
    senderId: string;
    senderName: string;
    text: string;
    timestamp: number;
    isFlagged?: boolean;
  }[];
}

export interface NewsCacheRecord {
  fetchedAt: number;
  articles: any[];
  status: 'live' | 'cached' | 'snapshot';
}

export interface StoreSchema {
  families: Record<string, ParentFamily>;
  pairingCodes: Record<string, PairingCodeRecord>;
  devices: Record<string, PairedDevice>;
  locks: Record<string, StudentLockState>; // keyed by studentId
  telemetry: Record<string, StudentTelemetryRecord>; // keyed by studentId
  rooms: Record<string, TableRoomRecord>; // keyed by room code
  newsCache: Record<string, NewsCacheRecord>;
  otps: Record<string, { otp: string; expiresAt: number; attempts: number }>;
  /** Full telemetry snapshot sent by the student device (quizzes, sessions, questions...) keyed by studentId */
  snapshots: Record<string, any>;
  /** Parent login sessions: token -> { familyId, expiresAt } */
  parentSessions: Record<string, { familyId: string; expiresAt: number }>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'app-store.json');

class PersistentStore {
  private data: StoreSchema;
  private saveTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.data = this.loadFromDisk();
  }

  private loadFromDisk(): StoreSchema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(STORE_FILE)) {
        const raw = fs.readFileSync(STORE_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        return {
          families: parsed.families || {},
          pairingCodes: parsed.pairingCodes || {},
          devices: parsed.devices || {},
          locks: parsed.locks || {},
          telemetry: parsed.telemetry || {},
          rooms: parsed.rooms || {},
          newsCache: parsed.newsCache || {},
          otps: parsed.otps || {},
          snapshots: parsed.snapshots || {},
          parentSessions: parsed.parentSessions || {},
        };
      }
    } catch (err) {
      console.error('[Store] Failed to load store from disk, initializing fresh:', err);
    }
    return {
      families: {},
      pairingCodes: {},
      devices: {},
      locks: {},
      telemetry: {},
      rooms: {},
      newsCache: {},
      otps: {},
      snapshots: {},
      parentSessions: {},
    };
  }

  private flushToDisk() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmpFile = `${STORE_FILE}.tmp.${Date.now()}`;
      fs.writeFileSync(tmpFile, JSON.stringify(this.data, null, 2), 'utf-8');
      fs.renameSync(tmpFile, STORE_FILE);
    } catch (err) {
      console.error('[Store] Error writing store to disk:', err);
    }
  }

  private scheduleSave() {
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      this.flushToDisk();
    }, 200);
  }

  // --- CRYPTO HELPERS ---
  public hashPin(pin: string): string {
    return crypto.createHash('sha256').update(`salt_infinity_2026_${pin.trim()}`).digest('hex');
  }

  public verifyPin(pin: string, hashed: string): boolean {
    const a = Buffer.from(this.hashPin(pin));
    const b = Buffer.from(String(hashed || ''));
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  // --- PARENT & FAMILY PAIRING ---
  /**
   * Create a family, or sign in to an existing one.
   * SECURITY: an existing family's PIN is never overwritten - the correct PIN must be supplied.
   * Returns null when the email exists but the PIN is wrong.
   */
  public createOrGetFamily(parentEmail: string, pin: string): ParentFamily | null {
    const emailKey = parentEmail.toLowerCase().trim();
    for (const fam of Object.values(this.data.families)) {
      if (fam.parentEmail === emailKey) {
        if (!pin || !this.verifyPin(pin, fam.hashedPin)) return null;
        return fam;
      }
    }
    if (!pin || String(pin).trim().length < 4) return null;
    const familyId = `fam_${crypto.randomBytes(6).toString('hex')}`;
    const newFamily: ParentFamily = {
      familyId,
      parentEmail: emailKey,
      hashedPin: this.hashPin(pin),
      students: [],
      createdAt: Date.now(),
      weeklyReportEnabled: true,
    };
    this.data.families[familyId] = newFamily;
    this.scheduleSave();
    return newFamily;
  }

  public familyExists(parentEmail: string): boolean {
    const k = parentEmail.toLowerCase().trim();
    return Object.values(this.data.families).some((f) => f.parentEmail === k);
  }

  public listFamilies(): ParentFamily[] {
    return Object.values(this.data.families);
  }

  public findFamilyByPhone(phoneDigits: string): ParentFamily | undefined {
    return Object.values(this.data.families).find((f) => f.parentPhone && f.parentPhone === phoneDigits);
  }

  public findFamilyByStudent(studentId: string): ParentFamily | undefined {
    return Object.values(this.data.families).find((f) => f.students.some((s) => s.studentId === studentId));
  }

  public updateFamily(familyId: string, patch: Partial<ParentFamily>) {
    const fam = this.data.families[familyId];
    if (!fam) return null;
    Object.assign(fam, patch);
    this.scheduleSave();
    return fam;
  }

  // --- PARENT SESSIONS (login token so only the real parent can lock/unlock/view camera) ---
  public createParentSession(familyId: string): string {
    const token = `ps_${crypto.randomBytes(24).toString('hex')}`;
    this.data.parentSessions[token] = { familyId, expiresAt: Date.now() + 30 * 24 * 3600 * 1000 };
    // prune expired
    for (const [t, v] of Object.entries(this.data.parentSessions)) {
      if (v.expiresAt < Date.now()) delete this.data.parentSessions[t];
    }
    this.scheduleSave();
    return token;
  }

  public getParentSession(token: string): ParentFamily | null {
    const sess = this.data.parentSessions[token];
    if (!sess || sess.expiresAt < Date.now()) return null;
    return this.data.families[sess.familyId] || null;
  }

  public verifyFamilyPin(familyId: string, pin: string): boolean {
    const fam = this.data.families[familyId];
    return Boolean(fam && pin && this.verifyPin(String(pin).trim(), fam.hashedPin));
  }

  // --- TELEMETRY SNAPSHOTS (what the student really did) ---
  public saveSnapshot(studentId: string, snap: any) {
    this.data.snapshots[studentId] = { ...snap, receivedAt: Date.now() };
    this.scheduleSave();
  }
  public getSnapshot(studentId: string): any | null {
    return this.data.snapshots[studentId] || null;
  }

  public getFamily(familyId: string): ParentFamily | undefined {
    return this.data.families[familyId];
  }

  public generatePairingCode(familyId: string, studentName: string, grade: string): PairingCodeRecord {
    // 6-digit numeric pairing code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const studentId = `stu_${crypto.randomBytes(5).toString('hex')}`;
    const record: PairingCodeRecord = {
      code,
      familyId,
      studentId,
      studentName: studentName || 'Scholar',
      grade: grade || 'Class 10',
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
    };
    this.data.pairingCodes[code] = record;
    this.scheduleSave();
    return record;
  }

  public confirmPairing(code: string, userAgent?: string): PairedDevice | null {
    const record = this.data.pairingCodes[code.trim()];
    if (!record) return null;
    if (Date.now() > record.expiresAt) {
      delete this.data.pairingCodes[code.trim()];
      this.scheduleSave();
      return null;
    }

    const deviceToken = `dev_${crypto.randomBytes(16).toString('hex')}`;
    const paired: PairedDevice = {
      deviceToken,
      familyId: record.familyId,
      studentId: record.studentId,
      studentName: record.studentName,
      grade: record.grade,
      lastActive: Date.now(),
      online: true,
      userAgent,
    };
    this.data.devices[deviceToken] = paired;

    // Add student to family if not already present
    const fam = this.data.families[record.familyId];
    if (fam) {
      const exists = fam.students.some((s) => s.studentId === record.studentId);
      if (!exists) {
        fam.students.push({
          studentId: record.studentId,
          studentName: record.studentName,
          grade: record.grade,
        });
      }
    }

    // Code is single-use
    delete this.data.pairingCodes[code.trim()];
    this.scheduleSave();
    return paired;
  }

  public getDevice(deviceToken: string): PairedDevice | undefined {
    return this.data.devices[deviceToken];
  }

  public updateDeviceActivity(deviceToken: string) {
    const dev = this.data.devices[deviceToken];
    if (dev) {
      dev.lastActive = Date.now();
      dev.online = true;
      this.scheduleSave();
    }
  }

  // --- LOCKDOWN SYSTEM ---
  public setLock(
    studentId: string,
    familyId: string,
    durationMinutes: number | null,
    reason: string = 'Parent Study Focus Mode',
    allowedTabs: string[] = ['*']
  ): StudentLockState {
    const endsAt = durationMinutes && durationMinutes > 0 ? Date.now() + durationMinutes * 60 * 1000 : null;
    const lock: StudentLockState = {
      isLocked: true,
      studentId,
      familyId,
      lockedAt: Date.now(),
      endsAt,
      reason,
      createdBy: 'parent',
      allowedTabs: allowedTabs && allowedTabs.length > 0 ? allowedTabs : ['*'],
    };
    this.data.locks[studentId] = lock;
    this.scheduleSave();
    return lock;
  }

  /** Lock as it is sent to browsers: never contains any PIN material. */
  public publicLock(lock: StudentLockState | null | undefined, studentId = ''): Partial<StudentLockState> {
    if (!lock) return { isLocked: false, studentId };
    const { pin: _p, hashedPin: _h, ...safe } = lock as any;
    return safe;
  }

  /** The unlock PIN is the PARENT's family PIN. There are no master / recovery PINs. */
  public verifyLockPin(studentId: string, pin: string, familyId?: string): boolean {
    const cleanPin = String(pin || '').trim();
    if (!cleanPin) return false;
    const lock = this.data.locks[studentId];
    const targetFamId = familyId || lock?.familyId || this.findFamilyByStudent(studentId)?.familyId || '';
    return this.verifyFamilyPin(targetFamId, cleanPin);
  }

  public unlock(studentId: string): boolean {
    const existing = this.data.locks[studentId];
    if (existing) {
      existing.isLocked = false;
      existing.endsAt = Date.now();
      this.scheduleSave();
      return true;
    }
    return false;
  }

  public getLock(studentId: string): StudentLockState | null {
    const lock = this.data.locks[studentId];
    if (!lock) return null;
    // Check if auto-expired
    if (lock.isLocked && lock.endsAt && Date.now() >= lock.endsAt) {
      lock.isLocked = false;
      this.scheduleSave();
    }
    return lock;
  }

  // --- TELEMETRY ---
  /** Overwrites today's derived numbers (the client sends running totals, so adding would double count). */
  public recordTelemetry(studentId: string, data: Partial<StudentTelemetryRecord>) {
    const today = new Date().toISOString().split('T')[0];
    const existing: StudentTelemetryRecord = this.data.telemetry[studentId] || {
      studentId,
      date: today,
      studyMinutes: 0,
      quizzesTaken: 0,
      averageScore: 0,
      completedGoals: 0,
      distractionEvents: 0,
      lastActive: Date.now(),
      recentActivity: [],
    };
    existing.date = today;
    if (data.studyMinutes !== undefined) existing.studyMinutes = data.studyMinutes;
    if (data.quizzesTaken !== undefined) existing.quizzesTaken = data.quizzesTaken;
    if (data.averageScore !== undefined) existing.averageScore = data.averageScore;
    if (data.completedGoals !== undefined) existing.completedGoals = data.completedGoals;
    if (data.distractionEvents !== undefined) existing.distractionEvents = data.distractionEvents;
    existing.lastActive = Date.now();
    if (data.recentActivity && Array.isArray(data.recentActivity)) {
      existing.recentActivity = data.recentActivity.slice(0, 20);
    }
    this.data.telemetry[studentId] = existing;
    this.scheduleSave();
    return existing;
  }

  public getTelemetry(studentId: string): StudentTelemetryRecord | null {
    return this.data.telemetry[studentId] || null;
  }

  // --- TABLE / STUDY ROOMS ---
  public getOrCreateRoom(code: string, title?: string, subject?: string, hostName?: string): TableRoomRecord {
    const cleanCode = code.toUpperCase().trim();
    if (this.data.rooms[cleanCode]) {
      return this.data.rooms[cleanCode];
    }
    const newRoom: TableRoomRecord = {
      code: cleanCode,
      title: title || `Study Room ${cleanCode}`,
      subject: subject || 'General Revision',
      hostId: `host_${Date.now()}`,
      hostName: hostName || 'Lead Scholar',
      createdAt: Date.now(),
      members: [],
      timer: {
        durationMinutes: 25,
        startedAt: null,
        isRunning: false,
        remainingSeconds: 25 * 60,
      },
      messages: [],
    };
    this.data.rooms[cleanCode] = newRoom;
    this.scheduleSave();
    return newRoom;
  }

  public getRoom(code: string): TableRoomRecord | null {
    return this.data.rooms[code.toUpperCase().trim()] || null;
  }

  public updateRoom(room: TableRoomRecord) {
    this.data.rooms[room.code] = room;
    this.scheduleSave();
  }

  // --- NEWS CACHE ---
  public setNewsCache(category: string, articles: any[], status: 'live' | 'cached' | 'snapshot' = 'live') {
    this.data.newsCache[category] = {
      fetchedAt: Date.now(),
      articles,
      status,
    };
    this.scheduleSave();
  }

  public getNewsCache(category: string): NewsCacheRecord | null {
    return this.data.newsCache[category] || null;
  }

  // --- OTPs ---
  public saveOtp(email: string, otp: string): void {
    this.data.otps[email.toLowerCase()] = {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
      attempts: 0,
    };
    this.scheduleSave();
  }

  public verifyOtp(email: string, otp: string): boolean {
    const record = this.data.otps[email.toLowerCase()];
    if (!record) return false;
    if (Date.now() > record.expiresAt) return false;
    record.attempts += 1;
    if (record.attempts > 5) return false;
    const valid = record.otp === otp.trim();
    if (valid) {
      delete this.data.otps[email.toLowerCase()];
      this.scheduleSave();
    }
    return valid;
  }
}

export const store = new PersistentStore();

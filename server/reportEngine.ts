/**
 * Infinity Study Hub - report engine.
 *
 * Builds a parent report from what the student ACTUALLY did:
 *  - quiz answers (accuracy, not just "completed")
 *  - change over time (this week vs last week, first attempt vs latest attempt per topic)
 *  - real study sessions (minutes), not XP
 *  - questions the student asked the AI
 *
 * XP is deliberately NOT used to judge performance.
 */
import { escapeHtml } from './mailer';

export interface ClientQuiz {
  id?: string;
  subject: string;
  topic: string;
  score: number;
  totalQuestions: number;
  percentage?: number;
  timestamp: number;
}
export interface ClientSession {
  subject: string;
  topic?: string;
  startTime: number;
  endTime: number;
  durationMinutes: number;
  dateStr?: string;
}
export interface ClientQuestion {
  timestamp: number;
  category?: string;
  query?: string;
  subjectTag?: string;
  safetyStatus?: string;
}
export interface TelemetrySnapshot {
  studentName?: string;
  studentClass?: string;
  xp?: number;
  streak?: number;
  quizzes?: ClientQuiz[];
  studySessions?: ClientSession[];
  questionLogs?: ClientQuestion[];
  distractionAlertsCount?: number;
  receivedAt?: number;
}

const DAY = 86_400_000;
const pct = (q: ClientQuiz) =>
  q.totalQuestions > 0 ? Math.round((q.score / q.totalQuestions) * 100) : Math.round(q.percentage || 0);
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

export interface SubjectRow {
  subject: string;
  minutes: number;
  quizzes: number;
  avgScore: number | null;
  prevAvgScore: number | null;
  change: number | null; // percentage points vs previous period
}
export interface TopicChange {
  topic: string;
  subject: string;
  firstScore: number;
  latestScore: number;
  attempts: number;
  change: number;
}
export interface ReportData {
  studentName: string;
  studentClass: string;
  periodLabel: string;
  hasData: boolean;
  totalMinutes: number;
  prevTotalMinutes: number;
  activeDays: number;
  quizCount: number;
  avgScore: number | null;
  prevAvgScore: number | null;
  scoreChange: number | null;
  questionsAsked: number;
  distractionAlerts: number;
  streak: number;
  subjects: SubjectRow[];
  improved: TopicChange[];
  declined: TopicChange[];
  weakTopics: { topic: string; subject: string; score: number }[];
  strongTopics: { topic: string; subject: string; score: number }[];
  headline: string;
  recommendations: string[];
}

export function buildReport(snap: TelemetrySnapshot | null | undefined, days = 7, now = Date.now()): ReportData {
  const s = snap || {};
  const from = now - days * DAY;
  const prevFrom = from - days * DAY;

  const quizzes = (s.quizzes || []).filter((q) => q && q.timestamp);
  const sessions = (s.studySessions || []).filter((x) => x && x.startTime);
  const questions = (s.questionLogs || []).filter((x) => x && x.timestamp);

  const inWin = <T extends { timestamp?: number; startTime?: number }>(x: T, a: number, b: number) => {
    const t = (x.timestamp ?? x.startTime) as number;
    return t >= a && t < b;
  };

  const qNow = quizzes.filter((q) => inWin(q, from, now + 1));
  const qPrev = quizzes.filter((q) => inWin(q, prevFrom, from));
  const sNow = sessions.filter((x) => inWin(x, from, now + 1));
  const sPrev = sessions.filter((x) => inWin(x, prevFrom, from));
  const askedNow = questions.filter((x) => inWin(x, from, now + 1));

  const totalMinutes = Math.round(sNow.reduce((a, x) => a + (x.durationMinutes || 0), 0));
  const prevTotalMinutes = Math.round(sPrev.reduce((a, x) => a + (x.durationMinutes || 0), 0));
  const activeDays = new Set(sNow.map((x) => new Date(x.startTime).toDateString())).size;

  const avgScore = avg(qNow.map(pct));
  const prevAvgScore = avg(qPrev.map(pct));
  const scoreChange = avgScore !== null && prevAvgScore !== null ? avgScore - prevAvgScore : null;

  // Per subject
  const subjNames = new Set<string>([...qNow.map((q) => q.subject), ...qPrev.map((q) => q.subject), ...sNow.map((x) => x.subject)]);
  const subjects: SubjectRow[] = [...subjNames]
    .filter(Boolean)
    .map((name) => {
      const a = qNow.filter((q) => q.subject === name).map(pct);
      const b = qPrev.filter((q) => q.subject === name).map(pct);
      const av = avg(a);
      const pv = avg(b);
      return {
        subject: name,
        minutes: Math.round(sNow.filter((x) => x.subject === name).reduce((t, x) => t + (x.durationMinutes || 0), 0)),
        quizzes: a.length,
        avgScore: av,
        prevAvgScore: pv,
        change: av !== null && pv !== null ? av - pv : null,
      };
    })
    .sort((x, y) => y.minutes - x.minutes);

  // Per topic: first attempt vs latest attempt (this is how we measure "did they actually learn")
  const byTopic = new Map<string, ClientQuiz[]>();
  for (const q of quizzes) {
    const k = `${q.subject}||${q.topic}`;
    byTopic.set(k, [...(byTopic.get(k) || []), q]);
  }
  const improved: TopicChange[] = [];
  const declined: TopicChange[] = [];
  const weakTopics: ReportData['weakTopics'] = [];
  const strongTopics: ReportData['strongTopics'] = [];
  for (const [k, arr] of byTopic) {
    const sorted = [...arr].sort((a, b) => a.timestamp - b.timestamp);
    const [subject, topic] = k.split('||');
    const first = pct(sorted[0]);
    const latest = pct(sorted[sorted.length - 1]);
    if (sorted.length >= 2) {
      const row = { topic, subject, firstScore: first, latestScore: latest, attempts: sorted.length, change: latest - first };
      if (row.change >= 10) improved.push(row);
      if (row.change <= -10) declined.push(row);
    }
    if (sorted[sorted.length - 1].timestamp >= prevFrom) {
      if (latest < 60) weakTopics.push({ topic, subject, score: latest });
      if (latest >= 80) strongTopics.push({ topic, subject, score: latest });
    }
  }
  improved.sort((a, b) => b.change - a.change);
  declined.sort((a, b) => a.change - b.change);
  weakTopics.sort((a, b) => a.score - b.score);
  strongTopics.sort((a, b) => b.score - a.score);

  const hasData = sNow.length + qNow.length + askedNow.length > 0;
  const name = s.studentName || 'Your child';

  let headline: string;
  if (!hasData) {
    headline = `${name} did not use Infinity Study Hub in the last ${days} days.`;
  } else if (scoreChange !== null && scoreChange >= 5) {
    headline = `${name}'s quiz accuracy improved by ${scoreChange} points compared to the previous ${days} days.`;
  } else if (scoreChange !== null && scoreChange <= -5) {
    headline = `${name}'s quiz accuracy dropped by ${Math.abs(scoreChange)} points compared to the previous ${days} days.`;
  } else if (avgScore !== null) {
    headline = `${name} averaged ${avgScore}% on quizzes this period, studying ${totalMinutes} minutes over ${activeDays} day(s).`;
  } else {
    headline = `${name} studied ${totalMinutes} minutes over ${activeDays} day(s), but took no quizzes yet.`;
  }

  const recommendations: string[] = [];
  if (!hasData) recommendations.push('Ask your child to open the app for 20 focused minutes today.');
  if (weakTopics.length)
    recommendations.push(`Revise together: ${weakTopics.slice(0, 3).map((w) => `${w.topic} (${w.score}%)`).join(', ')}.`);
  if (hasData && qNow.length === 0) recommendations.push('No quizzes were taken - a short quiz after each chapter shows what really sticks.');
  if (activeDays > 0 && activeDays < Math.min(4, days)) recommendations.push('Studying on more days (even 15 minutes) works better than one long session.');
  if ((s.distractionAlertsCount || 0) >= 5) recommendations.push('Several distraction alerts were recorded - consider a short Focus Lock during study hours.');
  if (declined.length) recommendations.push(`Scores fell on ${declined[0].topic}; a quick concept revision may help.`);
  if (!recommendations.length) recommendations.push('Keep the routine going - consistency is showing in the results.');

  return {
    studentName: name,
    studentClass: s.studentClass || '',
    periodLabel: `Last ${days} days`,
    hasData,
    totalMinutes,
    prevTotalMinutes,
    activeDays,
    quizCount: qNow.length,
    avgScore,
    prevAvgScore,
    scoreChange,
    questionsAsked: askedNow.length,
    distractionAlerts: s.distractionAlertsCount || 0,
    streak: s.streak || 0,
    subjects,
    improved: improved.slice(0, 5),
    declined: declined.slice(0, 5),
    weakTopics: weakTopics.slice(0, 5),
    strongTopics: strongTopics.slice(0, 5),
    headline,
    recommendations,
  };
}

const arrow = (n: number | null) => (n === null ? '-' : n > 0 ? `▲ +${n}` : n < 0 ? `▼ ${n}` : '■ 0');

export function reportToHtml(r: ReportData): string {
  const card = (label: string, value: string) =>
    `<td style="padding:6px;"><div style="background:#0b1020;border:1px solid #26305a;border-radius:12px;padding:12px;text-align:center;">
      <div style="font-size:22px;font-weight:700;color:#fff;">${escapeHtml(value)}</div>
      <div style="font-size:11px;color:#8da0d6;margin-top:2px;">${escapeHtml(label)}</div></div></td>`;
  const rows = r.subjects
    .map(
      (x) => `<tr><td style="padding:8px;border-bottom:1px solid #26305a;">${escapeHtml(x.subject)}</td>
      <td style="padding:8px;border-bottom:1px solid #26305a;text-align:right;">${x.minutes} min</td>
      <td style="padding:8px;border-bottom:1px solid #26305a;text-align:right;">${x.avgScore === null ? '-' : x.avgScore + '%'}</td>
      <td style="padding:8px;border-bottom:1px solid #26305a;text-align:right;">${arrow(x.change)}</td></tr>`
    )
    .join('');
  const li = (xs: string[]) => xs.map((t) => `<li style="margin:4px 0;">${escapeHtml(t)}</li>`).join('');
  return `
  <p style="font-size:16px;color:#fff;margin-top:0;"><b>${escapeHtml(r.headline)}</b></p>
  <table width="100%" cellpadding="0" cellspacing="0"><tr>
    ${card('Study time', `${r.totalMinutes} min`)}${card('Days active', String(r.activeDays))}
    ${card('Quiz accuracy', r.avgScore === null ? '-' : r.avgScore + '%')}${card('Change', arrow(r.scoreChange))}
  </tr></table>
  ${rows ? `<h3 style="color:#fff;margin:20px 0 6px;">By subject</h3>
  <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#dbe4ff;border-collapse:collapse;">
  <tr style="color:#8da0d6;font-size:12px;"><td style="padding:8px;">Subject</td><td style="padding:8px;text-align:right;">Time</td><td style="padding:8px;text-align:right;">Quiz avg</td><td style="padding:8px;text-align:right;">vs last period</td></tr>${rows}</table>` : ''}
  ${r.improved.length ? `<h3 style="color:#34d399;margin:20px 0 6px;">Improved after practice</h3><ul style="padding-left:18px;margin:0;">${li(r.improved.map((t) => `${t.topic}: ${t.firstScore}% → ${t.latestScore}% over ${t.attempts} attempts`))}</ul>` : ''}
  ${r.weakTopics.length ? `<h3 style="color:#fbbf24;margin:20px 0 6px;">Needs attention</h3><ul style="padding-left:18px;margin:0;">${li(r.weakTopics.map((t) => `${t.topic} (${t.subject}) - ${t.score}%`))}</ul>` : ''}
  <h3 style="color:#fff;margin:20px 0 6px;">What you can do</h3><ul style="padding-left:18px;margin:0;">${li(r.recommendations)}</ul>
  <p style="font-size:12px;color:#7f8bb5;margin-top:20px;">Based on quiz answers, study sessions and questions your child actually did in the app. XP is not used to judge performance.</p>`;
}

export function reportToWhatsApp(r: ReportData): string {
  const lines = [
    `*${r.studentName}${r.studentClass ? ' (' + r.studentClass + ')' : ''} - ${r.periodLabel}*`,
    r.headline,
    '',
    `Study time: ${r.totalMinutes} min on ${r.activeDays} day(s)`,
    `Quiz accuracy: ${r.avgScore === null ? 'no quizzes' : r.avgScore + '%'}${r.scoreChange !== null ? ` (${arrow(r.scoreChange)} pts)` : ''}`,
    `Questions asked to AI: ${r.questionsAsked}`,
  ];
  if (r.improved.length) lines.push('', '*Improved:* ' + r.improved.slice(0, 3).map((t) => `${t.topic} ${t.firstScore}→${t.latestScore}%`).join(', '));
  if (r.weakTopics.length) lines.push('*Needs work:* ' + r.weakTopics.slice(0, 3).map((t) => `${t.topic} ${t.score}%`).join(', '));
  lines.push('', r.recommendations[0]);
  return lines.join('\n');
}

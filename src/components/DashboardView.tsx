import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Pencil,
  Target,
  Timer,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardMetrics, ExamItem, SmartAlert, StudySession } from '../types';
import type { ExamInsight } from '../lib/analytics';
import {
  formatDuration,
  formatHoursCompact,
  formatShortDate,
} from '../lib/dateUtils';
import { SmartAlertsPanel } from './SmartAlertsPanel';
import { ExamCountdownCard } from './ExamCountdownCard';
import { SessionItem } from './SessionItem';

interface DashboardViewProps {
  userName: string;
  metrics: DashboardMetrics;
  examInsights: ExamInsight[];
  recentSessions: StudySession[];
  onEditName: () => void;
  onEditGoal: () => void;
  onOpenTimer: () => void;
  onOpenNotifications: () => void;
  onAddExam: () => void;
  onEditExam: (exam: ExamItem) => void;
  onDeleteExam: (exam: ExamItem) => void;
  onAlertAction: (alert: SmartAlert) => void;
  onLogSubject: (subject: string) => void;
  onViewHistory: () => void;
  onEditSession: (session: StudySession) => void;
  onDeleteSession: (session: StudySession) => void;
}

interface CustomTooltipPayloadItem {
  payload?: {
    name?: string;
    label?: string;
    shortDay?: string;
    minutes: number;
    avgConfidence?: number;
    sessions?: number;
    color?: string;
  };
}

function SubjectTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-2xl border border-[#DCD4C6] bg-[#FCFBF7] px-3.5 py-2.5 shadow-[6px_6px_14px_rgba(43,58,74,0.14)]">
      <div className="flex items-center gap-2 text-xs font-bold text-[#2B3A4A]">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color ?? '#2B3A4A' }}
        />
        {item.name}
      </div>
      <div className="mt-1 text-sm font-bold text-[#C26D53]">
        {formatDuration(item.minutes)}
      </div>
      {item.avgConfidence !== undefined && (
        <div className="mt-0.5 text-[11px] font-medium text-[#665F54]">
          Avg confidence: {item.avgConfidence.toFixed(1)}/5 · {item.sessions}{' '}
          {item.sessions === 1 ? 'session' : 'sessions'}
        </div>
      )}
    </div>
  );
}

function DailyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-2xl border border-[#DCD4C6] bg-[#FCFBF7] px-3.5 py-2.5 shadow-[6px_6px_14px_rgba(43,58,74,0.14)]">
      <div className="text-xs font-bold text-[#2B3A4A]">
        {item.shortDay}, {item.label}
      </div>
      <div className="mt-0.5 text-sm font-bold text-[#5F8467]">
        {item.minutes > 0 ? formatDuration(item.minutes) : 'Rest day'}
      </div>
    </div>
  );
}

export function DashboardView({
  userName,
  metrics,
  examInsights,
  recentSessions,
  onEditName,
  onEditGoal,
  onOpenTimer,
  onOpenNotifications,
  onAddExam,
  onEditExam,
  onDeleteExam,
  onAlertAction,
  onLogSubject,
  onViewHistory,
  onEditSession,
  onDeleteSession,
}: DashboardViewProps) {
  const [chartScope, setChartScope] = useState<'7d' | 'all'>('7d');
  const firstName = userName ? userName.split(/\s+/)[0] : '';

  const chartData = metrics.subjectStats
    .map((s) => ({
      name: s.subject,
      minutes: chartScope === '7d' ? s.weeklyMinutes : s.totalMinutes,
      hours:
        Math.round(
          ((chartScope === '7d' ? s.weeklyMinutes : s.totalMinutes) / 60) * 10
        ) / 10,
      avgConfidence: s.avgConfidence,
      sessions: chartScope === '7d' ? s.weeklySessionCount : s.sessionCount,
      color: s.color,
    }))
    .filter((d) => d.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);

  const hasChartData = chartData.length > 0;
  const goalReached = metrics.weeklyMinutes >= metrics.goalHours * 60;

  return (
    <div className="animate-fade-up space-y-6 sm:space-y-7">
      {/* Subtle personalized greeting bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <h1 className="font-display text-2xl font-semibold text-[#2B3A4A] sm:text-3xl">
            {firstName ? `Welcome back, ${firstName}` : 'Your Study Dashboard'}
          </h1>
          <button
            type="button"
            onClick={onEditName}
            title="Edit your name"
            aria-label="Edit your name"
            className="neu-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#665F54] hover:text-[#2B3A4A]"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenTimer}
          className="neu-btn flex cursor-pointer items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#2B3A4A]"
        >
          <Timer className="h-4 w-4 text-[#C26D53]" />
          Start Focus Timer
        </button>
      </div>

      {/* Dynamic Smart Alerts (F6) */}
      <SmartAlertsPanel
        alerts={metrics.alerts}
        onAlertAction={onAlertAction}
        onOpenNotifications={onOpenNotifications}
      />

      {/* 3 Primary KPI Cards (F5) */}
      <section aria-label="Study summary" className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        {/* Total hours in last 7 days */}
        <article className="neu-card flex flex-col justify-between p-5 sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold tracking-wider text-[#5A6772] uppercase">
                Last 7 Days
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#827A6E]">
                {formatShortDate(metrics.weekStartStr)} – {formatShortDate(metrics.weekEndStr)}
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D6DCE3] text-[#2B3A4A]">
              <Clock className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-4xl font-semibold tracking-tight text-[#2B3A4A]">
              {metrics.weeklyHours.toFixed(1)}
            </span>
            <span className="text-sm font-semibold text-[#665F54]">
              {metrics.weeklyHours === 1 ? 'hour' : 'hours'}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCD4C6]/60 pt-3 text-xs font-medium text-[#5F5A52]">
            <span>
              {metrics.weeklySessionCount}{' '}
              {metrics.weeklySessionCount === 1 ? 'session' : 'sessions'} ·{' '}
              {metrics.daysStudiedThisWeek}/7 days active
            </span>
            {metrics.currentStreak > 0 && (
              <span className="rounded-full bg-[#2B3A4A] px-2.5 py-0.5 text-[11px] font-semibold text-[#F7F4EE]">
                {metrics.currentStreak}d streak
              </span>
            )}
          </div>
        </article>

        {/* Weekly Goal Progress */}
        <article className="neu-card flex flex-col justify-between p-5 sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold tracking-wider text-[#5A6772] uppercase">
                Weekly Goal
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#827A6E]">
                Target: {formatHoursCompact(metrics.goalHours)} per week
              </div>
            </div>
            <button
              type="button"
              onClick={onEditGoal}
              className="neu-btn flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-[#2B3A4A]"
              aria-label="Edit weekly goal"
            >
              <Pencil className="h-3 w-3 text-[#C26D53]" />
              Edit
            </button>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-4xl font-semibold tracking-tight text-[#2B3A4A]">
                {metrics.progressPercent}%
              </span>
              <span
                className={`text-xs font-bold ${
                  goalReached ? 'text-[#4C7055]' : 'text-[#A6563E]'
                }`}
              >
                {goalReached
                  ? 'Goal achieved!'
                  : `${formatHoursCompact(metrics.remainingHours)} to go`}
              </span>
            </div>

            {/* Neumorphic inset progress track */}
            <div
              className="neu-inset-sm mt-3 h-4 w-full overflow-hidden rounded-full p-0.5"
              role="progressbar"
              aria-valuenow={metrics.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Weekly study hours progress"
            >
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${Math.max(metrics.weeklyMinutes > 0 ? 5 : 0, metrics.progressPercent)}%`,
                  background: goalReached
                    ? 'linear-gradient(90deg, #84A98C 0%, #5F8467 100%)'
                    : 'linear-gradient(90deg, #C26D53 0%, #D18A6E 55%, #84A98C 100%)',
                }}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#DCD4C6]/60 pt-3 text-xs font-medium text-[#5F5A52]">
            <span className="inline-flex items-center gap-1">
              <Target className="h-3.5 w-3.5 text-[#5F8467]" />
              {formatHoursCompact(metrics.weeklyHours)} / {formatHoursCompact(metrics.goalHours)}
            </span>
            <span>All-time: {formatHoursCompact(metrics.totalHours)}</span>
          </div>
        </article>

        {/* Weakest Subject (lowest average confidence, only if < 4) */}
        <article className="neu-card flex flex-col justify-between p-5 sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold tracking-wider text-[#5A6772] uppercase">
                Weakest Subject
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#827A6E]">
                {metrics.weakestSubject
                  ? 'Lowest avg confidence'
                  : 'Confidence check'}
              </div>
            </div>
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                metrics.subjectStats.length > 0 && !metrics.weakestSubject
                  ? 'bg-[#D3E1D6] text-[#4C7055]'
                  : 'bg-[#E9CFC6] text-[#A6563E]'
              }`}
            >
              {metrics.subjectStats.length > 0 && !metrics.weakestSubject ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <AlertCircle className="h-5 w-5" />
              )}
            </div>
          </div>

          {metrics.weakestSubject ? (
            <>
              <div className="mt-4">
                <div className="font-display text-3xl leading-tight font-semibold tracking-tight text-[#2B3A4A]">
                  {metrics.weakestSubject.subject}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((dot) => {
                      const filled = dot <= Math.round(metrics.weakestSubject!.avgConfidence);
                      return (
                        <span
                          key={dot}
                          className="h-2.5 w-5 rounded-full transition-colors"
                          style={{
                            backgroundColor: filled ? '#C26D53' : '#DCD4C6',
                          }}
                        />
                      );
                    })}
                  </div>
                  <span className="text-xs font-bold text-[#A6563E]">
                    {metrics.weakestSubject.avgConfidence.toFixed(1)} / 5
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#DCD4C6]/60 pt-3 text-xs font-medium text-[#5F5A52]">
                <span>
                  {metrics.weakestSubject.daysSinceLastStudied === 0
                    ? 'Studied today'
                    : `Last: ${metrics.weakestSubject.daysSinceLastStudied}d ago`}
                </span>
                <button
                  type="button"
                  onClick={() => onLogSubject(metrics.weakestSubject!.subject)}
                  className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#2B3A4A] hover:text-[#C26D53]"
                >
                  Revise now
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : metrics.subjectStats.length > 0 ? (
            <>
              <div className="mt-4">
                <div className="font-display text-2xl leading-tight font-semibold tracking-tight text-[#4C7055]">
                  Everything is good.
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5F5A52]">
                  {metrics.subjectStats.every((s) => s.avgConfidence === 5)
                    ? 'You don’t have any weakest subject currently.'
                    : 'Your progress is good.'}
                </p>
              </div>

              <div className="mt-4 border-t border-[#DCD4C6]/60 pt-3 text-xs font-medium text-[#4C7055]">
                All subjects at 4.0/5 confidence or higher
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-[#665F54]">
              Log a session to detect which subject needs extra support.
            </p>
          )}
        </article>
      </section>

      {/* Exam Countdown Section */}
      <ExamCountdownCard
        insights={examInsights}
        onAddExam={onAddExam}
        onEditExam={onEditExam}
        onDeleteExam={onDeleteExam}
        onStudySubject={onLogSubject}
      />

      {/* Charts Grid */}
      <section aria-label="Study charts" className="grid gap-5 lg:grid-cols-12">
        {/* Study Time per Subject */}
        <article className="neu-card p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#2B3A4A]">
                Study Time per Subject
              </h2>
              <p className="text-xs text-[#665F54]">
                {chartScope === '7d'
                  ? 'Minutes logged across the last 7 days'
                  : 'All saved minutes by subject'}
              </p>
            </div>
            <div className="neu-inset-sm flex items-center gap-1 p-1">
              <button
                type="button"
                onClick={() => setChartScope('7d')}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  chartScope === '7d'
                    ? 'neu-pill-active'
                    : 'text-[#5A6772] hover:text-[#2B3A4A]'
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setChartScope('all')}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  chartScope === 'all'
                    ? 'neu-pill-active'
                    : 'text-[#5A6772] hover:text-[#2B3A4A]'
                }`}
              >
                All Time
              </button>
            </div>
          </div>

          <div className="mt-5 h-64 w-full sm:h-72">
            {hasChartData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#DCD4C6"
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: '#665F54', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}m`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={92}
                    tick={{ fill: '#2B3A4A', fontSize: 12, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(43, 58, 74, 0.05)', radius: 10 }}
                    content={<SubjectTooltip />}
                  />
                  <Bar
                    dataKey="minutes"
                    radius={[0, 10, 10, 0]}
                    barSize={24}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="neu-inset flex h-full flex-col items-center justify-center p-6 text-center">
                <BarChart3 className="h-8 w-8 text-[#9B9386]" />
                <p className="mt-2 text-sm font-semibold text-[#2B3A4A]">
                  No sessions in the last 7 days
                </p>
                <p className="mt-1 text-xs text-[#665F54]">
                  Switch to All Time or log a new session to populate this chart.
                </p>
              </div>
            )}
          </div>
        </article>

        {/* Daily Rhythm */}
        <article className="neu-card p-5 sm:p-6 lg:col-span-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#2B3A4A]">
              Daily Rhythm
            </h2>
            <p className="text-xs text-[#665F54]">
              Minutes studied each day over the last 7 days
            </p>
          </div>

          <div className="mt-5 h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.dailyBreakdown}
                margin={{ top: 10, right: 6, left: -16, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#DCD4C6"
                />
                <XAxis
                  dataKey="shortDay"
                  tick={{ fill: '#5A6772', fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#665F54', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}m`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(132, 169, 140, 0.12)', radius: 8 }}
                  content={<DailyTooltip />}
                />
                <Bar dataKey="minutes" radius={[10, 10, 4, 4]} maxBarSize={36}>
                  {metrics.dailyBreakdown.map((entry) => {
                    const isToday = entry.date === metrics.todayStr;
                    return (
                      <Cell
                        key={entry.date}
                        fill={
                          entry.minutes === 0
                            ? '#DDD6C9'
                            : isToday
                              ? '#C26D53'
                              : '#84A98C'
                        }
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center justify-center gap-4 text-[11px] font-medium text-[#665F54]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C26D53]" />
              Today
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#84A98C]" />
              Earlier days
            </span>
          </div>
        </article>
      </section>

      {/* Recent Sessions preview */}
      <section aria-label="Recent sessions" className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-xl font-semibold text-[#2B3A4A]">
            Recent Sessions
          </h2>
          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#C26D53] hover:text-[#A6563E]"
          >
            View all history
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {recentSessions.map((session) => (
            <SessionItem
              key={session.id}
              session={session}
              todayStr={metrics.todayStr}
              onEdit={onEditSession}
              onDelete={onDeleteSession}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

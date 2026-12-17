import { AlertCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';

function parseLocalDate(iso: string): { year: number; month: number; day: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const test = new Date(y, m - 1, d);
  if (
    test.getFullYear() !== y ||
    test.getMonth() !== m - 1 ||
    test.getDate() !== d
  ) {
    return null;
  }
  return { year: y, month: m, day: d };
}

function daysInMonth(year: number, month1Based: number): number {
  return new Date(year, month1Based, 0).getDate();
}

function formatTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function AgeCalculatorPage() {
  const tool = getToolBySlug('age-calculator')!;
  const todayIso = useMemo(() => formatTodayIso(), []);
  const [dob, setDob] = useState('1996-05-14');
  const [asOf, setAsOf] = useState(todayIso);

  const calculation = useMemo(() => {
    const birth = parseLocalDate(dob);
    const target = parseLocalDate(asOf);

    if (!birth || !target) {
      return { valid: false as const, error: 'Please select valid dates for both fields.' };
    }

    const birthUtc = Date.UTC(birth.year, birth.month - 1, birth.day);
    const targetUtc = Date.UTC(target.year, target.month - 1, target.day);

    if (targetUtc < birthUtc) {
      return {
        valid: false as const,
        error: 'The "Calculate Age As Of" date must be on or after the Date of Birth.',
      };
    }

    let years = target.year - birth.year;
    let months = target.month - birth.month;
    let days = target.day - birth.day;

    if (days < 0) {
      const prevMonth = target.month === 1 ? 12 : target.month - 1;
      const prevYear = target.month === 1 ? target.year - 1 : target.year;
      days += daysInMonth(prevYear, prevMonth);
      months -= 1;
    }

    if (months < 0) {
      months += 12;
      years -= 1;
    }

    const totalDays = Math.round((targetUtc - birthUtc) / 86_400_000);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    const totalHours = totalDays * 24;

    // Next birthday relative to `target`
    let nextBdayYear = target.year;
    const maxDayInYear = daysInMonth(nextBdayYear, birth.month);
    const bdayDayThisYear = Math.min(birth.day, maxDayInYear);
    let nextBdayUtc = Date.UTC(nextBdayYear, birth.month - 1, bdayDayThisYear);

    if (nextBdayUtc <= targetUtc) {
      nextBdayYear += 1;
      const maxDayNext = daysInMonth(nextBdayYear, birth.month);
      nextBdayUtc = Date.UTC(
        nextBdayYear,
        birth.month - 1,
        Math.min(birth.day, maxDayNext),
      );
    }
    const daysUntilBirthday = Math.round((nextBdayUtc - targetUtc) / 86_400_000);

    const bornDayName = WEEKDAYS[new Date(birth.year, birth.month - 1, birth.day).getDay()];
    const nextBdayDate = new Date(nextBdayUtc);
    const nextBdayDayName = WEEKDAYS[nextBdayDate.getUTCDay()];

    return {
      valid: true as const,
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      totalDays,
      totalHours,
      daysUntilBirthday,
      bornDayName,
      nextBdayDayName,
    };
  }, [dob, asOf]);

  return (
    <ToolPageShell tool={tool}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="age-dob"
            className="block text-sm font-medium text-slate-700"
          >
            Date of Birth
          </label>
          <input
            id="age-dob"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="age-as-of"
              className="block text-sm font-medium text-slate-700"
            >
              Calculate Age As Of
            </label>
            {asOf !== todayIso && (
              <button
                type="button"
                onClick={() => setAsOf(todayIso)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Reset to Today
              </button>
            )}
          </div>
          <input
            id="age-as-of"
            type="date"
            value={asOf}
            onChange={(e) => setAsOf(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {!calculation.valid ? (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{calculation.error}</span>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-violet-50/70 p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Exact Age
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <div>
                <span className="font-mono text-4xl font-extrabold text-slate-900 tabular-nums sm:text-5xl">
                  {calculation.years}
                </span>
                <span className="ml-2 text-base font-medium text-slate-600">
                  {calculation.years === 1 ? 'year' : 'years'}
                </span>
              </div>
              <div>
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums sm:text-4xl">
                  {calculation.months}
                </span>
                <span className="ml-2 text-base font-medium text-slate-600">
                  {calculation.months === 1 ? 'month' : 'months'}
                </span>
              </div>
              <div>
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums sm:text-4xl">
                  {calculation.days}
                </span>
                <span className="ml-2 text-base font-medium text-slate-600">
                  {calculation.days === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Born on a <strong className="text-slate-900">{calculation.bornDayName}</strong> ·
              Next birthday in{' '}
              <strong className="font-mono text-blue-700 tabular-nums">
                {calculation.daysUntilBirthday}
              </strong>{' '}
              days (falls on {calculation.nextBdayDayName}).
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Total Months</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {calculation.totalMonths.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Total Weeks</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {calculation.totalWeeks.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Total Days</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {calculation.totalDays.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Total Hours</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                {calculation.totalHours.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}

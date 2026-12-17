import { AlertCircle, Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';

type UnitSystem = 'metric' | 'imperial';

interface BmiCategory {
  label: string;
  rangeText: string;
  badgeClass: string;
  summary: string;
}

function getBmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      rangeText: 'Below 18.5',
      badgeClass: 'border-sky-200 bg-sky-50 text-sky-800',
      summary:
        'A BMI below 18.5 falls into the standard underweight screening bracket.',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Normal Weight Range',
      rangeText: '18.5 – 24.9',
      badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      summary:
        'A BMI between 18.5 and 24.9 falls within the standard adult reference range.',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Overweight',
      rangeText: '25.0 – 29.9',
      badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
      summary:
        'A BMI between 25.0 and 29.9 sits in the overweight screening category.',
    };
  }
  return {
    label: 'Obesity',
    rangeText: '30.0 or higher',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-800',
    summary:
      'A BMI of 30.0 or above falls in the obesity screening category.',
  };
}

export function BmiCalculatorPage() {
  const tool = getToolBySlug('bmi-calculator')!;
  const [unit, setUnit] = useState<UnitSystem>('metric');

  // Metric inputs
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('70');

  // Imperial inputs
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('9');
  const [weightLbs, setWeightLbs] = useState('154');

  const result = useMemo(() => {
    let meters = 0;
    let kg = 0;

    if (unit === 'metric') {
      const cm = Number(heightCm);
      const w = Number(weightKg);
      if (!Number.isFinite(cm) || !Number.isFinite(w) || cm <= 0 || w <= 0) {
        return { valid: false as const, error: 'Enter positive height (cm) and weight (kg) values.' };
      }
      if (cm < 50 || cm > 275 || w < 10 || w > 500) {
        return { valid: false as const, error: 'Please enter realistic height (50–275 cm) and weight (10–500 kg).' };
      }
      meters = cm / 100;
      kg = w;
    } else {
      const ft = Number(heightFt) || 0;
      const inches = Number(heightIn) || 0;
      const lbs = Number(weightLbs);
      const totalInches = ft * 12 + inches;
      if (
        !Number.isFinite(totalInches) ||
        !Number.isFinite(lbs) ||
        totalInches <= 0 ||
        lbs <= 0
      ) {
        return { valid: false as const, error: 'Enter positive height (ft/in) and weight (lbs) values.' };
      }
      if (totalInches < 20 || totalInches > 108 || lbs < 20 || lbs > 1100) {
        return { valid: false as const, error: 'Please enter realistic height and weight measurements.' };
      }
      meters = totalInches * 0.0254;
      kg = lbs * 0.45359237;
    }

    const bmi = kg / (meters * meters);
    const category = getBmiCategory(bmi);
    const minHealthyKg = 18.5 * meters * meters;
    const maxHealthyKg = 24.9 * meters * meters;
    const minHealthyLbs = minHealthyKg / 0.45359237;
    const maxHealthyLbs = maxHealthyKg / 0.45359237;

    // Indicator position clamped to 12..40 BMI scale
    const pct = Math.max(2, Math.min(98, ((bmi - 12) / (40 - 12)) * 100));

    return {
      valid: true as const,
      bmi,
      category,
      pct,
      minHealthyKg,
      maxHealthyKg,
      minHealthyLbs,
      maxHealthyLbs,
    };
  }, [unit, heightCm, weightKg, heightFt, heightIn, weightLbs]);

  return (
    <ToolPageShell tool={tool}>
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setUnit('metric')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              unit === 'metric'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Metric (cm / kg)
          </button>
          <button
            type="button"
            onClick={() => setUnit('imperial')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              unit === 'imperial'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Imperial (ft, in / lbs)
          </button>
        </div>
      </div>

      {unit === 'metric' ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bmi-height-cm"
              className="block text-sm font-medium text-slate-700"
            >
              Height (cm)
            </label>
            <input
              id="bmi-height-cm"
              type="number"
              step="0.1"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label
              htmlFor="bmi-weight-kg"
              className="block text-sm font-medium text-slate-700"
            >
              Weight (kg)
            </label>
            <input
              id="bmi-weight-kg"
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="bmi-height-ft"
              className="block text-sm font-medium text-slate-700"
            >
              Height (feet)
            </label>
            <input
              id="bmi-height-ft"
              type="number"
              step="1"
              value={heightFt}
              onChange={(e) => setHeightFt(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label
              htmlFor="bmi-height-in"
              className="block text-sm font-medium text-slate-700"
            >
              Height (inches)
            </label>
            <input
              id="bmi-height-in"
              type="number"
              step="0.1"
              value={heightIn}
              onChange={(e) => setHeightIn(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label
              htmlFor="bmi-weight-lbs"
              className="block text-sm font-medium text-slate-700"
            >
              Weight (lbs)
            </label>
            <input
              id="bmi-weight-lbs"
              type="number"
              step="0.1"
              value={weightLbs}
              onChange={(e) => setWeightLbs(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>
      )}

      {!result.valid ? (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{result.error}</span>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500">Estimated BMI Score</p>
                <p className="mt-1 font-mono text-4xl font-extrabold text-slate-900 tabular-nums">
                  {result.bmi.toFixed(1)}
                </p>
              </div>
              <div
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${result.category.badgeClass}`}
              >
                {result.category.label} ({result.category.rangeText})
              </div>
            </div>

            <p className="mt-4 text-sm text-slate-600">{result.category.summary}</p>

            {/* Scale bar */}
            <div className="mt-6">
              <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="grid h-full w-full grid-cols-4">
                  <div className="bg-sky-400" />
                  <div className="bg-emerald-500" />
                  <div className="bg-amber-400" />
                  <div className="bg-rose-500" />
                </div>
              </div>
              <div className="relative mt-1 h-4">
                <div
                  style={{ left: `${result.pct}%` }}
                  className="absolute -translate-x-1/2 font-mono text-xs font-bold text-slate-900 tabular-nums"
                >
                  ▲ {result.bmi.toFixed(1)}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600 sm:grid-cols-4">
                <div>Underweight: &lt; 18.5</div>
                <div>Normal: 18.5 – 24.9</div>
                <div>Overweight: 25.0 – 29.9</div>
                <div>Obesity: ≥ 30.0</div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
              Reference weight range (BMI 18.5–24.9) for this height:{' '}
              <strong className="font-mono text-slate-900 tabular-nums">
                {unit === 'metric'
                  ? `${result.minHealthyKg.toFixed(1)} – ${result.maxHealthyKg.toFixed(1)} kg`
                  : `${result.minHealthyLbs.toFixed(1)} – ${result.maxHealthyLbs.toFixed(1)} lbs`}
              </strong>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <p>
              <strong className="text-slate-900">Educational Note:</strong> Body
              Mass Index (BMI) is a general statistical screening ratio based solely
              on height and weight. It is not a medical diagnosis and does not
              account for muscle mass, bone density, age, sex, or fat distribution.
              Consult a qualified healthcare professional for personalized health
              assessments.
            </p>
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}

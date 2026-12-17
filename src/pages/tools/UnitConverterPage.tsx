import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard } from '../../utils/toolHelpers';

type UnitCategory = 'length' | 'weight' | 'temperature' | 'volume';

interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  toBase: (val: number) => number;
  fromBase: (base: number) => number;
}

const UNIT_GROUPS: Record<UnitCategory, { label: string; units: UnitDef[] }> = {
  length: {
    label: 'Length',
    units: [
      { id: 'mm', label: 'Millimeter', symbol: 'mm', toBase: (v) => v * 0.001, fromBase: (b) => b / 0.001 },
      { id: 'cm', label: 'Centimeter', symbol: 'cm', toBase: (v) => v * 0.01, fromBase: (b) => b / 0.01 },
      { id: 'm', label: 'Meter', symbol: 'm', toBase: (v) => v, fromBase: (b) => b },
      { id: 'km', label: 'Kilometer', symbol: 'km', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'in', label: 'Inch', symbol: 'in', toBase: (v) => v * 0.0254, fromBase: (b) => b / 0.0254 },
      { id: 'ft', label: 'Foot', symbol: 'ft', toBase: (v) => v * 0.3048, fromBase: (b) => b / 0.3048 },
      { id: 'yd', label: 'Yard', symbol: 'yd', toBase: (v) => v * 0.9144, fromBase: (b) => b / 0.9144 },
      { id: 'mi', label: 'Mile', symbol: 'mi', toBase: (v) => v * 1609.344, fromBase: (b) => b / 1609.344 },
    ],
  },
  weight: {
    label: 'Weight',
    units: [
      { id: 'mg', label: 'Milligram', symbol: 'mg', toBase: (v) => v * 0.000001, fromBase: (b) => b / 0.000001 },
      { id: 'g', label: 'Gram', symbol: 'g', toBase: (v) => v * 0.001, fromBase: (b) => b / 0.001 },
      { id: 'kg', label: 'Kilogram', symbol: 'kg', toBase: (v) => v, fromBase: (b) => b },
      { id: 't', label: 'Metric Ton', symbol: 't', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'oz', label: 'Ounce', symbol: 'oz', toBase: (v) => v * 0.028349523125, fromBase: (b) => b / 0.028349523125 },
      { id: 'lb', label: 'Pound', symbol: 'lb', toBase: (v) => v * 0.45359237, fromBase: (b) => b / 0.45359237 },
      { id: 'st', label: 'Stone', symbol: 'st', toBase: (v) => v * 6.35029318, fromBase: (b) => b / 6.35029318 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (b) => b },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (b) => (b * 9) / 5 + 32 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (b) => b + 273.15 },
    ],
  },
  volume: {
    label: 'Volume',
    units: [
      { id: 'ml', label: 'Milliliter', symbol: 'mL', toBase: (v) => v * 0.001, fromBase: (b) => b / 0.001 },
      { id: 'l', label: 'Liter', symbol: 'L', toBase: (v) => v, fromBase: (b) => b },
      { id: 'm3', label: 'Cubic Meter', symbol: 'm³', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'tsp', label: 'US Teaspoon', symbol: 'tsp', toBase: (v) => v * 0.00492892159375, fromBase: (b) => b / 0.00492892159375 },
      { id: 'tbsp', label: 'US Tablespoon', symbol: 'tbsp', toBase: (v) => v * 0.01478676478125, fromBase: (b) => b / 0.01478676478125 },
      { id: 'floz', label: 'US Fluid Ounce', symbol: 'fl oz', toBase: (v) => v * 0.0295735295625, fromBase: (b) => b / 0.0295735295625 },
      { id: 'cup', label: 'US Cup', symbol: 'cup', toBase: (v) => v * 0.2365882365, fromBase: (b) => b / 0.2365882365 },
      { id: 'pt', label: 'US Pint', symbol: 'pt', toBase: (v) => v * 0.473176473, fromBase: (b) => b / 0.473176473 },
      { id: 'qt', label: 'US Quart', symbol: 'qt', toBase: (v) => v * 0.946352946, fromBase: (b) => b / 0.946352946 },
      { id: 'gal', label: 'US Gallon', symbol: 'gal', toBase: (v) => v * 3.785411784, fromBase: (b) => b / 3.785411784 },
    ],
  },
};

function formatConverted(num: number): string {
  if (!Number.isFinite(num)) return '—';
  if (Math.abs(num) < 1e-12) return '0';
  if (Math.abs(num) >= 1_000_000 || (Math.abs(num) > 0 && Math.abs(num) < 0.0001)) {
    return num.toPrecision(6);
  }
  return Number(num.toFixed(6)).toString();
}

export function UnitConverterPage() {
  const tool = getToolBySlug('unit-converter')!;
  const [category, setCategory] = useState<UnitCategory>('length');
  const [valueStr, setValueStr] = useState('10');
  const [fromId, setFromId] = useState('km');
  const [toId, setToId] = useState('mi');
  const [copied, setCopied] = useState(false);

  const units = UNIT_GROUPS[category].units;

  const handleCategoryChange = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    const list = UNIT_GROUPS[nextCat].units;
    if (nextCat === 'length') {
      setFromId('km');
      setToId('mi');
    } else if (nextCat === 'weight') {
      setFromId('kg');
      setToId('lb');
    } else if (nextCat === 'temperature') {
      setFromId('c');
      setToId('f');
    } else {
      setFromId('l');
      setToId('gal');
    }
    if (!list.some((u) => u.id === fromId)) {
      setFromId(list[0].id);
    }
  };

  const fromUnit = units.find((u) => u.id === fromId) || units[0];
  const toUnit = units.find((u) => u.id === toId) || units[1] || units[0];

  const numericInput = Number(valueStr);
  const isValid = valueStr.trim() !== '' && Number.isFinite(numericInput);

  const convertedValue = useMemo(() => {
    if (!isValid) return null;
    const base = fromUnit.toBase(numericInput);
    return toUnit.fromBase(base);
  }, [isValid, numericInput, fromUnit, toUnit]);

  const allComparisons = useMemo(() => {
    if (!isValid) return [];
    const base = fromUnit.toBase(numericInput);
    return units.map((u) => ({
      ...u,
      converted: formatConverted(u.fromBase(base)),
    }));
  }, [isValid, numericInput, fromUnit, units]);

  const handleSwap = () => {
    setFromId(toUnit.id);
    setToId(fromUnit.id);
  };

  const handleCopy = async () => {
    if (convertedValue === null) return;
    const ok = await copyToClipboard(formatConverted(convertedValue));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <ToolPageShell tool={tool}>
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
        {(Object.keys(UNIT_GROUPS) as UnitCategory[]).map((catKey) => (
          <button
            key={catKey}
            type="button"
            onClick={() => handleCategoryChange(catKey)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              category === catKey
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {UNIT_GROUPS[catKey].label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-11 md:items-end">
        <div className="md:col-span-5 space-y-3">
          <div>
            <label
              htmlFor="unit-input-value"
              className="block text-sm font-medium text-slate-700"
            >
              Value
            </label>
            <input
              id="unit-input-value"
              type="number"
              step="any"
              value={valueStr}
              onChange={(e) => setValueStr(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 font-mono text-base text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label
              htmlFor="unit-from-select"
              className="block text-sm font-medium text-slate-700"
            >
              From Unit
            </label>
            <select
              id="unit-from-select"
              value={fromUnit.id}
              onChange={(e) => setFromId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-center md:col-span-1 md:pb-1">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap source and target units"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="md:col-span-5 space-y-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="block text-sm font-medium text-slate-700">
                Converted Result
              </span>
              <button
                type="button"
                onClick={handleCopy}
                disabled={convertedValue === null}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <div className="mt-1.5 flex h-11 items-center rounded-xl border border-blue-200 bg-blue-50/50 px-3.5 font-mono text-base font-bold text-blue-800 tabular-nums">
              {convertedValue !== null
                ? `${formatConverted(convertedValue)} ${toUnit.symbol}`
                : '—'}
            </div>
          </div>
          <div>
            <label
              htmlFor="unit-to-select"
              className="block text-sm font-medium text-slate-700"
            >
              To Unit
            </label>
            <select
              id="unit-to-select"
              value={toUnit.id}
              onChange={(e) => setToId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {allComparisons.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            All {UNIT_GROUPS[category].label} Equivalents for {valueStr} {fromUnit.symbol}
          </h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {allComparisons.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-slate-600">{item.label}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {item.converted} {item.symbol}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}

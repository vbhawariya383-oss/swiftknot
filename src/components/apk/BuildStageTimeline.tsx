import { AlertCircle, CheckCircle2, Circle, Loader2, Wrench } from 'lucide-react';
import type { BuildStage, BuildStatus } from '../../../server/types';

interface BuildStageTimelineProps {
  currentStage: BuildStage;
  status: BuildStatus;
  hasRepairs: boolean;
}

interface StageStep {
  id: BuildStage;
  label: string;
}

const ORDERED_STAGES: StageStep[] = [
  { id: 'project_generation', label: 'Project generation' },
  { id: 'source_code_creation', label: 'Source code creation' },
  { id: 'dependency_installation', label: 'Dependency installation' },
  { id: 'gradle_build', label: 'Gradle build' },
  { id: 'error_detection', label: 'Error detection' },
  { id: 'gemini_repair', label: 'Gemini repair' },
  { id: 'rebuild', label: 'Rebuild' },
  { id: 'apk_packaging', label: 'APK packaging' },
  { id: 'completed', label: 'Build completion' },
];

const STAGE_ORDER_INDEX: Record<BuildStage, number> = {
  queued: 0,
  project_generation: 0,
  source_code_creation: 1,
  dependency_installation: 2,
  gradle_build: 3,
  error_detection: 4,
  gemini_repair: 5,
  rebuild: 6,
  apk_packaging: 7,
  completed: 8,
  failed: 4,
  cancelled: 3,
  setup_required: 2,
};

export function BuildStageTimeline({
  currentStage,
  status,
  hasRepairs,
}: BuildStageTimelineProps) {
  const currentIdx = STAGE_ORDER_INDEX[currentStage] ?? 0;

  return (
    <ol className="grid gap-2 sm:grid-cols-3 lg:grid-cols-9">
      {ORDERED_STAGES.map((step, idx) => {
        const isRepairStep =
          step.id === 'error_detection' ||
          step.id === 'gemini_repair' ||
          step.id === 'rebuild';

        let state: 'done' | 'active' | 'skipped' | 'error' | 'pending' = 'pending';

        if (status === 'success') {
          if (isRepairStep && !hasRepairs) {
            state = 'skipped';
          } else {
            state = 'done';
          }
        } else if (status === 'unconfigured') {
          if (idx <= 1) state = 'done';
          else if (idx === 2) state = 'error';
          else state = 'pending';
        } else if (status === 'failed' || status === 'cancelled') {
          if (idx < currentIdx) state = 'done';
          else if (idx === currentIdx) state = 'error';
          else state = 'pending';
        } else {
          if (idx < currentIdx) state = 'done';
          else if (idx === currentIdx) state = 'active';
          else state = 'pending';
        }

        return (
          <li
            key={step.id}
            className={`flex flex-col justify-between rounded-xl border p-3 text-xs transition-colors ${
              state === 'done'
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
                : state === 'active'
                  ? 'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-200'
                  : state === 'error'
                    ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200'
                    : state === 'skipped'
                      ? 'border-slate-200 bg-slate-50/40 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-600'
                      : 'border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] opacity-70 tabular-nums">
                0{idx + 1}
              </span>
              {state === 'done' && (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              )}
              {state === 'active' &&
                (step.id === 'gemini_repair' ? (
                  <Wrench className="h-4 w-4 animate-pulse text-violet-600 dark:text-violet-400" aria-hidden="true" />
                ) : (
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
                ))}
              {state === 'error' && (
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
              )}
              {(state === 'pending' || state === 'skipped') && (
                <Circle className="h-3.5 w-3.5 opacity-40" aria-hidden="true" />
              )}
            </div>
            <p className="mt-2 font-medium leading-snug">{step.label}</p>
          </li>
        );
      })}
    </ol>
  );
}

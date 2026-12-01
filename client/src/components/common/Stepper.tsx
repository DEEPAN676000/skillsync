import React from 'react';
import { Check } from 'lucide-react';

export interface StepDefinition {
  id: number | string;
  label: string;
}

interface StepperProps {
  steps: StepDefinition[];
  currentStep: number; // 1-indexed
  roleTheme?: 'learner' | 'teacher';
  onStepClick?: (stepIndex: number) => void;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  roleTheme = 'learner',
  onStepClick,
}) => {
  const activeBg = roleTheme === 'learner' ? 'bg-[#2F5D46] text-softwhite' : 'bg-terracotta text-softwhite';
  const barColor = roleTheme === 'learner' ? 'bg-[#2F5D46]' : 'bg-terracotta';
  const percent = Math.round((currentStep / steps.length) * 100);

  return (
    <div className="space-y-3" aria-label="Progress">
      <div className="flex items-center justify-between font-mono text-xs font-bold uppercase text-ink">
        <span>
          Step {currentStep} of {steps.length}: {steps[currentStep - 1]?.label}
        </span>
        <span>{percent}%</span>
      </div>

      {/* Linear Progress Bar */}
      <div className="w-full h-2.5 bg-cream-dark border border-ink rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Clickable Step Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap gap-2 pt-1">
        {steps.map((s, idx) => {
          const stepNum = idx + 1;
          const isDone = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          const clickable = Boolean(onStepClick && stepNum <= currentStep);

          return (
            <button
              key={s.id}
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick?.(stepNum)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 font-mono text-[11px] font-bold transition min-h-[44px] ${
                isCurrent
                  ? `${activeBg} border-ink shadow-brutal-sm`
                  : isDone
                  ? 'bg-sage/40 text-ink border-ink hover:bg-sage/60'
                  : 'bg-cream text-ink-muted border-ink/20 cursor-default'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full border border-ink flex items-center justify-center text-[10px] shrink-0 ${
                  isDone ? 'bg-[#166534] text-white' : isCurrent ? 'bg-softwhite text-ink' : 'bg-cream-dark text-ink-muted'
                }`}
              >
                {isDone ? <Check className="w-3 h-3 stroke-[3]" /> : stepNum}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

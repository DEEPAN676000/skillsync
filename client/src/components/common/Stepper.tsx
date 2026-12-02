import React from 'react';
import { Check } from 'lucide-react';

export interface StepDefinition {
  id: number | string;
  label: string;
}

interface StepperProps {
  steps: StepDefinition[];
  currentStep: number;
  roleTheme?: 'learner' | 'teacher';
  onStepClick?: (stepIndex: number) => void;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  roleTheme = 'learner',
  onStepClick,
}) => {
  const barColor = roleTheme === 'teacher' ? 'bg-[#8655FF]' : 'bg-[#111111]';
  const percent = Math.round((currentStep / steps.length) * 100);

  return (
    <div className="space-y-3" aria-label="Progress">
      <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
        <span>
          /0{currentStep} OF /0{steps.length} — {steps[currentStep - 1]?.label}
        </span>
        <span className="text-[#8655FF]">{percent}%</span>
      </div>

      {/* Sharp Segmented Linear Bar */}
      <div className="w-full h-1.5 bg-[#E5E5E5] overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Rectangular Step Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap gap-1.5 pt-1">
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
              className={`flex items-center gap-2 px-3 py-2 rounded-none border font-mono text-[11px] font-bold uppercase tracking-wider transition min-h-[40px] ${
                isCurrent
                  ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                  : isDone
                  ? 'bg-[#F7F7F7] text-[#111111] border-[#111111] hover:border-[#8655FF]'
                  : 'bg-[#FFFFFF] text-[#888888] border-[#E5E5E5] cursor-default'
              }`}
            >
              <span
                className={`w-4 h-4 flex items-center justify-center text-[10px] shrink-0 ${
                  isDone
                    ? 'bg-[#D7FF38] text-[#111111]'
                    : isCurrent
                    ? 'bg-[#8655FF] text-[#FFFFFF]'
                    : 'bg-[#F7F7F7] text-[#888888]'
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

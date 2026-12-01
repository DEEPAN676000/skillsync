import React from 'react';
import { CheckCircle2, Clock, XCircle, Info, Ban } from 'lucide-react';

export type StatusTone = 'success' | 'pending' | 'error' | 'info' | 'neutral';

const STATUS_TONE_MAP: Record<string, StatusTone> = {
  verified: 'success',
  approved: 'success',
  active: 'success',
  accepted: 'success',
  completed: 'success',
  paid: 'success',
  continue: 'success',
  'continue learning': 'success',
  enrolled: 'success',

  pending: 'pending',
  'pending review': 'pending',
  'pending_review': 'pending',
  'under review': 'pending',
  'under_review': 'pending',
  'in review': 'pending',
  'in_review': 'pending',
  'verification in progress': 'pending',
  requested: 'pending',
  processing: 'pending',
  checking: 'info',
  'live now': 'error',
  live: 'error',
  rescheduled: 'info',
  scheduled: 'info',

  rejected: 'error',
  failed: 'error',
  'payment failed': 'error',
  incomplete: 'error',
  'not verified': 'error',

  cancelled: 'neutral',
  ended: 'neutral',
  'not started': 'neutral',
  'not interested': 'neutral',
  'not_interested': 'neutral',
  'on hold': 'pending',
};

interface StatusPillProps {
  status: string;
  tone?: StatusTone;
  size?: 'sm' | 'md';
  className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({
  status,
  tone,
  size = 'sm',
  className = '',
}) => {
  const normalized = (status || '').trim().toLowerCase();
  const resolvedTone: StatusTone = tone || STATUS_TONE_MAP[normalized] || 'neutral';

  const toneClasses: Record<StatusTone, string> = {
    success: 'bg-[#DCFCE7] text-[#166534] border-[#166534]',
    pending: 'bg-[#FEF3C7] text-[#92400E] border-[#92400E]',
    error: 'bg-[#FEE2E2] text-[#991B1B] border-[#991B1B]',
    info: 'bg-[#DBEAFE] text-[#1E40AF] border-[#1E40AF]',
    neutral: 'bg-[#F3F4F6] text-[#374151] border-[#4B5563]',
  };

  const Icon =
    resolvedTone === 'success'
      ? CheckCircle2
      : resolvedTone === 'pending'
      ? Clock
      : resolvedTone === 'error'
      ? XCircle
      : resolvedTone === 'info'
      ? Info
      : Ban;

  const sizeClass = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono font-bold uppercase tracking-wide whitespace-nowrap ${toneClasses[resolvedTone]} ${sizeClass} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};

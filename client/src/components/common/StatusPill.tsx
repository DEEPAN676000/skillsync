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
  confirmed: 'success',
  evaluated: 'success',
  present: 'success',
  offered: 'success',

  pending: 'pending',
  'pending review': 'pending',
  pending_review: 'pending',
  'under review': 'pending',
  under_review: 'pending',
  'in review': 'pending',
  in_review: 'pending',
  'verification in progress': 'pending',
  requested: 'pending',
  'reschedule requested': 'pending',
  waiting: 'pending',
  proposed: 'pending',
  'in progress': 'info',
  submitted: 'info',
  processing: 'pending',
  checking: 'info',
  'live now': 'success',
  live: 'success',
  rescheduled: 'info',
  scheduled: 'info',

  rejected: 'error',
  failed: 'error',
  'payment failed': 'error',
  incomplete: 'error',
  'not verified': 'error',
  absent: 'error',
  full: 'error',
  expired: 'error',
  declined: 'error',

  cancelled: 'neutral',
  ended: 'neutral',
  'not started': 'neutral',
  'not interested': 'neutral',
  not_interested: 'neutral',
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
    success: 'bg-[#D7FF38] text-[#111111] border-[#111111]',
    pending: 'bg-[#F7F7F7] text-[#111111] border-[#8655FF]',
    error: 'bg-[#111111] text-[#FFFFFF] border-[#111111]',
    info: 'bg-[#8655FF] text-[#FFFFFF] border-[#8655FF]',
    neutral: 'bg-[#F7F7F7] text-[#888888] border-[#E5E5E5]',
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
      className={`inline-flex items-center gap-1.5 rounded-none border font-mono font-bold uppercase tracking-wider whitespace-nowrap ${toneClasses[resolvedTone]} ${sizeClass} ${className}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};

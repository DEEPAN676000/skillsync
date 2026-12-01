// Shared formatting, validation, and security helpers for SkillSync

/**
 * Format numeric amount as Indian Rupees (₹)
 */
export const formatCurrencyINR = (amount: number): string => {
  if (isNaN(amount)) return '₹0';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
};

/**
 * Format date strictly as "12 Jan 2026" in IST
 */
export const formatDateIST = (dateInput: string | Date): string => {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
};

/**
 * Format time in IST with AM/PM, e.g. "05:30 PM IST"
 */
export const formatTimeIST = (dateInput: string | Date): string => {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  const timeStr = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
  return `${timeStr.toUpperCase()} IST`;
};

/**
 * Format combined date and time in IST: "12 Jan 2026, 05:30 PM IST"
 */
export const formatDateTimeIST = (dateInput: string | Date): string => {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return 'Invalid date';
  return `${formatDateIST(date)}, ${formatTimeIST(date)}`;
};

/**
 * Format relative time like "2 hours ago" or "Just now"
 */
export const formatRelativeTime = (dateInput: string | Date): string => {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return formatDateIST(date);
};

/**
 * Add 1 calendar month safely handling month ends (e.g., 31 Jan -> 28 Feb)
 */
export const addOneMonth = (startDateInput: string | Date): Date => {
  const start = typeof startDateInput === 'string' ? new Date(startDateInput) : new Date(startDateInput.getTime());
  const originalDay = start.getDate();
  const targetMonth = start.getMonth() + 1;
  const result = new Date(start.getTime());
  result.setDate(1);
  result.setMonth(targetMonth);
  const lastDayOfTargetMonth = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(originalDay, lastDayOfTargetMonth));
  return result;
};

/**
 * Calculate days remaining from today until target date
 */
export const daysUntil = (targetInput: string | Date): number => {
  const target = typeof targetInput === 'string' ? new Date(targetInput) : targetInput;
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

/**
 * Deterministic mock password hash (avoids storing plain-text passwords in localStorage)
 */
export const mockPasswordHash = (password: string): string => {
  let hash = 5381;
  const salted = `skillsync_salt_2026_${password}`;
  for (let i = 0; i < salted.length; i++) {
    hash = ((hash << 5) + hash + salted.charCodeAt(i)) | 0;
  }
  return `mh_${Math.abs(hash).toString(36)}_${password.length}`;
};

/**
 * Mask 12-digit Aadhaar to "XXXX XXXX 1234" - full number is never stored
 */
export const maskAadhaarRef = (rawDigits: string): string => {
  const digits = rawDigits.replace(/\D/g, '').slice(0, 12);
  if (digits.length < 4) return '';
  return `XXXX XXXX ${digits.slice(-4)}`;
};

/**
 * Mask bank account number to "XXXXXX1234"
 */
export const maskAccountNumber = (rawAccount: string): string => {
  const cleaned = rawAccount.replace(/\s+/g, '');
  if (cleaned.length <= 4) return `XXXXXX${cleaned}`;
  return `XXXXXX${cleaned.slice(-4)}`;
};

/**
 * Format learner display name as "FirstName L." for public reviews
 */
export const formatLearnerPublicName = (fullName: string): string => {
  const parts = (fullName || 'Learner').trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
};

// Validation helpers
export const isValidFullName = (name: string): boolean => {
  const trimmed = name.trim();
  return /^[A-Za-z\s.'-]{2,60}$/.test(trimmed);
};

export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const isValidPassword = (password: string): boolean => {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
};

export const getPasswordStrength = (password: string): { label: 'Weak' | 'Medium' | 'Strong'; score: number } => {
  if (!password) return { label: 'Weak', score: 0 };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score += 1;
  if (password.length >= 10 && /[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 1) return { label: 'Weak', score: 1 };
  if (score === 2) return { label: 'Medium', score: 2 };
  return { label: 'Strong', score: 3 };
};

export const isValidIndianPhone = (phone: string): boolean => {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(normalized);
};

export const normalizeIndianPhone = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.slice(-10);
};

export const calculateAge = (dobStr: string): number => {
  if (!dobStr) return -1;
  const dob = new Date(dobStr);
  if (isNaN(dob.getTime())) return -1;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

export const isValidIFSC = (ifsc: string): boolean => {
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.trim().toUpperCase());
};

export const isValidUPI = (upi: string): boolean => {
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upi.trim());
};

export const getDayName = (dateStr: string): string => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'long' });
};

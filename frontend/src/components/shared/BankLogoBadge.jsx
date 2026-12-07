import React from 'react';
import { Building2, CheckCircle2 } from 'lucide-react';

export const BANK_PRESETS = [
  { id: 'opay', name: 'OPay', short: 'OP', aliases: ['opay', 'opay digital', 'paycom'], bg: '#00B875', fg: '#FFFFFF', ring: '#10B981', category: 'wallet' },
  { id: 'moniepoint', name: 'Moniepoint', short: 'MP', aliases: ['moniepoint', 'moniepoint mfb', 'teamapt'], bg: '#0052FF', fg: '#FFFFFF', ring: '#3B82F6', category: 'wallet' },
  { id: 'palmpay', name: 'PalmPay', short: 'PP', aliases: ['palmpay', 'palm pay'], bg: '#6D28D9', fg: '#FFFFFF', ring: '#8B5CF6', category: 'wallet' },
  { id: 'kuda', name: 'Kuda Bank', short: 'KD', aliases: ['kuda', 'kuda mfb', 'kuda microfinance'], bg: '#40196D', fg: '#FFFFFF', ring: '#7C3AED', category: 'wallet' },
  { id: 'access', name: 'Access Bank', short: 'AB', aliases: ['access', 'access bank', 'diamond bank'], bg: '#FF6B00', fg: '#FFFFFF', ring: '#F97316', category: 'bank' },
  { id: 'gtbank', name: 'GTBank', short: 'GT', aliases: ['gtbank', 'gtb', 'gtco', 'guaranty trust'], bg: '#DD4F05', fg: '#FFFFFF', ring: '#EA580C', category: 'bank' },
  { id: 'uba', name: 'UBA', short: 'UB', aliases: ['uba', 'united bank for africa'], bg: '#D71920', fg: '#FFFFFF', ring: '#EF4444', category: 'bank' },
  { id: 'zenith', name: 'Zenith Bank', short: 'ZB', aliases: ['zenith', 'zenith bank'], bg: '#B91C1C', fg: '#FFFFFF', ring: '#DC2626', category: 'bank' },
  { id: 'firstbank', name: 'First Bank', short: 'FB', aliases: ['first bank', 'firstbank', 'fbn'], bg: '#002C5F', fg: '#FACC15', ring: '#1D4ED8', category: 'bank' },
  { id: 'fidelity', name: 'Fidelity Bank', short: 'FD', aliases: ['fidelity', 'fidelity bank'], bg: '#0E4C92', fg: '#84CC16', ring: '#2563EB', category: 'bank' },
  { id: 'fcmb', name: 'FCMB', short: 'FC', aliases: ['fcmb', 'first city monument'], bg: '#5B21B6', fg: '#FDE047', ring: '#7C3AED', category: 'bank' },
  { id: 'sterling', name: 'Sterling Bank', short: 'SB', aliases: ['sterling', 'sterling bank'], bg: '#DC2626', fg: '#FFFFFF', ring: '#EF4444', category: 'bank' },
  { id: 'stanbic', name: 'Stanbic IBTC', short: 'SI', aliases: ['stanbic', 'stanbic ibtc', 'ibtc'], bg: '#0033A1', fg: '#FFFFFF', ring: '#2563EB', category: 'bank' },
  { id: 'wema', name: 'Wema Bank', short: 'WM', aliases: ['wema', 'wema bank', 'alat'], bg: '#7E22CE', fg: '#FFFFFF', ring: '#9333EA', category: 'bank' },
  { id: 'polaris', name: 'Polaris Bank', short: 'PL', aliases: ['polaris', 'polaris bank', 'skye'], bg: '#4C1D95', fg: '#F59E0B', ring: '#6D28D9', category: 'bank' },
  { id: 'union', name: 'Union Bank', short: 'UN', aliases: ['union', 'union bank'], bg: '#0284C7', fg: '#FFFFFF', ring: '#0EA5E9', category: 'bank' },
  { id: 'ecobank', name: 'Ecobank', short: 'EC', aliases: ['ecobank', 'eco bank'], bg: '#005A8B', fg: '#A3E635', ring: '#0284C7', category: 'bank' },
  { id: 'providus', name: 'Providus Bank', short: 'PV', aliases: ['providus', 'providus bank'], bg: '#111827', fg: '#F59E0B', ring: '#F59E0B', category: 'bank' },
  { id: 'keystone', name: 'Keystone Bank', short: 'KS', aliases: ['keystone', 'keystone bank'], bg: '#1E3A8A', fg: '#38BDF8', ring: '#3B82F6', category: 'bank' },
  { id: 'vfd', name: 'VFD Microfinance', short: 'VF', aliases: ['vfd', 'vbank', 'vfd mfb'], bg: '#059669', fg: '#FFFFFF', ring: '#10B981', category: 'wallet' },
];

export function matchBankPreset(bankName) {
  const normalized = String(bankName || '').trim().toLowerCase();
  if (!normalized) return null;
  return (
    BANK_PRESETS.find((preset) => {
      if (preset.name.toLowerCase() === normalized || preset.id === normalized) return true;
      return preset.aliases.some((alias) => normalized.includes(alias) || alias.includes(normalized));
    }) || null
  );
}

export function normalizeBankAccounts(source) {
  if (!source) return [];

  const list = [];
  const addUnique = (entry) => {
    if (!entry || typeof entry !== 'object') return;
    const bankName = String(entry.bankName || entry.bank || '').trim();
    const accountNumber = String(entry.accountNumber || entry.accountNo || '').trim();
    const accountName = String(entry.accountName || '').trim();
    if (!bankName && !accountNumber && !accountName) return;

    const exists = list.some(
      (item) =>
        item.bankName.toLowerCase() === bankName.toLowerCase() &&
        item.accountNumber === accountNumber
    );

    if (!exists) {
      list.push({
        id: entry.id || `bank-${list.length + 1}`,
        bankName,
        accountNumber,
        accountName,
        routingNumber: entry.routingNumber || entry.bankCode || '',
        instructions: entry.instructions || '',
        isDefault: Boolean(entry.isDefault),
      });
    }
  };

  if (Array.isArray(source)) {
    source.forEach(addUnique);
  } else if (typeof source === 'object') {
    if (Array.isArray(source.bankAccounts)) {
      source.bankAccounts.forEach(addUnique);
    }
    if (source.bankDetails && typeof source.bankDetails === 'object') {
      if (Array.isArray(source.bankDetails.bankAccounts)) {
        source.bankDetails.bankAccounts.forEach(addUnique);
      }
      addUnique(source.bankDetails);
    }
    if (source.bankName || source.accountNumber || source.accountName) {
      addUnique({
        id: source.bankId || undefined,
        bankName: source.bankName,
        accountNumber: source.accountNumber,
        accountName: source.accountName,
        routingNumber: source.routingNumber || source.bankCode,
        instructions: source.paymentInstructions || source.instructions || '',
        isDefault: list.length === 0,
      });
    }
  }

  if (list.length > 0 && !list.some((b) => b.isDefault)) {
    list[0].isDefault = true;
  }

  return list;
}

const SIZE_CLASSES = {
  xs: 'w-6 h-6 text-[9px]',
  sm: 'w-8 h-8 text-[11px]',
  md: 'w-10 h-10 text-xs',
  lg: 'w-12 h-12 text-sm',
};

export function BankLogoBadge({ bankName, size = 'md', shape = 'rounded', className = '' }) {
  const preset = matchBankPreset(bankName);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  const initials = preset?.short ||
    String(bankName || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || '';

  if (!preset && !initials) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 font-black ${sizeClass} ${radiusClass} ${className}`}
        title={bankName || 'Bank Transfer'}
      >
        <Building2 size={size === 'xs' ? 12 : size === 'sm' ? 14 : 18} />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 font-black tracking-tight shadow-xs select-none ${sizeClass} ${radiusClass} ${className}`}
      style={{
        backgroundColor: preset?.bg || '#1E293B',
        color: preset?.fg || '#FFFFFF',
      }}
      title={preset?.name || bankName}
    >
      {initials}
    </span>
  );
}

export function CircularBankLogoStrip({
  darkSurface = false,
  selectedBankName = '',
  sellerAccounts = [],
  title = 'Supported Nigerian Wallets & Banks',
  onSelectBank,
}) {
  const selectedPreset = matchBankPreset(selectedBankName);
  const normalizedAccounts = Array.isArray(sellerAccounts) ? sellerAccounts : [];

  return (
    <div className="space-y-2.5">
      {title && (
        <p
          className={`text-[11px] font-bold uppercase tracking-wider ${
            darkSurface ? 'text-slate-400' : 'text-[var(--text-muted)]'
          }`}
        >
          {title}
        </p>
      )}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
        {BANK_PRESETS.map((preset) => {
          const matchedSellerAcct = normalizedAccounts.find((acct) => {
            const acctPreset = matchBankPreset(acct?.bankName);
            return acctPreset?.id === preset.id;
          }) || null;

          const isSelected =
            (selectedPreset && selectedPreset.id === preset.id) ||
            String(selectedBankName || '').trim().toLowerCase() === preset.name.toLowerCase();

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectBank?.(preset, matchedSellerAcct)}
              className={`group shrink-0 flex flex-col items-center gap-1.5 px-2.5 py-2 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'border-lime-500 bg-lime-500/15 ring-1 ring-lime-500/40'
                  : matchedSellerAcct
                  ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-lime-500/60'
                  : darkSurface
                  ? 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  : 'border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-lime-500/50'
              }`}
              title={
                matchedSellerAcct
                  ? `${preset.name} (Seller accepts direct transfer: ${matchedSellerAcct.accountNumber})`
                  : preset.name
              }
            >
              <div className="relative">
                <BankLogoBadge bankName={preset.name} size="sm" shape="circle" />
                {matchedSellerAcct && (
                  <CheckCircle2
                    size={12}
                    className="absolute -bottom-0.5 -right-0.5 text-lime-500 bg-slate-950 rounded-full"
                  />
                )}
              </div>
              <span
                className={`text-[10px] font-bold max-w-[68px] truncate ${
                  isSelected
                    ? 'text-lime-600 dark:text-lime-400'
                    : darkSurface
                    ? 'text-slate-300'
                    : 'text-[var(--text-main)]'
                }`}
              >
                {preset.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default BankLogoBadge;

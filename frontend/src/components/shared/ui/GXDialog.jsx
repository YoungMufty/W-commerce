/**
 * GXDialog — Premium Custom Modal System
 * Replaces all window.confirm / window.prompt / window.alert
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, CheckCircle2, Trash2, MessageCircle, Info, Sparkles } from 'lucide-react';

let _resolve = null;
const listeners = new Set();

function emit(config) {
  if (typeof window === 'undefined') return Promise.resolve(false);

  // If host is active and mounted, delegate to custom UI
  if (listeners.size > 0) {
    return new Promise((resolve) => {
      _resolve = resolve;
      listeners.forEach((fn) => fn(config));
    });
  }

  // Graceful native fallback if host is not mounted
  try {
    if (config.type === 'alert') {
      window.alert(config.message);
      return Promise.resolve(true);
    }
    if (config.type === 'prompt') {
      const res = window.prompt(config.message, config.defaultValue || '');
      return Promise.resolve(res);
    }
    const ok = window.confirm((config.title ? config.title + '\n\n' : '') + config.message);
    return Promise.resolve(ok);
  } catch (err) {
    console.error('GXDialog fallback error:', err);
    return Promise.resolve(false);
  }
}

export const gxConfirm = (message, options = {}) => emit({ type: 'confirm', message, ...options });
export const gxPrompt  = (message, options = {}) => emit({ type: 'prompt',  message, ...options });
export const gxAlert   = (message, options = {}) => emit({ type: 'alert',   message, ...options });
export const gxDelete  = (message, options = {}) => emit({ type: 'delete',  message, ...options });

// Global window bindings for imperative call sites (e.g. window.__gxAlert)
if (typeof window !== 'undefined') {
  window.__gxAlert = gxAlert;
  window.__gxConfirm = gxConfirm;
  window.__gxPrompt = gxPrompt;
  window.__gxDelete = gxDelete;
}

const PRESETS = {
  confirm: {
    icon: <Sparkles size={28} className="text-blue-500" />,
    ring: 'from-blue-500/20 via-blue-500/5 to-transparent',
    iconBg: 'bg-blue-50 dark:bg-blue-900/30',
    confirmCls: 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20',
    confirmLabel: 'Confirm'
  },
  delete: {
    icon: <Trash2 size={28} className="text-red-500" />,
    ring: 'from-red-500/20 via-red-500/5 to-transparent',
    iconBg: 'bg-red-50 dark:bg-red-900/30',
    confirmCls: 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/20',
    confirmLabel: 'Delete'
  },
  prompt: {
    icon: <MessageCircle size={28} className="text-purple-500" />,
    ring: 'from-purple-500/20 via-purple-500/5 to-transparent',
    iconBg: 'bg-purple-50 dark:bg-purple-900/30',
    confirmCls: 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-500/20',
    confirmLabel: 'Send'
  },
  alert: {
    icon: <Info size={28} className="text-blue-500" />,
    ring: 'from-blue-500/20 via-blue-500/5 to-transparent',
    iconBg: 'bg-blue-50 dark:bg-blue-900/30',
    confirmCls: 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20',
    confirmLabel: 'Got it'
  },
  success: {
    icon: <CheckCircle2 size={28} className="text-emerald-500" />,
    ring: 'from-emerald-500/20 via-emerald-500/5 to-transparent',
    iconBg: 'bg-emerald-50 dark:bg-emerald-900/30',
    confirmCls: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20',
    confirmLabel: 'Awesome!'
  },
  warning: {
    icon: <AlertTriangle size={28} className="text-amber-500" />,
    ring: 'from-amber-500/20 via-amber-500/5 to-transparent',
    iconBg: 'bg-amber-50 dark:bg-amber-900/30',
    confirmCls: 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-500/20',
    confirmLabel: 'I Understand'
  },
};

const CONFETTI_COLORS = ['#60a5fa','#a78bfa','#34d399','#f87171','#fbbf24','#f472b6'];

const Confetti = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
    {[...Array(18)].map((_, i) => (
      <span
        key={i}
        className="absolute w-2 h-2 rounded-full"
        style={{
          left: `${10 + (i * 5) % 80}%`,
          top: `${20 + (i * 7) % 50}%`,
          background: CONFETTI_COLORS[i % 6],
          opacity: 0,
          animation: `confettiBurst 0.8s ease-out ${i * 40}ms forwards`,
          transform: `rotate(${i * 20}deg)`,
        }}
      />
    ))}
  </div>
);

function GXDialogModal({ config, onClose }) {
  const [value, setValue] = useState(config.defaultValue || '');
  const [visible, setVisible] = useState(false);
  const inputRef = useRef(null);
  const preset = PRESETS[config.variant || config.type] || PRESETS.confirm;
  const isSuccess = config.variant === 'success';

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    if (config.type === 'prompt') setTimeout(() => inputRef.current?.focus(), 150);
    const handler = (e) => { if (e.key === 'Escape') handleCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleConfirm = useCallback(() => {
    setVisible(false);
    setTimeout(() => onClose(config.type === 'prompt' ? value : true), 200);
  }, [value, config.type, onClose]);

  const handleCancel = useCallback(() => {
    setVisible(false);
    setTimeout(() => onClose(config.type === 'prompt' ? null : false), 200);
  }, [config.type, onClose]);

  return createPortal(
    <div
      className={`fixed inset-0 z-[99999] flex items-center justify-center p-4 transition-all duration-200 ${
        visible ? 'bg-black/60 backdrop-blur-sm' : 'bg-black/0 backdrop-blur-none pointer-events-none'
      }`}
      onClick={(e) => e.target === e.currentTarget && handleCancel()}
    >
      <div
        className={`relative w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden transition-all duration-200 ${
          visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'
        }`}
      >
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-72 h-40 bg-gradient-to-b ${preset.ring} pointer-events-none`} />
        {isSuccess && <Confetti />}

        {config.type !== 'alert' && (
          <button
            type="button"
            onClick={handleCancel}
            className="absolute top-4 right-4 z-10 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        )}

        <div className="relative z-10 px-6 sm:px-8 pt-8 pb-7">
          <div className="flex justify-center mb-4">
            <div className={`w-16 h-16 rounded-2xl ${preset.iconBg} flex items-center justify-center shadow-inner`}>
              {config.icon || preset.icon}
            </div>
          </div>

          {config.title && (
            <h2 className="text-xl font-black text-slate-900 dark:text-white text-center mb-2 tracking-tight">
              {config.title}
            </h2>
          )}

          <p className="text-slate-600 dark:text-zinc-400 text-center text-sm leading-relaxed mb-6 font-medium">
            {config.message}
          </p>

          {config.type === 'prompt' && (
            <div className="mb-6">
              <textarea
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleConfirm(); } }}
                placeholder={config.placeholder || 'Type your message…'}
                rows={3}
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
              />
              <p className="text-xs text-slate-400 mt-1.5 text-right">Shift+Enter for new line · Enter to send</p>
            </div>
          )}

          <div className={`flex gap-3 ${config.type === 'alert' ? 'justify-center' : ''}`}>
            {config.type !== 'alert' && (
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 px-4 py-2.5 rounded-xl font-bold text-sm bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                {config.cancelLabel || 'Cancel'}
              </button>
            )}
            <button
              type="button"
              onClick={handleConfirm}
              disabled={config.type === 'prompt' && !value.trim()}
              className={`flex-1 px-4 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${preset.confirmCls} disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {config.confirmLabel || preset.confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function GXDialogHost() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    const handler = (cfg) => setConfig(cfg);
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  if (!config) return null;

  return (
    <GXDialogModal
      config={config}
      onClose={(result) => {
        setConfig(null);
        if (_resolve) {
          _resolve(result);
          _resolve = null;
        }
      }}
    />
  );
}

export default GXDialogHost;

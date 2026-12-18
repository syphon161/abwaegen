import { useState } from 'react';
import { IconCheck, IconFile } from './Icons';

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

type Props = {
  text: string;
  label?: string;
  className?: string;
};

/** Copies a citation and confirms it briefly – useful for school papers. */
export function CopyButton({ text, label = 'Zitieren', className = 'btn btn-secondary btn-sm' }: Props) {
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  const onCopy = async () => {
    const ok = await copyText(text);
    setState(ok ? 'done' : 'error');
    window.setTimeout(() => setState('idle'), 2200);
  };
  return (
    <button type="button" className={className} onClick={onCopy} aria-live="polite">
      {state === 'done' ? (
        <>
          <IconCheck size={14} /> Kopiert
        </>
      ) : state === 'error' ? (
        'Kopieren fehlgeschlagen'
      ) : (
        <>
          <IconFile size={14} /> {label}
        </>
      )}
    </button>
  );
}

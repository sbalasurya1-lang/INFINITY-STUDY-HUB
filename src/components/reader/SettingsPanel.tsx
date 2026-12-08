import React from 'react';
import { X } from 'lucide-react';
import { FONT_LABELS, PALETTES, THEME_LABELS } from './theme';
import { speechSupported } from '../../lib/reader/speech';
import { EXPLAIN_LANGUAGES, DEFAULT_SETTINGS } from '../../lib/reader/types';
import type { AiVoiceName, ReaderFont, ReaderSettings, ReaderTheme } from '../../lib/reader/types';

interface Props {
  settings: ReaderSettings;
  voices: SpeechSynthesisVoice[];
  onChange: (patch: Partial<ReaderSettings>) => void;
  onClose: () => void;
}

const AI_VOICES: Array<{ id: AiVoiceName; label: string }> = [
  { id: 'Kore', label: 'Kore, calm' },
  { id: 'Puck', label: 'Puck, bright' },
  { id: 'Charon', label: 'Charon, deep' },
  { id: 'Fenrir', label: 'Fenrir, steady' },
  { id: 'Zephyr', label: 'Zephyr, light' },
];

const Row: React.FC<{ title: string; hint?: string; children: React.ReactNode }> = ({ title, hint, children }) => (
  <div className="py-4 border-b border-white/10 last:border-0">
    <p className="font-bold text-sm text-white">{title}</p>
    {hint && <p className="text-xs text-[#8c93ad] mt-0.5">{hint}</p>}
    <div className="mt-2.5">{children}</div>
  </div>
);

const Toggle: React.FC<{ label: string; hint?: string; on: boolean; onChange: (v: boolean) => void }> = ({ label, hint, on, onChange }) => (
  <label className="flex items-start justify-between gap-4 py-3 border-b border-white/10 last:border-0 cursor-pointer">
    <span>
      <span className="block font-bold text-sm text-white">{label}</span>
      {hint && <span className="block text-xs text-[#8c93ad] mt-0.5">{hint}</span>}
    </span>
    <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
    <span aria-hidden="true" className={`mt-0.5 relative h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#8da2ff] ${on ? 'bg-[#5a74f0]' : 'bg-white/20'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
  </label>
);

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]';

export const SettingsPanel: React.FC<Props> = ({ settings: s, voices, onChange, onClose }) => {
  const english = voices.filter((v) => (v.lang || '').toLowerCase().startsWith('en'));
  const list = english.length > 0 ? english : voices;

  return (
    <aside role="dialog" aria-label="Comfort settings" className="fixed inset-x-0 bottom-0 md:inset-auto md:right-6 md:bottom-6 md:w-[400px] z-40 max-h-[84vh] overflow-y-auto rounded-t-3xl md:rounded-3xl border border-white/15 bg-[#0d1226] text-white shadow-[0_24px_70px_rgba(0,0,0,.65)]">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-[#0d1226] px-5 py-4 border-b border-white/10">
        <h2 className="font-extrabold text-lg">Comfort settings</h2>
        <button type="button" onClick={onClose} aria-label="Close" className={`grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 ${focus}`}>
          <X className="h-5 w-5" />
        </button>
      </header>

      <div className="px-5 pb-5">
        <Row title="Screen colour">
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(PALETTES) as ReaderTheme[]).map((t) => (
              <button key={t} type="button" onClick={() => onChange({ theme: t })} aria-pressed={s.theme === t} className={`rounded-xl border-2 p-2.5 text-left ${focus} ${s.theme === t ? 'border-[#8da2ff]' : 'border-white/10 hover:border-white/30'}`}>
                <span className="block rounded-lg px-2 py-1.5 text-sm font-bold" style={{ background: PALETTES[t].bg, color: PALETTES[t].text }}>Aa sample</span>
                <span className="block mt-1.5 text-xs font-semibold">{THEME_LABELS[t].name}</span>
              </button>
            ))}
          </div>
        </Row>

        <Row title="Warm light" hint="Removes some blue light. Helpful in the evening.">
          <input type="range" min={0} max={100} step={5} value={s.warmth} onChange={(e) => onChange({ warmth: Number(e.target.value) })} aria-label="Warm light" className={`w-full accent-[#8da2ff] ${focus}`} />
        </Row>

        <Row title="Letter style">
          <div className="space-y-2">
            {(Object.keys(FONT_LABELS) as ReaderFont[]).map((f) => (
              <label key={f} className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2 cursor-pointer ${s.font === f ? 'border-[#8da2ff]' : 'border-white/10'}`}>
                <input type="radio" name="reader-font" checked={s.font === f} onChange={() => onChange({ font: f })} className="accent-[#8da2ff]" />
                <span>
                  <span className="block text-sm font-bold">{FONT_LABELS[f].name}</span>
                  <span className="block text-xs text-[#8c93ad]">{FONT_LABELS[f].hint}</span>
                </span>
              </label>
            ))}
          </div>
        </Row>

        <Row title={`Text size: ${s.fontSize}px`}>
          <input type="range" min={14} max={34} step={1} value={s.fontSize} onChange={(e) => onChange({ fontSize: Number(e.target.value) })} aria-label="Text size" className={`w-full accent-[#8da2ff] ${focus}`} />
        </Row>
        <Row title={`Line spacing: ${s.lineHeight.toFixed(2)}`}>
          <input type="range" min={1.4} max={2.6} step={0.05} value={s.lineHeight} onChange={(e) => onChange({ lineHeight: Number(e.target.value) })} aria-label="Line spacing" className={`w-full accent-[#8da2ff] ${focus}`} />
        </Row>

        <Toggle label="Light up only the sentence being read" hint="The rest of the page is dimmed while it plays." on={s.focusLine} onChange={(v) => onChange({ focusLine: v })} />
        <Toggle label="Highlight each word" on={s.wordHighlight} onChange={(v) => onChange({ wordHighlight: v })} />
        <Toggle label="Scroll along while reading" on={s.autoScroll} onChange={(v) => onChange({ autoScroll: v })} />

        <Row title="Voice" hint={speechSupported() ? 'Your device voice starts at once. The AI voice sounds more human but waits a moment at the start.' : 'This browser has no built-in voice. Use the AI voice.'}>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Voice type">
            {([['system', 'Device voice'], ['ai', 'AI voice']] as const).map(([id, label]) => (
              <button key={id} type="button" role="radio" aria-checked={s.voiceMode === id} onClick={() => onChange({ voiceMode: id })} className={`rounded-xl border-2 px-3 py-2 text-sm font-bold ${focus} ${s.voiceMode === id ? 'border-[#8da2ff] bg-[#5a74f0]/20' : 'border-white/10 hover:border-white/30'}`}>
                {label}
              </button>
            ))}
          </div>
          {s.voiceMode === 'system' ? (
            <div className="mt-3">
              <label htmlFor="reader-voice" className="block text-xs text-[#8c93ad] mb-1">Choose a voice</label>
              <select id="reader-voice" value={s.voiceURI} onChange={(e) => onChange({ voiceURI: e.target.value })} className={`w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm ${focus}`}>
                <option value="" className="text-black">Best voice for the text</option>
                {list.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI} className="text-black">{v.name} ({v.lang})</option>
                ))}
              </select>
            </div>
          ) : (
            <div className="mt-3">
              <label htmlFor="reader-ai-voice" className="block text-xs text-[#8c93ad] mb-1">AI voice</label>
              <select id="reader-ai-voice" value={s.aiVoice} onChange={(e) => onChange({ aiVoice: e.target.value as AiVoiceName })} className={`w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm ${focus}`}>
                {AI_VOICES.map((v) => (
                  <option key={v.id} value={v.id} className="text-black">{v.label}</option>
                ))}
              </select>
            </div>
          )}
        </Row>

        <Toggle label="Read hard sentences in simpler words" hint="Prepares easier versions in the background while it plays. It never makes the voice wait." on={s.autoSimplify} onChange={(v) => onChange({ autoSimplify: v })} />
        <Toggle label="Remind me to rest my eyes" hint="After 20 minutes, a short 20-second break." on={s.breakReminder} onChange={(v) => onChange({ breakReminder: v })} />
        <Toggle label="Show a fun fact after each page" on={s.funFacts} onChange={(v) => onChange({ funFacts: v })} />

        <Row title="Explain in" hint="The language used by Explain in my language.">
          <select value={s.language} onChange={(e) => onChange({ language: e.target.value })} aria-label="Explanation language" className={`w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm ${focus}`}>
            {EXPLAIN_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="text-black">{l.name} ({l.native})</option>
            ))}
          </select>
        </Row>

        <button type="button" onClick={() => onChange({ ...DEFAULT_SETTINGS })} className={`mt-2 text-sm font-semibold text-[#9db0ff] hover:text-white ${focus}`}>
          Reset all settings
        </button>
      </div>
    </aside>
  );
};

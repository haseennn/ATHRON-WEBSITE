import { BatteryFull, Wifi, Signal, Mic, Send, Sparkles, Brain, Check, ArrowLeft, CalendarDays, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { AthronSymbol } from '../brand/AthronSymbol';
import { DEMO_CONVERSATION, DEMO_MEMORY, DEMO_TASKS, type ChatLine, type PhoneScreenId } from '../../data/products';

interface PhoneMockupProps {
  screen: PhoneScreenId;
  onScreenChange?: (screen: PhoneScreenId) => void;
  className?: string;
  label?: string;
  messages?: ChatLine[];
  typing?: boolean;
  statusText?: string;
}

const WAVE = [8, 14, 22, 16, 28, 34, 20, 30, 38, 24, 16, 28, 20, 12, 18, 10];

export function PhoneMockup({ screen, onScreenChange, className = '', label = 'ATHRON mobile application interface demonstration', messages, typing = false, statusText }: PhoneMockupProps) {
  const go = (next: PhoneScreenId) => onScreenChange?.(next);
  const conversation = messages && messages.length > 0 ? messages : DEMO_CONVERSATION;

  return (
    <div className={`relative mx-auto w-full max-w-[330px] ${className}`} role="group" aria-label={label}>
      {/* Ambient halo */}
      <div className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-gold/[0.07] blur-3xl" aria-hidden="true" />

      {/* Device body */}
      <div className="relative rounded-[2.7rem] border border-[#3d4352] bg-gradient-to-b from-[#242936] via-[#121620] to-[#0a0c12] p-[9px] shadow-[0_38px_90px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.14)]">
        {/* Side buttons */}
        <span className="absolute -left-[3px] top-[108px] h-10 w-[3px] rounded-l bg-[#3d4352]" aria-hidden="true" />
        <span className="absolute -left-[3px] top-[164px] h-14 w-[3px] rounded-l bg-[#3d4352]" aria-hidden="true" />
        <span className="absolute -right-[3px] top-[140px] h-16 w-[3px] rounded-r bg-[#3d4352]" aria-hidden="true" />

        <div className="relative flex h-[650px] flex-col overflow-hidden rounded-[2.15rem] bg-[#08090D] ring-1 ring-white/[0.04]">
          {/* Screen gloss */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(135deg,rgba(255,255,255,0.08)_0%,transparent_28%,transparent_72%,rgba(255,255,255,0.03)_100%)]" aria-hidden="true" />

          {/* Status bar & dynamic island */}
          <div className="relative z-20 flex items-center justify-between px-6 pb-2 pt-3.5 text-[10px] font-medium text-chalk/80">
            <span>7:42</span>
            <div className="absolute left-1/2 top-2.5 h-[22px] w-[86px] -translate-x-1/2 rounded-full border border-white/5 bg-black" aria-hidden="true">
              <span className="absolute right-2.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-electric/60" />
            </div>
            <div className="flex items-center gap-1">
              <Signal size={11} aria-hidden="true" />
              <Wifi size={11} aria-hidden="true" />
              <BatteryFull size={14} aria-hidden="true" />
            </div>
          </div>

          {/* App header */}
          <div className="relative z-10 flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
            <div className="flex items-center gap-2.5">
              <AthronSymbol size={26} />
              <div>
                <p className="font-display text-[13px] font-semibold tracking-[0.08em] text-chalk">ATHRON</p>
                <p className="font-mono text-[8px] tracking-[0.18em] text-gold">PERSONAL INTELLIGENCE</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => go(screen === 'memory' ? 'home' : 'memory')}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                screen === 'memory' ? 'border-gold/60 bg-gold/15 text-gold-light' : 'border-white/10 text-silver hover:border-gold/40 hover:text-gold-light'
              }`}
              aria-label={screen === 'memory' ? 'Return to home' : 'View memory and context'}
            >
              <Brain size={14} aria-hidden="true" />
            </button>
          </div>

          {/* Screen content */}
          <div className="relative z-10 flex-1 overflow-hidden px-4 py-4">
            {screen === 'home' && (
              <div className="flex h-full flex-col animate-rise">
                <div className="flex items-center justify-between">
                  <p className="micro text-gold">PERSONAL ASSISTANT</p>
                  <span className="flex items-center gap-1.5 font-mono text-[9px] text-silver">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-light animate-breathe" /> Ready
                  </span>
                </div>

                <div className="mt-5">
                  <p className="font-display text-[28px] leading-tight tracking-[-0.02em] text-chalk">Good evening.</p>
                  <p className="mt-1.5 text-[13px] text-silver">How can I help?</p>
                </div>

                <div className="relative mt-5 flex flex-1 items-center justify-center">
                  <div className="absolute h-40 w-40 rounded-full bg-gold/10 blur-2xl animate-breathe" />
                  <div className="absolute h-36 w-36 rounded-full border border-gold/20 animate-orb-spin" style={{ animationDuration: '30s' }} />
                  <div className="absolute h-28 w-28 rounded-full border border-dashed border-ice/20 animate-orb-spin-reverse" style={{ animationDuration: '38s' }} />
                  <AthronSymbol size={118} animated />
                </div>

                <div className="space-y-2">
                  {["What's on my schedule today?", 'Help me plan my day'].map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => go('conversation')}
                      className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-graphite/55 px-3 py-2.5 text-left text-[11px] text-silver transition-colors hover:border-gold/30 hover:text-chalk"
                    >
                      <span>{suggestion}</span>
                      <ChevronRight size={12} className="text-muted" aria-hidden="true" />
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-full border border-white/10 bg-graphite/70 p-1.5 pl-3.5">
                  <span className="flex-1 text-[11px] text-muted">Ask ATHRON anything…</span>
                  <button
                    type="button"
                    onClick={() => go('voice')}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-silver hover:border-gold/50 hover:text-gold-light"
                    aria-label="Open voice interaction screen"
                  >
                    <Mic size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go('conversation')}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-void hover:bg-gold-light"
                    aria-label="Open conversation"
                  >
                    <Send size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {screen === 'conversation' && (
              <div className="flex h-full flex-col animate-rise">
                <div className="flex items-center justify-between">
                  <p className="micro text-gold">CONVERSATION • DEMO</p>
                  <span className="flex items-center gap-1.5 font-mono text-[9px] text-silver">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-light animate-breathe" /> {statusText || 'Ready'}
                  </span>
                </div>
                <div className="mt-4 flex-1 space-y-3.5 overflow-y-auto pr-1">
                  {conversation.map((line, i) => (
                    <div key={`${line.from}-${i}-${line.text.slice(0, 18)}`} className={`flex flex-col ${line.from === 'user' ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed ${
                          line.from === 'user'
                            ? 'rounded-br-sm border border-electric/30 bg-electric/15 text-chalk'
                            : 'rounded-bl-sm border border-gold/25 bg-graphite/90 text-chalk'
                        }`}
                      >
                        {line.from === 'athron' && (
                          <span className="mb-1 flex items-center gap-1 font-mono text-[8px] tracking-[0.16em] text-gold">
                            <Sparkles size={9} aria-hidden="true" /> ATHRON
                          </span>
                        )}
                        {line.text}
                      </div>
                      {line.time && <span className="mt-1 px-1 font-mono text-[9px] text-muted">{line.time}</span>}
                    </div>
                  ))}
                  {typing && (
                    <div className="flex flex-col items-start">
                      <div className="rounded-2xl rounded-bl-sm border border-gold/25 bg-graphite/90 px-3.5 py-3">
                        <span className="flex items-center gap-1.5" aria-label="ATHRON is responding">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold-light animate-breathe" />
                          <span className="h-1.5 w-1.5 rounded-full bg-gold-light animate-breathe" style={{ animationDelay: '0.2s' }} />
                          <span className="h-1.5 w-1.5 rounded-full bg-gold-light animate-breathe" style={{ animationDelay: '0.4s' }} />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-center font-mono text-[8px] tracking-[0.12em] text-muted uppercase">Illustrative demo data</p>
                <div className="mt-2 flex items-center gap-2 rounded-full border border-white/10 bg-graphite/70 p-1.5 pl-3.5">
                  <span className="flex-1 truncate text-[11px] text-muted">Ask ATHRON anything…</span>
                  <button
                    type="button"
                    onClick={() => go('voice')}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-silver hover:border-gold/50 hover:text-gold-light"
                    aria-label="Open voice interaction screen"
                  >
                    <Mic size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go('tasks')}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-void hover:bg-gold-light"
                    aria-label="View agentic task demonstration"
                  >
                    <Send size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {screen === 'voice' && (
              <div className="flex h-full flex-col items-center justify-between py-4 text-center animate-rise">
                <p className="micro text-gold">VOICE • LISTENING</p>
                <div className="relative flex h-52 w-52 items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-gold/25 animate-orb-spin" style={{ animationDuration: '26s' }} />
                  <div className="absolute inset-4 rounded-full border border-dashed border-ice/25 animate-orb-spin-reverse" style={{ animationDuration: '32s' }} />
                  <div className="absolute inset-8 rounded-full bg-gold/10 blur-xl animate-breathe" />
                  <AthronSymbol size={112} animated />
                </div>
                <div className="flex h-12 items-center gap-[3px]" aria-hidden="true">
                  {WAVE.map((h, i) => (
                    <span
                      key={i}
                      className="w-[3px] rounded-full bg-gradient-to-b from-gold-light to-electric animate-breathe"
                      style={{ height: `${h}px`, animationDelay: `${i * 0.08}s`, animationDuration: '1.8s' }}
                    />
                  ))}
                </div>
                <div>
                  <p className="font-display text-lg text-chalk">“What’s on my schedule today?”</p>
                  <p className="mt-2 text-[12px] text-silver">Listening… then replying by voice.</p>
                </div>
                <button
                  type="button"
                  onClick={() => go('home')}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 bg-gold/15 text-gold-light shadow-[0_0_30px_rgba(214,168,75,0.2)]"
                  aria-label="Return to home"
                >
                  <Mic size={22} aria-hidden="true" />
                </button>
              </div>
            )}

            {screen === 'tasks' && (
              <div className="flex h-full flex-col animate-rise">
                <p className="micro text-gold">AGENTIC TASKS • DEMO</p>
                <h3 className="mt-2 font-display text-lg text-chalk">Organising your day</h3>
                <p className="mt-1 text-[11px] text-silver">Following each step as ATHRON works.</p>
                <ol className="mt-6 space-y-3">
                  {DEMO_TASKS.map((task, i) => (
                    <li
                      key={i}
                      className={`flex items-start gap-3 rounded-xl border p-3 ${
                        task.state === 'active'
                          ? 'border-gold/45 bg-gold/[0.08]'
                          : task.state === 'done'
                            ? 'border-white/[0.07] bg-graphite/60'
                            : 'border-white/[0.05] bg-void/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                          task.state === 'done'
                            ? 'border-gold bg-gold text-void'
                            : task.state === 'active'
                              ? 'border-gold-light text-gold-light animate-breathe'
                              : 'border-white/20 text-muted'
                        }`}
                      >
                        {task.state === 'done' ? <Check size={11} aria-hidden="true" /> : i + 1}
                      </span>
                      <div>
                        <p className="text-[12px] font-medium text-chalk">{task.label}</p>
                        <p className="text-[10px] text-muted">{task.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-auto rounded-xl border border-electric/25 bg-electric/[0.07] p-3">
                  <p className="font-mono text-[9px] tracking-[0.14em] text-ice">SUMMARY</p>
                  <p className="mt-1 text-[11px] text-silver">Priorities organised. One conflict resolved.</p>
                </div>
                <p className="mt-3 text-center font-mono text-[8px] tracking-[0.12em] text-muted uppercase">Illustrative demo</p>
              </div>
            )}

            {screen === 'memory' && (
              <div className="flex h-full flex-col animate-rise">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => go('home')}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-silver hover:border-gold/40"
                    aria-label="Back to home"
                  >
                    <ArrowLeft size={13} aria-hidden="true" />
                  </button>
                  <p className="micro text-gold">CONTEXT • MEMORY</p>
                </div>
                <h3 className="mt-4 font-display text-lg text-chalk">What ATHRON remembers</h3>
                <p className="mt-1 text-[11px] text-silver">Context carried across conversations.</p>
                <div className="mt-6 space-y-3">
                  {DEMO_MEMORY.map((item) => (
                    <div key={item.label} className="rounded-xl border border-gold/20 bg-graphite/70 p-3.5">
                      <p className="font-mono text-[9px] tracking-[0.18em] text-gold uppercase">{item.label}</p>
                      <p className="mt-1.5 text-[12px] text-chalk">{item.value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-auto text-center font-mono text-[9px] tracking-[0.12em] text-muted">ILLUSTRATIVE CONTEXT</p>
              </div>
            )}

            {screen === 'dashboard' && (
              <div className="flex h-full flex-col animate-rise">
                <div className="flex items-center justify-between">
                  <p className="micro text-gold">DASHBOARD</p>
                  <SlidersHorizontal size={14} className="text-silver" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-display text-xl text-chalk">Good evening.</h3>
                <p className="text-[11px] text-silver">Your day is taking shape.</p>
                <div className="mt-5 rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/[0.12] to-void p-4">
                  <p className="font-mono text-[9px] tracking-[0.16em] text-gold">NEXT UP</p>
                  <p className="mt-2 font-display text-base text-chalk">Project check-in</p>
                  <p className="mt-1 text-[11px] text-silver">2:00 PM • Prepared by ATHRON</p>
                </div>
                <p className="mt-6 font-mono text-[9px] tracking-[0.16em] text-muted">TODAY</p>
                <div className="mt-2 space-y-2">
                  {[
                    ['10:30', 'Class', 'gold'],
                    ['12:30', 'Lunch & reset', 'blue'],
                    ['14:00', 'Project check-in', 'red'],
                  ].map(([time, title, tone]) => (
                    <div key={time} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-graphite/50 px-3 py-2.5">
                      <span className={`h-2 w-2 rounded-full ${tone === 'gold' ? 'bg-gold' : tone === 'blue' ? 'bg-electric' : 'bg-red'}`} />
                      <span className="font-mono text-[10px] text-muted">{time}</span>
                      <span className="flex-1 text-[11px] text-chalk">{title}</span>
                      <ChevronRight size={12} className="text-muted" aria-hidden="true" />
                    </div>
                  ))}
                </div>
                <div className="mt-auto flex items-center gap-2 rounded-xl border border-ice/20 bg-ice/[0.06] px-3 py-2.5">
                  <CalendarDays size={14} className="text-ice" aria-hidden="true" />
                  <span className="text-[11px] text-silver">Schedule prepared by ATHRON</span>
                </div>
                <p className="mt-3 text-center font-mono text-[8px] tracking-[0.12em] text-muted uppercase">Illustrative demo</p>
              </div>
            )}

            {screen === 'core' && (
              <div className="flex h-full flex-col items-center justify-between py-5 text-center animate-rise">
                <p className="micro text-gold">INTELLIGENCE CORE</p>
                <div className="relative flex h-56 w-56 items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-gold/30 animate-orb-spin" style={{ animationDuration: '34s' }} />
                  <div className="absolute inset-5 rounded-full border border-dashed border-electric/25 animate-orb-spin-reverse" style={{ animationDuration: '42s' }} />
                  <div className="absolute inset-10 rounded-full bg-gold/10 blur-2xl animate-breathe" />
                  <AthronSymbol size={130} animated />
                </div>
                <div>
                  <p className="font-display text-xl tracking-[0.12em] text-chalk">ONE INTELLIGENCE</p>
                  <p className="mt-2 text-[12px] text-silver">The same ATHRON core across every form.</p>
                </div>
                <button
                  type="button"
                  onClick={() => go('home')}
                  className="rounded-full border border-gold/40 px-5 py-2 font-mono text-[10px] tracking-[0.16em] text-gold-light hover:bg-gold/10"
                >
                  OPEN HOME
                </button>
              </div>
            )}
          </div>

          {/* App bottom navigation */}
          <nav className="relative z-10 flex items-center justify-around border-t border-white/[0.07] bg-[#0B0E14] px-2 py-2.5" aria-label="ATHRON demo navigation">
            {(
              [
                ['home', 'Home'],
                ['voice', 'Voice'],
                ['tasks', 'Tasks'],
                ['core', 'Core'],
              ] as [PhoneScreenId, string][]
            ).map(([id, text]) => {
              const active = screen === id || (id === 'home' && (screen === 'conversation' || screen === 'memory' || screen === 'dashboard'));
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => go(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1 text-[9px] transition-colors ${
                    active ? 'text-gold-light' : 'text-muted hover:text-silver'
                  }`}
                >
                  {id === 'home' && <Sparkles size={15} aria-hidden="true" />}
                  {id === 'voice' && <Mic size={15} aria-hidden="true" />}
                  {id === 'tasks' && <Check size={15} aria-hidden="true" />}
                  {id === 'core' && <AthronSymbol size={16} aria-hidden="true" />}
                  <span>{text}</span>
                </button>
              );
            })}
          </nav>
          <div className="relative z-10 mx-auto mb-1.5 h-1 w-28 rounded-full bg-white/25" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

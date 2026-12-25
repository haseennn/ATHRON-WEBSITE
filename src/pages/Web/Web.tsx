import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Brain, Eye, Layers, MessageCircle, Smartphone, Sparkles, Workflow } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Reveal } from '../../components/animation/Reveal';
import { PhoneMockup } from '../../components/visual/PhoneMockup';
import { AthronSymbol } from '../../components/brand/AthronSymbol';
import { WEB_CAPABILITIES, WEB_DEMO_PROMPTS, type ChatLine, type PhoneScreenId } from '../../data/products';
import { scrollToElement } from '../../lib/scrollTo';

const CAPABILITY_ICONS = {
  conversation: MessageCircle,
  memory: Brain,
  autonomy: Workflow,
  devices: Layers,
  vision: Eye,
} as const;

export default function Web() {
  const [screen, setScreen] = useState<PhoneScreenId>('home');
  const [activePrompt, setActivePrompt] = useState<string>(WEB_DEMO_PROMPTS[0].id);
  const [messages, setMessages] = useState<ChatLine[]>([
    { from: 'athron', text: 'Good evening. How can I help?', time: '7:42 PM' },
  ]);
  const [typing, setTyping] = useState(false);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const runPrompt = (promptId: string) => {
    const item = WEB_DEMO_PROMPTS.find((p) => p.id === promptId);
    if (!item) return;
    clearTimers();
    setActivePrompt(promptId);
    setScreen('conversation');
    setTyping(true);
    setMessages([
      { from: 'athron', text: 'Good evening. How can I help?', time: '7:42 PM' },
      { from: 'user', text: item.prompt, time: '7:43 PM' },
    ]);
    const t = window.setTimeout(() => {
      setMessages([
        { from: 'athron', text: 'Good evening. How can I help?', time: '7:42 PM' },
        { from: 'user', text: item.prompt, time: '7:43 PM' },
        { from: 'athron', text: item.response, time: '7:43 PM' },
      ]);
      setTyping(false);
    }, 850);
    timers.current.push(t);
  };

  const active = WEB_DEMO_PROMPTS.find((p) => p.id === activePrompt) ?? WEB_DEMO_PROMPTS[0];

  return (
    <div>
      <PageHero
        eyebrow="ATHRON Web — Digital intelligence"
        title={<>Intelligence <span className="gold-text">in your pocket.</span></>}
        lead="A personal AI companion designed for natural conversation, context, and everyday assistance. ATHRON Web brings the ATHRON ecosystem to a calm mobile experience."
        aside={
          <div className="relative mx-auto w-full max-w-[390px]">
            <div className="pointer-events-none absolute -inset-10 rounded-full bg-gold/[0.08] blur-3xl" />
            <div className="pointer-events-none absolute -left-10 top-24 h-40 w-40 rounded-full bg-electric/[0.10] blur-3xl" />
            <Reveal y={18}>
              <PhoneMockup screen="home" onScreenChange={setScreen} className="relative z-10" label="ATHRON Web mobile app concept interface" />
            </Reveal>
          </div>
        }
      >
        <button type="button" onClick={() => scrollToElement('web-demo')} className="btn btn--primary">See it in action <ArrowRight size={15} aria-hidden="true" /></button>
        <Link to="/evo" className="btn btn--ghost">Meet ATHRON EVO</Link>
      </PageHero>

      {/* Product identity strip */}
      <div className="border-b border-gold/10 bg-nearblack/60">
        <div className="shell flex flex-wrap items-center justify-center gap-x-5 gap-y-2 py-5 font-mono text-[10px] tracking-[0.18em] text-silver uppercase">
          <span className="text-gold-light">Personal AI companion</span>
          <span className="text-muted">•</span>
          <span className="text-ice">Mobile application</span>
          <span className="text-muted">•</span>
          <span>Part of the ATHRON ecosystem</span>
        </div>
      </div>

      {/* Interactive demo */}
      <section id="web-demo" className="section-pad relative overflow-hidden" aria-labelledby="web-demo-title">
        <div className="pointer-events-none absolute left-0 top-1/3 h-72 w-72 rounded-full bg-gold/[0.05] blur-3xl" />
        <div className="shell grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Product demonstration</p>
            <h2 id="web-demo-title" className="display-lg mt-5 text-balance">
              A conversation, <span className="gold-text">not a command line.</span>
            </h2>
            <p className="lead mt-6">
              Choose a prompt to see how ATHRON Web can respond in a calm, personal way. This is a front-end concept demo using fictional information.
            </p>

            <div className="mt-9 space-y-2" role="radiogroup" aria-label="Sample prompts">
              {WEB_DEMO_PROMPTS.map((item) => {
                const selected = item.id === activePrompt;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => runPrompt(item.id)}
                    className={`flex w-full items-center justify-between gap-4 rounded-sm border px-4 py-3.5 text-left transition-all ${
                      selected
                        ? 'border-gold/55 bg-gold/[0.10] text-chalk shadow-[0_0_0_1px_rgba(214,168,75,0.12)]'
                        : 'border-white/10 bg-void/40 text-silver hover:border-gold/30 hover:text-chalk'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-full border ${selected ? 'border-gold/50 bg-gold/10 text-gold-light' : 'border-white/10 text-muted'}`}>
                        <MessageCircle size={13} aria-hidden="true" />
                      </span>
                      <span className="font-display text-sm sm:text-[15px]">{item.prompt}</span>
                    </span>
                    <span className="hidden font-mono text-[9px] tracking-[0.14em] text-muted uppercase sm:block">{item.note}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 border-l border-gold/40 pl-5">
              <p className="micro text-gold">DEMO RESPONSE</p>
              <p className="mt-2 text-sm leading-relaxed text-silver">{active.response}</p>
            </div>

            <div className="mt-7 flex items-start gap-3 border border-white/10 bg-void/50 p-4 text-xs leading-relaxed text-muted">
              <Sparkles size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
              <p>
                <span className="text-silver">Product demonstration only.</span> Responses are simulated on this website and do not connect to a live ATHRON AI service or use personal data.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center lg:col-span-7">
            <div className="relative w-full rounded-sm border border-gold/10 bg-gradient-to-b from-graphite/40 to-void/80 px-4 py-10 sm:px-10 sm:py-14">
              <div className="pointer-events-none absolute inset-x-0 top-1/3 h-64 bg-gold/[0.06] blur-3xl" />
              <div className="pointer-events-none absolute right-10 top-10 h-28 w-28 rounded-full bg-electric/[0.07] blur-2xl" />
              <PhoneMockup
                screen={screen}
                onScreenChange={setScreen}
                messages={messages}
                typing={typing}
                statusText={typing ? 'Responding' : 'Ready'}
                className="relative z-10"
                label="ATHRON Web interactive demo"
              />
              <p className="relative z-10 mt-8 text-center font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                ATHRON Web • Concept interface • Fictional demo
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="section-pad border-y border-gold/10 bg-nearblack/35" aria-labelledby="web-capabilities-title">
        <div className="shell">
          <SectionHeading
            eyebrow="What ATHRON Web is built for"
            id="web-capabilities-title"
            title={<>Personal intelligence, <span className="gold-text">kept simple.</span></>}
            lead="A focused set of capabilities designed around real conversation and useful assistance."
            align="center"
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WEB_CAPABILITIES.map((cap, i) => {
              const Icon = CAPABILITY_ICONS[cap.icon];
              return (
                <Reveal key={cap.id} delay={i * 0.04}>
                  <div className="panel group flex h-full flex-col p-6 transition-transform duration-300 hover:-translate-y-1">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 bg-gold/[0.06] text-gold-light">
                        <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <span className={`font-mono text-[9px] tracking-[0.14em] uppercase ${cap.status === 'demo' ? 'text-ice' : 'text-muted'}`}>
                        {cap.status === 'demo' ? 'Demo' : 'Planned'}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg leading-snug text-chalk">{cap.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-silver">{cap.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-muted">
            Capabilities marked <span className="text-ice">Demo</span> are represented by on-site demonstrations. Items marked <span className="text-silver">Planned</span> describe the product direction.
          </p>
        </div>
      </section>

      {/* Ecosystem connection */}
      <section className="section-pad" aria-labelledby="web-ecosystem-title">
        <div className="shell grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="One connected system"
              id="web-ecosystem-title"
              title={<>The digital side of <span className="gold-text">ATHRON.</span></>}
              lead="ATHRON Web is how people reach ATHRON personally. The same intelligence can also move into the physical world through ATHRON EVO."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/intelligence" className="btn btn--ghost">ATHRON Intelligence</Link>
              <Link to="/evo" className="btn btn--primary">Meet ATHRON EVO <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Reveal>
              <div className="panel overflow-hidden p-6 sm:p-10">
                <p className="micro text-gold">DIGITAL → INTELLIGENCE → PHYSICAL</p>
                <div className="mt-8 grid items-center gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
                  <div className="flex flex-col items-center rounded-sm border border-ice/20 bg-void/50 p-5 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-ice/30 bg-ice/[0.07] text-ice">
                      <Smartphone size={20} aria-hidden="true" />
                    </span>
                    <p className="mt-4 font-display text-base text-chalk">ATHRON Web</p>
                    <p className="mt-1 text-xs text-muted">Personal digital interface</p>
                  </div>

                  <div className="flex items-center justify-center gap-2 md:flex-col">
                    <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/60 md:h-10 md:w-px md:bg-gradient-to-b" />
                    <span className="font-mono text-[10px] text-gold/70">↔</span>
                    <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/60 md:h-10 md:w-px md:bg-gradient-to-t" />
                  </div>

                  <div className="flex flex-col items-center rounded-sm border border-gold/30 bg-gold/[0.05] p-6 text-center shadow-[0_0_40px_rgba(214,168,75,0.06)]">
                    <AthronSymbol size={56} animated />
                    <p className="mt-4 font-display text-base text-chalk">ATHRON Intelligence</p>
                    <p className="mt-1 text-xs text-muted">Shared core</p>
                  </div>

                  <div className="flex items-center justify-center gap-2 md:flex-col">
                    <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/60 md:h-10 md:w-px md:bg-gradient-to-b" />
                    <span className="font-mono text-[10px] text-gold/70">↔</span>
                    <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/60 md:h-10 md:w-px md:bg-gradient-to-t" />
                  </div>

                  <div className="flex flex-col items-center rounded-sm border border-gold/20 bg-void/50 p-5 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-gold/[0.07] text-gold-light">
                      <AthronSymbol size={24} />
                    </span>
                    <p className="mt-4 font-display text-base text-chalk">ATHRON EVO</p>
                    <p className="mt-1 text-xs text-muted">Physical intelligent presence</p>
                  </div>
                </div>
                <p className="mt-8 text-center text-xs leading-relaxed text-muted">
                  One intelligence system. Different forms. A consistent ATHRON experience.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-gold/10 bg-nearblack/30" aria-labelledby="web-next-title">
        <div className="shell mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">Beyond the screen</p>
          <h2 id="web-next-title" className="display-lg mt-6">The same intelligence, <span className="gold-text">in the real world.</span></h2>
          <p className="lead mx-auto mt-6">
            ATHRON EVO carries the ATHRON presence into physical spaces where people can see, hear, and interact with it directly.
          </p>
          <Link to="/evo" className="btn btn--primary mt-9">Meet ATHRON EVO <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}

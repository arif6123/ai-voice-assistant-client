'use client';

import { memo, useState } from 'react';
import { GEMINI_VOICE_OPTIONS } from '@/lib/mock-saas-data';
import type { GeminiVoiceName } from '@/types/saas';

export type WorkbenchId = 'voices' | 'hybrid' | 'booking' | 'insights';

export const WORKBENCH_ITEMS: readonly {
  id: WorkbenchId;
  shortLabel: string;
  title: string;
  desc: string;
  spec: string;
}[] = [
  {
    id: 'voices',
    shortLabel: 'Voices',
    title: '8 Prebuilt Neural Voices',
    desc: 'Warm, corporate, upbeat, or calm voices in English and Bangla with natural barge-in.',
    spec: 'Gemini Live, ~1.0s reply',
  },
  {
    id: 'hybrid',
    shortLabel: 'Hybrid chat',
    title: 'Hybrid Voice and Chat',
    desc: 'Type without a mic or switch to live voice while keeping every prior turn.',
    spec: 'Shared conversationId across POST /api/chat and WSS /ws/voice',
  },
  {
    id: 'booking',
    shortLabel: 'Booking',
    title: 'White-Label Meeting Booking',
    desc: 'Asking to meet opens your company’s live slots in chat and sends a company-branded .ics invite.',
    spec: 'Zero Cal.com branding · .ics + custom SMTP',
  },
  {
    id: 'insights',
    shortLabel: 'Insights',
    title: 'Anonymous Visitor Insights',
    desc: 'Every closed session logs the visitor’s topic and a two-sentence sales summary.',
    spec: 'Captured even without a booking',
  },
];

const DEMO_SLOTS = ['10:00 AM', '11:00 AM', '3:30 PM'] as const;

const VOICE_PROFILES: Record<GeminiVoiceName, readonly number[]> = {
  Aoede: [42, 74, 56, 88, 64, 48, 70],
  Kore: [58, 62, 78, 72, 66, 54, 60],
  Zephyr: [36, 86, 68, 94, 72, 80, 44],
  Leda: [46, 64, 52, 76, 58, 62, 40],
  Puck: [52, 92, 60, 86, 78, 68, 48],
  Charon: [68, 56, 64, 58, 72, 60, 52],
  Fenrir: [48, 80, 74, 90, 62, 76, 54],
  Orus: [62, 66, 70, 64, 68, 60, 56],
};

function VoiceWorkbenchComponent() {
  const [activeWork, setActiveWork] = useState<WorkbenchId>('voices');
  const [selectedVoice, setSelectedVoice] = useState<GeminiVoiceName>('Aoede');
  const [selectedSlot, setSelectedSlot] = useState<(typeof DEMO_SLOTS)[number]>(
    '11:00 AM',
  );

  const voiceObj =
    GEMINI_VOICE_OPTIONS.find((v) => v.name === selectedVoice) ??
    GEMINI_VOICE_OPTIONS[0];
  const profileBars = VOICE_PROFILES[voiceObj.name];

  return (
    <section
      id="features"
      className="hm-workbench"
      aria-labelledby="features-heading"
    >
      <div className="hm-container hm-workbench__grid">
        <div className="hm-workbench__pinned">
          <div>
            <h2 id="features-heading">
              One receptionist across voice, chat, and calendar.
            </h2>
          </div>

          {/* Mobile-only compact selector right above the preview stage */}
          <div
            className="hm-wb-mobile-tabs"
            role="tablist"
            aria-label="Inspect receptionist capability"
          >
            {WORKBENCH_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={activeWork === item.id}
                onClick={() => setActiveWork(item.id)}
                className="hm-wb-mobile-tab"
              >
                {item.shortLabel}
              </button>
            ))}
          </div>

          <figure
            className="hm-wb-stage"
            data-slot="workbench"
            data-kind="product"
            data-alt="Interactive Velotexa Voice workbench previewing neural voices, hybrid chat handoff, white-label meeting slots, and visitor insights"
          >
            {activeWork === 'voices' && (
              <div className="hm-wb-panel">
                <div className="hm-wb-head">
                  <span className="hm-wb-title">Neural voice roster</span>
                  <span className="hm-wb-meta hm-fig">8 voices, ~1.0s</span>
                </div>

                <div
                  className="hm-voice-selector"
                  role="radiogroup"
                  aria-label="Inspect neural voice profile"
                >
                  {GEMINI_VOICE_OPTIONS.map((v) => (
                    <button
                      key={v.name}
                      type="button"
                      role="radio"
                      aria-checked={selectedVoice === v.name}
                      onClick={() => setSelectedVoice(v.name)}
                      className="hm-voice-btn"
                    >
                      <span>{v.name}</span>
                      <span className="hm-voice-btn__gender">{v.gender}</span>
                    </button>
                  ))}
                </div>

                <div className="hm-voice-detail">
                  <div className="hm-voice-bars" aria-hidden="true">
                    {profileBars.map((pct, i) => (
                      <span
                        key={i}
                        className="hm-voice-bars__item"
                        style={{ transform: `scaleY(${pct / 100})` }}
                      />
                    ))}
                  </div>
                  <div className="hm-voice-meta-copy">
                    <span className="hm-voice-meta-copy__tone">
                      {voiceObj.name}: {voiceObj.tone}
                    </span>
                    <span className="hm-voice-meta-copy__use">
                      {voiceObj.recommendedFor}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeWork === 'hybrid' && (
              <div className="hm-wb-panel">
                <div className="hm-wb-head">
                  <span className="hm-wb-title">Shared thread handoff</span>
                  <span className="hm-wb-meta hm-fig">conversationId</span>
                </div>

                <div className="hm-wb-rows">
                  <div className="hm-wb-row">
                    <span className="hm-wb-row__k hm-fig">POST /api/chat</span>
                    <span className="hm-wb-row__v">
                      “No mic right now. What is your web delivery timeline?”
                    </span>
                  </div>
                  <div className="hm-wb-row">
                    <span className="hm-wb-row__k hm-wb-row__k--accent">
                      Assistant
                    </span>
                    <span className="hm-wb-row__v">
                      “Two to six weeks. Start voice anytime to continue this thread.”
                    </span>
                  </div>
                  <div className="hm-wb-row">
                    <span className="hm-wb-row__k hm-fig">WSS /ws/voice</span>
                    <span className="hm-wb-row__v">
                      Resumes with full transcript history and live audio.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeWork === 'booking' && (
              <div className="hm-wb-panel">
                <div className="hm-wb-head">
                  <span className="hm-wb-title">White-label inline booking</span>
                  <span className="hm-wb-meta hm-fig">GET /api/meetings/slots</span>
                </div>

                <div
                  className="hm-slot-picker"
                  role="radiogroup"
                  aria-label="Sample Thursday time slots"
                >
                  {DEMO_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      role="radio"
                      aria-checked={selectedSlot === slot}
                      onClick={() => setSelectedSlot(slot)}
                      className="hm-slot-btn hm-fig"
                    >
                      {slot}
                    </button>
                  ))}
                </div>

                <div className="hm-wb-rows">
                  <div className="hm-wb-row">
                    <span className="hm-wb-row__k">Selected time</span>
                    <span className="hm-wb-row__v hm-fig">
                      Thursday, {selectedSlot}
                    </span>
                  </div>
                  <div className="hm-wb-row">
                    <span className="hm-wb-row__k">Dispatch</span>
                    <span className="hm-wb-row__v">
                      Google Meet link + downloadable .ics file
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeWork === 'insights' && (
              <div className="hm-wb-panel">
                <div className="hm-wb-head">
                  <span className="hm-wb-title">Visitor session insight</span>
                  <span className="hm-wb-meta hm-fig">POST /api/chat/end</span>
                </div>

                <div className="hm-wb-rows">
                  <div className="hm-wb-row">
                    <span className="hm-wb-row__k">Topic</span>
                    <span className="hm-wb-row__v hm-wb-row__v--accent">
                      Web Development
                    </span>
                  </div>
                  <div className="hm-wb-row">
                    <span className="hm-wb-row__k">Channel</span>
                    <span className="hm-wb-row__v">Voice to chat</span>
                  </div>
                  <div className="hm-wb-row">
                    <span className="hm-wb-row__k">Summary</span>
                    <span className="hm-wb-row__v">
                      Anonymous caller asked about Next.js delivery timing in Bangla.
                    </span>
                  </div>
                </div>
              </div>
            )}

            <figcaption className="hm-wb-caption">
              Select a capability to inspect its live workflow state.
            </figcaption>
          </figure>
        </div>

        <div className="hm-workbench__panels">
          {WORKBENCH_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={activeWork === item.id}
              onClick={() => setActiveWork(item.id)}
              className="hm-panel-btn"
            >
              <h3>{item.title}</h3>
              <p className="hm-panel-btn__desc">{item.desc}</p>
              <span className="hm-panel-btn__fact">{item.spec}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const VoiceWorkbench = memo(VoiceWorkbenchComponent);
export default VoiceWorkbench;

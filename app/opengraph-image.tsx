import { ImageResponse } from 'next/og';

export const alt = 'LE Long — Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#09090B',
          color: '#F4F4F5',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #27272A',
            paddingBottom: '24px',
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '0.04em' }}>
            LE LONG
          </span>
          <span style={{ fontSize: 20, color: '#60A5FA', fontWeight: 600 }}>
            lelong.ai.studio
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <span style={{ fontSize: 22, color: '#60A5FA', fontWeight: 600 }}>
            ENSIMAG 1998 · France · Remote / International
          </span>
          <h1
            style={{
              fontSize: 50,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              margin: 0,
            }}
          >
            Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach
          </h1>
          <p style={{ fontSize: 24, color: '#A1A1AA', lineHeight: 1.4, margin: 0 }}>
            25+ years including 24x7 critical systems, F.R.A.I.S.E founder, AI agent bootcamps (formations.ai.studio), Vision &amp; RAG pipelines.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '48px',
            borderTop: '1px solid #27272A',
            paddingTop: '24px',
            fontSize: 22,
            color: '#D4D4D8',
          }}
        >
          <span>25+ yrs Engineering</span>
          <span>·</span>
          <span>1,000h Bootcamps</span>
          <span>·</span>
          <span>EN / FR Bilingual</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

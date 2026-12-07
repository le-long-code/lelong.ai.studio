import { ImageResponse } from 'next/og';

export const alt = 'LE Long — Ingénieur Logiciel Full-Stack, IA & Formateur Technique';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function FrenchOpenGraphImage() {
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
          <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
            LE Long
          </span>
          <span style={{ fontSize: 20, color: '#60A5FA', fontWeight: 600 }}>
            lelong.ai.studio/fr
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <span style={{ fontSize: 22, color: '#60A5FA', fontWeight: 600 }}>
            Ingénieur diplômé ENSIMAG · France &amp; Remote
          </span>
          <h1
            style={{
              fontSize: 56,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              margin: 0,
            }}
          >
            Ingénieur Logiciel Full-Stack, IA &amp; Formateur Technique
          </h1>
          <p style={{ fontSize: 26, color: '#A1A1AA', lineHeight: 1.4, margin: 0 }}>
            25+ ans d’expérience : systèmes critiques 24h/24, architectures IA &amp; RAG et applications web et mobiles.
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
          <span>25+ ans d’expérience</span>
          <span>·</span>
          <span>Cursus 1 000 h</span>
          <span>·</span>
          <span>Bilingue FR / EN</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

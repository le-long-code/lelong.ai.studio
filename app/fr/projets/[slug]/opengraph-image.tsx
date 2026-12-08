import { ImageResponse } from 'next/og';
import { getProjectBySlug } from '@/lib/portfolio';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function FrenchProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug, 'fr');

  const title = project?.title ?? 'Étude de cas technique';
  const subtitle = project?.summary ?? 'Architecture logicielle & IA — LE Long';
  const category = project?.categoryLabel ?? 'Étude de cas';
  const stack = project?.stack.slice(0, 5).join(' · ') ?? 'Next.js · TypeScript · IA';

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
          <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: '0.03em' }}>LE LONG · Étude de cas</span>
          <span style={{ fontSize: 20, color: '#60A5FA', fontWeight: 600 }}>
            {category}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h1
            style={{
              fontSize: 54,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              margin: 0,
            }}
          >
            {title}
          </h1>
          <p style={{ fontSize: 24, color: '#A1A1AA', lineHeight: 1.4, margin: 0 }}>
            {subtitle}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #27272A',
            paddingTop: '24px',
            fontSize: 20,
            color: '#D4D4D8',
          }}
        >
          <span>{stack}</span>
          <span style={{ color: '#60A5FA' }}>lelong.ai.studio</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

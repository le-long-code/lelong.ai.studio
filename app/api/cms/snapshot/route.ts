import { NextResponse } from 'next/server';
import { isCmsEnabled } from '@/lib/cms-schema';
import { createCmsSnapshot } from '@/lib/content-loader';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isCmsEnabled()) {
    return NextResponse.json(
      { ok: false, error: 'CMS workspace is disabled in this environment.' },
      {
        status: 404,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  try {
    const snapshot = createCmsSnapshot();
    return NextResponse.json(
      {
        ok: true,
        baseSnapshotHash: snapshot.baseSnapshotHash,
        files: snapshot.files,
        documents: snapshot.documents,
        errors: snapshot.errors,
        parityIssues: snapshot.parityIssues,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Unable to load committed Markdown snapshot.',
      },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}

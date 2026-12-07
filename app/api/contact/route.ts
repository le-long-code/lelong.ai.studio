import { NextRequest, NextResponse } from 'next/server';
import { validateContactInput } from '@/lib/portfolio';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = {
      name: typeof body?.name === 'string' ? body.name : '',
      email: typeof body?.email === 'string' ? body.email : '',
      subject: typeof body?.subject === 'string' ? body.subject : '',
      message: typeof body?.message === 'string' ? body.message : '',
    };

    const validation = validateContactInput(input);
    if (!validation.valid) {
      return NextResponse.json(
        {
          ok: false,
          message: 'Please review the highlighted form fields.',
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        receivedAt: new Date().toISOString(),
        message: 'Inquiry validated and received.',
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Invalid JSON request payload.' },
      { status: 400 }
    );
  }
}

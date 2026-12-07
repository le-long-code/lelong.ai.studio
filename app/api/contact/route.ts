import { NextRequest, NextResponse } from 'next/server';
import { validateContactInput } from '@/lib/portfolio';
import { sendContactEmail } from '@/lib/mailer';
import { getGmailSmtpConfig } from '@/lib/smtp';
import type { Locale } from '@/lib/i18n';

export async function GET() {
  const config = getGmailSmtpConfig(process.env);
  return NextResponse.json(
    {
      configured: config.configured,
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const locale: Locale = body?.locale === 'fr' ? 'fr' : 'en';
    const input = {
      name: typeof body?.name === 'string' ? body.name : '',
      email: typeof body?.email === 'string' ? body.email : '',
      subject: typeof body?.subject === 'string' ? body.subject : '',
      message: typeof body?.message === 'string' ? body.message : '',
    };

    const validation = validateContactInput(input, locale);
    if (!validation.valid) {
      return NextResponse.json(
        {
          ok: false,
          message:
            locale === 'fr'
              ? 'Merci de vérifier les champs indiqués ci-dessous.'
              : 'Please check the highlighted fields below.',
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const result = await sendContactEmail(input);

    if (!result.ok) {
      const status = result.code === 'SMTP_NOT_CONFIGURED' ? 503 : 502;
      return NextResponse.json(
        {
          ok: false,
          message:
            locale === 'fr'
              ? 'Le service de messagerie est momentanément indisponible. Vous pouvez me contacter sur LinkedIn ou réessayer plus tard.'
              : 'The contact form is temporarily unavailable. Please reach out on LinkedIn or try again a little later.',
        },
        { status }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        messageId: result.messageId,
        receivedAt: result.receivedAt,
        message:
          locale === 'fr'
            ? 'Merci ! Votre message a bien été envoyé.'
            : 'Thank you! Your message has been sent.',
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: 'We could not process your request right now. Please try again.',
      },
      { status: 400 }
    );
  }
}

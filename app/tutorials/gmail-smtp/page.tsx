import type { Metadata } from 'next';
import GmailSmtpTutorialView from '@/components/GmailSmtpTutorialView';

export const metadata: Metadata = {
  title: 'Gmail SMTP & App Password Setup Guide',
  description:
    'Complete step-by-step guide to enabling Google 2-Step Verification, generating a 16-character Gmail App Password, and configuring SMTP delivery for the contact form.',
  alternates: {
    canonical: '/tutorials/gmail-smtp',
    languages: {
      en: '/tutorials/gmail-smtp',
      fr: '/tutoriels/gmail-smtp',
      'x-default': '/tutorials/gmail-smtp',
    },
  },
};

export default function EnglishGmailSmtpTutorialPage() {
  return <GmailSmtpTutorialView locale="en" />;
}

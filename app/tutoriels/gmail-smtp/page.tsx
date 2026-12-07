import type { Metadata } from 'next';
import GmailSmtpTutorialView from '@/components/GmailSmtpTutorialView';

export const metadata: Metadata = {
  title: 'Configuration Gmail SMTP & Mot de passe d’application',
  description:
    'Guide pas à pas pour activer la validation en deux étapes Google, créer un mot de passe d’application à 16 caractères et configurer l’envoi des messages du formulaire.',
  alternates: {
    canonical: '/tutoriels/gmail-smtp',
    languages: {
      en: '/tutorials/gmail-smtp',
      fr: '/tutoriels/gmail-smtp',
      'x-default': '/tutorials/gmail-smtp',
    },
  },
};

export default function FrenchGmailSmtpTutorialPage() {
  return <GmailSmtpTutorialView locale="fr" />;
}

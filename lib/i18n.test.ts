import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LOCALE,
  getAgendaHref,
  getAiStudioHref,
  getAlternateLocalePath,
  getCompactCvHref,
  getCoverLetterHref,
  getCvHref,
  getDictionary,
  getHomeHref,
  getLinkedInSlidesHref,
  getProjectHref,
  getTutorialHref,
  getTutoVideoHref,
  getTwoColCvHref,
  getVideoBuilderHref,
} from './i18n';
import {
  getExperienceTimeline,
  getProfile,
  getProjects,
  getSkillGroups,
  validateContactInput,
} from './portfolio';
import { getGmailSmtpGuide, getTutorials } from './tutorials';
import { getAiStudioBestPracticesGuide } from './ai-studio-guide';

test('default locale is English and both dictionaries have complete navigation', () => {
  assert.equal(DEFAULT_LOCALE, 'en');
  const en = getDictionary('en');
  const fr = getDictionary('fr');

  assert.equal(en.nav.links.length, 5);
  assert.equal(fr.nav.links.length, 5);
  assert.ok(en.nav.links.some((l) => l.href === '/ai-studio'));
  assert.ok(fr.nav.links.some((l) => l.href === '/fr/ai-studio'));
  assert.ok(en.nav.links.some((l) => l.href === '/tutorials'));
  assert.ok(fr.nav.links.some((l) => l.href === '/tutoriels'));
});

test('getAlternateLocalePath maps every route accurately between en and fr', () => {
  assert.equal(getAlternateLocalePath('/', 'fr'), '/fr');
  assert.equal(getAlternateLocalePath('/fr', 'en'), '/');
  assert.equal(getAlternateLocalePath('/en', 'fr'), '/fr');

  assert.equal(
    getAlternateLocalePath('/projects/ai-vision-agent-pipeline', 'fr'),
    '/fr/projets/ai-vision-agent-pipeline'
  );
  assert.equal(
    getAlternateLocalePath('/fr/projets/ai-vision-agent-pipeline', 'en'),
    '/projects/ai-vision-agent-pipeline'
  );

  assert.equal(getAlternateLocalePath('/tutorials', 'fr'), '/tutoriels');
  assert.equal(getAlternateLocalePath('/tutoriels', 'en'), '/tutorials');
  assert.equal(
    getAlternateLocalePath('/tutorials/gmail-smtp', 'fr'),
    '/tutoriels/gmail-smtp'
  );
  assert.equal(
    getAlternateLocalePath('/tutoriels/gmail-smtp', 'en'),
    '/tutorials/gmail-smtp'
  );
  assert.equal(
    getAlternateLocalePath('/docs/gmail-smtp', 'fr'),
    '/tutoriels/gmail-smtp'
  );
  assert.equal(
    getAlternateLocalePath('/tutorials/google-ai-studio-best-practices', 'fr'),
    '/tutoriels/google-ai-studio-best-practices'
  );
  assert.equal(
    getAlternateLocalePath('/tutoriels/google-ai-studio-best-practices', 'en'),
    '/tutorials/google-ai-studio-best-practices'
  );
  assert.equal(
    getAlternateLocalePath('/docs/google-ai-studio-best-practices', 'fr'),
    '/tutoriels/google-ai-studio-best-practices'
  );

  assert.equal(getAlternateLocalePath('/legal-notice', 'fr'), '/mentions-legales');
  assert.equal(getAlternateLocalePath('/mentions-legales', 'en'), '/legal-notice');
  assert.equal(getAlternateLocalePath('/privacy', 'fr'), '/confidentialite');
  assert.equal(getAlternateLocalePath('/confidentialite', 'en'), '/privacy');
  assert.equal(getAlternateLocalePath('/cv', 'fr'), '/fr/cv');
  assert.equal(getAlternateLocalePath('/fr/cv', 'en'), '/cv');
  assert.equal(getAlternateLocalePath('/cv-1page', 'fr'), '/fr/cv-1page');
  assert.equal(getAlternateLocalePath('/fr/cv-1page', 'en'), '/cv-1page');
  assert.equal(getAlternateLocalePath('/cv-1p2c', 'fr'), '/fr/cv-1p2c');
  assert.equal(getAlternateLocalePath('/fr/cv-1p2c', 'en'), '/cv-1p2c');
  assert.equal(getAlternateLocalePath('/cover-letter', 'fr'), '/fr/lettre-de-motivation');
  assert.equal(getAlternateLocalePath('/fr/lettre-de-motivation', 'en'), '/cover-letter');
});

test('route href helpers generate expected localized paths', () => {
  assert.equal(getHomeHref('en'), '/');
  assert.equal(getHomeHref('fr'), '/fr');
  assert.equal(getAiStudioHref('en'), '/ai-studio');
  assert.equal(getAiStudioHref('fr'), '/fr/ai-studio');
  assert.equal(getAlternateLocalePath('/ai-studio', 'fr'), '/fr/ai-studio');
  assert.equal(getAlternateLocalePath('/fr/ai-studio', 'en'), '/ai-studio');
  assert.equal(getAgendaHref('en'), '/ai-studio/agenda');
  assert.equal(getAgendaHref('fr'), '/fr/ai-studio/agenda');
  assert.equal(getAlternateLocalePath('/ai-studio/agenda', 'fr'), '/fr/ai-studio/agenda');
  assert.equal(getAlternateLocalePath('/fr/ai-studio/agenda', 'en'), '/ai-studio/agenda');
  assert.equal(getLinkedInSlidesHref('en'), '/ai-studio/linkedin-slides');
  assert.equal(getLinkedInSlidesHref('fr'), '/fr/ai-studio/linkedin-slides');
  assert.equal(
    getAlternateLocalePath('/ai-studio/linkedin-slides', 'fr'),
    '/fr/ai-studio/linkedin-slides'
  );
  assert.equal(
    getAlternateLocalePath('/fr/ai-studio/linkedin-slides', 'en'),
    '/ai-studio/linkedin-slides'
  );
  assert.equal(getVideoBuilderHref('en'), '/ai-studio/video-builder');
  assert.equal(getVideoBuilderHref('fr'), '/fr/ai-studio/video-builder');
  assert.equal(
    getAlternateLocalePath('/ai-studio/video-builder', 'fr'),
    '/fr/ai-studio/video-builder'
  );
  assert.equal(
    getAlternateLocalePath('/fr/ai-studio/video-builder', 'en'),
    '/ai-studio/video-builder'
  );
  assert.equal(getTutoVideoHref('en'), '/ai-studio/tuto-video');
  assert.equal(getTutoVideoHref('fr'), '/fr/ai-studio/tuto-video');
  assert.equal(
    getAlternateLocalePath('/ai-studio/tuto-video', 'fr'),
    '/fr/ai-studio/tuto-video'
  );
  assert.equal(
    getAlternateLocalePath('/fr/ai-studio/tuto-video', 'en'),
    '/ai-studio/tuto-video'
  );
  assert.equal(getCvHref('en'), '/cv');
  assert.equal(getCvHref('fr'), '/fr/cv');
  assert.equal(getCompactCvHref('en'), '/cv-1page');
  assert.equal(getCompactCvHref('fr'), '/fr/cv-1page');
  assert.equal(getTwoColCvHref('en'), '/cv-1p2c');
  assert.equal(getTwoColCvHref('fr'), '/fr/cv-1p2c');
  assert.equal(getCoverLetterHref('en'), '/cover-letter');
  assert.equal(getCoverLetterHref('fr'), '/fr/lettre-de-motivation');
  assert.equal(getProjectHref('demo', 'en'), '/projects/demo');
  assert.equal(getProjectHref('demo', 'fr'), '/fr/projets/demo');
  assert.equal(getTutorialHref('gmail-smtp', 'en'), '/tutorials/gmail-smtp');
  assert.equal(getTutorialHref('gmail-smtp', 'fr'), '/tutoriels/gmail-smtp');
  assert.equal(
    getTutorialHref('google-ai-studio-best-practices', 'en'),
    '/tutorials/google-ai-studio-best-practices'
  );
  assert.equal(
    getTutorialHref('google-ai-studio-best-practices', 'fr'),
    '/tutoriels/google-ai-studio-best-practices'
  );
  assert.equal(
    getTutorialHref('html-cv-to-pdf', 'en'),
    '/tutorials/html-cv-to-pdf'
  );
  assert.equal(
    getTutorialHref('html-cv-to-pdf', 'fr'),
    '/tutoriels/html-cv-to-pdf'
  );
  assert.equal(
    getAlternateLocalePath('/tutorials/html-cv-to-pdf', 'fr'),
    '/tutoriels/html-cv-to-pdf'
  );
  assert.equal(
    getAlternateLocalePath('/tutoriels/html-cv-to-pdf', 'en'),
    '/tutorials/html-cv-to-pdf'
  );
});

test('French and English content collections stay aligned in count and slugs', () => {
  const enProjects = getProjects('en');
  const frProjects = getProjects('fr');
  assert.equal(enProjects.length, frProjects.length);
  assert.deepEqual(
    enProjects.map((p) => p.slug),
    frProjects.map((p) => p.slug)
  );

  assert.equal(getSkillGroups('en').length, getSkillGroups('fr').length);
  assert.equal(getExperienceTimeline('en').length, getExperienceTimeline('fr').length);
  assert.equal(getProfile('en').keyMetrics.length, getProfile('fr').keyMetrics.length);
  const enTutorials = getTutorials('en');
  const frTutorials = getTutorials('fr');
  assert.equal(enTutorials.length, frTutorials.length);
  assert.deepEqual(
    enTutorials.map((t) => t.slug),
    frTutorials.map((t) => t.slug)
  );
  assert.ok(getGmailSmtpGuide('fr').title.length > 0);

  const enAiGuide = getAiStudioBestPracticesGuide('en');
  const frAiGuide = getAiStudioBestPracticesGuide('fr');
  assert.equal(enAiGuide.highlights.length, frAiGuide.highlights.length);
  assert.equal(enAiGuide.sections.teamMatrix.roles.length, frAiGuide.sections.teamMatrix.roles.length);
  assert.equal(enAiGuide.sections.agileSteps.steps.length, frAiGuide.sections.agileSteps.steps.length);
  assert.ok(enAiGuide.sections.promptTemplate.code.length > 0);
  assert.ok(frAiGuide.sections.promptTemplate.code.length > 0);
});

test('contact form texts and validation errors are user-friendly and non-technical', () => {
  const technicalTerms = [
    /\bsmtp\b/i,
    /\bgmail_smtp\b/i,
    /\bapp password\b/i,
    /\bjson\b/i,
    /\bpayload\b/i,
    /\benv\b/i,
    /\bstack\b/i,
  ];

  for (const locale of ['en', 'fr'] as const) {
    const dict = getDictionary(locale);
    assert.ok(dict.contact.teamPhotoAlt.length > 20);
    assert.ok(dict.contact.teamPhotoCaption.length > 10);
    assert.equal('topicPresets' in dict.contact.form, false);

    const formStrings = [
      dict.contact.eyebrow,
      dict.contact.heading,
      dict.contact.description,
      dict.contact.privacyNote,
      dict.contact.teamPhotoAlt,
      dict.contact.teamPhotoCaption,
      ...Object.values(dict.contact.form).flatMap((val) =>
        Array.isArray(val) ? val.map((item) => `${item.label} ${item.value}`) : [String(val)]
      ),
    ].join(' ');

    for (const pattern of technicalTerms) {
      assert.equal(
        pattern.test(formStrings),
        false,
        `Unexpected technical term "${pattern}" in ${locale} contact form copy`
      );
    }

    const validation = validateContactInput(
      { name: '', email: 'invalid', message: 'short', consentAccepted: false },
      locale,
      { requireConsent: true }
    );
    assert.equal(validation.valid, false);
    assert.ok(validation.errors.consentAccepted);
    const errorJoined = Object.values(validation.errors).join(' ');
    for (const pattern of technicalTerms) {
      assert.equal(pattern.test(errorJoined), false);
    }
  }
});

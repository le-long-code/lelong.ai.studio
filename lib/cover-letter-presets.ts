import {
  getCoverLetterDocument,
  type CoverLetterBodyBlock,
  type CoverLetterDocument,
} from './cover-letter';
import type { Locale } from './i18n';

export type CoverLetterRolePresetId =
  | 'standard'
  | 'ai-architect'
  | 'fullstack-engineer'
  | 'tech-coach';

export interface CoverLetterRolePreset {
  id: CoverLetterRolePresetId;
  label: string;
  defaultRoleTitle: string;
  document: CoverLetterDocument;
}

export const COVER_LETTER_DRAFTS_STORAGE_KEY = 'cover_letter_saved_drafts_v1';

export interface SavedCoverLetterDraft {
  id: string;
  name: string;
  locale: Locale;
  presetId: CoverLetterRolePresetId;
  quickCompany: string;
  quickRole: string;
  markdown: string;
  updatedAt: string;
}

const VALID_PRESET_IDS = new Set<CoverLetterRolePresetId>([
  'standard',
  'ai-architect',
  'fullstack-engineer',
  'tech-coach',
]);

export function getCoverLetterRolePresets(
  locale: Locale
): CoverLetterRolePreset[] {
  const base = getCoverLetterDocument(locale);

  if (locale === 'fr') {
    const aiRole = 'Architecte Systèmes IA Principal';
    const fullStackRole = 'Ingénieur Full-Stack Staff (Next.js & Python)';
    const coachRole = 'Tech Lead & Coach Ingénierie Logicielle';

    return [
      {
        id: 'standard',
        label: 'Généraliste',
        defaultRoleTitle: '',
        document: base,
      },
      {
        id: 'ai-architect',
        label: 'Architecte IA',
        defaultRoleTitle: aiRole,
        document: {
          ...base,
          recipient: {
            ...base.recipient,
            roleValue: aiRole,
          },
          subject: `Candidature au poste d’${aiRole} — Systèmes LLM, Multimodal & Production`,
          bodyBlocks: [
            {
              type: 'paragraph',
              text: `Diplômé de l’ENSIMAG (1998) avec plus de **25 ans d’expérience en architecture logicielle**, je vous propose ma candidature au poste d’**${aiRole}** au sein de **[Nom de l’entreprise]**. Je conçois et industrialise des systèmes d’IA générative fiables sous Google AI Studio, API Gemini, Next.js et Python, avec une forte exigence de traçabilité et de qualité en production.`,
            },
            {
              type: 'paragraph',
              text: 'Mes réalisations récentes combinent orchestration d’agents outillés et robustesse d’architecture :',
            },
            {
              type: 'list',
              items: [
                '**Pipelines multimodaux & RAG :** Conception de systèmes d’analyse temps réel (Vision, embeddings vectoriels, recherche sémantique et génération contrôlée) avec validation automatisée des sorties.',
                '**Écosystème F.R.A.I.S.E & Google AI Studio :** Création du réseau professionnel F.R.A.I.S.E et prototypage rapide de workflows Gemini/FastAPI orientés ROI métier et sécurité des secrets côté serveur.',
                '**Systèmes critiques 24h/24 :** Plus de 7 ans sur des plateformes aéronautiques critiques (Amadeus, Air France, Eurocontrol) garantissant résilience, tolérance aux pannes et maîtrise des SLA.',
              ],
            },
            {
              type: 'paragraph',
              text: 'Rejoindre **[Nom de l’entreprise]** me permettrait de transformer vos cas d’usage IA ambitieux en architectures pérennes, observables et faciles à faire évoluer par vos équipes produit.',
            },
            {
              type: 'paragraph',
              text: 'Je serais ravi d’échanger avec vous lors d’un entretien sur vos priorités d’architecture IA.',
            },
          ],
          signatureTitle:
            'Ingénieur ENSIMAG 1998 · Architecte Systèmes IA & Google AI Studio',
        },
      },
      {
        id: 'fullstack-engineer',
        label: 'Lead Full-Stack',
        defaultRoleTitle: fullStackRole,
        document: {
          ...base,
          recipient: {
            ...base.recipient,
            roleValue: fullStackRole,
          },
          subject: `Candidature au poste d’${fullStackRole} — Next.js, TypeScript & Systèmes Critiques`,
          bodyBlocks: [
            {
              type: 'paragraph',
              text: `Ingénieur logiciel diplômé de l’ENSIMAG (1998) avec **25+ ans d’expérience**, je souhaite rejoindre **[Nom de l’entreprise]** en tant qu’**${fullStackRole}**. Je maîtrise la chaîne complète de livraison produit — du frontend Next.js / TypeScript accessible jusqu’aux API Python/Node.js, bases de données et tests E2E automatisés.`,
            },
            {
              type: 'paragraph',
              text: 'Mon approche privilégie la clarté d’architecture, les performances mesurables et la fiabilité long terme :',
            },
            {
              type: 'list',
              items: [
                '**Stack Web moderne & API :** Conception d’applications Next.js App Router, TypeScript strict, Tailwind CSS, FastAPI et services conteneurisés Docker avec vérification Playwright.',
                '**Livraison par tranches verticales :** Découpage agile orienté valeur, code modulaire fortement typé, revues de sécurité et automatisation des contrôles CI.',
                '**Expérience grands comptes :** Historique solide en environnements exigeants (Amadeus, Air France, Qantas, British Airways) en tant qu’Ingénieur Senior et Product Owner.',
              ],
            },
            {
              type: 'paragraph',
              text: 'Intégrer **[Nom de l’entreprise]** serait l’occasion d’apporter un leadership technique pragmatique pour accélérer la livraison de fonctionnalités fiables et centrées utilisateur.',
            },
            {
              type: 'paragraph',
              text: 'Je reste à votre disposition pour un échange technique sur votre feuille de route.',
            },
          ],
          signatureTitle:
            'Ingénieur ENSIMAG 1998 · Lead Full-Stack TypeScript, Next.js & Python',
        },
      },
      {
        id: 'tech-coach',
        label: 'Tech Lead & Coach',
        defaultRoleTitle: coachRole,
        document: {
          ...base,
          recipient: {
            ...base.recipient,
            roleValue: coachRole,
          },
          subject: `Candidature au poste de ${coachRole} — Leadership Agile & Transmission`,
          bodyBlocks: [
            {
              type: 'paragraph',
              text: `Ingénieur logiciel ENSIMAG (1998) et formateur technique chevronné, je vous adresse ma candidature pour le poste de **${coachRole}** chez **[Nom de l’entreprise]**. En plus de **25 ans de développement et d’architecture**, j’ai accompagné plus de **200 développeurs** sur des programmes intensifs orientés pratiques d’ingénierie et livraison produit.`,
            },
            {
              type: 'paragraph',
              text: 'Mon profil associe exigence technique sur le code et montée en compétence collective des équipes :',
            },
            {
              type: 'list',
              items: [
                '**Ingénierie pédagogique & mentorat :** Conception et animation de bootcamps de 1 000 heures (clean code, Design Patterns, architecture logicielle, tests automatisés et revue par les pairs).',
                '**Pilotage produit & agilité :** Expérience confirmée de Product Owner et Lead sur des systèmes critiques internationaux (Amadeus, Eurocontrol, Thomson CSF).',
                '**Acculturation IA appliquée :** Accompagnement concret des développeurs à l’intégration responsable de l’IA (Google AI Studio, Gemini API, évaluation et garde-fous).',
              ],
            },
            {
              type: 'paragraph',
              text: 'Au sein de **[Nom de l’entreprise]**, je m’attacherais à structurer vos standards d’ingénierie tout en donnant aux équipes l’autonomie technique nécessaire pour livrer sereinement.',
            },
            {
              type: 'paragraph',
              text: 'Je serais heureux de vous présenter mon approche du leadership technique lors d’un entretien.',
            },
          ],
          signatureTitle:
            'Ingénieur ENSIMAG 1998 · Tech Lead & Coach Ingénierie Logicielle',
        },
      },
    ];
  }

  const aiRole = 'Principal AI Systems Architect';
  const fullStackRole = 'Staff Full-Stack Engineer (Next.js & Python)';
  const coachRole = 'Engineering Lead & Technical Bootcamp Coach';

  return [
    {
      id: 'standard',
      label: 'General / Standard',
      defaultRoleTitle: '',
      document: base,
    },
    {
      id: 'ai-architect',
      label: 'AI Architect',
      defaultRoleTitle: aiRole,
      document: {
        ...base,
        recipient: {
          ...base.recipient,
          roleValue: aiRole,
        },
        subject: `Application for ${aiRole} — Production LLM, Multimodal & Agentic Systems`,
        bodyBlocks: [
          {
            type: 'paragraph',
            text: `As an ENSIMAG Software Engineer (1998) with over **25 years of software architecture experience**, I am excited to apply for the **${aiRole}** role at **[Company Name]**. I design and ship verifiable production AI systems across Google AI Studio, the Gemini API, Next.js, and Python—bridging rapid AI prototyping with 24x7 engineering rigor.`,
          },
          {
            type: 'paragraph',
            text: 'My recent work combines practical agent orchestration with enterprise-grade reliability:',
          },
          {
            type: 'list',
            items: [
              '**Multimodal & RAG Pipelines:** Architected real-time Vision, semantic search, and structured tool-calling workflows using the Gemini API, FastAPI, and automated Playwright verification.',
              '**F.R.A.I.S.E & Applied AI Delivery:** Founder of the F.R.A.I.S.E professional network, building full-stack AI products with server-side secret isolation, clean TypeScript contracts, and measurable user outcomes.',
              '**24x7 Mission-Critical Foundations:** 7+ years leading Senior Engineering and Product Ownership on high-availability aviation systems (Amadeus, Air France, Eurocontrol, Qantas).',
            ],
          },
          {
            type: 'paragraph',
            text: 'At **[Company Name]**, I would partner closely with product and platform teams to turn ambitious AI initiatives into maintainable, observable systems built to scale.',
          },
          {
            type: 'paragraph',
            text: 'Thank you for your consideration. I would welcome a conversation to discuss your AI roadmap and technical priorities.',
          },
        ],
        signatureTitle:
          'ENSIMAG 1998 Software Engineer · Principal AI Systems Architect',
      },
    },
    {
      id: 'fullstack-engineer',
      label: 'Full-Stack Lead',
      defaultRoleTitle: fullStackRole,
      document: {
        ...base,
        recipient: {
          ...base.recipient,
          roleValue: fullStackRole,
        },
        subject: `Application for ${fullStackRole} — Next.js, TypeScript & Reliable Delivery`,
        bodyBlocks: [
          {
            type: 'paragraph',
            text: `As an ENSIMAG Software Engineer (1998) bringing **25+ years of production engineering**, I am writing to apply for the **${fullStackRole}** position at **[Company Name]**. I thrive on owning end-to-end delivery—from accessible Next.js and TypeScript interfaces down to resilient Python/Node.js APIs and automated verification.`,
          },
          {
            type: 'paragraph',
            text: 'Across startups and global enterprise environments, I focus on clean vertical slices and dependable velocity:',
          },
          {
            type: 'list',
            items: [
              '**End-to-End Web Architecture:** Production expertise with Next.js App Router, React, TypeScript, Tailwind CSS, FastAPI, Docker, and Playwright browser testing.',
              '**Pragmatic Engineering Standards:** Strong typing, modular domain boundaries, security-first API routes, and continuous test coverage.',
              '**Enterprise Scale & Product Ownership:** 7+ years delivering 24x7 aviation software and cross-team roadmaps for Amadeus, Air France, British Airways, and Thomson CSF.',
            ],
          },
          {
            type: 'paragraph',
            text: 'Joining **[Company Name]** would let me contribute hands-on full-stack craftsmanship and steady architectural judgment from day one.',
          },
          {
            type: 'paragraph',
            text: 'I appreciate your time and look forward to discussing how I can support your engineering team.',
          },
        ],
        signatureTitle:
          'ENSIMAG 1998 Software Engineer · Staff Full-Stack TypeScript & Python Engineer',
      },
    },
    {
      id: 'tech-coach',
      label: 'Tech Lead & Coach',
      defaultRoleTitle: coachRole,
      document: {
        ...base,
        recipient: {
          ...base.recipient,
          roleValue: coachRole,
        },
        subject: `Application for ${coachRole} — Engineering Craft & Team Enablement`,
        bodyBlocks: [
          {
            type: 'paragraph',
            text: `An ENSIMAG Software Engineer (1998) with **25+ years in software delivery**, I am applying for the **${coachRole}** opportunity at **[Company Name]**. Alongside deep systems architecture, I have designed and coached **1,000-hour engineering bootcamps**, mentoring more than **200 developers** in clean design and agile product execution.`,
          },
          {
            type: 'paragraph',
            text: 'My experience connects technical mentorship directly to reliable product outcomes:',
          },
          {
            type: 'list',
            items: [
              '**Curriculum Design & Mentoring:** Built intensive full-stack and engineering curricula covering Design Patterns, automated testing, code reviews, and vertical-slice teamwork.',
              '**Cross-Functional Leadership:** Served as Senior Engineer and Product Owner on 24x7 international aviation platforms (Amadeus, Eurocontrol, Air France).',
              '**Modern AI Enablement:** Coaching engineers on practical, safe adoption of LLM workflows, Google AI Studio, Gemini APIs, and verification-driven development.',
            ],
          },
          {
            type: 'paragraph',
            text: 'At **[Company Name]**, I would focus on raising engineering clarity, accelerating developer onboarding, and helping teams ship with confidence.',
          },
          {
            type: 'paragraph',
            text: 'Thank you for reviewing my application—I would be glad to discuss how I can contribute to your engineering organization.',
          },
        ],
        signatureTitle:
          'ENSIMAG 1998 Software Engineer · Engineering Lead & Technical Coach',
      },
    },
  ];
}

export function getCoverLetterPresetById(
  locale: Locale,
  presetId: CoverLetterRolePresetId
): CoverLetterRolePreset {
  const presets = getCoverLetterRolePresets(locale);
  return presets.find((p) => p.id === presetId) ?? presets[0];
}

export interface QuickFillOptions {
  company?: string;
  role?: string;
  presetDefaultRoleTitle?: string;
}

function replaceLiteralAll(
  source: string,
  search: string,
  replacement: string
): string {
  if (!search || !source.includes(search)) return source;
  return source.split(search).join(replacement);
}

/**
 * Applies Target Role and Company Name cleanly to known placeholder tokens
 * (and optional preset default role title) without touching unrelated prose.
 */
export function applyQuickFillToCoverLetter(
  doc: CoverLetterDocument,
  options: QuickFillOptions
): CoverLetterDocument {
  const cleanCompany = (options.company ?? '').trim();
  const cleanRole = (options.role ?? '').trim();
  const presetRoleToken = (options.presetDefaultRoleTitle ?? '').trim();

  if (!cleanCompany && !cleanRole) {
    return doc;
  }

  const applyTokens = (text: string): string => {
    let next = text;

    if (cleanCompany) {
      next = replaceLiteralAll(next, '[Company Name]', cleanCompany);
      next = replaceLiteralAll(next, '[Nom de l’entreprise]', cleanCompany);
      next = replaceLiteralAll(next, "[Nom de l'entreprise]", cleanCompany);
    }

    if (cleanRole) {
      next = replaceLiteralAll(
        next,
        '[Target Role — e.g., Principal AI & Full-Stack Engineer]',
        cleanRole
      );
      next = replaceLiteralAll(next, '[Target Role]', cleanRole);
      next = replaceLiteralAll(
        next,
        '[Intitulé du poste — ex. Architecte IA & Full-Stack]',
        cleanRole
      );
      next = replaceLiteralAll(next, '[Intitulé du poste]', cleanRole);

      if (presetRoleToken.length >= 4 && cleanRole !== presetRoleToken) {
        next = replaceLiteralAll(next, presetRoleToken, cleanRole);
      }
    }

    return next;
  };

  const nextBodyBlocks: CoverLetterBodyBlock[] = doc.bodyBlocks.map((block) => {
    if (block.type === 'paragraph') {
      return {
        type: 'paragraph',
        text: applyTokens(block.text),
      };
    }
    return {
      type: 'list',
      items: block.items.map((item) => applyTokens(item)),
    };
  });

  return {
    ...doc,
    recipient: {
      ...doc.recipient,
      companyValue: cleanCompany
        ? cleanCompany
        : applyTokens(doc.recipient.companyValue),
      roleValue: cleanRole ? cleanRole : applyTokens(doc.recipient.roleValue),
    },
    subject: applyTokens(doc.subject),
    salutation: applyTokens(doc.salutation),
    bodyBlocks: nextBodyBlocks,
    closing: applyTokens(doc.closing),
  };
}

function getBrowserStorage(
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null {
  if (storage !== undefined) return storage;
  if (typeof window !== 'undefined') return window.localStorage;
  return null;
}

function isSavedDraftRecord(value: unknown): value is SavedCoverLetterDraft {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.name === 'string' &&
    (candidate.locale === 'en' || candidate.locale === 'fr') &&
    typeof candidate.presetId === 'string' &&
    VALID_PRESET_IDS.has(candidate.presetId as CoverLetterRolePresetId) &&
    typeof candidate.quickCompany === 'string' &&
    typeof candidate.quickRole === 'string' &&
    typeof candidate.markdown === 'string' &&
    typeof candidate.updatedAt === 'string'
  );
}

function readAllDrafts(
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
): SavedCoverLetterDraft[] {
  const targetStorage = getBrowserStorage(storage);
  if (!targetStorage) return [];

  try {
    const raw = targetStorage.getItem(COVER_LETTER_DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isSavedDraftRecord)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

function writeAllDrafts(
  drafts: SavedCoverLetterDraft[],
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
): void {
  const targetStorage = getBrowserStorage(storage);
  if (!targetStorage) return;

  try {
    if (drafts.length === 0) {
      targetStorage.removeItem(COVER_LETTER_DRAFTS_STORAGE_KEY);
    } else {
      targetStorage.setItem(
        COVER_LETTER_DRAFTS_STORAGE_KEY,
        JSON.stringify(drafts)
      );
    }
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function readSavedCoverLetterDrafts(
  locale?: Locale,
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
): SavedCoverLetterDraft[] {
  const all = readAllDrafts(storage);
  return locale ? all.filter((draft) => draft.locale === locale) : all;
}

export interface SaveCoverLetterDraftInput {
  id?: string;
  name: string;
  locale: Locale;
  presetId: CoverLetterRolePresetId;
  quickCompany: string;
  quickRole: string;
  markdown: string;
  nowIso?: string;
}

export function saveCoverLetterDraft(
  input: SaveCoverLetterDraftInput,
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
): {
  savedDraft: SavedCoverLetterDraft;
  drafts: SavedCoverLetterDraft[];
} {
  const existing = readAllDrafts(storage);
  const fallbackNameParts = [input.quickRole.trim(), input.quickCompany.trim()]
    .filter(Boolean)
    .join(' @ ');
  const resolvedName =
    input.name.trim() ||
    fallbackNameParts ||
    (input.locale === 'fr' ? 'Brouillon lettre' : 'Cover Letter Draft');

  const id =
    input.id && input.id.trim()
      ? input.id.trim()
      : `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const savedDraft: SavedCoverLetterDraft = {
    id,
    name: resolvedName,
    locale: input.locale,
    presetId: input.presetId,
    quickCompany: input.quickCompany.trim(),
    quickRole: input.quickRole.trim(),
    markdown: input.markdown,
    updatedAt: input.nowIso ?? new Date().toISOString(),
  };

  const remaining = existing.filter((d) => d.id !== id);
  const updatedAll = [savedDraft, ...remaining].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
  writeAllDrafts(updatedAll, storage);

  return {
    savedDraft,
    drafts: updatedAll.filter((d) => d.locale === input.locale),
  };
}

export function deleteSavedCoverLetterDraft(
  id: string,
  locale?: Locale,
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
): SavedCoverLetterDraft[] {
  const existing = readAllDrafts(storage);
  const updatedAll = existing.filter((d) => d.id !== id);
  writeAllDrafts(updatedAll, storage);
  return locale ? updatedAll.filter((d) => d.locale === locale) : updatedAll;
}

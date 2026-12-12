'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { Locale } from '@/lib/i18n';

interface HeroTopologyBackdropProps {
  className?: string;
}

export function HeroTopologyBackdrop({ className = '' }: HeroTopologyBackdropProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.42] dark:opacity-[0.35]"
      >
        <defs>
          <linearGradient id="hero-arc-1" x1="120" y1="80" x2="1280" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#06B6D4" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="hero-arc-2" x1="1320" y1="120" x2="220" y2="640" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.28" />
            <stop offset="60%" stopColor="#6366F1" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0.16" />
          </linearGradient>
        </defs>

        <path
          d="M -40 460 C 260 320, 520 560, 860 340 C 1100 185, 1280 260, 1480 140"
          stroke="url(#hero-arc-1)"
          strokeWidth="1.5"
          strokeDasharray={prefersReduced ? undefined : '8 10'}
          className={prefersReduced ? '' : 'animate-svg-flow'}
        />

        <path
          d="M -20 190 C 280 290, 540 120, 820 260 C 1060 380, 1260 300, 1480 430"
          stroke="url(#hero-arc-2)"
          strokeWidth="1.25"
          strokeDasharray={prefersReduced ? undefined : '6 12'}
          className={prefersReduced ? '' : 'animate-svg-flow'}
        />

        {[
          { cx: 210, cy: 238, color: '#4F46E5', delay: 0 },
          { cx: 560, cy: 422, color: '#06B6D4', delay: 0.6 },
          { cx: 860, cy: 340, color: '#10B981', delay: 1.2 },
          { cx: 1180, cy: 236, color: '#D97706', delay: 1.8 },
        ].map((node, index) => (
          <g key={index}>
            {!prefersReduced && (
              <motion.circle
                cx={node.cx}
                cy={node.cy}
                r={10}
                stroke={node.color}
                strokeWidth="1.2"
                initial={{ opacity: 0.1, scale: 0.7 }}
                animate={{ opacity: [0.15, 0.45, 0.15], scale: [0.75, 1.35, 0.75] }}
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  delay: node.delay,
                  ease: 'easeInOut',
                }}
                style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
              />
            )}
            <circle cx={node.cx} cy={node.cy} r={3.5} fill={node.color} fillOpacity="0.65" />
          </g>
        ))}
      </svg>
    </div>
  );
}

interface AnimatedProjectDiagramProps {
  slug: string;
  locale: Locale;
}

const SUPPORTED_DIAGRAM_SLUGS = new Set([
  'fraise-ai-studio',
  'formations-ai-studio',
  'servant-ai-studio',
  'ai-vision-agent-pipeline',
  'hackathon-community-platform',
  'fullstack-lms-mobile-suite',
  'aviation-core-distribution',
]);

export default function AnimatedProjectDiagram({ slug, locale }: AnimatedProjectDiagramProps) {
  const prefersReduced = useReducedMotion();
  const isFr = locale === 'fr';
  const flowClass = prefersReduced ? '' : 'animate-svg-flow';

  if (!SUPPORTED_DIAGRAM_SLUGS.has(slug)) {
    return null;
  }

  if (slug === 'fraise-ai-studio') {
    return (
      <figure className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#0D1117]">
        <svg
          viewBox="0 0 920 340"
          fill="none"
          role="img"
          aria-label={
            isFr
              ? 'Schéma animé du réseau F.R.A.I.S.E reliant ingénieurs freelances AI Studio, standards QA et équipes produit'
              : 'Animated architecture diagram for the F.R.A.I.S.E Freelance AI Studio Engineers network'
          }
          className="h-auto w-full"
        >
          <defs>
            <linearGradient id="fraise-arch-grad" x1="60" y1="160" x2="860" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="50%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>

          <path
            d="M 225 150 H 290 M 490 150 H 555 M 735 150 H 780"
            stroke="url(#fraise-arch-grad)"
            strokeWidth="2.4"
            strokeDasharray="6 6"
            className={flowClass}
          />
          <path
            d="M 390 226 V 268 H 645 V 226"
            stroke="#6366F1"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="6 6"
            className={flowClass}
          />

          <rect x="30" y="72" width="195" height="154" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <circle cx="80" cy="122" r="18" className="fill-rose-50 stroke-rose-500 dark:fill-rose-950/40 dark:stroke-rose-400" strokeWidth="1.5" />
          <circle cx="130" cy="122" r="18" className="fill-indigo-50 stroke-indigo-500 dark:fill-indigo-950/40 dark:stroke-indigo-400" strokeWidth="1.5" />
          <circle cx="176" cy="122" r="18" className="fill-sky-50 stroke-sky-500 dark:fill-sky-950/40 dark:stroke-sky-400" strokeWidth="1.5" />
          <text x="48" y="182" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            01. AI Engineers
          </text>
          <text x="48" y="204" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Freelances AI Studio' : 'F.R.A.I.S.E Practitioners'}
          </text>

          <rect x="290" y="72" width="200" height="154" rx="12" className="fill-white stroke-rose-400/60 dark:fill-[#131922] dark:stroke-rose-400/50" strokeWidth="1.7" />
          <rect x="312" y="96" width="156" height="16" rx="4" className="fill-rose-100 dark:fill-rose-950/60" />
          <rect x="312" y="120" width="132" height="16" rx="4" className="fill-indigo-100 dark:fill-indigo-950/60" />
          <rect x="312" y="144" width="144" height="16" rx="4" className="fill-sky-100 dark:fill-sky-950/60" />
          <text x="312" y="184" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            02. Verified Graph
          </text>
          <text x="312" y="204" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Gemini · RAG · Agents' : 'Gemini · RAG · Agents'}
          </text>

          <rect x="555" y="72" width="180" height="154" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <rect x="575" y="98" width="140" height="54" rx="8" className="fill-indigo-50/70 stroke-indigo-300 dark:fill-indigo-950/30 dark:stroke-indigo-500/40" strokeWidth="1.2" />
          <text x="645" y="130" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300" fontSize="12" fontWeight="600">
            OWASP + Playwright
          </text>
          <text x="575" y="184" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            03. Production Gate
          </text>
          <text x="575" y="204" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Secrets serveur isolés' : 'Server-Side Proxy'}
          </text>

          <rect x="780" y="72" width="110" height="154" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <circle cx="835" cy="124" r="20" className="fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950/40 dark:stroke-emerald-400" strokeWidth="1.6" />
          <path d="M 826 124 L 833 131 L 845 117" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <text x="835" y="182" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100" fontSize="12.5" fontWeight="600">
            fraise.ai
          </text>
          <text x="835" y="204" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400" fontSize="11">
            .studio
          </text>

          <text x="518" y="292" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400" fontSize="11" fontWeight="600">
            {isFr ? 'Mise en relation directe entre équipes produit et ingénieurs AI Studio vérifiés' : 'Direct Match Between Product Teams & Vetted AI Studio Engineers'}
          </text>
        </svg>
        <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {isFr
            ? 'Architecture réseau F.R.A.I.S.E : profils d’ingénieurs IA, vérification des compétences AI Studio et livraison sécurisée.'
            : 'F.R.A.I.S.E network flow: independent AI Studio practitioners, verified agentic stack profiles, and production QA standards.'}
        </figcaption>
      </figure>
    );
  }

  if (slug === 'formations-ai-studio') {
    return (
      <figure className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#0D1117]">
        <svg
          viewBox="0 0 920 320"
          fill="none"
          role="img"
          aria-label={
            isFr
              ? 'Schéma animé des parcours gratuits et payants Formations AI Studio sur les bonnes pratiques des agents IA'
              : 'Animated architecture diagram of Formations AI Studio free and paid AI agents bootcamp coaching tracks'
          }
          className="h-auto w-full"
        >
          <defs>
            <linearGradient id="form-grad" x1="60" y1="160" x2="860" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D9488" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>

          <path
            d="M 240 112 C 305 112, 315 155, 365 155 M 240 208 C 305 208, 315 165, 365 165 M 575 160 H 680"
            stroke="url(#form-grad)"
            strokeWidth="2.4"
            strokeDasharray="6 6"
            className={flowClass}
          />

          <rect x="40" y="64" width="200" height="86" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="60" y="102" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            {isFr ? 'Modules Gratuits' : 'Free Starter Modules'}
          </text>
          <text x="60" y="124" className="fill-teal-700 dark:fill-teal-400" fontSize="11">
            {isFr ? 'Bases Google AI Studio' : 'AI Studio Foundations'}
          </text>

          <rect x="40" y="170" width="200" height="86" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="60" y="208" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            {isFr ? 'Bootcamps Payants' : 'Paid Coaching Cohorts'}
          </text>
          <text x="60" y="230" className="fill-sky-700 dark:fill-sky-400" fontSize="11">
            {isFr ? 'Revues d’architecture live' : 'Live Architecture Clinics'}
          </text>

          <rect x="365" y="84" width="210" height="152" rx="14" className="fill-white stroke-teal-500/60 dark:fill-[#131922] dark:stroke-teal-400/50" strokeWidth="1.8" />
          <text x="470" y="132" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100" fontSize="14" fontWeight="600">
            AI Agents Playbook
          </text>
          <text x="470" y="156" textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Agile vertical · lib/ pur' : 'Vertical Slicing · Pure lib/'}
          </text>
          <text x="470" y="184" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400" fontSize="11" fontWeight="600">
            node:test · Playwright QA
          </text>

          <rect x="680" y="84" width="200" height="152" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <circle cx="780" cy="134" r="18" className="fill-teal-50 stroke-teal-500 dark:fill-teal-950/40 dark:stroke-teal-400" strokeWidth="1.6" />
          <path d="M 772 134 L 778 140 L 789 128" stroke="#0D9488" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <text x="780" y="182" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            formations.ai.studio
          </text>
          <text x="780" y="204" textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Équipes prêtes pour l’IA' : 'Production-Ready Engineers'}
          </text>
        </svg>
        <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {isFr
            ? 'Parcours double gratuit & payant : apprentissage continu des bonnes pratiques agents IA et validation automatisée.'
            : 'Dual free & paid training architecture: keeping engineering teams aligned with fast-evolving AI agent best practices.'}
        </figcaption>
      </figure>
    );
  }

  if (slug === 'servant-ai-studio') {
    return (
      <figure className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#0D1117]">
        <svg
          viewBox="0 0 920 340"
          fill="none"
          role="img"
          aria-label={
            isFr
              ? 'Schéma animé SERVANT reliant 9 modèles Node.js, Python, Go et PHP au contrat JSON /health et à Coolify Docker Compose'
              : 'Animated architecture diagram for SERVANT multi-runtime server templates, JSON contract, and Coolify Compose deployment'
          }
          className="h-auto w-full"
        >
          <defs>
            <linearGradient id="servant-arch-grad" x1="60" y1="160" x2="860" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="50%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>

          <path
            d="M 245 104 C 305 104, 315 150, 365 150 M 245 216 C 305 216, 315 170, 365 170 M 575 160 H 665"
            stroke="url(#servant-arch-grad)"
            strokeWidth="2.4"
            strokeDasharray="6 6"
            className={flowClass}
          />
          <path
            d="M 470 236 V 274 H 775 V 236"
            stroke="#14B8A6"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="6 6"
            className={flowClass}
          />

          <rect x="35" y="56" width="210" height="96" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="55" y="92" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            01. V1 Stdlib LTS (4)
          </text>
          <text x="55" y="114" className="fill-sky-700 dark:fill-sky-400" fontSize="11">
            Node 26 · Python 3.15 · Go 1.27 · PHP 8.6
          </text>
          <text x="55" y="134" className="fill-zinc-500 dark:fill-zinc-400" fontSize="10.5">
            {isFr ? 'Zéro dépendance externe' : 'Zero external dependencies'}
          </text>

          <rect x="35" y="168" width="210" height="96" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="55" y="204" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            02. V1.1 Production (5)
          </text>
          <text x="55" y="226" className="fill-teal-700 dark:fill-teal-400" fontSize="11">
            Fastify · FastAPI · Fiber · FrankenPHP
          </text>
          <text x="55" y="246" className="fill-zinc-500 dark:fill-zinc-400" fontSize="10.5">
            + PHP-FPM + Nginx Sidecar
          </text>

          <rect x="365" y="84" width="210" height="152" rx="14" className="fill-white stroke-sky-500/60 dark:fill-[#131922] dark:stroke-cyan-400/50" strokeWidth="1.8" />
          <text x="470" y="122" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100" fontSize="14" fontWeight="600">
            Unified API Contract
          </text>
          <rect x="387" y="138" width="166" height="24" rx="6" className="fill-sky-50 dark:fill-sky-950/50" />
          <text x="470" y="154" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300" fontSize="11" fontWeight="600">
            GET / &amp; GET /health
          </text>
          <text x="470" y="186" textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Sonde hôte + Benchmark Lab' : 'Host Probe + Benchmark Lab'}
          </text>
          <text x="470" y="210" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400" fontSize="11" fontWeight="600">
            ./scripts/benchmark.sh
          </text>

          <rect x="665" y="84" width="220" height="152" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <circle cx="775" cy="128" r="18" className="fill-indigo-50 stroke-indigo-500 dark:fill-indigo-950/40 dark:stroke-indigo-400" strokeWidth="1.6" />
          <path d="M 767 128 L 773 134 L 784 122" stroke="#6366F1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <text x="775" y="174" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            Coolify Compose Studio
          </text>
          <text x="775" y="196" textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'expose: ["3000"] · Limites RAM' : 'expose: ["3000"] · RAM Guardrails'}
          </text>
          <text x="775" y="216" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-400" fontSize="11">
            servant.ai.studio
          </text>

          <text x="622" y="298" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400" fontSize="11" fontWeight="600">
            {isFr
              ? 'Comparaison coûts VPS (Hetzner CX22 / Cloud Run) & empreinte mémoire RSS'
              : 'VPS Cost Estimator (Coolify / Cloud Run) & Real RSS Memory Footprint'}
          </text>
        </svg>
        <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {isFr
            ? 'Flux SERVANT : 9 variantes Stdlib & Production alignées sur un contrat JSON commun, benchées et prêtes pour Coolify.'
            : 'SERVANT workflow: 9 Stdlib and Production templates sharing one JSON contract, benchmarked and ready for Coolify Compose.'}
        </figcaption>
      </figure>
    );
  }

  if (slug === 'ai-vision-agent-pipeline') {
    return (
      <figure className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#0D1117]">
        <svg
          viewBox="0 0 920 340"
          fill="none"
          role="img"
          aria-label={
            isFr
              ? 'Schéma animé du pipeline OpenCV, RAG, Agent LLM et Playwright'
              : 'Animated architecture diagram for OpenCV, RAG, LLM Agent, and Playwright pipeline'
          }
          className="h-auto w-full"
        >
          <defs>
            <linearGradient id="ai-flow-grad" x1="60" y1="160" x2="860" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="50%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>

          {/* Pipeline connecting paths */}
          <path
            d="M 220 150 H 280 M 460 150 H 520 M 700 150 H 750"
            stroke="url(#ai-flow-grad)"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className={flowClass}
          />
          <path
            d="M 370 220 V 264 H 610 V 220"
            stroke="#06B6D4"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="6 6"
            className={flowClass}
          />

          {/* Stage 1: OpenCV Ingestion */}
          <rect x="30" y="72" width="190" height="156" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <rect x="46" y="90" width="158" height="72" rx="8" className="fill-indigo-50/70 stroke-indigo-300 dark:fill-indigo-950/30 dark:stroke-indigo-500/40" strokeWidth="1.2" />
          {!prefersReduced ? (
            <motion.rect
              x="64"
              y="102"
              width="66"
              height="46"
              rx="4"
              stroke="#4F46E5"
              strokeWidth="2"
              strokeDasharray="5 3"
              animate={{ opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          ) : (
            <rect x="64" y="102" width="66" height="46" rx="4" stroke="#4F46E5" strokeWidth="2" strokeDasharray="5 3" />
          )}
          <circle cx="97" cy="125" r="4" fill="#06B6D4" />
          <circle cx="158" cy="116" r="4" fill="#4F46E5" />
          <line x1="97" y1="125" x2="158" y2="116" stroke="#6366F1" strokeWidth="1.2" />
          <text x="46" y="186" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            01. OpenCV ROI
          </text>
          <text x="46" y="206" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'FastAPI · -62 % coût' : 'FastAPI · -62% cost'}
          </text>

          {/* Stage 2: RAG Grounding */}
          <rect x="280" y="72" width="180" height="156" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <rect x="300" y="96" width="140" height="16" rx="4" className="fill-blue-100 dark:fill-blue-950/60" />
          <rect x="300" y="120" width="112" height="16" rx="4" className="fill-cyan-100 dark:fill-cyan-950/60" />
          <rect x="300" y="144" width="128" height="16" rx="4" className="fill-indigo-100 dark:fill-indigo-950/60" />
          <text x="300" y="186" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            02. RAG Context
          </text>
          <text x="300" y="206" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Vecteurs + SQL' : 'Vectors + SQL State'}
          </text>

          {/* Stage 3: LLM Agent */}
          <rect x="520" y="72" width="180" height="156" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <circle cx="566" cy="126" r="22" className="fill-cyan-50 stroke-cyan-500 dark:fill-cyan-950/40 dark:stroke-cyan-400" strokeWidth="1.6" />
          <circle cx="566" cy="126" r="6" fill="#06B6D4" />
          <rect x="602" y="112" width="76" height="8" rx="4" fill="#38BDF8" />
          <rect x="602" y="128" width="58" height="8" rx="4" className="fill-zinc-300 dark:fill-zinc-600" />
          <text x="540" y="186" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            03. Agent Schema
          </text>
          <text x="540" y="206" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? '99,4 % validation' : '99.4% schema pass'}
          </text>

          {/* Stage 4: Playwright QA */}
          <rect x="750" y="72" width="140" height="156" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <circle cx="820" cy="126" r="22" className="fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950/40 dark:stroke-emerald-400" strokeWidth="1.6" />
          <path d="M 811 126 L 818 133 L 831 119" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <text x="768" y="186" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            04. Playwright
          </text>
          <text x="768" y="206" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? '100 % flux E2E' : '100% E2E verified'}
          </text>

          <text x="490" y="286" textAnchor="middle" className="fill-cyan-700 dark:fill-cyan-400" fontSize="11" fontWeight="600">
            {isFr ? 'Boucle World Model & instantanés d’état déterministes' : 'Deterministic World Model State & Retry Loop'}
          </text>
        </svg>
        <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {isFr
            ? 'Flux architectural interactif : filtrage local OpenCV, ancrage RAG, validation typée et harnais Playwright.'
            : 'Live schematic flow: local OpenCV region filtering, RAG grounding, typed agent schemas, and Playwright E2E gate.'}
        </figcaption>
      </figure>
    );
  }

  if (slug === 'hackathon-community-platform') {
    return (
      <figure className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#0D1117]">
        <svg
          viewBox="0 0 920 320"
          fill="none"
          role="img"
          aria-label={
            isFr
              ? 'Schéma animé de la plateforme Symfony, WordPress, Go et Docker pour 200+ participants'
              : 'Animated architecture diagram of Symfony, WordPress, Go microservices, and Docker stack'
          }
          className="h-auto w-full"
        >
          <defs>
            <linearGradient id="comm-grad" x1="80" y1="80" x2="840" y2="240" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>

          <path
            d="M 240 110 C 310 110, 320 155, 370 155 M 240 210 C 310 210, 320 165, 370 165 M 570 155 C 620 155, 630 110, 690 110 M 570 165 C 620 165, 630 210, 690 210"
            stroke="url(#comm-grad)"
            strokeWidth="2.4"
            strokeDasharray="7 7"
            className={flowClass}
          />

          <rect x="40" y="64" width="200" height="86" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="60" y="102" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            WordPress + React
          </text>
          <text x="60" y="124" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Portails & planning (200+)' : 'Event Portals (200+ Builders)'}
          </text>

          <rect x="40" y="170" width="200" height="86" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="60" y="208" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            LeafletJS Geo Map
          </text>
          <text x="60" y="230" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Lieux & équipes hackathon' : 'Venues & Hackathon Feeds'}
          </text>

          <rect x="370" y="88" width="200" height="144" rx="14" className="fill-white stroke-blue-500/60 dark:fill-[#131922] dark:stroke-sky-400/50" strokeWidth="1.8" />
          <circle cx="470" cy="134" r="18" className="fill-blue-50 stroke-blue-600 dark:fill-sky-950/50 dark:stroke-sky-400" strokeWidth="1.5" />
          <circle cx="470" cy="134" r="5" fill="#0EA5E9" />
          <text x="470" y="178" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100" fontSize="14" fontWeight="600">
            Symfony + Go API
          </text>
          <text x="470" y="200" textAnchor="middle" className="fill-blue-600 dark:fill-sky-400" fontSize="11">
            OWASP · REST · OOP
          </text>

          <rect x="690" y="64" width="190" height="86" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="710" y="102" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            PostgreSQL
          </text>
          <text x="710" y="124" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Indexation géospatiale' : 'Relational & Geo Indexing'}
          </text>

          <rect x="690" y="170" width="190" height="86" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="710" y="208" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            Docker Compose
          </text>
          <text x="710" y="230" className="fill-teal-700 dark:fill-teal-400" fontSize="11">
            {isFr ? 'Boot local < 3 min' : 'Local Boot < 3 min'}
          </text>
        </svg>
        <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {isFr
            ? 'Topologie multi-services permettant à 200+ participants de démarrer et livrer en 48 heures.'
            : 'Service mesh linking editorial portals, typed Symfony & Go APIs, PostgreSQL, and sub-3-minute Docker onboarding.'}
        </figcaption>
      </figure>
    );
  }

  if (slug === 'fullstack-lms-mobile-suite') {
    return (
      <figure className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#0D1117]">
        <svg
          viewBox="0 0 920 320"
          fill="none"
          role="img"
          aria-label={
            isFr
              ? 'Schéma animé de la suite LMS 1 000 heures et clients Flutter iOS et Android'
              : 'Animated architecture diagram of the 1,000-hour LMS and cross-platform Flutter suite'
          }
          className="h-auto w-full"
        >
          <defs>
            <linearGradient id="lms-grad" x1="80" y1="160" x2="840" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>

          <path
            d="M 240 160 H 350 M 560 128 C 625 128, 630 100, 690 100 M 560 192 C 625 192, 630 220, 690 220"
            stroke="url(#lms-grad)"
            strokeWidth="2.4"
            strokeDasharray="6 6"
            className={flowClass}
          />

          <rect x="40" y="88" width="200" height="144" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="60" y="132" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            Moodle + Markdown
          </text>
          <text x="60" y="156" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? '1 000 h · Git versionné' : '1,000h Git Curriculum'}
          </text>
          <text x="60" y="182" className="fill-emerald-700 dark:fill-emerald-400" fontSize="11" fontWeight="600">
            5 {isFr ? 'Villes en France' : 'French Campuses'}
          </text>

          <rect x="350" y="80" width="210" height="160" rx="14" className="fill-white stroke-emerald-500/60 dark:fill-[#131922] dark:stroke-emerald-400/50" strokeWidth="1.8" />
          <text x="455" y="136" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100" fontSize="14" fontWeight="600">
            Laravel + PostgreSQL
          </text>
          <text x="455" y="160" textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Progression & évaluations' : 'Cohort Telemetry & Sync API'}
          </text>
          <text x="455" y="188" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400" fontSize="11">
            Linux VPS · Docker CI
          </text>

          <rect x="690" y="56" width="190" height="88" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="710" y="96" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            React &amp; Vue Console
          </text>
          <text x="710" y="118" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
            {isFr ? 'Suivi formateurs' : 'Instructor Live Dashboards'}
          </text>

          <rect x="690" y="176" width="190" height="88" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="710" y="216" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
            Flutter iOS &amp; Android
          </text>
          <text x="710" y="238" className="fill-teal-700 dark:fill-teal-400" fontSize="11">
            Google Play &amp; App Store
          </text>
        </svg>
        <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {isFr
            ? 'Synchronisation unifiée entre contenus Markdown/Moodle, tableaux de bord React/Vue et mobile Flutter.'
            : 'Synchronized pipeline connecting Git-backed Markdown labs, Laravel APIs, React/Vue dashboards, and native Flutter apps.'}
        </figcaption>
      </figure>
    );
  }

  // aviation-core-distribution
  return (
    <figure className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#0D1117]">
      <svg
        viewBox="0 0 920 340"
        fill="none"
        role="img"
        aria-label={
          isFr
            ? 'Schéma animé radar et cluster haute disponibilité 24h/24 pour systèmes aériens'
            : 'Animated 24x7 radar and high-availability Oracle SQL architecture for aviation systems'
        }
        className="h-auto w-full"
      >
        <defs>
          <linearGradient id="aviation-grad" x1="160" y1="170" x2="860" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>

        {/* Radar Node */}
        <circle cx="170" cy="170" r="105" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
        <circle cx="170" cy="170" r="72" className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="1" />
        <circle cx="170" cy="170" r="38" className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="1" />
        {!prefersReduced ? (
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '170px 170px' }}
          >
            <line x1="170" y1="170" x2="170" y2="72" stroke="#D97706" strokeWidth="2" strokeOpacity="0.85" />
            <path d="M 170 170 L 170 72 A 98 98 0 0 1 245 108 Z" fill="#D97706" fillOpacity="0.12" />
          </motion.g>
        ) : (
          <line x1="170" y1="170" x2="230" y2="105" stroke="#D97706" strokeWidth="2" />
        )}
        <circle cx="170" cy="170" r="5" fill="#D97706" />
        <circle cx="212" cy="130" r="4" fill="#0EA5E9" />
        <circle cx="132" cy="208" r="4" fill="#F59E0B" />

        {/* Flowing Links */}
        <path
          d="M 275 170 H 355 M 585 135 H 660 M 585 205 H 660"
          stroke="url(#aviation-grad)"
          strokeWidth="2.4"
          strokeDasharray="6 6"
          className={flowClass}
        />

        {/* Core Service */}
        <rect x="355" y="88" width="230" height="164" rx="14" className="fill-white stroke-amber-500/60 dark:fill-[#131922] dark:stroke-amber-400/50" strokeWidth="1.8" />
        <text x="470" y="132" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100" fontSize="14" fontWeight="600">
          C++ &amp; Java Core
        </text>
        <text x="470" y="156" textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
          {isFr ? 'POO · Design Patterns · 12+ ing.' : 'OOP · Design Patterns · 12+ Eng.'}
        </text>
        <text x="470" y="182" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400" fontSize="11" fontWeight="600">
          24x7 SLA · QA &amp; Specs
        </text>
        <text x="470" y="212" textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400" fontSize="10.5">
          Sydney · London · Maastricht · Brussels
        </text>

        {/* Right Targets */}
        <rect x="660" y="80" width="220" height="80" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
        <text x="680" y="114" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
          Oracle SQL Cluster
        </text>
        <text x="680" y="136" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">
          {isFr ? 'Inventaire & tarification vols' : 'Flight Inventory & Pricing'}
        </text>

        <rect x="660" y="180" width="220" height="80" rx="12" className="fill-white stroke-zinc-200 dark:fill-[#131922] dark:stroke-zinc-700" strokeWidth="1.5" />
        <text x="680" y="214" className="fill-zinc-900 dark:fill-zinc-100" fontSize="13" fontWeight="600">
          Amadeus · Air France
        </text>
        <text x="680" y="236" className="fill-sky-700 dark:fill-sky-400" fontSize="11">
          Qantas · Eurocontrol · Thomson CSF
        </text>
      </svg>
      <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
        {isFr
          ? 'Supervision radar 24h/24, cœur C++/Java modulaire et transactions Oracle SQL multi-sites.'
          : '24x7 radar telemetry, modular C++/Java core services, and high-concurrency Oracle SQL across four international hubs.'}
      </figcaption>
    </figure>
  );
}

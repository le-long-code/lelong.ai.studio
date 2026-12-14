import QRCode from 'qrcode';
import type { Locale } from './i18n';

export interface SlidePresetImage {
  id: string;
  src: string;
  titleEn: string;
  titleFr: string;
  altEn: string;
  altFr: string;
  category: 'studio' | 'portfolio';
}

export const BUILT_IN_SLIDE_PRESETS: SlidePresetImage[] = [
  {
    id: 'servant-studio-live',
    src: '/images/projects/servant-ai-studio-live.png',
    titleEn: 'AI Studio Live UI',
    titleFr: 'Interface AI Studio Live',
    altEn: 'Live AI Studio engineering interface screenshot',
    altFr: 'Capture en direct de l’interface AI Studio',
    category: 'studio',
  },
  {
    id: 'fraise-network-diagram',
    src: '/images/projects/fraise-ai-network.svg',
    titleEn: 'AI Agent Network Diagram',
    titleFr: 'Schéma réseau d’agents IA',
    altEn: 'Distributed multi-agent AI topology schematic',
    altFr: 'Schéma de topologie multi-agents IA distribués',
    category: 'studio',
  },
  {
    id: 'ai-vision-diagram',
    src: '/images/projects/ai-vision-agent.svg',
    titleEn: 'Vision Pipeline Schematic',
    titleFr: 'Schéma pipeline Vision IA',
    altEn: 'Real-time edge computer vision architecture diagram',
    altFr: 'Schéma d’architecture de vision par ordinateur temps réel',
    category: 'studio',
  },
  {
    id: 'hero-terrace',
    src: '/images/hero-remote-team-terrace.jpg',
    titleEn: 'Engineering Collaboration',
    titleFr: 'Collaboration ingénierie',
    altEn: 'Software engineers collaborating outdoors with laptops',
    altFr: 'Ingénieurs logiciels collaborant en extérieur sur ordinateurs',
    category: 'portfolio',
  },
  {
    id: 'ai-vision-team',
    src: '/images/projects/ai-vision-team.jpg',
    titleEn: 'AI Lab Workshop',
    titleFr: 'Atelier laboratoire IA',
    altEn: 'Engineering team reviewing edge vision models on screen',
    altFr: 'Équipe d’ingénierie analysant des modèles de vision sur écran',
    category: 'portfolio',
  },
  {
    id: 'formations-bootcamp',
    src: '/images/projects/formations-ai-bootcamp.jpg',
    titleEn: 'AI Training Bootcamp',
    titleFr: 'Formation Bootcamp IA',
    altEn: 'Hands-on AI engineering workshop session',
    altFr: 'Session pratique d’atelier d’ingénierie IA',
    category: 'portfolio',
  },
  {
    id: 'community-hackathon',
    src: '/images/projects/community-hackathon-team.jpg',
    titleEn: 'Tech Community Sprint',
    titleFr: 'Sprint communauté tech',
    altEn: 'Builders collaborating during a civic tech hackathon',
    altFr: 'Équipe collaborant lors d’un hackathon tech citoyen',
    category: 'portfolio',
  },
  {
    id: 'contact-collaboration',
    src: '/images/contact-team-collaboration.jpg',
    titleEn: 'Product Architecture Sync',
    titleFr: 'Point architecture produit',
    altEn: 'Product architect reviewing blueprints with a teammate',
    altFr: 'Architecte produit passant en revue un plan avec un pair',
    category: 'portfolio',
  },
];

export function getPresetImageLabel(preset: SlidePresetImage, locale: Locale): {
  title: string;
  alt: string;
} {
  return {
    title: locale === 'fr' ? preset.titleFr : preset.titleEn,
    alt: locale === 'fr' ? preset.altFr : preset.altEn,
  };
}

export interface QrMatrix {
  size: number;
  modules: boolean[];
}

export function buildQrMatrix(url: string): QrMatrix | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const qr = QRCode.create(trimmed, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const raw = qr.modules.data;
    const modules: boolean[] = new Array(size * size);
    for (let i = 0; i < size * size; i += 1) {
      modules[i] = Boolean(raw[i]);
    }
    return { size, modules };
  } catch {
    return null;
  }
}

export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  approxKb: number;
}

const MAX_DIMENSION_PX = 1200;

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image data URL.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader failed.'));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image decoding failed.'));
    img.src = src;
  });
}

export async function compressImageFileToDataUrl(
  file: Blob,
  maxDimensionPx: number = MAX_DIMENSION_PX
): Promise<CompressedImageResult> {
  const rawDataUrl = await readBlobAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);
  const srcW = Math.max(1, img.naturalWidth || img.width || 800);
  const srcH = Math.max(1, img.naturalHeight || img.height || 600);
  const scale = Math.min(1, maxDimensionPx / Math.max(srcW, srcH));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas for image compression.');
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Prefer WebP when supported; fall back to JPEG or PNG when alpha matters.
  const isTransparentHint = file.type === 'image/png' || file.type === 'image/svg+xml';
  let dataUrl = canvas.toDataURL('image/webp', 0.86);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL(isTransparentHint ? 'image/png' : 'image/jpeg', 0.86);
  }

  const approxKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
  return {
    dataUrl,
    width: targetW,
    height: targetH,
    approxKb,
  };
}

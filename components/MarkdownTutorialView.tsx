import { CmsTutorialPreviewOverlay } from '@/components/cms/CmsLiveOverlays';
import MarkdownTutorialContent from '@/components/views/MarkdownTutorialContent';
import type {
  CmsTutorialFrontmatter,
  ParsedCmsDocument,
} from '@/lib/cms-schema';
import type { Locale } from '@/lib/i18n';

interface MarkdownTutorialViewProps {
  document: ParsedCmsDocument<CmsTutorialFrontmatter>;
  locale: Locale;
}

export default function MarkdownTutorialView({
  document,
  locale,
}: MarkdownTutorialViewProps) {
  return (
    <CmsTutorialPreviewOverlay locale={locale} slug={document.frontmatter.slug}>
      <MarkdownTutorialContent document={document} locale={locale} />
    </CmsTutorialPreviewOverlay>
  );
}

import { CmsLegalPreviewOverlay } from '@/components/cms/CmsLiveOverlays';
import LegalPageContent from '@/components/views/LegalPageContent';
import type { CmsLegalFrontmatter, ParsedCmsDocument } from '@/lib/cms-schema';
import type { Locale } from '@/lib/i18n';
import type { LegalDocument } from '@/lib/legal';

interface LegalPageViewProps {
  document: LegalDocument;
  locale: Locale;
  markdownDocument?: ParsedCmsDocument<CmsLegalFrontmatter>;
}

export default function LegalPageView({
  document,
  locale,
  markdownDocument,
}: LegalPageViewProps) {
  return (
    <CmsLegalPreviewOverlay locale={locale} document={document}>
      <LegalPageContent
        document={document}
        locale={locale}
        markdownDocument={markdownDocument}
      />
    </CmsLegalPreviewOverlay>
  );
}

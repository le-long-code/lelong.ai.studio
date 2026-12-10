import { CmsHomePreviewOverlay } from '@/components/cms/CmsLiveOverlays';
import HomePageContent from '@/components/views/HomePageContent';
import {
  getHomeSectionOverrides,
  getMergedProjects,
} from '@/lib/content-loader';
import type { Locale } from '@/lib/i18n';

interface HomePageViewProps {
  locale: Locale;
}

export default function HomePageView({ locale }: HomePageViewProps) {
  const projects = getMergedProjects(locale);
  const sectionOverrides = getHomeSectionOverrides(locale);

  return (
    <CmsHomePreviewOverlay locale={locale}>
      <HomePageContent
        locale={locale}
        projects={projects}
        sectionOverrides={sectionOverrides}
      />
    </CmsHomePreviewOverlay>
  );
}

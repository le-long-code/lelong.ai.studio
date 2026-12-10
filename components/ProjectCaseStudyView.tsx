import { CmsProjectPreviewOverlay } from '@/components/cms/CmsLiveOverlays';
import ProjectCaseStudyContent from '@/components/views/ProjectCaseStudyContent';
import type { MergedProjectItem } from '@/lib/content-loader';
import type { Locale } from '@/lib/i18n';

interface ProjectCaseStudyViewProps {
  project: MergedProjectItem;
  locale: Locale;
  prev?: MergedProjectItem | null;
  next?: MergedProjectItem | null;
  alternateHref?: string;
}

export default function ProjectCaseStudyView(props: ProjectCaseStudyViewProps) {
  return (
    <CmsProjectPreviewOverlay locale={props.locale} slug={props.project.slug}>
      <ProjectCaseStudyContent {...props} />
    </CmsProjectPreviewOverlay>
  );
}

import { CmsTutorialsIndexOverlay } from '@/components/cms/CmsLiveOverlays';
import TutorialsIndexContent from '@/components/views/TutorialsIndexContent';
import { getMarkdownTutorials } from '@/lib/content-loader';
import type { Locale } from '@/lib/i18n';
import { getTutorials, type TutorialSummary } from '@/lib/tutorials';

interface TutorialsIndexViewProps {
  locale: Locale;
}

export default function TutorialsIndexView({ locale }: TutorialsIndexViewProps) {
  const bespokeTutorials = getTutorials(locale);
  const existingSlugs = new Set(bespokeTutorials.map((item) => item.slug));
  const markdownTutorials: TutorialSummary[] = getMarkdownTutorials(locale)
    .filter((doc) => !existingSlugs.has(doc.frontmatter.slug))
    .map((doc) => ({
      slug: doc.frontmatter.slug,
      category: doc.frontmatter.category,
      readTime: doc.frontmatter.readTime,
      title: doc.frontmatter.title,
      description: doc.frontmatter.description,
      updatedAt: doc.frontmatter.updatedAt ?? '',
    }));

  return (
    <CmsTutorialsIndexOverlay locale={locale}>
      <TutorialsIndexContent
        locale={locale}
        tutorials={[...bespokeTutorials, ...markdownTutorials]}
      />
    </CmsTutorialsIndexOverlay>
  );
}

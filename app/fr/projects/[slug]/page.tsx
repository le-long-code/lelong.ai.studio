import { redirect } from 'next/navigation';

export default async function FrenchProjectsSlugRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/fr/projets/${slug}`);
}

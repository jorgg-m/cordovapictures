import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryExperience } from "@/components/GalleryExperience";
import { categories, getCategory } from "@/data/categories";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  return pageMetadata({
    title: category.title,
    description: `${category.title} photography by Eduardo Cordova, ${category.images.length} photographs.`,
    path: `/gallery/${category.slug}`,
  });
}

export default async function GalleryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  return (
    <GalleryExperience images={category.images} title={category.title} />
  );
}

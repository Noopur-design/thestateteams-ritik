import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoreUpdates } from "@/components/sections/updates/MoreUpdates";
import { UpdateArticle } from "@/components/sections/updates/UpdateArticle";
import { pageMetadata, withSiteName } from "@/lib/metadata";
import { getUpdate, getUpdates } from "@/lib/updates";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getUpdates().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const update = getUpdate((await params).slug);
  return update ? pageMetadata(withSiteName(update.title), update.description) : {};
}

export default async function UpdatePage({ params }: Props) {
  const update = getUpdate((await params).slug);
  if (!update) notFound();
  return (
    <main>
      <div className="container-sm pt-safe-header pb-fluid-3xl">
        <div className="mb-fluid-3xl grid gap-gutter md:grid-cols-14 md:pt-fluid-md">
          <div className="md:col-span-10 md:col-start-3">
            <UpdateArticle update={update} />
          </div>
        </div>
        <MoreUpdates current={update} />
      </div>
    </main>
  );
}

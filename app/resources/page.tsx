import { ResourcesPage } from "@/components/sections/resources/ResourcesPage";
import { listingMetadata } from "@/lib/articles";

export const metadata = listingMetadata(undefined, 1);

export default function AllResources() {
  return <ResourcesPage page={1} />;
}

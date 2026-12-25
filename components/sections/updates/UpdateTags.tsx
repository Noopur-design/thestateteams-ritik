import { Badge } from "@/components/ui/Badge";
import type { Update } from "@/lib/updates";

/** What an update is about and when it came out */
export const UpdateTags = ({ update: { tags, date } }: { update: Update }) => (
  <>
    {tags.map((tag) => (
      <Badge key={tag} variant="outline" className="text-md">
        {tag}
      </Badge>
    ))}
    <p className="text-md text-forest-300">{date}</p>
  </>
);

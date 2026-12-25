import { Badge } from "@/components/ui/Badge";
import { steps } from "@/content/process";

/** The label, title and text of one of the four steps in content/process.ts */
export function StepText({ step }: { step: 1 | 2 | 3 | 4 }) {
  const { label, title, text } = steps[step - 1];
  return (
    <div className="flex flex-col items-start gap-fluid-xs">
      <Badge variant="outline" className="text-md-medium uppercase">
        {label}
      </Badge>
      <h3 className="heading-md text-pretty text-forest-500">{title}</h3>
      <p className="heading-xs max-w-[40ch] text-pretty text-forest-300">{text}</p>
    </div>
  );
}

import { SectionTitle } from "@/components/ui/SectionTitle";
import { StepList } from "@/components/ui/StepList";

const steps = [
  { title: "We reply in the chat", text: "You get the plan that fits what you record, and we ask about anything that is still open." },
  { title: "We agree on the plan", text: "We settle the number of clips, the price and the delivery time with you over WhatsApp or phone." },
  { title: "You send the first recording", text: "We find the moments, cut the clips and deliver them in batches, with one revision round for each." },
];

export const NextSteps = () => (
  <section className="container-sm my-section">
    <SectionTitle>What happens *next*.</SectionTitle>
    <StepList items={steps} />
  </section>
);

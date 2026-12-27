import { isLive } from "@/lib/server/env";
import { afterwards, reply, route } from "@/lib/server/http";
import { runJobs } from "@/lib/server/jobs";
import { contactForm, forwardNow, refuseSpam, storeEnquiry } from "@/lib/server/site/contact";

export const POST = route(
  {
    name: "contact.send",
    about: "The contact form of the website. Keeps an enquiry, or passes it on where there is no database.",
    access: "public",
    body: contactForm,
    limits: [{ by: "ip", max: 10, per: 600 }],
    maxBody: 32 * 1024,
    worksInDemo: true,
  },
  async ({ body, db, requestId }) => {
    await refuseSpam(body);
    if (isLive()) {
      await storeEnquiry(db, body, requestId);
      afterwards(() => runJobs());
    } else await forwardNow(body);
    return reply({ received: true }, { status: 201 });
  },
);

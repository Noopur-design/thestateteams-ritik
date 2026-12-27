import { ApiError } from "@/lib/server/errors";
import { route } from "@/lib/server/http";
import { cleanUp } from "@/lib/server/storage/daily";

export const maxDuration = 60;

export const GET = route(
  { name: "cron.daily", about: "Runs what is waiting and deletes what nobody needs any more. Called once a day by the hosting.", access: "job" },
  async ({ log }) => {
    const { counts, failed } = await cleanUp(log);
    log.info("The daily job is done", { counts, failed });
    // The hosting then shows this day as failed
    if (failed.length) throw new ApiError(500, "steps_failed", `These steps failed: ${failed.join(", ")}`, { details: counts });
    return counts;
  },
);

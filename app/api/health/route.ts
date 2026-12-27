/** Whether this process is alive. It asks nobody else, so it also works while the database is down. */
export const GET = () => Response.json({ data: { status: "ok" } }, { headers: { "Cache-Control": "no-store" } });

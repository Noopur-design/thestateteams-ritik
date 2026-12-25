// Local copy: the live site's form handler is not part of the public site, so nothing is sent or stored.
// To receive enquiries, handle `await request.json()` here (email it, save it, and so on).
export async function POST() {
  return Response.json({ ok: false, error: "Forms are switched off in this local copy." }, { status: 503 });
}

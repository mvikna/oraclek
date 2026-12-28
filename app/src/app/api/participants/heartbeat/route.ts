import { cookies } from "next/headers";
import { heartbeat, leave } from "@/lib/appointments";

export async function POST(request: Request) {
  let body: { appointmentId?: number; action?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const appointmentId = Number(body.appointmentId);
  if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
    return Response.json({ ok: false }, { status: 400 });
  }
  const store = await cookies();
  const key = store.get(`oraclek_participant_${appointmentId}`)?.value;
  if (!key) return Response.json({ ok: false }, { status: 401 });
  if (body.action === "leave") {
    leave(appointmentId, key);
    return Response.json({ ok: true });
  }
  const ok = heartbeat(appointmentId, key);
  return Response.json({ ok });
}

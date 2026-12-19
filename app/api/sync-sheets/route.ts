import { NextResponse } from "next/server";

interface SyncRoomMemberPayload {
  id: string;
  name: string;
  studentId: string;
  department: string;
}

interface SyncRoomPayload {
  roomNumber: string;
  hall: string;
  roomType: string;
  acType?: string;
  status?: string;
  capacity: number;
  averageCompatibility: number;
  matchedTraits?: string[];
  members: SyncRoomMemberPayload[];
}

export async function POST(request: Request) {
  const webhookUrl = process.env.NEXT_PUBLIC_GOOGLE_SHEET_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Google Sheets webhook URL (NEXT_PUBLIC_GOOGLE_SHEET_WEBHOOK_URL) is missing from .env.local.",
      },
      { status: 400 }
    );
  }

  let body: { rooms?: unknown };
  try {
    body = (await request.json()) as { rooms?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!Array.isArray(body.rooms) || body.rooms.length === 0) {
    return NextResponse.json(
      { ok: false, error: "No allocated rooms were provided to sync." },
      { status: 400 }
    );
  }

  const rooms = body.rooms as SyncRoomPayload[];

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rooms,
        syncedAt: new Date().toISOString(),
      }),
      redirect: "follow",
    });

    if (!response.ok) {
      const responseText = await response.text().catch(() => "");
      return NextResponse.json(
        {
          ok: false,
          error: `Google Sheets webhook responded with status ${response.status}${responseText ? `: ${responseText.slice(0, 140)}` : ""}`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, syncedCount: rooms.length });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach Google Sheets webhook.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}

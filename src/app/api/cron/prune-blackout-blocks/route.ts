import { NextResponse } from "next/server";
import { cronAuthError } from "@/lib/auth/cron";
import { prunePastBlackoutBlocks } from "@/lib/scheduledJobs/pruneBlackoutBlocksJob";

export const dynamic = "force-dynamic";

/** Weekly cleanup of blackout blocks that have fully ended in studio time. */
async function handle(req: Request) {
  const denied = cronAuthError(req);
  if (denied) {
    return NextResponse.json({ error: denied.error }, { status: denied.status });
  }

  try {
    const result = await prunePastBlackoutBlocks();
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error("[Cron Prune Blackout Blocks Error]:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron job execution failed" },
      { status: 500 }
    );
  }
}

export const GET = handle;
export const POST = handle;

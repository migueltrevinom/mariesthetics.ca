import { connectDb } from "@/lib/db/connect";
import { CalendarBlock } from "@/lib/db/models";
import { pastBlackoutDeleteFilter } from "@/lib/booking/blackoutCleanup";

export interface PruneBlackoutBlocksResult {
  jobName: string;
  timestamp: string;
  deletedCount: number;
}

/**
 * Deletes CalendarBlock rows that have fully ended. Bookings, weekly hours,
 * date overrides, and any block that is current, future, or open-ended are
 * not modified.
 */
export async function prunePastBlackoutBlocks(
  now: Date = new Date()
): Promise<PruneBlackoutBlocksResult> {
  await connectDb();
  const result = await CalendarBlock.deleteMany(pastBlackoutDeleteFilter(now));
  return {
    jobName: "Prune Past Blackout Blocks",
    timestamp: now.toISOString(),
    deletedCount: result.deletedCount ?? 0,
  };
}

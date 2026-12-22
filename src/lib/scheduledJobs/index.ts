/**
 * Scheduled Jobs Registry
 * Central exports for all system background cron jobs.
 */

export { runAppointmentRemindersJob, type ScheduledJobResult } from "./remindersJob";
export {
  prunePastBlackoutBlocks,
  type PruneBlackoutBlocksResult,
} from "./pruneBlackoutBlocksJob";

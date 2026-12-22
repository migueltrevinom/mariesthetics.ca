import { invalidateOpeningHoursCache } from "@/lib/businessHours";
import { connectDb } from "@/lib/db/connect";
import {
  CalendarSchedule,
  CalendarBlock,
  WeeklyHourSetting,
  DateOverrideSetting,
} from "@/lib/db/models";
import {
  activeBlackoutFindFilter,
  pastBlackoutDeleteFilter,
} from "@/lib/booking/blackoutCleanup";

export class ScheduleRepository {
  /**
   * Get or initialize the singleton CalendarSchedule document.
   * Pass { lean: true } for read-only performance optimization to skip document hydration.
   */
  static async getSchedule(options?: { lean?: boolean }) {
    await connectDb();
    if (options?.lean) {
      const schedule = await CalendarSchedule.findOne().lean();
      if (schedule) return schedule;
    }
    let schedule = await CalendarSchedule.findOne();
    if (!schedule) {
      schedule = await CalendarSchedule.create({});
      if (options?.lean) return schedule.toObject();
    }
    return schedule;
  }

  /**
   * Update weekly hours setting
   */
  static async updateWeeklyHours(weeklyHours: WeeklyHourSetting[]) {
    await connectDb();
    const updated = await CalendarSchedule.findOneAndUpdate(
      {},
      { $set: { weeklyHours } },
      { new: true, upsert: true, runValidators: true }
    );
    invalidateOpeningHoursCache();
    return updated;
  }

  /**
   * Upsert a date-specific override
   */
  static async upsertDateOverride(override: DateOverrideSetting) {
    await connectDb();
    const schedule = await this.getSchedule();
    const existingIdx = schedule.dateOverrides.findIndex((o) => o.date === override.date);
    if (existingIdx >= 0) {
      schedule.dateOverrides[existingIdx] = override;
    } else {
      schedule.dateOverrides.push(override);
    }
    schedule.markModified("dateOverrides");
    await schedule.save();
    return schedule;
  }

  /**
   * Remove a date override
   */
  static async removeDateOverride(dateStr: string) {
    await connectDb();
    const schedule = await this.getSchedule();
    schedule.dateOverrides = schedule.dateOverrides.filter((o) => o.date !== dateStr);
    schedule.markModified("dateOverrides");
    await schedule.save();
    return schedule;
  }

  /**
   * Create a blackout time block
   */
  static async createBlock(params: { start: Date; end: Date; reason?: string; createdBy?: string }) {
    await connectDb();
    return CalendarBlock.create({
      start: params.start,
      end: params.end,
      reason: params.reason || "Blocked Time",
      createdBy: params.createdBy,
    });
  }

  /**
   * Find blackout blocks overlapping a datetime range (.lean() for read-only optimization)
   */
  static async findBlocksInRange(start: Date, end: Date) {
    await connectDb();
    return CalendarBlock.find({
      start: { $lt: end },
      end: { $gt: start },
    })
      .sort({ start: 1 })
      .lean();
  }

  /**
   * Find blackout blocks that have not fully ended.
   */
  static async findActiveBlocks(now: Date, futureLimit?: Date) {
    await connectDb();
    return CalendarBlock.find(activeBlackoutFindFilter(now, futureLimit))
      .sort({ start: 1 })
      .lean();
  }

  /**
   * Delete blackout blocks that have fully ended. Does not touch bookings,
   * weekly hours, date overrides, or blocks that are still current/future.
   */
  static async deletePastBlocks(now: Date) {
    await connectDb();
    return CalendarBlock.deleteMany(pastBlackoutDeleteFilter(now));
  }

  /**
   * Delete a blackout block by ID
   */
  static async deleteBlock(id: string) {
    await connectDb();
    return CalendarBlock.findByIdAndDelete(id);
  }
}

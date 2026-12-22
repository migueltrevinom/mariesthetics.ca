import { test } from "node:test";
import assert from "node:assert/strict";
import { formatInTimeZone } from "date-fns-tz";
import { createEdmontonDate, getEdmontonDateParts, STUDIO_TIMEZONE as TZ } from "@/lib/timezone";
import {
  STUDIO_TIMEZONE,
  activeBlackoutFindFilter,
  filterActiveBlackoutBlocks,
  isBlackoutFullyEnded,
  pastBlackoutDeleteFilter,
} from "./blackoutCleanup";

function edmontonWallClock(date: Date) {
  return formatInTimeZone(date, STUDIO_TIMEZONE, "yyyy-MM-dd HH:mm");
}

test("studio timezone for blackout cleanup is America/Edmonton", () => {
  assert.equal(STUDIO_TIMEZONE, "America/Edmonton");
  assert.equal(TZ, "America/Edmonton");
});

test("a block is past only after its Edmonton end instant", () => {
  // Monday 23 Nov 2026, 9:00 AM – 4:00 PM America/Edmonton.
  const block = {
    start: createEdmontonDate(2026, 11, 23, 9, 0),
    end: createEdmontonDate(2026, 11, 23, 16, 0),
  };

  const oneMsBeforeEnd = new Date(block.end.getTime() - 1);
  const atEnd = new Date(block.end.getTime());
  const oneMsAfterEnd = new Date(block.end.getTime() + 1);

  assert.equal(edmontonWallClock(block.end), "2026-11-23 16:00");
  assert.equal(isBlackoutFullyEnded(block, oneMsBeforeEnd), false);
  assert.equal(isBlackoutFullyEnded(block, atEnd), true);
  assert.equal(isBlackoutFullyEnded(block, oneMsAfterEnd), true);
});

test("an in-progress block that started earlier today in Edmonton stays active", () => {
  const block = {
    start: createEdmontonDate(2026, 12, 22, 9, 0),
    end: createEdmontonDate(2026, 12, 22, 16, 0),
  };
  const now = createEdmontonDate(2026, 12, 22, 11, 30);

  assert.equal(edmontonWallClock(now), "2026-12-22 11:30");
  assert.equal(isBlackoutFullyEnded(block, now), false);
});

test("Edmonton evening can already be the next UTC calendar day", () => {
  // 10:05 PM America/Edmonton on 21 Dec 2026 is the next UTC date, but still
  // the same studio evening. Past/future must follow Edmonton, not UTC date.
  const now = createEdmontonDate(2026, 12, 21, 22, 5);
  const nowParts = getEdmontonDateParts(now);
  assert.equal(nowParts.isoDate, "2026-12-21");
  assert.equal(nowParts.timeStr, "22:05");
  assert.equal(now.toISOString().slice(0, 10), "2026-12-22");

  const endedThisEvening = {
    start: createEdmontonDate(2026, 12, 21, 17, 0),
    end: createEdmontonDate(2026, 12, 21, 21, 0),
  };
  const stillOpenTonight = {
    start: createEdmontonDate(2026, 12, 21, 21, 30),
    end: createEdmontonDate(2026, 12, 21, 23, 0),
  };
  const startsAfterUtcMidnightButStillTonightInEdmonton = {
    start: createEdmontonDate(2026, 12, 22, 0, 30),
    end: createEdmontonDate(2026, 12, 22, 1, 30),
  };

  assert.equal(isBlackoutFullyEnded(endedThisEvening, now), true);
  assert.equal(isBlackoutFullyEnded(stillOpenTonight, now), false);
  assert.equal(isBlackoutFullyEnded(startsAfterUtcMidnightButStillTonightInEdmonton, now), false);
});

test("UTC date rollover does not expire a block that is still open in Edmonton", () => {
  // 01:30 UTC on 22 Dec 2026 is still the evening of 21 Dec in Edmonton.
  const now = new Date("2026-12-22T01:30:00.000Z");
  const edmontonNow = getEdmontonDateParts(now);
  assert.equal(edmontonNow.isoDate, "2026-12-21");

  const blockEndingAt8pmEdmonton = {
    start: createEdmontonDate(2026, 12, 21, 12, 30),
    end: createEdmontonDate(2026, 12, 21, 20, 0),
  };

  assert.equal(edmontonWallClock(blockEndingAt8pmEdmonton.end), "2026-12-21 20:00");
  assert.equal(blockEndingAt8pmEdmonton.end.toISOString().slice(0, 10), "2026-12-22");
  assert.equal(isBlackoutFullyEnded(blockEndingAt8pmEdmonton, now), false);
});

test("DST spring-forward still uses the Edmonton instant, not a naive UTC hour", () => {
  // America/Edmonton sprang forward on 8 Mar 2026: 2:00 AM -> 3:00 AM.
  const beforeJump = createEdmontonDate(2026, 3, 8, 1, 30);
  const afterJump = createEdmontonDate(2026, 3, 8, 3, 30);
  const block = {
    start: createEdmontonDate(2026, 3, 8, 1, 0),
    end: createEdmontonDate(2026, 3, 8, 1, 45),
  };

  assert.equal(edmontonWallClock(beforeJump), "2026-03-08 01:30");
  assert.equal(edmontonWallClock(afterJump), "2026-03-08 03:30");
  assert.equal(isBlackoutFullyEnded(block, beforeJump), false);
  assert.equal(isBlackoutFullyEnded(block, afterJump), true);
});

test("future blocks and open-ended blocks are not treated as past", () => {
  const now = createEdmontonDate(2026, 12, 22, 12, 0);
  const future = {
    start: createEdmontonDate(2026, 12, 23, 9, 0),
    end: createEdmontonDate(2026, 12, 23, 11, 0),
  };
  const openEnded = {
    start: createEdmontonDate(2026, 11, 1, 9, 0),
    end: null,
  };
  const missingEnd = {
    start: createEdmontonDate(2026, 11, 1, 9, 0),
  };

  assert.equal(isBlackoutFullyEnded(future, now), false);
  assert.equal(isBlackoutFullyEnded(openEnded, now), false);
  assert.equal(isBlackoutFullyEnded(missingEnd, now), false);
});

test("filterActiveBlackoutBlocks drops only fully ended rows", () => {
  const now = createEdmontonDate(2026, 12, 22, 12, 0);
  const past = {
    id: "past",
    start: createEdmontonDate(2026, 11, 23, 9, 0),
    end: createEdmontonDate(2026, 11, 23, 16, 0),
  };
  const current = {
    id: "current",
    start: createEdmontonDate(2026, 12, 22, 9, 0),
    end: createEdmontonDate(2026, 12, 22, 16, 0),
  };
  const future = {
    id: "future",
    start: createEdmontonDate(2026, 12, 28, 9, 0),
    end: createEdmontonDate(2026, 12, 28, 12, 0),
  };

  assert.deepEqual(
    filterActiveBlackoutBlocks([past, current, future], now).map((block) => block.id),
    ["current", "future"]
  );
});

test("delete filter requires real start and end dates at or before now", () => {
  const now = createEdmontonDate(2026, 12, 22, 12, 0);
  assert.deepEqual(pastBlackoutDeleteFilter(now), {
    start: { $type: "date", $lte: now },
    end: { $type: "date", $lte: now },
  });
});

test("active find filter keeps in-progress, future, and open-ended blocks", () => {
  const now = createEdmontonDate(2026, 12, 22, 12, 0);
  const futureLimit = createEdmontonDate(2027, 3, 22, 12, 0);
  assert.deepEqual(activeBlackoutFindFilter(now, futureLimit), {
    start: { $lt: futureLimit },
    $or: [{ end: { $gt: now } }, { end: null }, { end: { $exists: false } }],
  });
});

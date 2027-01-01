import test from "node:test";
import assert from "node:assert/strict";
import { localWallTimeCandidates, requireUnambiguousUtc, runTimezoneSelfTests } from "./timezone.mjs";

test("Sri Lanka historical offsets and leap day", () => runTimezoneSelfTests());
test("rejects invalid dates", () => assert.throws(() => requireUnambiguousUtc("2001-02-29T12:00", "Asia/Colombo")));
test("rejects invalid wall-clock syntax", () => assert.throws(() => localWallTimeCandidates("12/31/2000 12:00", "Asia/Colombo")));
test("rejects repeated local time during 2006 rollback", () => assert.throws(() => requireUnambiguousUtc("2006-04-15T00:10", "Asia/Colombo"), /ambiguous/));
test("returns one UTC candidate for Sri Lankan local time", () => {
  assert.deepEqual(localWallTimeCandidates("2024-03-20T12:00", "Asia/Colombo"), ["2024-03-20T06:30:00.000Z"]);
});

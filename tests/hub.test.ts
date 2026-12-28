import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { othersFrom, settingsFrom, start } from "../src/files";

test("other apps are named only while the hub that changes them is open", () => {
  const apps = ["Ghostty", "Zed"];
  assert.deepEqual(othersFrom(JSON.stringify({ pid: process.pid, apps })), apps);
  const gone = execFileSync("node", ["-p", "process.pid"]).toString().trim();
  assert.deepEqual(othersFrom(JSON.stringify({ pid: Number(gone), apps })), []);
  assert.deepEqual(othersFrom("half"), []);
  assert.deepEqual(othersFrom(undefined), []);
});

test("a theme only the hub knows stays, with its half", () => {
  const { light: _, ...modes } = start.dark.modes;
  const theme = { ...start.dark, id: "deep-001122", name: "Deep", modes, defaultAppearance: "dark" as const };
  assert.equal(settingsFrom(JSON.stringify({ ...start, dark: theme }))!.dark.id, "deep-001122");
});

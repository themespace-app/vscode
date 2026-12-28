import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { installedIn } from "../src/installed";

const folder = mkdtempSync(join(tmpdir(), "themes-"));
writeFileSync(join(folder, "base.json"), '{ "colors": { "editor.background": "#101112", "editor.foreground": "#eeeeee" } }');
writeFileSync(
  join(folder, "top.json"),
  '{ // a comment\n "include": "./base.json", "colors": { "editor.foreground": "#abcdef", }, }',
);
writeFileSync(join(folder, "bare.json"), "{}");
const extension = (id: string, isBuiltin: boolean, themes: object[]) => ({
  id,
  extensionPath: folder,
  packageJSON: { isBuiltin, contributes: { themes } },
});

test("the themes VS Code has: someone's own first, with their colors, and never ours", async () => {
  const all = await installedIn(
    [
      extension("vscode.themes", true, [{ id: "Plain Light", label: "Plain", uiTheme: "vs", path: "bare.json" }]),
      extension("themespace.themespace", false, [{ label: "ThemeSpace Dark", uiTheme: "vs-dark", path: "base.json" }]),
      extension("me.mine", false, [
        { label: "Mine", uiTheme: "vs-dark", path: "top.json" },
        { label: "Lost", uiTheme: "vs-dark", path: "gone.json" },
      ]),
      { id: "no.themes", extensionPath: folder, packageJSON: {} },
    ],
    "ThemeSpace.themespace",
  );
  assert.deepEqual(
    all.map(({ id, name, appearance }) => [id, name, appearance]),
    [
      ["Mine", "Mine", "dark"],
      ["Lost", "Lost", "dark"],
      ["Plain Light", "Plain", "light"],
    ],
  );
  assert.equal(all[0].theme!.modes.dark!.background, "#101112");
  assert.equal(all[0].theme!.modes.dark!.foreground, "#abcdef");
  assert.equal(all[1].theme, undefined);
  assert.equal(all[2].theme!.modes.light!.background, "#ffffff");
  assert.equal(all[2].theme!.modes.dark, undefined);
});

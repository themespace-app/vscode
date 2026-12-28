/** The themes VS Code has already: its own, and those of other extensions. */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { parse } from "jsonc-parser";
import { importNativeTheme } from "../core/lib/importers";
import type { Appearance, Theme } from "../core/lib/theme";

export type Installed = {
  /** What VS Code's settings call it. */
  id: string;
  name: string;
  appearance: Appearance;
  /** Its colors, or none if they can't be read. */
  theme?: Theme;
};
type Extension = {
  id: string;
  extensionPath: string;
  packageJSON: {
    isBuiltin?: boolean;
    contributes?: { themes?: { id?: string; label?: string; uiTheme?: string; path?: string }[] };
  };
};

/** What VS Code uses where a theme doesn't say. */
const plain = {
  light: { "editor.background": "#ffffff", "editor.foreground": "#333333" },
  dark: { "editor.background": "#1e1e1e", "editor.foreground": "#bbbbbb" },
};

/** A theme file with those it's built on. */
async function colorsIn(path: string, deep = 0): Promise<Record<string, string>> {
  const file = parse(await readFile(path, "utf8"), [], { allowTrailingComma: true });
  const base = typeof file?.include === "string" && deep < 8 ? await colorsIn(join(dirname(path), file.include), deep + 1) : {};
  return { ...base, ...file?.colors };
}

async function themeIn(path: string, name: string, appearance: Appearance): Promise<Theme | undefined> {
  try {
    const colors: Record<string, string> = { ...plain[appearance], ...(await colorsIn(path)) };
    const { theme } = importNativeTheme(JSON.stringify({ name, colors }));
    // It has one look, and VS Code knows which it is.
    const palette = theme.modes[theme.defaultAppearance]!;
    // Its picture has two colors. The second is one it uses, if it says.
    const second = [colors["textLink.foreground"], colors["focusBorder"], colors["statusBar.background"]];
    const accent2 = second.find((color) => /^#[0-9a-f]{6}$/i.test(color ?? "") && color !== palette.accent) ?? palette.accent;
    const overrides = { ...palette.overrides, accent2: accent2.toLowerCase() };
    return { ...theme, defaultAppearance: appearance, modes: { [appearance]: { ...palette, overrides } } };
  } catch {
    return undefined;
  }
}

/** Those someone installed first, and VS Code's own after. Never ours. */
export async function installedIn(extensions: readonly Extension[], ours: string): Promise<Installed[]> {
  const others = extensions.filter(({ id }) => id.toLowerCase() !== ours.toLowerCase());
  const sorted = [...others.filter((e) => !e.packageJSON.isBuiltin), ...others.filter((e) => e.packageJSON.isBuiltin)];
  const all = sorted.flatMap(({ extensionPath, packageJSON }) =>
    (packageJSON.contributes?.themes ?? []).map(async ({ id, label, uiTheme, path }) => {
      const name = label ?? id;
      if (!name || !path) return [];
      const appearance = uiTheme === "vs" || uiTheme === "hc-light" ? "light" : "dark";
      const theme = await themeIn(join(extensionPath, path), name, appearance);
      return [{ id: id ?? name, name, appearance, theme } satisfies Installed];
    }),
  );
  return (await Promise.all(all)).flat();
}

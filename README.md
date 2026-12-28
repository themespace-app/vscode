<a href="https://themespace.app"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/vscode-dark.svg"><img src="docs/readme/vscode-light.svg" width="100%" alt="ThemeSpace for VS Code: pick themes inside VS Code"></picture></a>

<p>
  <a href="LICENSE"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/license-dark.svg"><img src="docs/readme/license-light.svg" height="22" alt="license: MIT"></picture></a>
  <a href="https://themespace.app/explore"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/themes-dark.svg"><img src="docs/readme/themes-light.svg" height="22" alt="themes: 425"></picture></a>
</p>

Pick, make and change your theme in VS Code's side bar, for light and for dark. It also works in
VSCodium, and should in Cursor, where it hasn't been tried.

- **Click the palette** in the side bar, then a theme. Every open window changes at once.
- **System, Light and Dark** choose which half you see. System follows the computer.
- **Themes you already installed** are in the panel too, below ours.
- **Make your own**, or add one from a code, JSON or a file.

It works offline and contacts nobody. Nothing changes until you pick a theme. To go back, pick any
other theme with **Preferences: Color Theme**, or remove the extension.

The [ThemeSpace hub](https://github.com/themespace-app/hub) installs it too. Then a theme picked here is for every app in VS Code's
group, and the panel says which.

## Install it

It isn't in a store yet. The theme format comes from [core](https://github.com/themespace-app/core), a submodule here:

```sh
git clone --recurse-submodules https://github.com/themespace-app/vscode
cd vscode && npm ci && npm run pack
code --install-extension themespace.vsix
```

## Working on it

`npm run check` builds it, checks types and runs the tests. `tests/real.py` and `tests/hub.py` try it in the
real VS Code, in a home of its own; they need the hub's repository beside this one.
`docs/extension.md` is what people see inside VS Code.

[MIT](LICENSE)

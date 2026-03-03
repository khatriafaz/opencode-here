# OpenCode Here

Adds an Explorer context menu action in VS Code on macOS:

- **Open OpenCode in Ghostty**

When clicked, it launches:

```bash
/Applications/Ghostty.app/Contents/MacOS/ghostty --working-directory=<selected-folder> -e opencode
```

If you right-click a file, the file's parent directory is used.

## Development

```bash
npm install
npm run compile
```

Then press `F5` in VS Code to run the extension in an Extension Development Host window.

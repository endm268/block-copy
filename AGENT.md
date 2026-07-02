# AGENT.md — Block Copy VS Code Extension

## Project Name

Block Copy

## Project Type

Visual Studio Code Extension built with TypeScript.

## Main Goal

Build a VS Code extension that allows the user to right-click any folder in the VS Code Explorer and copy the folder structure plus the contents of all readable text files into the clipboard as a clean Markdown block.

The extension should be general-purpose and must work with any programming language or project type, including but not limited to:

- JavaScript
- TypeScript
- React / Next.js
- Python
- PHP
- Odoo modules
- XML
- JSON
- Markdown
- HTML
- CSS / SCSS
- Shell scripts
- Environment files such as `.env`

The extension does not need to understand or parse the programming language. It should treat files as text and format them in a readable Markdown output.

---

## MVP Scope

Build version `0.1.0` with one working feature:

Right-click a folder in VS Code Explorer and choose:

```txt
Block Copy: Copy Folder as Markdown
```

The command should:

1. Receive the selected folder URI.
2. Recursively scan the folder.
3. Build a tree representation of the folder.
4. Read all supported text files.
5. Format the output as Markdown.
6. Copy the final result to the clipboard.
7. Show a VS Code notification with the number of copied files and approximate output size.

---

## Expected Output Format

The copied output should look like this:

````md
# Block Copy

Root: `app`

## Tree

```txt
app/
├─ page.tsx
├─ layout.tsx
└─ api/
   └─ route.ts
```

## Files

### `app/page.tsx`

```tsx
export default function Page() {
  return <div>Hello</div>;
}
```

### `app/api/route.ts`

```ts
export async function GET() {
  return Response.json({ ok: true });
}
```
````

---

## Important Behavior

### General File Support

The extension should support any readable text file regardless of language.

It should not be hard-coded only for TypeScript or JavaScript projects.

### Environment Files

For this initial private version, `.env` files should be included by default.

However, this behavior must be controlled by a setting:

```json
"blockCopy.includeEnvFiles": true
```

If this setting is false, files such as the following should be skipped:

```txt
.env
.env.local
.env.development
.env.production
.env.test
```

### Binary Files

Binary files should not be copied.

Skip common binary or heavy file types such as:

```txt
.png
.jpg
.jpeg
.gif
.webp
.ico
.pdf
.zip
.rar
.7z
.exe
.dll
.so
.dmg
.mp4
.mp3
.wav
.sqlite
.db
```

### Default Ignored Folders

The extension should ignore these folders by default:

```txt
node_modules
.git
.next
dist
build
coverage
.cache
.turbo
.vercel
__pycache__
.venv
venv
vendor
.idea
.vscode
```

Note: `.vscode` can be skipped for the first version to avoid copying workspace-specific configuration.

### Lock Files

For the first version, skip lock files by default because they can be very large:

```txt
package-lock.json
pnpm-lock.yaml
yarn.lock
composer.lock
poetry.lock
```

---

## Settings

Add these VS Code settings:

```json
{
  "blockCopy.includeEnvFiles": true,
  "blockCopy.maxFileSizeKB": 1024,
  "blockCopy.maxTotalCharacters": 500000,
  "blockCopy.excludeFolders": [
    "node_modules",
    ".git",
    ".next",
    "dist",
    "build",
    "coverage",
    ".cache",
    ".turbo",
    ".vercel",
    "__pycache__",
    ".venv",
    "venv",
    "vendor",
    ".idea",
    ".vscode"
  ],
  "blockCopy.excludeFiles": [
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "composer.lock",
    "poetry.lock"
  ]
}
```

If the final generated Markdown exceeds `blockCopy.maxTotalCharacters`, show a warning message before copying:

```txt
The generated block is large. Copy anyway?
```

Options:

```txt
Copy
Cancel
```

If the user chooses `Copy`, copy to clipboard.

If the user chooses `Cancel`, do nothing.

---

## Recommended Project Structure

Create a clean TypeScript VS Code extension with this structure:

```txt
block-copy/
├─ package.json
├─ tsconfig.json
├─ README.md
├─ AGENT.md
├─ src/
│  ├─ extension.ts
│  ├─ commands/
│  │  └─ copy-folder-as-markdown.ts
│  ├─ core/
│  │  ├─ collect-files.ts
│  │  ├─ build-tree.ts
│  │  ├─ format-markdown.ts
│  │  ├─ detect-language.ts
│  │  ├─ should-ignore.ts
│  │  └─ file-utils.ts
│  └─ config/
│     └─ defaults.ts
```

---

## VS Code Contribution Requirements

Add a command:

```txt
blockCopy.copyFolderAsMarkdown
```

Title:

```txt
Block Copy: Copy Folder as Markdown
```

Show this command in the Explorer context menu only when the selected resource is a folder.

Use:

```json
"menus": {
  "explorer/context": [
    {
      "command": "blockCopy.copyFolderAsMarkdown",
      "when": "explorerResourceIsFolder",
      "group": "navigation@99"
    }
  ]
}
```

---

## Technical Requirements

Use the VS Code API.

Use:

```ts
vscode.workspace.fs.readDirectory;
vscode.workspace.fs.readFile;
vscode.env.clipboard.writeText;
vscode.window.showInformationMessage;
vscode.window.showWarningMessage;
```

Prefer `vscode.workspace.fs` over Node `fs`, because it works better with local and remote VS Code workspaces.

The command should receive a `vscode.Uri` from the Explorer context menu.

If no folder URI is passed, show an error message:

```txt
No folder selected.
```

---

## Markdown Formatting Rules

Each file should be formatted like this:

````md
### `relative/path/to/file.ts`

```ts
file content here
```
````

Use the file extension to detect the Markdown code block language.

Examples:

```txt
.ts      -> ts
.tsx     -> tsx
.js      -> js
.jsx     -> jsx
.py      -> python
.php     -> php
.xml     -> xml
.json    -> json
.md      -> md
.html    -> html
.css     -> css
.scss    -> scss
.sh      -> bash
.env     -> dotenv
```

If the extension is unknown, use:

```txt
text
```

---

## Tree Formatting Rules

The tree should be readable and similar to:

```txt
app/
├─ dashboard/
│  ├─ page.tsx
│  └─ layout.tsx
└─ api/
   └─ route.ts
```

The tree should only include files that are actually included in the copied output.

Do not show skipped binary files or ignored folders in the tree.

---

## File Reading Rules

When reading a file:

1. Check the file size before including it.
2. If the file is larger than `blockCopy.maxFileSizeKB`, skip it.
3. Try to decode the file as UTF-8 text.
4. If decoding fails or the content appears binary, skip it.
5. Preserve the original file content as much as possible.

Add a skipped files summary at the end if possible:

```md
## Skipped

- `large-file.log` — file too large
- `image.png` — binary file
```

This skipped section is optional for v0.1, but preferred.

---

## User Experience

After copying, show:

```txt
Block Copy: Copied 18 files, 42,350 characters.
```

If nothing was copied, show:

```txt
Block Copy: No readable files found.
```

If an error happens, show a clear error message.

Do not crash VS Code.

---

## Quality Requirements

- Use TypeScript.
- Keep functions small and readable.
- Avoid putting all logic in `extension.ts`.
- Add basic error handling.
- Avoid unnecessary dependencies.
- Do not add a webview in v0.1.
- Do not add authentication.
- Do not add telemetry.
- Do not send data anywhere.
- Everything should run locally inside VS Code.

---

## Non-Goals for v0.1

Do not implement these yet:

- Preview panel
- File selection UI
- Git diff copy
- Copy only changed files
- Token counting
- AI integration
- Uploading files
- Cloud sync
- License activation
- Marketplace publishing workflow

These can be added later after the basic extension works.

---

## First Success Criteria

The first success is not the full feature.

The first success is:

1. The extension builds successfully.
2. Pressing `F5` opens Extension Development Host.
3. Right-clicking a folder shows:

```txt
Block Copy: Copy Folder as Markdown
```

4. Clicking the command copies a Markdown block to the clipboard.
5. Pasting the clipboard into a text editor shows the folder tree and file contents.

---

## Final Verification Commands

After implementation, run:

```bash
npm install
npm run compile
```

If tests or lint scripts are added, also run them.

The project should compile without TypeScript errors.

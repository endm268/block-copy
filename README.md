# Block Copy

Block Copy is a local VS Code extension that copies a selected folder as a Markdown block containing:

- A readable folder tree.
- The contents of included text files.
- A skipped-file summary when files are ignored or unreadable.

## MVP v0.1

Right-click a folder in the VS Code Explorer and run:

```txt
Block Copy: Copy Folder as Markdown
```

The extension scans the folder recursively, skips ignored folders, lock files, large files, and common binary files, then writes the generated Markdown to the VS Code clipboard.

## Settings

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

## Development

```bash
npm install
npm run compile
```

Press `F5` in VS Code to open an Extension Development Host.

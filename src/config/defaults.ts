export const defaultExcludeFolders = [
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
];

export const defaultExcludeFiles = [
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "composer.lock",
  "poetry.lock"
];

export const binaryExtensions = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".pdf",
  ".zip",
  ".rar",
  ".7z",
  ".exe",
  ".dll",
  ".so",
  ".dmg",
  ".mp4",
  ".mp3",
  ".wav",
  ".sqlite",
  ".db"
]);

import { getExtension, isEnvFile } from "./file-utils";

const languageByExtension: Record<string, string> = {
  ".ts": "ts",
  ".tsx": "tsx",
  ".js": "js",
  ".jsx": "jsx",
  ".py": "python",
  ".php": "php",
  ".xml": "xml",
  ".json": "json",
  ".md": "md",
  ".html": "html",
  ".css": "css",
  ".scss": "scss",
  ".sh": "bash"
};

export function detectLanguage(relativePath: string): string {
  const fileName = relativePath.split("/").pop() ?? relativePath;

  if (isEnvFile(fileName)) {
    return "dotenv";
  }

  return languageByExtension[getExtension(fileName)] ?? "text";
}

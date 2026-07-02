import * as vscode from "vscode";
import { BlockCopyConfig, FileReadResult, IncludedFile, SkippedFile, appearsBinary, decodeUtf8, getName, joinRelativePath } from "./file-utils";
import { getFileIgnoreReason, shouldIgnoreFolder } from "./should-ignore";

export interface CollectResult {
  files: IncludedFile[];
  skipped: SkippedFile[];
}

export async function collectFiles(rootUri: vscode.Uri, config: BlockCopyConfig): Promise<CollectResult> {
  const files: IncludedFile[] = [];
  const skipped: SkippedFile[] = [];

  await walkFolder(rootUri, "", config, files, skipped);

  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  skipped.sort((a, b) => a.relativePath.localeCompare(b.relativePath));

  return { files, skipped };
}

export async function collectTreeFiles(rootUri: vscode.Uri, config: BlockCopyConfig): Promise<CollectResult> {
  const files: IncludedFile[] = [];
  const skipped: SkippedFile[] = [];

  await walkFolderForTree(rootUri, "", config, files, skipped);

  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  skipped.sort((a, b) => a.relativePath.localeCompare(b.relativePath));

  return { files, skipped };
}

export async function readFileIfReadable(uri: vscode.Uri, name: string, relativePath: string, config: BlockCopyConfig): Promise<FileReadResult> {
  const ignoreReason = getFileIgnoreReason(name, config);

  if (ignoreReason) {
    return { skipped: { relativePath, reason: ignoreReason } };
  }

  try {
    const stat = await vscode.workspace.fs.stat(uri);
    const maxBytes = config.maxFileSizeKB * 1024;

    if (stat.type !== vscode.FileType.File) {
      return { skipped: { relativePath, reason: "not a file" } };
    }

    if (stat.size > maxBytes) {
      return { skipped: { relativePath, reason: "file too large" } };
    }

    const bytes = await vscode.workspace.fs.readFile(uri);
    const content = decodeUtf8(bytes);

    if (content === undefined || appearsBinary(content)) {
      return { skipped: { relativePath, reason: "binary file" } };
    }

    return { file: { uri, relativePath, content } };
  } catch {
    return { skipped: { relativePath, reason: "file not readable" } };
  }
}

async function walkFolder(
  folderUri: vscode.Uri,
  relativeFolder: string,
  config: BlockCopyConfig,
  files: IncludedFile[],
  skipped: SkippedFile[]
): Promise<void> {
  let entries: [string, vscode.FileType][];

  try {
    entries = await vscode.workspace.fs.readDirectory(folderUri);
  } catch {
    if (relativeFolder) {
      skipped.push({ relativePath: relativeFolder, reason: "folder not readable" });
    }
    return;
  }

  entries.sort(([aName, aType], [bName, bType]) => {
    if (aType !== bType) {
      return aType === vscode.FileType.Directory ? -1 : 1;
    }

    return aName.localeCompare(bName);
  });

  for (const [name, type] of entries) {
    const relativePath = joinRelativePath(relativeFolder, name);
    const childUri = vscode.Uri.joinPath(folderUri, name);

    if (type === vscode.FileType.Directory) {
      if (shouldIgnoreFolder(name, config)) {
        skipped.push({ relativePath: `${relativePath}/`, reason: "ignored folder" });
      } else {
        await walkFolder(childUri, relativePath, config, files, skipped);
      }
      continue;
    }

    if (type === vscode.FileType.File) {
      await includeFileIfReadable(childUri, name, relativePath, config, files, skipped);
    }
  }
}

async function walkFolderForTree(
  folderUri: vscode.Uri,
  relativeFolder: string,
  config: BlockCopyConfig,
  files: IncludedFile[],
  skipped: SkippedFile[]
): Promise<void> {
  let entries: [string, vscode.FileType][];

  try {
    entries = await vscode.workspace.fs.readDirectory(folderUri);
  } catch {
    if (relativeFolder) {
      skipped.push({ relativePath: `${relativeFolder}/`, reason: "folder not readable" });
    }
    return;
  }

  entries.sort(([aName, aType], [bName, bType]) => {
    if (aType !== bType) {
      return aType === vscode.FileType.Directory ? -1 : 1;
    }

    return aName.localeCompare(bName);
  });

  for (const [name, type] of entries) {
    const relativePath = joinRelativePath(relativeFolder, name);
    const childUri = vscode.Uri.joinPath(folderUri, name);

    if (type === vscode.FileType.Directory) {
      if (shouldIgnoreFolder(name, config)) {
        skipped.push({ relativePath: `${relativePath}/`, reason: "ignored folder" });
      } else {
        await walkFolderForTree(childUri, relativePath, config, files, skipped);
      }
      continue;
    }

    if (type === vscode.FileType.File) {
      const skippedFile = await getTreeFileSkipReason(childUri, name, relativePath, config);

      if (skippedFile) {
        skipped.push(skippedFile);
      } else {
        files.push({ uri: childUri, relativePath, content: "" });
      }
    }
  }
}

async function getTreeFileSkipReason(
  uri: vscode.Uri,
  name: string,
  relativePath: string,
  config: BlockCopyConfig
): Promise<SkippedFile | undefined> {
  const ignoreReason = getFileIgnoreReason(name, config);

  if (ignoreReason) {
    return { relativePath, reason: ignoreReason };
  }

  try {
    const stat = await vscode.workspace.fs.stat(uri);
    const maxBytes = config.maxFileSizeKB * 1024;

    if (stat.size > maxBytes) {
      return { relativePath, reason: "file too large" };
    }
  } catch {
    return { relativePath, reason: "file not readable" };
  }

  return undefined;
}

async function includeFileIfReadable(
  uri: vscode.Uri,
  name: string,
  relativePath: string,
  config: BlockCopyConfig,
  files: IncludedFile[],
  skipped: SkippedFile[]
): Promise<void> {
  const result = await readFileIfReadable(uri, name, relativePath, config);

  if (result.file) {
    files.push(result.file);
  }

  if (result.skipped) {
    skipped.push(result.skipped);
  }
}

export function getRootName(rootUri: vscode.Uri): string {
  return getName(rootUri);
}

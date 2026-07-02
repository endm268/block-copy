import { binaryExtensions } from "../config/defaults";
import { BlockCopyConfig, getExtension, isEnvFile } from "./file-utils";

export function shouldIgnoreFolder(name: string, config: BlockCopyConfig): boolean {
  return config.excludeFolders.includes(name);
}

export function getFileIgnoreReason(name: string, config: BlockCopyConfig): string | undefined {
  if (config.excludeFiles.includes(name)) {
    return "excluded file";
  }

  if (!config.includeEnvFiles && isEnvFile(name)) {
    return "env file excluded by setting";
  }

  if (binaryExtensions.has(getExtension(name))) {
    return "binary file";
  }

  return undefined;
}

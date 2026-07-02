import { IncludedFile } from "./file-utils";

interface TreeNode {
  name: string;
  children: Map<string, TreeNode>;
  isFile: boolean;
}

export function buildTree(rootName: string, files: IncludedFile[]): string {
  const root: TreeNode = {
    name: rootName,
    children: new Map(),
    isFile: false
  };

  for (const file of files) {
    addPath(root, file.relativePath.split("/").filter(Boolean));
  }

  const lines = [`${rootName}/`];
  appendChildren(root, "", lines);

  return lines.join("\n");
}

function addPath(root: TreeNode, parts: string[]): void {
  let current = root;

  parts.forEach((part, index) => {
    const isFile = index === parts.length - 1;
    let child = current.children.get(part);

    if (!child) {
      child = {
        name: part,
        children: new Map(),
        isFile
      };
      current.children.set(part, child);
    }

    child.isFile = child.isFile || isFile;
    current = child;
  });
}

function appendChildren(node: TreeNode, prefix: string, lines: string[]): void {
  const children = Array.from(node.children.values()).sort(sortNodes);

  children.forEach((child, index) => {
    const isLast = index === children.length - 1;
    const connector = isLast ? "\u2514\u2500 " : "\u251c\u2500 ";
    const childPrefix = isLast ? "   " : "\u2502  ";
    const suffix = child.isFile ? "" : "/";

    lines.push(`${prefix}${connector}${child.name}${suffix}`);

    if (!child.isFile) {
      appendChildren(child, `${prefix}${childPrefix}`, lines);
    }
  });
}

function sortNodes(a: TreeNode, b: TreeNode): number {
  if (a.isFile !== b.isFile) {
    return a.isFile ? 1 : -1;
  }

  return a.name.localeCompare(b.name);
}

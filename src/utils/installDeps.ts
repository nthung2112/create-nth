import { execa } from "execa";
import type { PackageManager } from "./getPkgManager";

export async function installDeps(
  pkgManager: PackageManager,
  dev: boolean,
  ...packages: string[]
): Promise<void> {
  let cmd: string;
  let args: string[];
  switch (pkgManager) {
    case "pnpm":
      cmd = "pnpm";
      args = dev ? ["add", "-D", ...packages] : ["add", ...packages];
      break;
    case "yarn":
      cmd = "yarn";
      args = dev ? ["add", "-D", ...packages] : ["add", ...packages];
      break;
    case "bun":
      cmd = "bun";
      args = dev ? ["add", "-d", ...packages] : ["add", ...packages];
      break;
    default:
      cmd = "npm";
      args = dev ? ["install", "-D", ...packages] : ["install", ...packages];
  }
  await execa(cmd, args, { stdio: "pipe" });
}

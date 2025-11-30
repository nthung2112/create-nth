import { access, readdir, readFile, rm, stat, unlink, writeFile } from 'fs/promises';
import os from 'os';
import path from 'path';

const configPath = path.join(os.homedir(), ".nth-config.json");

export async function deleteIfExists(filePath: string): Promise<void> {
  try {
    await access(filePath);
    const stats = await stat(filePath);
    if (stats.isDirectory()) {
      await rm(filePath, { recursive: true, force: true });
    } else {
      await unlink(filePath);
    }
  } catch (err) {
    // File doesn't exist, skip silently
  }
}

export async function cleanDir(dirPath: string): Promise<void> {
  try {
    await access(dirPath);
    const files = await readdir(dirPath);
    for (const file of files) {
      const target = path.join(dirPath, file);
      const stats = await stat(target);

      if (stats.isDirectory()) {
        await rm(target, { recursive: true, force: true });
      } else {
        await unlink(target);
      }
    }
  } catch (err) {
    // Folder doesn't exist, skip silently
  }
}

export async function loadConfig(): Promise<Record<string, any>> {
  try {
    const content = await readFile(configPath, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    return {};
  }
}

export async function saveConfig(data: Record<string, any>): Promise<void> {
  await writeFile(configPath, JSON.stringify(data, null, 2), "utf-8");
}

export async function configExists(): Promise<boolean> {
  try {
    await access(configPath);
    return true;
  } catch {
    return false;
  }
}

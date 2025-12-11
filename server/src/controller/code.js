import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CLIENT_SRC_BASE = path.resolve(__dirname, "../../../client/src");
const SERVER_SRC_BASE = path.resolve(__dirname, "../../../server/src");

const getBaseDir = (base) => {
  if (base === "server") return SERVER_SRC_BASE;
  return CLIENT_SRC_BASE;
};

const resolveSafe = (base, relativePath = "") => {
  const baseDir = getBaseDir(base);
  const normalized = path.normalize(relativePath || "");
  const resolved = path.resolve(baseDir, normalized);
  if (!resolved.startsWith(baseDir)) {
    throw new Error("Invalid path");
  }
  return resolved;
};

export const listDir = async (req, res) => {
  try {
    const { dir = "", base = "client" } = req.query;
    const abs = resolveSafe(base, dir);
    const entries = await fs.readdir(abs, { withFileTypes: true });
    const items = entries
      .filter((ent) => !ent.name.startsWith("."))
      .map((ent) => ({
        name: ent.name,
        type: ent.isDirectory() ? "dir" : "file",
        path: path.posix.join(dir || "", ent.name),
      }))
      .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1));
    res.json({ success: true, base, dir, items });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const readFile = async (req, res) => {
  try {
    const { path: relPath, base = "client" } = req.query;
    if (!relPath) return res.status(400).json({ success: false, message: "path is required" });
    const abs = resolveSafe(base, relPath);
    const stat = await fs.stat(abs);
    if (!stat.isFile()) return res.status(400).json({ success: false, message: "Not a file" });
    const content = await fs.readFile(abs, "utf-8");
    res.json({ success: true, content });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const writeFile = async (req, res) => {
  try {
    const { path: relPath, content, base = "client" } = req.body;
    if (!relPath) return res.status(400).json({ success: false, message: "path is required" });
    const abs = resolveSafe(base, relPath);
    await fs.mkdir(path.dirname(abs), { recursive: true });
    await fs.writeFile(abs, content ?? "", "utf-8");
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const mkdir = async (req, res) => {
  try {
    const { path: relPath, base = "client" } = req.body;
    if (!relPath) return res.status(400).json({ success: false, message: "path is required" });
    const abs = resolveSafe(base, relPath);
    await fs.mkdir(abs, { recursive: true });
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const renamePath = async (req, res) => {
  try {
    const { oldPath, newPath, base = "client" } = req.body;
    if (!oldPath || !newPath) return res.status(400).json({ success: false, message: "oldPath and newPath are required" });
    const absOld = resolveSafe(base, oldPath);
    const absNew = resolveSafe(base, newPath);
    await fs.mkdir(path.dirname(absNew), { recursive: true });
    await fs.rename(absOld, absNew);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const deletePath = async (req, res) => {
  try {
    const { path: relPath, recursive = false, base = "client" } = req.body;
    if (!relPath) return res.status(400).json({ success: false, message: "path is required" });
    const abs = resolveSafe(base, relPath);
    const stat = await fs.stat(abs);
    if (stat.isDirectory()) {
      if (recursive) {
        await fs.rm(abs, { recursive: true, force: true });
      } else {
        await fs.rmdir(abs);
      }
    } else {
      await fs.unlink(abs);
    }
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};
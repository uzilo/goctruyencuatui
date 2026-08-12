// Editorial Nocturne importer: normalize the source Jekyll chapters into a safe frontend data module.
// Usage: node scripts/import-chapters.mjs /home/ubuntu/goctruyencuatui
import fs from "node:fs";
import path from "node:path";

const sourceRoot = path.resolve(process.argv[2] ?? "/home/ubuntu/goctruyencuatui");
const outputPath = path.resolve("client/src/data/chapterData.ts");

const folderToBookId = {
  "My-Best-Friend's-Brother-Is-Hung-Like-A Horse": "my-best-friends-brother",
  "Seducing-My-Homophobic-Friends": "seducing-my-homophobic-friends",
  "boyfriend-material": "boyfriend-material",
  "look-closer": "look-closer",
  "red-white-and-royal-blue": "red-white-and-royal-blue",
  "the-foxhole-court": "the-foxhole-court",
  "the-long-game": "the-long-game",
  "the-wolf-at-the-door": "the-wolf-at-the-door",
};

const allowedTags = new Set(["em", "strong", "i", "b", "br", "u", "sup", "sub"]);

function parseFrontMatter(source) {
  const match = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  if (!match) return { meta: {}, body: source };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(":");
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    value = value.replace(/^['"]|['"]$/g, "");
    meta[key] = value;
  }
  return { meta, body: source.slice(match[0].length) };
}

function sanitizeHtml(value) {
  return value
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*(script|iframe|object|style|svg)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*([a-z0-9]+)(?:\s[^>]*)?>/gi, (full, tag) => {
      const normalized = String(tag).toLowerCase();
      return allowedTags.has(normalized) ? `<${normalized}>` : "";
    })
    .replace(/<\s*\/\s*([a-z0-9]+)\s*>/gi, (full, tag) => {
      const normalized = String(tag).toLowerCase();
      return allowedTags.has(normalized) ? `</${normalized}>` : "";
    });
}

function extractChapterBody(body) {
  const wrapperStart = body.indexOf('<div class="chapter-content');
  if (wrapperStart < 0) return body;
  const contentStart = body.indexOf(">", wrapperStart) + 1;
  const navStart = body.indexOf("<nav", contentStart);
  const searchEnd = navStart >= 0 ? navStart : body.length;
  const wrapperEnd = body.lastIndexOf("</div>", searchEnd);
  return body.slice(contentStart, wrapperEnd > contentStart ? wrapperEnd : searchEnd);
}

function tokenizeHtml(content) {
  const blockPattern = /<p\b[^>]*>[\s\S]*?<\/p>|<div\b[^>]*>[\s\S]*?<\/div>|<hr\b[^>]*\/?>/gi;
  const tokens = [];
  let match;
  while ((match = blockPattern.exec(content))) tokens.push(match[0]);
  return tokens;
}

function getAttributes(block) {
  const opening = block.match(/^<([a-z0-9]+)([^>]*)>/i);
  return opening?.[2] ?? "";
}

function hasClass(block, className) {
  return new RegExp(`class\\s*=\\s*["'][^"']*\\b${className}\\b`, "i").test(block);
}

function innerHtml(block) {
  return block.replace(/^<[a-z0-9]+[^>]*>/i, "").replace(/<\/[a-z0-9]+>\s*$/i, "").trim();
}

function normalizeTextBlock(block) {
  const html = sanitizeHtml(innerHtml(block));
  if (!html || html.replace(/<[^>]+>/g, "").trim() === "") return null;
  if (block.toLowerCase().startsWith("<hr")) return { type: "break" };
  if (/^\*\s*\*\s*\*$/.test(html.replace(/<[^>]+>/g, "").trim())) return { type: "break" };
  return html;
}

function parseSegments(body) {
  const tokens = tokenizeHtml(extractChapterBody(body));
  const segments = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    const normalized = normalizeTextBlock(token);
    if (!normalized) continue;
    if (typeof normalized === "object") {
      segments.push(normalized);
      continue;
    }
    const isVi = hasClass(token, "lang-vi");
    const isEn = hasClass(token, "lang-en");
    if (isVi) {
      const next = tokens[index + 1];
      if (next && hasClass(next, "lang-en")) {
        const english = normalizeTextBlock(next);
        segments.push({ type: "pair", vi: normalized, en: typeof english === "string" ? english : "" });
        index += 1;
      } else {
        segments.push({ type: "pair", vi: normalized, en: "" });
      }
    } else if (isEn) {
      segments.push({ type: "pair", vi: "", en: normalized });
    } else {
      segments.push({ type: "pair", vi: normalized, en: "" });
    }
  }
  return segments;
}

function parseOrder(value, fallback) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function collectChapters() {
  const result = {};
  const storyRoot = path.join(sourceRoot, "truyen");
  for (const folder of fs.readdirSync(storyRoot, { withFileTypes: true })) {
    if (!folder.isDirectory() || !folderToBookId[folder.name]) continue;
    const storyDir = path.join(storyRoot, folder.name);
    const chapterFiles = fs.readdirSync(storyDir).filter((name) => /^chap.*\.md$/i.test(name));
    const chapters = chapterFiles.map((fileName, fallbackIndex) => {
      const filePath = path.join(storyDir, fileName);
      const source = fs.readFileSync(filePath, "utf8");
      const { meta, body } = parseFrontMatter(source);
      return {
        id: `${folderToBookId[folder.name]}-${path.basename(fileName, ".md")}`,
        sourceSlug: path.basename(fileName, ".md"),
        sourceFile: `truyen/${folder.name}/${fileName}`,
        sequence: 0,
        order: parseOrder(meta.nav_order, fallbackIndex + 1),
        title: meta.description || meta.title || path.basename(fileName, ".md"),
        label: meta.title || "",
        parent: meta.parent || folder.name,
        segments: parseSegments(body),
      };
    }).sort((a, b) => a.order - b.order || a.sourceSlug.localeCompare(b.sourceSlug, undefined, { numeric: true }));
    result[folderToBookId[folder.name]] = chapters.map((chapter, index) => ({
      id: chapter.id,
      sourceSlug: chapter.sourceSlug,
      sourceFile: chapter.sourceFile,
      sequence: index + 1,
      title: chapter.title,
      label: chapter.label,
      parent: chapter.parent,
      segments: chapter.segments,
    }));
  }
  return result;
}

const chaptersByBook = collectChapters();
const chapterCount = Object.values(chaptersByBook).reduce((total, chapters) => total + chapters.length, 0);
const segmentCount = Object.values(chaptersByBook).flat().reduce((total, chapter) => total + chapter.segments.length, 0);
const moduleSource = `// Generated by scripts/import-chapters.mjs. Do not edit by hand.\n// Source: /home/ubuntu/goctruyencuatui/truyen\nexport type ChapterSegment = { type: "pair"; vi: string; en: string } | { type: "break" };\nexport type Chapter = {\n  id: string;\n  sourceSlug: string;\n  sourceFile: string;\n  sequence: number;\n  title: string;\n  label: string;\n  parent: string;\n  segments: ChapterSegment[];\n};\n\nexport const chaptersByBook: Record<string, Chapter[]> = ${JSON.stringify(chaptersByBook)};\n\nexport function getChapters(bookId: string): Chapter[] {\n  return chaptersByBook[bookId] ?? [];\n}\n\nexport function getChapter(bookId: string, sequence: number): Chapter | undefined {\n  return getChapters(bookId).find((chapter) => chapter.sequence === sequence);\n}\n`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, moduleSource, "utf8");
console.log(JSON.stringify({ outputPath, books: Object.keys(chaptersByBook).length, chapters: chapterCount, segments: segmentCount }, null, 2));

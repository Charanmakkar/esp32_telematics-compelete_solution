import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import MarkdownIt from "markdown-it";
import type { Plugin } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const virtualId = "virtual:project-guide";
const documents = [
  ["operations", "Operate", "Dashboard and BMS updates", "docs/DASHBOARD_GUIDE.md"],
  ["deployment", "Operate", "Setup and recovery", "docs/deployment/DEPLOYMENT_AND_USER_GUIDE.md"],
  ["can", "Operate", "CAN capture and wiring", "docs/firmware/CAN_GUIDE.md"],
  ["periodic", "Operate", "Periodic CAN transmission", "docs/firmware/CAN_TX_GUIDE.md"],
  ["ota", "Operate", "ESP32 firmware updates", "docs/firmware/OTA_GUIDE.md"],
  ["bms", "Operate", "BMS workflows and bench results", "docs/development/BE_CLIENT_IMPLEMENTATION.md"],
  ["overview", "Build", "Project overview", "README.md"],
  ["firmware", "Build", "Firmware specification", "docs/firmware/FIRMWARE_TECHNICAL_SPECIFICATION.md"],
  ["esp32", "Build", "ESP32 development", "firmware/README.md"],
  ["backend", "Build", "Backend development", "backend/README.md"],
  ["frontend", "Build", "Dashboard development", "frontend/README.md"],
  ["database", "Build", "Database and migrations", "database/README.md"],
  ["dbc", "Build", "CAN signal definitions", "can_dbc/README.md"],
  ["images", "Build", "BMS image storage", "bms_images/README.txt"],
  ["api", "Reference", "REST, MQTT and WebSocket", "docs/api/API_REFERENCE.md"],
  ["contract", "Reference", "Backend API contract", "backend/API_CONTRACT.md"],
  ["acceptance", "Reference", "System acceptance tests", "docs/testing/HARDWARE_TEST_PLAN.md"],
  ["board-tests", "Reference", "Firmware bench tests", "firmware/test/HARDWARE_TEST_PLAN.md"],
  ["release", "Reference", "Release verification", "docs/RELEASE_STATUS.md"],
  ["package", "Reference", "Packaged firmware", "output/firmware/README.md"],
  ["index", "Reference", "Documents and offline editions", "docs/README.md"],
  ["tools", "Reference", "Documentation tools", "docs/tools/README.md"],
  ["implementation", "History", "Implementation report", "IMPLEMENTATION_REPORT.md"],
  ["assessment", "History", "Initial codebase assessment", "docs/architecture/CODEBASE_ASSESSMENT.md"],
  ["requirements", "History", "Original requirements", "MASTER DEVELOPMENT PROMPT.md"],
  ["hvp", "History", "Earlier HVP implementation", "docs/development/CAN_BMS_IMPLEMENTATION.md"],
  ["report", "History", "Project and AI usage", "docs/reports/PROJECT_AND_AI_USAGE.md"],
] as const;
const wiringFiles = ["navsphere-circuit.svg", "navsphere-circuit.png"];
const repo = "https://github.com/Charanmakkar/esp32_telematics-compelete_solution";

function documentLink(ref: string, file: string) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(ref)) return ref;
  const [target, anchor] = ref.split("#");
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file), decodeURI(target)));
  const chapter = documents.find(([, , , source]) => source === resolved);
  if (chapter) return "/guide?chapter=" + chapter[0] + (anchor ? "#" + anchor : "");
  if (resolved === "docs/api/openapi.json") return "/openapi.json";
  if (wiringFiles.some(name => resolved === "docs/firmware/" + name)) return "/guide-assets/" + path.posix.basename(resolved);
  const directory = ref.endsWith("/") || !path.posix.extname(resolved);
  return repo + (directory ? "/tree/" : "/blob/") + "feature/add_CAN/" +
    resolved.split("/").map(encodeURIComponent).join("/") + (anchor ? "#" + anchor : "");
}

function renderChapter(file: string) {
  const md = new MarkdownIt({ html: false, linkify: false });
  const source = fs.readFileSync(path.join(root, file), "utf8");
  const tokens = md.parse(source, {});
  const anchors = new Map<string, number>();
  for (const [index, token] of tokens.entries()) {
    if (token.type === "heading_open") {
      const slug = tokens[index + 1].content.toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, "").trim().replace(/\s+/g, "-");
      const count = anchors.get(slug) ?? 0;
      token.attrSet("id", count ? slug + "-" + count : slug);
      anchors.set(slug, count + 1);
    }
    for (const child of token.children ?? []) {
      if (child.type !== "link_open" && child.type !== "image") continue;
      const attr = child.type === "link_open" ? "href" : "src";
      const ref = child.attrGet(attr);
      if (typeof ref === "string") child.attrSet(attr, documentLink(ref, file));
    }
  }
  return md.renderer.render(tokens, md.options, {});
}

export function projectGuide(): Plugin {
  return {
    name: "project-guide",
    resolveId(id) { if (id === virtualId) return "\0" + id; },
    load(id) {
      if (id !== "\0" + virtualId) return;
      const chapters = documents.map(([slug, group, title, source]) => {
        this.addWatchFile(path.join(root, source));
        return { slug, group, title, html: renderChapter(source) };
      });
      return "export default " + JSON.stringify(chapters);
    },
    configureServer(server) {
      server.middlewares.use("/guide-assets", (req, res, next) => {
        const name = req.url?.slice(1);
        if (!name || !wiringFiles.includes(name)) return next();
        res.setHeader("Content-Type", name.endsWith(".svg") ? "image/svg+xml" : "image/png");
        fs.createReadStream(path.join(root, "docs/firmware", name)).pipe(res);
      });
    },
    generateBundle() {
      for (const name of wiringFiles) this.emitFile({ type: "asset", fileName: "guide-assets/" + name,
        source: fs.readFileSync(path.join(root, "docs/firmware", name)) });
    },
  };
}

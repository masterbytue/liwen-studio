// Assembles the single-file page: node build.mjs
// Inlines the stylesheet and the four scripts into index.html, keeping the vendored
// libraries byte-identical and labelled with their licences.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { sheetDataUrl } from "./sheets.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const packs = path.join(here, "packs")
const read = (file) => fs.readFileSync(path.join(here, file), "utf8")
const library = (file) => fs.readFileSync(file, "utf8").replace(/\n\/\/# sourceMappingURL=.*$/m, "").trimEnd()

const lenisVersion = JSON.parse(fs.readFileSync(path.join(packs, "lenis-1.3.32/package/package.json"), "utf8")).version
const curtainsVersion = JSON.parse(fs.readFileSync(path.join(packs, "curtainsjs-8.1.6/package/package.json"), "utf8")).version

const notice = (text) => text.split("\n").map((line) => "// " + line).join("\n")

let html = read("index.html")
const parts = {
  "/*__STYLE__*/": read("style.css").trimEnd(),
  "/*__LENIS__*/": [
    notice(`Lenis ${lenisVersion} — smooth inertia scroll. MIT License, Copyright (c) 2024 darkroom.engineering\nhttps://github.com/darkroomengineering/lenis`),
    library(path.join(packs, "lenis-1.3.32/package/dist/lenis.min.js")),
  ].join("\n"),
  "/*__CURTAINS__*/": [
    notice(`CurtainsJS ${curtainsVersion} — HTML elements drawn as WebGL planes. MIT License, Copyright (c) 2018 Martin Laxenaire\nhttps://github.com/martinlaxenaire/curtainsjs`),
    library(path.join(packs, "curtainsjs-8.1.6/package/dist/curtains.umd.min.js")),
  ].join("\n"),
  "/*__FLUID__*/": read("fluid.js").trimEnd(),
  "/*__APP__*/": read("app.js").trimEnd(),
  // the three annotated manuscripts, drawn at build time as inline SVG
  __SHEET_polish__: sheetDataUrl("polish"),
  __SHEET_tutor__: sheetDataUrl("tutor"),
  __SHEET_check__: sheetDataUrl("check"),
}
for (const [marker, content] of Object.entries(parts)) {
  if (!html.includes(marker)) throw new Error("marker not found: " + marker)
  html = html.replace(marker, () => content)
}
const out = path.resolve(process.argv[2] || path.join(here, "dist", "index.html"))
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, html, "utf8")
console.log(JSON.stringify({ out, bytes: Buffer.byteLength(html), lines: html.split("\n").length }))

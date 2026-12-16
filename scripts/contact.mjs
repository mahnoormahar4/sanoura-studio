import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("sanoura-images");
const ok = [".jpg", ".jpeg", ".png", ".webp"];
const files = fs.readdirSync(DIR).filter((f) => ok.includes(path.extname(f).toLowerCase()));

const cards = files
  .map((f) => {
    const kb = Math.round(fs.statSync(path.join(DIR, f)).size / 1024);
    return `<div style="border:1px solid #ccc;border-radius:10px;padding:8px;text-align:center">
      <img src="${f}" style="width:100%;height:240px;object-fit:contain;background:#f3f3f3">
      <div style="font:bold 22px sans-serif;margin-top:6px">${f}</div>
      <div style="font:12px sans-serif;color:${kb > 5120 ? "red" : "#666"}">${kb} KB</div></div>`;
  })
  .join("");

fs.writeFileSync(
  path.join(DIR, "contact.html"),
  `<body style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px">${cards}</body>`
);
console.log(files.length + " photos. Open sanoura-images/contact.html");
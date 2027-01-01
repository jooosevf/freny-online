// Points the cover's two download buttons (index.html in English, pt.html in Portuguese) at new files: node tools/instalador.mjs <0.2.0> <Instalar-The-Rise-of-Freny.exe> <Instalar-The-Rise-of-Freny.dmg>
// The files are not kept in this repository: they go to its Releases on GitHub, which have no traffic limit.
// Writes version, size and sha256 in both pages and prints the command that uploads them. Upload first, then publish the pages.
// A file that is on another computer: give its size and sha256 in place of the path, as 21623430:da2d1371...
import fs from "node:fs";
import crypto from "node:crypto";

const REPO = "jooosevf/freny-online", [version, exe, dmg] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || "") || !exe || !dmg) { console.log("node tools/instalador.mjs <0.2.0> <instalador.exe> <instalador.dmg>"); process.exit(2); }
const tag = "instalador-" + version;
function file(what, end) {
  const name = "Instalar-The-Rise-of-Freny" + end, told = /^(\d+):([0-9a-f]{64})$/.exec(what); if (told) return { bytes: +told[1], sha: told[2], name };
  const data = fs.readFileSync(what);
  // a Windows program starts with MZ; a .dmg ends with a block of 512 bytes that starts with koly
  if (end === ".exe" ? data.toString("latin1", 0, 2) !== "MZ" : data.toString("latin1", data.length - 512, data.length - 508) !== "koly") throw new Error(what + " is not a " + end);
  return { bytes: data.length, sha: crypto.createHash("sha256").update(data).digest("hex"), name };
}
const files = [["windows", "Windows", file(exe, ".exe")], ["mac", "Mac", file(dmg, ".dmg")]];
for (const [page, get, ver, point] of [["index.html", "Download for", "Version", "."], ["pt.html", "Baixar para", "Versão", ","]]) {
  const at = new URL("../" + page, import.meta.url); let html = fs.readFileSync(at, "utf8");
  const between = (mark, text) => {
    const part = new RegExp(`(<!-- ${mark}:inicio[^>]*-->)[\\s\\S]*?(\\s*<!-- ${mark}:fim -->)`);
    if (!part.test(html)) throw new Error("the marks of " + mark + " are not in " + page);
    html = html.replace(part, (all, a, b) => a + text + b);
  };
  const mb = n => (n / 1e6).toFixed(n < 1e8 ? 1 : 0).replace(".0", "").replace(".", point);
  for (const [mark, system, f] of files) between(mark, `
        <a class="pedra" href="https://github.com/${REPO}/releases/download/${tag}/${f.name}">${get} ${system}</a>
        <p class="dados">${ver} ${version}, ${mb(f.bytes)} MB</p>`);
  between("somas", files.map(([, system, f]) => `
      <p>${system} <code>${f.sha}</code></p>`).join(""));
  fs.writeFileSync(at, html);
}
for (const [, , f] of files) console.log(f.name, f.bytes, "bytes", f.sha);
console.log(`Now upload both:
gh release create ${tag} "${exe}" "${dmg}" --repo ${REPO} --title "The Rise of Freny ${version}" --notes "Installers for Windows 10 (1809) or later, 64-bit, and for Macs with an Apple chip, macOS 13 or later."`);

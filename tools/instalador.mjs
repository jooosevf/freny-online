// Points the cover's download buttons (index.html in English, pt.html in Portuguese) at a new file: node tools/instalador.mjs <0.2.0> <Instalar-The-Rise-of-Freny.exe>
// The file is not kept in this repository: it goes to its Releases on GitHub, which have no traffic limit.
// Writes version, size and sha256 in both pages and prints the command that uploads it. Upload first, then publish the pages.
// A file that is on another computer: give its size and sha256 in place of the path, as 21623430:da2d1371...
import fs from "node:fs";
import crypto from "node:crypto";

const REPO = "jooosevf/freny-online", [version, exe] = process.argv.slice(2), NAME = "Instalar-The-Rise-of-Freny.exe";
if (!/^\d+\.\d+\.\d+$/.test(version || "") || !exe) { console.log("node tools/instalador.mjs <0.2.0> <instalador.exe>"); process.exit(2); }
const tag = "instalador-" + version, told = /^(\d+):([0-9a-f]{64})$/.exec(exe);
let bytes, sha;
if (told) { bytes = +told[1]; sha = told[2]; } else {
  const data = fs.readFileSync(exe);
  if (data.toString("latin1", 0, 2) !== "MZ") throw new Error(exe + " is not a .exe"); // a Windows program starts with MZ
  bytes = data.length; sha = crypto.createHash("sha256").update(data).digest("hex");
}
for (const [file, get, ver, point] of [["index.html", "Download for Windows", "Version", "."], ["pt.html", "Baixar para Windows", "Versão", ","]]) {
  const page = new URL("../" + file, import.meta.url); let html = fs.readFileSync(page, "utf8");
  const between = (mark, text) => {
    const part = new RegExp(`(<!-- ${mark}:inicio[^>]*-->)[\\s\\S]*?(\\s*<!-- ${mark}:fim -->)`);
    if (!part.test(html)) throw new Error("the marks of " + mark + " are not in " + file);
    html = html.replace(part, (all, a, b) => a + text + b);
  };
  between("windows", `
        <a class="pedra" href="https://github.com/${REPO}/releases/download/${tag}/${NAME}">${get}</a>
        <p class="dados">${ver} ${version}, ${(bytes / 1e6).toFixed(1).replace(".0", "").replace(".", point)} MB</p>`);
  between("somas", `
      <p>Windows <code>${sha}</code></p>`);
  fs.writeFileSync(page, html);
}
console.log(NAME, bytes, "bytes", sha);
console.log(`Now upload it:
gh release create ${tag} "${exe}" --repo ${REPO} --title "The Rise of Freny ${version}" --notes "Installer for Windows 10 (1809) or later, 64-bit."`);

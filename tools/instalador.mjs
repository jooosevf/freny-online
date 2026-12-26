// Points the cover's download button at a new installer: node tools/instalador.mjs <Instalar-The-Rise-of-Freny.exe> <0.1.0>
// The .exe is not kept in this repository: it goes to this repository's Releases on GitHub, which have no traffic limit.
// This writes its version, size and sha256 in index.html and prints the command that uploads it. Upload first, then publish the page.
import fs from "node:fs";
import crypto from "node:crypto";

const REPO = "jooosevf/freny-online", NAME = "Instalar-The-Rise-of-Freny.exe";
const [exe, version] = process.argv.slice(2), page = new URL("../index.html", import.meta.url);
if (!exe || !/^\d+\.\d+\.\d+$/.test(version || "")) { console.log("node tools/instalador.mjs <instalador.exe> <0.1.0>"); process.exit(2); }
const data = fs.readFileSync(exe);
if (data.toString("latin1", 0, 2) !== "MZ") throw new Error(exe + " is not a Windows program");
const sha = crypto.createHash("sha256").update(data).digest("hex");
const size = (data.length / 1e6).toFixed(1).replace(".", ",").replace(",0", "");
const tag = "instalador-" + version, html = fs.readFileSync(page, "utf8");
const part = /(<!-- instalador:inicio[^>]*-->)[\s\S]*?(\s*<!-- instalador:fim -->)/;
if (!part.test(html)) throw new Error("the marks of the button are not in index.html");
fs.writeFileSync(page, html.replace(part, `$1
    <a class="pedra acesa grande" id="botao" href="https://github.com/${REPO}/releases/download/${tag}/${NAME}">Baixar para Windows</a>
    <p class="dados">Versão ${version}, ${size} MB</p>
    <details><summary>Conferir o arquivo (SHA-256)</summary><code>${sha}</code></details>$2`));
console.log(`index.html ok: ${version}, ${data.length} bytes, sha256 ${sha}
Now upload it (the file must be named ${NAME}):
gh release create ${tag} "${exe}" --repo ${REPO} --title "The Rise of Freny ${version}" --notes "Instalador para Windows."`);

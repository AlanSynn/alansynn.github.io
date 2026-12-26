// The cam the visitor cut, with an arm and two straps, at full size on one page.
// 186 x 160 mm of parts fits both A4 and US Letter with room for a printer's margins.

import { paperArm } from './parts';

const safe = (s: string) =>
  s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
const strap = (x: number, y: number, name: string) =>
  `<rect x="${x}" y="${y}" width="46" height="10" class="cut"/><text x="${x + 23}" y="${y + 6.4}" class="mid">${safe(name)}</text>`;

export function cutfile(outline: string, say: Record<string, string>) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="186mm" height="160mm" viewBox="0 0 186 160">
<style>.cut{fill:none;stroke:#000;stroke-width:.35;stroke-linejoin:round}.fold{fill:none;stroke:#000;stroke-width:.25;stroke-dasharray:2 1.4}text{font:4.2px Georgia,serif}.mid{text-anchor:middle}</style>
<g transform="translate(50 52)"><path d="${outline}" class="cut"/><circle r="2" class="cut"/><path d="M-5 0H5M0-5V5" class="fold"/>
<circle cx="13" r="1.6" class="cut"/><path d="M-9-9A12.7 12.7 0 0 1 9-9M5.6-9.6L9-9L8.6-12.4" class="fold" style="stroke-dasharray:none"/>
<text y="8.5" class="mid">${safe(say.sheetCam)}</text><text y="13.5" class="mid">${safe(say.sheetTurn)}</text></g>
<g transform="translate(142 92)"><path d="${paperArm.d}" transform="${paperArm.transform}" class="cut" style="stroke-width:1"/><circle r="2" class="cut"/><path d="M-6-13H6" class="fold"/>
<text y="-22" class="mid">${safe(say.sheetArm)}</text></g>
${strap(4, 112, say.sheetStrap)}${strap(56, 112, say.sheetStrap)}
<path d="M4 136H54M4 133V139M14 134.6V137.4M24 134.6V137.4M34 134.6V137.4M44 134.6V137.4M54 133V139" class="cut"/><text x="4" y="147">${safe(say.sheetCheck)}</text>
</svg>`;
}

export function sheet(outline: string, say: Record<string, string>) {
  const steps = [1, 2, 3, 4].map((n) => `<li>${safe(say['sheet' + n])}</li>`).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${safe(say.sheetTitle)}</title>
<style>@page{margin:10mm}body{margin:0;font:12pt/1.4 Georgia,serif;color:#000;background:#fff}main{width:186mm;margin:auto}h1{font-size:22pt;font-weight:500;margin:0 0 5mm}svg{display:block}ol{columns:2;column-gap:10mm;padding-left:5mm;margin:2mm 0 4mm}li{break-inside:avoid;margin-bottom:2mm}p{margin:0;font-size:10pt}@media screen{main{padding:12mm 0}}</style>
<main><h1>${safe(say.sheetTitle)}</h1><p>${safe(say.need)}</p>${cutfile(outline, say)}<ol>${steps}</ol><p>${safe(say.sheetFrom)}</p></main>
<script>addEventListener('load',()=>setTimeout(print,150))</script></html>`;
}

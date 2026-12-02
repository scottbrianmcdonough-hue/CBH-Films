const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat } = require("docx");
const lines = fs.readFileSync(process.argv[2] || "hotel-faqs-v2.md", "utf8").split("\n");
const FONT = "Arial";
const kids = [];
let inFlags = false;
let i = 0;
const para = (text, opts = {}) => new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 120 }, ...opts, children: [new TextRun({ text, ...(opts.run || {}) })] });
while (i < lines.length) {
  const l = lines[i];
  if (l.trim() === "" || l.trim() === "---") { i++; continue; }
  if (l.startsWith("# ")) { kids.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.LEFT, children: [new TextRun(l.slice(2))] })); i++; continue; }
  if (l.startsWith("## ")) { const t = l.slice(3); inFlags = t === "Flags"; kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.LEFT, children: [new TextRun(t)] })); i++; continue; }
  const bold = l.match(/^\*\*(.+)\*\*$/);
  if (inFlags) {
    if (bold) { kids.push(new Paragraph({ alignment: AlignmentType.LEFT, keepNext: true, spacing: { before: 200, after: 80 }, children: [new TextRun({ text: bold[1], bold: true })] })); i++; continue; }
    if (l.startsWith("- ")) { kids.push(new Paragraph({ alignment: AlignmentType.LEFT, numbering: { reference: "bullets", level: 0 }, spacing: { after: 60 }, children: [new TextRun(l.slice(2))] })); i++; continue; }
  }
  if (bold) {
    // a question, then its answer paragraphs (each blank line a new paragraph) until the next question or heading
    kids.push(new Paragraph({ alignment: AlignmentType.LEFT, keepNext: true, spacing: { before: 280, after: 80 }, children: [new TextRun({ text: bold[1], bold: true })] }));
    i++;
    while (i < lines.length) {
      const a = lines[i];
      if (a.trim() === "") { i++; continue; }
      if (a.startsWith("#") || a.trim() === "---" || /^\*\*.+\*\*$/.test(a)) break;
      kids.push(para(a)); i++;
    }
    continue;
  }
  kids.push(para(l)); i++; // the intro note
}
const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 40, bold: true }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 30, bold: true }, paragraph: { spacing: { before: 480, after: 120 }, keepNext: true, outlineLevel: 0 } },
    ],
  },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, children: kids }],
});
Packer.toBuffer(doc).then((b) => fs.writeFileSync(process.argv[3] || "Hotel FAQs v2, 2 Dec.docx", b));

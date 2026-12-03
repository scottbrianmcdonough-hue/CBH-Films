// Builds a Word doc from a blog drafts file: "# " title, "## " a post (new page), "### " a subhead,
// "- " bullets, "**Label:** text" a bold label, "**Question?**" a bold line, anything else a paragraph.
const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat } = require("docx");
const [src = "drafts-set-1.md", out = "CBH blog drafts 2027, set 1.docx"] = process.argv.slice(2);
const FONT = "Arial";
const kids = [];
let first = true;
for (const l of fs.readFileSync(src, "utf8").split("\n")) {
  if (!l.trim()) continue;
  if (l.startsWith("# ")) { kids.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(l.slice(2))] })); continue; }
  if (l.startsWith("## ")) { kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: !first, children: [new TextRun(l.slice(3))] })); first = false; continue; }
  if (l.startsWith("### ")) { kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(l.slice(4))] })); continue; }
  if (l.startsWith("- ")) { kids.push(new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 60 }, children: [new TextRun(l.slice(2))] })); continue; }
  const lab = l.match(/^\*\*(.+?:)\*\*\s*(.*)$/);
  if (lab) { kids.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: lab[1] + " ", bold: true }), new TextRun(lab[2])] })); continue; }
  const b = l.match(/^\*\*(.+)\*\*$/);
  if (b) { kids.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 60 }, children: [new TextRun({ text: b[1], bold: true })] })); continue; }
  kids.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun(l)] }));
}
const doc = new Document({
  styles: {
    default: {
      document: { run: { font: FONT, size: 22 } },
      title: { run: { font: FONT, size: 40, bold: true, color: "000000" }, paragraph: { spacing: { after: 240 } } },
      heading1: { run: { font: FONT, size: 32, bold: true, color: "000000" }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true } },
      heading2: { run: { font: FONT, size: 26, bold: true, color: "000000" }, paragraph: { spacing: { before: 280, after: 100 }, keepNext: true } },
    },
  },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, children: kids }],
});
Packer.toBuffer(doc).then((b) => fs.writeFileSync(out, b));

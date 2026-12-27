import { buildResume, SITE } from "./resumeDocument";

// One column of real text in a font every reader knows, with the usual section names. Programs that read
// resumes follow it from top to bottom.
const SIDE = 48;
const TOP = 46;
const BOTTOM = 40;
const INK = [24, 26, 32];
const QUIET = [78, 82, 92];
const LINK = [36, 64, 142];
const LEADING = 1.3;

export function drawResume(doc, resume) {
  const width = doc.internal.pageSize.getWidth() - SIDE * 2;
  const end = doc.internal.pageSize.getHeight() - BOTTOM;
  let y = TOP;

  const room = (height) => {
    if (y + height <= end) return;
    doc.addPage();
    y = TOP;
  };
  const style = (size, { bold = false, color = INK } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };
  const write = (text, size, { indent = 0, ...look } = {}) => {
    style(size, look);
    doc.splitTextToSize(text, width - indent).forEach((line) => {
      room(size * LEADING);
      y += size;
      doc.text(line, SIDE + indent, y);
      y += size * (LEADING - 1);
    });
  };
  // Short pieces on one line, each with its own link. A piece that does not fit starts a new line.
  const row = (pieces, size, look) => {
    style(size, look);
    const gap = doc.getTextWidth("  |  ");
    let x = 0;
    room(size * LEADING);
    y += size;
    pieces.forEach(({ text, url }, index) => {
      const wide = doc.getTextWidth(text);
      if (index && x + gap + wide > width) {
        x = 0;
        y += size * LEADING;
      } else if (index) {
        doc.text("  |  ", SIDE + x, y);
        x += gap;
      }
      doc.text(text, SIDE + x, y);
      if (url) doc.link(SIDE + x, y - size, wide, size * LEADING, { url });
      x += wide;
    });
    y += size * (LEADING - 1);
  };
  // A bold name and what belongs to it, as one paragraph.
  const labelled = ({ label, text }, size) => {
    const head = `${label}: `;
    style(size, { bold: true });
    const indent = doc.getTextWidth(head);
    room(size * LEADING);
    y += size;
    doc.text(head, SIDE, y);
    style(size);
    const [first] = doc.splitTextToSize(text, width - indent);
    doc.text(first, SIDE + indent, y);
    y += size * (LEADING - 1);
    const rest = text.slice(first.length).trim();
    if (rest) write(rest, size);
  };

  doc.setProperties({ title: `${resume.name} - Resume`, subject: resume.title, author: resume.name, creator: SITE });
  write(resume.name, 20, { bold: true });
  write(resume.title, 11.5, { color: QUIET });
  y += 3;
  row(resume.contact, 9.5, { color: LINK });

  // How much of the page an entry takes, so that it is not split over two pages.
  const tall = ({ title, note, points = [], links }) => [[title, 10.5, 0, true], [note, 9.5, 0], ...points.map((point) => [point, 10, 12])]
    .reduce((sum, [text, size, indent, bold]) => {
      style(size, { bold });
      return sum + size * LEADING * doc.splitTextToSize(text || "", width - indent).length;
    }, links ? 9.5 * LEADING * 2 : 0);

  resume.sections.forEach(({ title, text, lines = [], entries = [] }) => {
    // A heading is never the last thing on a page.
    room(28 + (entries.length ? tall(entries[0]) : 30));
    y += 9;
    write(title.toUpperCase(), 11, { bold: true });
    doc.setDrawColor(176, 180, 190);
    doc.setLineWidth(0.6);
    doc.line(SIDE, y + 1, SIDE + width, y + 1);
    y += 5;
    if (text) write(text, 10);
    lines.forEach((line) => labelled(line, 10));
    entries.forEach((entry, index) => {
      if (index) y += 4;
      room(tall(entry));
      write(entry.title, 10.5, { bold: true });
      write(entry.note, 9.5, { color: QUIET });
      (entry.points || []).forEach((point) => {
        style(10);
        room(10 * LEADING * doc.splitTextToSize(point, width - 12).length);
        doc.text("-", SIDE + 2, y + 10);
        write(point, 10, { indent: 12 });
      });
      if (entry.links) row(entry.links, 9.5, { color: LINK });
    });
  });
  return doc;
}

export async function downloadResumePdf(choice, library = null) {
  const { jsPDF } = library || await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4", compress: true });
  drawResume(doc, buildResume(choice));
  doc.save("Guravaiah-Kukka-Resume.pdf");
}

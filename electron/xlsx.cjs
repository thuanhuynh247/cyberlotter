// Ghi một bảng ra tệp .xlsx tối giản, không cần thư viện: gói zip không nén gồm vài tệp XML.
const { crc32 } = require('node:zlib');
const thoat = (s) => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cot = (i) => String.fromCharCode(65 + i);
function goiZip(tep) {
  const than = [], muc = []; let vt = 0;
  for (const [ten, chu] of tep) {
    const t = Buffer.from(ten), d = Buffer.from(chu), c = crc32(d), h = Buffer.alloc(30), m = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(c, 14); h.writeUInt32LE(d.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(t.length, 26);
    m.writeUInt32LE(0x02014b50, 0); m.writeUInt16LE(20, 4); m.writeUInt16LE(20, 6); m.writeUInt16LE(0x800, 8); m.writeUInt16LE(0x21, 14); m.writeUInt32LE(c, 16); m.writeUInt32LE(d.length, 20); m.writeUInt32LE(d.length, 24); m.writeUInt16LE(t.length, 28); m.writeUInt32LE(vt, 42);
    than.push(h, t, d); muc.push(m, t); vt += 30 + t.length + d.length;
  }
  const dai = muc.reduce((n, b) => n + b.length, 0), cuoi = Buffer.alloc(22);
  cuoi.writeUInt32LE(0x06054b50, 0); cuoi.writeUInt16LE(tep.length, 8); cuoi.writeUInt16LE(tep.length, 10); cuoi.writeUInt32LE(dai, 12); cuoi.writeUInt32LE(vt, 16);
  return Buffer.concat([...than, ...muc, cuoi]);
}
/** bang: mảng các hàng, hàng đầu là tiêu đề. Số để dạng số, còn lại là chữ nên số thẻ 0012 không mất số 0. */
exports.taoXlsx = (bang) => {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', n = Math.max(...bang.map((h) => h.length));
  const rong = Array.from({ length: n }, (_, i) => Math.min(48, Math.max(8, ...bang.map((h) => String(h[i] ?? '').length + 2))));
  const o = (v, i, h) => (v === '' || v === null || v === undefined ? '' : typeof v === 'number' ? `<c r="${cot(i)}${h + 1}"><v>${v}</v></c>` : `<c r="${cot(i)}${h + 1}" t="inlineStr"${h ? '' : ' s="1"'}><is><t xml:space="preserve">${thoat(v)}</t></is></c>`);
  return goiZip([
    ['[Content_Types].xml', `${X}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets><sheet name="Danh sách trúng" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${X}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ['xl/worksheets/sheet1.xml', `${X}<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${rong.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${bang.map((h, i) => `<row r="${i + 1}">${h.map((v, j) => o(v, j, i)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${cot(n - 1)}${bang.length}"/></worksheet>`],
  ]);
};

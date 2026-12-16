# -*- coding: utf-8 -*-
import re, os, html
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from PIL import Image as PILImage

ROOT = '/workspace'
MD = os.path.join(ROOT, '开发文档_箱中有宝.md')
DOCX_OUT = os.path.join(ROOT, '开发文档_箱中有宝_格式版.docx')
PDF_OUT = os.path.join(ROOT, '开发文档_箱中有宝_格式版.pdf')

text = open(MD, encoding='utf-8').read()
lines = text.split('\n')

# ---------------------------------------------------------------- helpers docx
def set_cn_font(run, name='宋体', size=12, bold=False, color=None):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    if color:
        run.font.color.rgb = RGBColor(*color)
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = OxmlElement('w:rFonts'); rPr.append(rFonts)
    rFonts.set(qn('w:eastAsia'), name)
    rFonts.set(qn('w:ascii'), name)
    rFonts.set(qn('w:hAnsi'), name)

def para_fmt(p, indent=True, before=0, after=0, line=1.5, align=None):
    pf = p.paragraph_format
    pf.line_spacing = line
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    if indent:
        pf.first_line_indent = Pt(24)  # 小四 12pt × 2 字符
    if align is not None:
        p.alignment = align

def cell_border(cell, edge, sz):
    """三线表：只在指定边加黑色实线，sz 为 1/8 磅"""
    tcPr = cell._tc.get_or_add_tcPr()
    tcB = tcPr.find(qn('w:tcBorders'))
    if tcB is None:
        tcB = OxmlElement('w:tcBorders')
        tcPr.append(tcB)
    el = OxmlElement('w:' + edge)
    el.set(qn('w:val'), 'single'); el.set(qn('w:sz'), str(sz))
    el.set(qn('w:space'), '0'); el.set(qn('w:color'), '000000')
    tcB.append(el)

def table_full_width(t):
    tblPr = t._tbl.tblPr
    tblW = tblPr.find(qn('w:tblW'))
    if tblW is None:
        tblW = OxmlElement('w:tblW')
        jc = tblPr.find(qn('w:jc'))
        if jc is not None:
            jc.addprevious(tblW)
        else:
            tblPr.append(tblW)
    tblW.set(qn('w:w'), '5000'); tblW.set(qn('w:type'), 'pct')

def add_page_number(section):
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    for t, v in [('begin', None), ('instrText', 'PAGE'), ('end', None)]:
        el = OxmlElement('w:fldChar') if t in ('begin', 'end') else OxmlElement('w:instrText')
        if t == 'instrText':
            el.set(qn('xml:space'), 'preserve'); el.text = v
        else:
            el.set(qn('w:fldCharType'), t)
        run._r.append(el)
    set_cn_font(run, '宋体', 9)

def add_toc_field(doc):
    p = doc.add_paragraph()
    para_fmt(p, indent=False)
    run = p.add_run()
    fld = OxmlElement('w:fldChar'); fld.set(qn('w:fldCharType'), 'begin'); run._r.append(fld)
    run2 = p.add_run()
    it = OxmlElement('w:instrText'); it.set(qn('xml:space'), 'preserve'); it.text = 'TOC \\o "1-3" \\h \\z \\u'; run2._r.append(it)
    run3 = p.add_run()
    fld2 = OxmlElement('w:fldChar'); fld2.set(qn('w:fldCharType'), 'separate'); run3._r.append(fld2)
    run4 = p.add_run('（打开文档后在此处右键“更新域”生成目录）')
    set_cn_font(run4, '宋体', 10.5)
    run5 = p.add_run()
    fld3 = OxmlElement('w:fldChar'); fld3.set(qn('w:fldCharType'), 'end'); run5._r.append(fld3)

def set_repeat_header(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement('w:tblHeader'); el.set(qn('w:val'), 'true')
    trPr.append(el)

def add_inline_runs(p, s, base_font='宋体', base_size=12, base_bold=False):
    # 支持 **bold** 与 `code`
    tokens = re.split(r'(\*\*[^*]+\*\*|`[^`]+`)', s)
    for t in tokens:
        if not t: continue
        if t.startswith('**') and t.endswith('**'):
            r = p.add_run(t[2:-2]); set_cn_font(r, base_font, base_size, True)
        elif t.startswith('`') and t.endswith('`'):
            r = p.add_run(t[1:-1]); set_cn_font(r, 'Consolas', base_size - 1, base_bold)
        else:
            r = p.add_run(t); set_cn_font(r, base_font, base_size, base_bold)

# ---------------------------------------------------------------- build docx
doc = Document()
sec = doc.sections[0]
sec.page_width = Cm(21.0); sec.page_height = Cm(29.7)
sec.left_margin = Cm(2.6); sec.right_margin = Cm(2.6)
sec.top_margin = Cm(2.5); sec.bottom_margin = Cm(2.5)
add_page_number(sec)

# Normal style
st = doc.styles['Normal']
st.font.name = '宋体'; st.font.size = Pt(12)
st.element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')

# ---- cover
for _ in range(4): doc.add_paragraph()
p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('移动应用开发课程设计报告'); set_cn_font(r, '黑体', 20, True)
p2 = doc.add_paragraph(); p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p2.add_run('箱中有宝——微信小游戏模拟经营'); set_cn_font(r, '黑体', 26, True)
p3 = doc.add_paragraph(); p3.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p3.add_run('开发文档'); set_cn_font(r, '黑体', 22, True)
for _ in range(6): doc.add_paragraph()
for line in ['课程名称：移动项目开发（2026—2027）', '班　级：____________', '学　号：____________', '姓　名：____________', '日　期：2026 年 12 月']:
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(line); set_cn_font(r, '宋体', 14)
doc.add_page_break()
# ---- toc
p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('目　录'); set_cn_font(r, '黑体', 16, True)
add_toc_field(doc)
doc.add_page_break()

# ---- parse body
i = 0
# skip h1 title line
while i < len(lines) and not lines[i].startswith('## '):
    i += 1

in_code = False
code_buf = []
table_buf = []
list_buf = []

def flush_table():
    global table_buf
    if not table_buf: return
    rows = [ [c.strip() for c in re.split(r'(?<!\\)\|', l.strip().strip('|'))] for l in table_buf if not re.match(r'^\|?\s*[-: ]+\|', l.strip()) ]
    if rows:
        ncol = max(len(r) for r in rows)
        t = doc.add_table(rows=len(rows), cols=ncol)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        table_full_width(t)
        for ri, row in enumerate(rows):
            tr = t.rows[ri]
            if ri == 0: set_repeat_header(tr)
            for ci in range(ncol):
                cell = tr.cells[ci]
                txt = row[ci] if ci < len(row) else ''
                txt = txt.replace('\\|', '|')
                cp = cell.paragraphs[0]
                cp.alignment = WD_ALIGN_PARAGRAPH.CENTER   # 表格内容居中
                cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
                cp.paragraph_format.line_spacing = 1.15
                cp.paragraph_format.space_before = Pt(2)
                cp.paragraph_format.space_after = Pt(2)
                add_inline_runs(cp, txt, '宋体', 10, ri == 0)
                if ri == 0:
                    cell_border(cell, 'top', 12)
                    cell_border(cell, 'bottom', 6)
                if ri == len(rows) - 1 and ri > 0:
                    cell_border(cell, 'bottom', 12)
        doc.add_paragraph()
    table_buf = []

def flush_list():
    global list_buf
    for item in list_buf:
        p = doc.add_paragraph()
        para_fmt(p, indent=False)
        p.paragraph_format.left_indent = Pt(24)
        p.paragraph_format.first_line_indent = Pt(-12)
        add_inline_runs(p, item)
    list_buf = []

while i < len(lines):
    ln = lines[i]
    if ln.startswith('```'):
        if in_code:
            p = doc.add_paragraph()
            para_fmt(p, indent=False, line=1.0, before=2, after=4)
            p.paragraph_format.left_indent = Pt(12)
            r = p.add_run('\n'.join(code_buf)); set_cn_font(r, 'Consolas', 9)
            code_buf = []; in_code = False
        else:
            flush_table(); flush_list()
            in_code = True
        i += 1; continue
    if in_code:
        code_buf.append(ln); i += 1; continue
    if ln.strip().startswith('|') and ln.strip().endswith('|'):
        flush_list(); table_buf.append(ln.strip()); i += 1; continue
    else:
        flush_table()
    if re.match(r'^\s*[-*]\s+', ln):
        list_buf.append(re.sub(r'^\s*[-*]\s+', '· ', ln)); i += 1; continue
    elif re.match(r'^\s*\d+\.\s+', ln):
        list_buf.append(ln.strip()); i += 1; continue
    else:
        flush_list()
    if ln.strip() == '---':
        i += 1; continue
    m = re.match(r'^(#{2,4})\s+(.*)$', ln)
    if m:
        level = len(m.group(1)); title = m.group(2).strip()
        p = doc.add_paragraph()
        if level == 2:
            p.paragraph_format.page_break_before = True if title.startswith(('一、','二、','三、','四、','五、','六、','七、','八、','九、','十、')) else False
            para_fmt(p, indent=False, before=10, after=6)
            r = p.add_run(title); set_cn_font(r, '黑体', 16, True)
        elif level == 3:
            para_fmt(p, indent=False, before=8, after=4)
            r = p.add_run(title); set_cn_font(r, '黑体', 14, True)
        else:
            para_fmt(p, indent=False, before=6, after=3)
            r = p.add_run(title); set_cn_font(r, '黑体', 12, True)
        i += 1; continue
    if ln.startswith('![') and '](' in ln:
        alt = ln[ln.find('![')+2:ln.find('](')]
        src = ln[ln.find('](')+2:ln.find(')')]
        img_path = os.path.join(ROOT, src)
        if os.path.exists(img_path):
            try:
                with PILImage.open(img_path) as im:
                    w, h = im.size
                maxw = Cm(13.5)
                maxh = Cm(16.8)
                w_cm = maxw.cm; h_cm = w_cm * h / w
                if h_cm > maxh.cm:
                    h_cm = maxh.cm; w_cm = h_cm * w / h
                p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                para_fmt(p, indent=False, before=4, after=2)
                p.paragraph_format.keep_with_next = True
                p.add_run().add_picture(img_path, width=Emu(int(w_cm)))
            except Exception as e:
                print('img err', src, e)
        i += 1; continue
    if ln.startswith('图 ') or ln.startswith('表 '):
        p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        para_fmt(p, indent=False, before=4 if ln.startswith('表 ') else 0, after=4)
        r = p.add_run(ln.strip()); set_cn_font(r, '黑体' if ln.startswith('表 ') else '宋体', 10.5 if ln.startswith('表 ') else 10)
        i += 1; continue
    if ln.strip() == '':
        i += 1; continue
    # normal paragraph / caption / bold line
    p = doc.add_paragraph()
    para_fmt(p, indent=not ln.strip().startswith('**关键词**'))
    add_inline_runs(p, ln.strip())
    i += 1

flush_table(); flush_list()
doc.save(DOCX_OUT)
print('docx saved', DOCX_OUT, os.path.getsize(DOCX_OUT))

# ---------------------------------------------------------------- build HTML -> PDF
import markdown
body_md = '\n'.join(lines)
# split off h1 title for HTML cover handled separately
md_html = markdown.markdown(body_md, extensions=['tables', 'fenced_code', 'sane_lists'])

# add ids to h2/h3 for TOC and build TOC list
toc_items = []
def repl_heading(m):
    lvl = int(m.group(1)); attrs = m.group(2) or ''; inner = m.group(3)
    txt = re.sub(r'<[^>]+>', '', inner)
    hid = 'h_%d' % (len(toc_items) + 1)
    if lvl in (2, 3):
        toc_items.append((lvl, txt, hid))
    return '<h%d id="%s"%s>%s</h%d>' % (lvl, hid, attrs, inner, lvl)
md_html = re.sub(r'<h([1-4])([^>]*)>(.*?)</h\1>', repl_heading, md_html, flags=re.S)

# wrap img paragraph + caption paragraph into figure
md_html = re.sub(r'<p>(<img[^>]+>)</p>\s*<p>(图 \d+[^<]*)</p>', r'<figure>\1<figcaption>\2</figcaption></figure>', md_html)
# 表题居中加粗
md_html = re.sub(r'<p>(表 \d+[^<]*)</p>', r'<p class="tabcap">\1</p>', md_html)
# remove leading h1 from html (cover instead)
md_html = re.sub(r'^<h1[^>]*>.*?</h1>', '', md_html, count=1, flags=re.S)

toc_html = '<div class="toc-page"><h1 class="toc-title">目　录</h1><ul class="toc">'
for lvl, txt, hid in toc_items:
    toc_html += '<li class="toc-l%d"><a href="#%s">%s</a></li>' % (lvl, hid, html.escape(txt))
toc_html += '</ul></div>'

cover_html = '''
<div class="cover">
  <div class="cover-course">移动应用开发课程设计报告</div>
  <div class="cover-title">箱中有宝</div>
  <div class="cover-sub">微信小游戏模拟经营</div>
  <div class="cover-doc">开发文档</div>
  <div class="cover-info">
    <p>课程名称：移动项目开发（2026—2027）</p>
    <p>班　级：____________</p>
    <p>学　号：____________</p>
    <p>姓　名：____________</p>
    <p>日　期：2026 年 12 月</p>
  </div>
</div>
'''

css = '''
@page {
  size: A4; margin: 2.5cm 2.6cm 2.3cm 2.6cm;
  @bottom-center { content: counter(page); font-family: "Noto Serif CJK SC"; font-size: 9pt; color: #555; }
}
@page :first { @bottom-center { content: none; } }
html { font-family: "Noto Serif CJK SC", serif; font-size: 12pt; color: #111; }
body { margin: 0; }
.cover { page-break-after: always; text-align: center; padding-top: 4.2cm; }
.cover-course { font-family: "Noto Sans CJK SC"; font-size: 18pt; font-weight: 700; margin-bottom: 1.2cm; }
.cover-title { font-family: "Noto Sans CJK SC"; font-size: 34pt; font-weight: 700; letter-spacing: 4px; }
.cover-sub { font-family: "Noto Sans CJK SC"; font-size: 17pt; margin-top: 10pt; }
.cover-doc { font-family: "Noto Sans CJK SC"; font-size: 26pt; font-weight: 700; margin-top: 26pt; }
.cover-info { margin-top: 3.2cm; font-size: 14pt; line-height: 2.1; }
.cover-info p { margin: 0; }
.toc-page { page-break-after: always; }
.toc-title { text-align: center; font-family: "Noto Sans CJK SC"; font-size: 18pt; margin: 0 0 18pt 0; }
ul.toc { list-style: none; padding: 0; margin: 0; }
ul.toc li { margin: 0; line-height: 1.9; font-size: 11pt; }
ul.toc li.toc-l2 { font-weight: 700; margin-top: 4pt; }
ul.toc li.toc-l3 { padding-left: 2em; font-weight: 400; font-size: 10.5pt; }
ul.toc a { color: #111; text-decoration: none; }
ul.toc a::after { content: leader('.') target-counter(attr(href), page); }
h1 { font-family: "Noto Sans CJK SC"; font-size: 18pt; text-align: center; margin: 0 0 16pt 0; }
h2 { font-family: "Noto Sans CJK SC"; font-size: 16pt; margin: 16pt 0 8pt 0; page-break-before: always; }
h2:first-of-type { page-break-before: avoid; }
h3 { font-family: "Noto Sans CJK SC"; font-size: 14pt; margin: 12pt 0 6pt 0; }
h4 { font-family: "Noto Sans CJK SC"; font-size: 12pt; margin: 9pt 0 4pt 0; }
p { margin: 0 0 4pt 0; line-height: 1.5; text-indent: 2em; text-align: justify; }
li p { text-indent: 0; }
ul, ol { margin: 3pt 0 5pt 1.8em; padding: 0; }
li { line-height: 1.5; margin: 2pt 0; text-align: justify; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt 0; font-size: 9.5pt; line-height: 1.4; page-break-inside: auto; }
tr { page-break-inside: avoid; }
th, td { border: none; padding: 3.5pt 5pt; vertical-align: middle; text-align: center; word-break: break-word; }
th { border-bottom: 0.75pt solid #000; font-weight: 700; text-align: center; white-space: nowrap; }
td:first-child { white-space: nowrap; }
table { border-top: 1.5pt solid #000; border-bottom: 1.5pt solid #000; }
pre { background: #f7f7f7; border: 0.5pt solid #bbb; padding: 8pt; font-size: 8.5pt; line-height: 1.35; white-space: pre-wrap; page-break-inside: avoid; }
code { font-family: "DejaVu Sans Mono", monospace; font-size: 9.5pt; }
figure { margin: 6pt 0 10pt 0; text-align: center; break-inside: avoid; page-break-inside: avoid; }
figure p { text-indent: 0; }
figcaption { font-size: 10pt; margin-top: 3pt; color: #222; text-align: center; }
img { max-width: 100%; max-height: 16.5cm; }
em { font-style: normal; }
hr { border: none; border-top: 0.5pt solid #bbb; margin: 10pt 0; }
'''

full_html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><style>%s</style></head><body>%s%s%s</body></html>' % (css, cover_html, toc_html, md_html)
open(os.path.join(ROOT, 'doc_assets', 'doc.html'), 'w', encoding='utf-8').write(full_html)
from weasyprint import HTML
HTML(string=full_html, base_url=ROOT).write_pdf(PDF_OUT)
print('pdf saved', PDF_OUT, os.path.getsize(PDF_OUT))

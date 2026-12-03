"""Client copy sheet: every block of every staging page, with its section screenshot and a link that opens the page on that block.
Usage: python3 build-sheet.py <sheet-dir> <docs-source-dir> <out.xlsx>"""
import glob, json, os, re, sys
from urllib.parse import quote
from PIL import Image as PImage
from openpyxl import Workbook
from openpyxl.drawing.image import Image as XImage
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

SHEET, SRC, OUT = sys.argv[1:4]
STAGING = 'https://the-guild-hotel-c34e71.webflow.io'
sections = json.load(open(f'{SHEET}/sections.json'))

norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'[’‘]', "'", re.sub(r'[“”]', '"', re.sub(r'[–—]', '-', s)))).strip().lower()
doc_lines = []
for f in glob.glob(f'{SRC}/*.md'):
    for line in open(f):
        line = re.sub(r'<!--.*?-->|\*\*|\\', '', line).strip()
        if len(line) > 3 and not line.startswith('('):
            doc_lines.append(norm(line.rstrip('.')))
docs_blob = '\n'.join(doc_lines)
LOREM = re.compile(r'lorem|ipsum|consectetur|posuere|vestibulum|venenatis|pellentesque|curabitur|nullam|suspendisse|nam in massa|morbi|etiam|placeholder|sample|artwork title|artist name|year \\| dimensions|a private room for focused sessions|modern executive seating|ergonomic chairs around|premium conference table with ultra|oversized, built-in hi-res|capacity: 50\\+|a comfortable king room for an effortless', re.I)
def clean(t):
    # buttons with a hover copy of the label read twice ("reservereserve")
    h = len(t) // 2
    return t[:h] if len(t) % 2 == 0 and t[:h] == t[h:] else t

def status(text):
    if LOREM.search(text): return 'Needs copy', 'placeholder'
    n = norm(text).rstrip('.')
    if len(n) > 3 and (n in docs_blob or any(len(d) > 12 and d in n for d in doc_lines)): return 'From your docs', 'docs'
    return 'Please check', 'check'

def link(path, text):
    words = text.split()
    frag = ' '.join(words[:6]) if len(words) > 6 else text
    enc = quote(frag, safe='').replace('-', '%2D')
    return f'{STAGING}{path}#:~:text={enc}'

def group(path):
    for prefix, name in [('/rooms', 'Rooms'), ('/dining', 'Dining'), ('/wellness', 'Wellness'), ('/legal-corporate', 'Legal & Corporate')]:
        if path.startswith(prefix): return name
    if path.count('/') > 1: return 'Articles & Offers'
    return 'Main pages'

SHARED = {'cta booking newsletter', 'footer links'}
FILL = {'placeholder': 'FBE3DE', 'docs': 'E3F2E8', 'check': 'FBF1D6'}
HEAD = PatternFill('solid', fgColor='2B2A28'); HFONT = Font(color='FFFFFF', bold=True)
thin = Side(style='thin', color='DDDDDD'); BORDER = Border(top=thin)
WRAP = Alignment(wrap_text=True, vertical='top')
COLS = [('Page', 22), ('Section', 26), ('Screenshot', 46), ('Block', 13), ('On the site now', 55), ('Night version', 30), ('Status', 15), ('Your copy (leave blank if happy)', 55), ('Notes', 30), ('Open on the page', 16)]
IMG_W = 320  # px shown in the sheet

wb = Workbook()
intro = wb.active; intro.title = 'Start here'
lines = [
    ('The Guild: website copy', True),
    ('', False),
    ('Every block of text on every page of the staging site, in page order, one row per block.', False),
    ('Each section has a screenshot beside it, and every row has a link that opens the page with that block highlighted.', False),
    ('', False),
    ('How to fill it in', True),
    ('1. Read "On the site now". If it is right, leave "Your copy" blank.', False),
    ('2. If it needs changing, write the new copy in "Your copy". One version only, no "or" options please.', False),
    ('3. Rows marked "Needs copy" are placeholder text: these are the ones we are waiting on.', False),
    ('4. "Night version" is what the block says when the Night button is on. Blank means it stays the same at night. The night lines on the site now are our suggestions, so please confirm or replace them.', False),
    ('5. The Decisions tab has a few questions where the docs disagree.', False),
    ('', False),
    ('Status colours', True),
    ('Needs copy: placeholder text, please write this one.', False),
    ('From your docs: already placed from your copy docs, just check it.', False),
    ('Please check: on the site now but not in your docs, please confirm or replace.', False),
    ('', False),
    ('The booking banner and footer are the same on every page, so they are only listed on the Home page.', False),
    (f'Staging site: {STAGING}', False),
]
for i, (t, bold) in enumerate(lines, 1):
    c = intro.cell(row=i, column=1, value=t); c.font = Font(bold=bold, size=14 if i == 1 else 11)
intro.column_dimensions['A'].width = 120

decisions = [
    ('Lobby Terrace or Garden Terrace?', 'Home and Meetings say "Lobby Terrace". Dining and the meeting pop-ups say "Garden Terrace". Are they the same space, and which name should we use everywhere?'),
    ('Lobby Bar as a meeting space?', 'The meeting pop-up doc has a Lobby Bar pop-up, but the Meetings page doc only lists three spaces. Should the Lobby Bar be listed as a meeting space as well as a dining venue?'),
    ('Council Boardroom one-liner', 'Legal and Corporate docs: "Refined space for small boards and gatherings". Meetings doc: "Impeccably appointed space for intimate executive and board meetings". It is one line used on all three pages. Which one?'),
    ('About the Space or Explore the Space?', 'Garden Terrace and Pool Lounge say "About the Space", Zuma and Lobby Bar say "Explore the Space". The heading is shared, so we need one.'),
    ('Why teams choose The Guild (Legal and Corporate)', 'The docs give the eight labels (now live) but not the line under each. The lines under them are still written for legal teams, so Corporate reads like it is for lawyers. Please add a line for each label on each page.'),
    ('Dining page heading and intro', 'The Dining doc has three options for the intro ("or"). Which one?'),
    ('Apprentice Queen ADA size', 'The doc says "200 sq. ft | XX sq.m." What is the size in square metres?'),
    ('Contact page', 'The Contact doc is empty. Everything on the Contact page needs copy or a check.'),
    ('Wellness pages', 'In-Room Wellness, Fitness Center, Mindful Dining and Wellness Events are marked "Hold Off" in the tracker. Everything on them is placeholder.'),
]
ws = wb.create_sheet('Decisions')
for j, (h, w) in enumerate([('Question', 40), ('Details', 110), ('Your answer', 60)], 1):
    c = ws.cell(row=1, column=j, value=h); c.fill = HEAD; c.font = HFONT; ws.column_dimensions[get_column_letter(j)].width = w
for i, (q, d) in enumerate(decisions, 2):
    ws.cell(row=i, column=1, value=q).alignment = WRAP; ws.cell(row=i, column=2, value=d).alignment = WRAP
    ws.row_dimensions[i].height = 48

tabs = {}
seen_sections = {}
counts = {'placeholder': 0, 'docs': 0, 'check': 0}
os.makedirs(f'{SHEET}/thumbs', exist_ok=True)
order = ['Main pages', 'Dining', 'Rooms', 'Wellness', 'Legal & Corporate', 'Articles & Offers']
paths = sorted(sections, key=lambda p: (order.index(group(p)), p != '/', p))
for path in paths:
    g = group(path)
    if g not in tabs:
        ws = wb.create_sheet(g); tabs[g] = [ws, 2]
        for j, (h, w) in enumerate(COLS, 1):
            c = ws.cell(row=1, column=j, value=h); c.fill = HEAD; c.font = HFONT; c.alignment = WRAP
            ws.column_dimensions[get_column_letter(j)].width = w
        ws.freeze_panes = 'A2'
    ws, row = tabs[g]
    n = 0
    for sec in sections[path]:
        if not sec['blocks']: continue
        sec['blocks'] = [b for b in sec['blocks'] if not b['text'].lstrip().startswith(('{', '['))]  # embedded data, not copy
        if not sec['blocks']: continue
        for b in sec['blocks']: b['text'] = clean(b['text'])
        if sec['name'] in SHARED and path != '/': continue
        n += 1
        key_ = (sec['name'], tuple(b['text'] for b in sec['blocks']))
        if key_ in seen_sections:
            label = f"{n}. {'Pop-up' if sec['dialog'] else (sec['heading'] or sec['name']).strip()}"
            c = ws.cell(row=row, column=1, value=path); c.hyperlink = STAGING + path; c.font = Font(color='0563C1', underline='single')
            ws.cell(row=row, column=2, value=label).alignment = WRAP
            ws.cell(row=row, column=5, value=f'Same section as on {seen_sections[key_]}, fill it in there once.').font = Font(italic=True, color='777777')
            for j in range(1, 11): ws.cell(row=row, column=j).border = BORDER
            row += 1
            continue
        seen_sections[key_] = path
        label = f"{n}. {'Pop-up: ' + (sec['id'] or sec['heading']) if sec['dialog'] else (sec['heading'] or sec['name']).strip()}"
        first = row
        for b in sec['blocks']:
            st, key = status(b['text'])
            counts[key] += 1
            vals = [path, label, '', b['kind'], b['text'], b['night'], st, '', 'Opens from a "Discover more" button' if sec['dialog'] and row == first else '', 'Open']
            for j, v in enumerate(vals, 1):
                c = ws.cell(row=row, column=j, value=v); c.alignment = WRAP
                if row == first: c.border = BORDER
            ws.cell(row=row, column=7).fill = PatternFill('solid', fgColor=FILL[key])
            lc = ws.cell(row=row, column=10)
            if sec['dialog']: lc.value = 'Open page'; lc.hyperlink = STAGING + path  # pop-ups are closed on load, so a text link cannot reach them
            else: lc.hyperlink = link(path, b['text'])
            lc.font = Font(color='0563C1', underline='single')
            pc = ws.cell(row=row, column=1); pc.hyperlink = STAGING + path; pc.font = Font(color='0563C1', underline='single')
            ws.row_dimensions[row].height = max(30, min(120, 15 * (len(b['text']) // 60 + 1)))
            row += 1
        if sec.get('img') and os.path.exists(f"{SHEET}/{sec['img']}"):
            im = PImage.open(f"{SHEET}/{sec['img']}").convert('RGB')
            h = round(im.height * IMG_W / im.width)
            thumb = f"{SHEET}/thumbs/{sec['img'].replace('/', '_')}"
            im.resize((IMG_W, h)).save(thumb, quality=70)
            # make the section's rows tall enough to hold the picture
            need = h * 0.75 - sum((ws.row_dimensions[r].height or 15) for r in range(first, row))
            if need > 0: ws.row_dimensions[row - 1].height = (ws.row_dimensions[row - 1].height or 15) + need
            ws.add_image(XImage(thumb), f'C{first}')
    tabs[g][1] = row
wb._sheets.sort(key=lambda w: {'Start here': 0, 'Decisions': 1}.get(w.title, 2))
wb.save(OUT)
print(OUT, counts, os.path.getsize(OUT) // 1024, 'KB')

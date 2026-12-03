"""Client copy sheet v2. One tab per static page, one per CMS template page, one per CMS collection.
Sections are banded with a header row and screenshot; items (slides, cards, CMS items) alternate shading;
a "Where it lives" column says Page (blue), Component (green) or CMS (purple).
Usage: python3 build-sheet2.py <capture-dir> <docs-source-dir> <out.xlsx>"""
import glob, json, os, re, sys
from urllib.parse import quote
from PIL import Image as PImage
from openpyxl import Workbook
from openpyxl.drawing.image import Image as XImage
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

CAP, SRC, OUT = sys.argv[1:4]
STAGING = 'https://the-guild-hotel-c34e71.webflow.io'
sections = json.load(open(f'{CAP}/sections.json'))
sources = json.load(open(f'{CAP}/sources.json'))

norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'[’‘]', "'", re.sub(r'[“”]', '"', re.sub(r'[–—]', '-', s or '')))).strip().lower().rstrip('.')
doc_lines = []
for f in glob.glob(f'{SRC}/*.md'):
    for line in open(f):
        line = re.sub(r'<!--.*?-->|\*\*|\\', '', line).strip()
        if len(line) > 3 and not line.startswith('('): doc_lines.append(norm(line))
docs_blob = '\n'.join(doc_lines)
LOREM = re.compile(r'lorem|ipsum|consectetur|posuere|vestibulum|venenatis|pellentesque|curabitur|nullam|suspendisse|nam in massa|morbi|etiam|placeholder|sample text|artwork title|artist name|year \| dimensions|a private room for focused sessions|modern executive seating|ergonomic chairs around|premium conference table with ultra|oversized, built-in hi-res|capacity: 50\+|a comfortable king room for an effortless|eyebrow text', re.I)

def status(text):
    if not text.strip(): return 'Empty', 'empty'
    n = norm(text)
    if LOREM.search(text) or (len(n) > 80 and n[:40] in n[40:]): return 'Needs copy', 'placeholder'
    if len(n) > 3 and (n in docs_blob or any(len(d) > 12 and d in n for d in doc_lines)): return 'From your docs', 'docs'
    return 'Please check', 'check'

# CMS value -> collection, for naming CMS groups on pages
cms_index = {}
for v in sources['cms']:
    if v['live'] and v['value']: cms_index.setdefault(norm(v['value']), v['collection'])

def link(path, text):
    words = text.split()
    frag = ' '.join(words[:6]) if len(words) > 6 else text
    return f"{STAGING}{path}#:~:text={quote(frag, safe='').replace('-', '%2D')}"

TEMPLATES = {'/dining/dining-zuma': ('Dining venue page', '🍴 Dinings'), '/rooms/cozy-king': ('Room page', '🛏️ Rooms'),
             '/legal-corporate/legal': ('Legal and Corporate page', '🧑‍⚖️ Legal Corporates'), '/happenings/historical-tours': ('Happening page', '📰 Happenings'),
             '/blog/holiday-parties-garden-terrace': ('Blog post page', '📝 Blog Posts'), '/packages/fly-in-unwind': ('Package page', '🎁 Packages'),
             '/wellness-events/mindful-dining-night': ('Wellness event page', '🧘 Wellness Events'), '/wellness-experiences/fitness-center': ('Wellness page', '🧘 Wellness Experiences')}
PAGE_NAMES = {'/': 'Home'}
SKIP_COLLECTIONS = {'🖼️ Media'}
SKIP_FIELD = re.compile(r'seo|settings|slug|alt\b|poster|link|url|video|hover', re.I)

# Styles
C = {'page': ('Page', 'DCE9FA', '1F4E96'), 'component': ('Component (shared)', 'DDF3E4', '1E6B3C'), 'instance': ('Component, text set on this page', 'DDF3E4', '1E6B3C'), 'cms': ('CMS', 'EADFFA', '5B2D9E'), 'template': ('Page template', 'DCE9FA', '1F4E96')}
STATUS_FILL = {'placeholder': 'F8D7D0', 'docs': 'DDF3E4', 'check': 'FBEFCB', 'empty': 'EEEEEE'}
HEAD = PatternFill('solid', fgColor='2B2A28'); HFONT = Font(color='FFFFFF', bold=True)
SEC = PatternFill('solid', fgColor='D6D6D6'); BANDS = [PatternFill('solid', fgColor='FFFFFF'), PatternFill('solid', fgColor='EEF2F6')]
WRAP = Alignment(wrap_text=True, vertical='top'); edge = Side(style='medium', color='8A8A8A')
LINKF = Font(color='0563C1', underline='single')
PAGE_COLS = [('Section / item', 30), ('Screenshot', 46), ('Where it lives', 30), ('Block', 11), ('On the site now', 60), ('Night version', 32), ('Status', 15), ('Your copy (leave blank if happy)', 60), ('Open', 9)]
IMG_W = 320
counts = {'placeholder': 0, 'docs': 0, 'check': 0, 'empty': 0}

wb = Workbook()
start = wb.active; start.title = 'Start here'

def tab(name, cols):
    ws = wb.create_sheet(name[:31])
    for j, (h, w) in enumerate(cols, 1):
        c = ws.cell(row=1, column=j, value=h); c.fill = HEAD; c.font = HFONT; c.alignment = WRAP
        ws.column_dimensions[get_column_letter(j)].width = w
    ws.freeze_panes = 'A2'
    return ws

def tag(cell, key, label=None):
    name, fill, color = C[key]
    cell.value = label or name; cell.fill = PatternFill('solid', fgColor=fill); cell.font = Font(color=color, bold=True)

def section_label(sec, n):
    if sec['dialog']:
        nm = sec['id'].replace('-', ' ') or sec['title'] or 'pop-up'
        return f'{n}. Pop-up: {nm}'
    if sec['title']: return f"{n}. {sec['title']}"
    return f"{n}. {sec['cls'].replace('section_', '').replace('-', ' ').replace('_component', '').capitalize()}"

seen_shared = {}  # component sections already listed, by their texts

def page_name(path):
    if path in TEMPLATES: return f'Template - {TEMPLATES[path][0]}'
    return PAGE_NAMES.get(path) or path.strip('/').replace('-', ' ').title()

def where(sec, path, blocks):
    """Page, Component or Template for the non-CMS copy of a section."""
    if path in TEMPLATES: return 'template'
    page = sources['pages'].get(path, {})
    static = {norm(t) for t in page.get('static', [])}
    own = [b for b in blocks if not b['cms']]
    if own and sum(norm(b['text']) in static for b in own) * 2 >= len(own): return 'page'
    props = {norm(t) for t in page.get('props', [])}
    if own and any(norm(b['text']) in props for b in own): return 'instance'
    return 'component'

def write_page(ws, path, title_for_cms):
    row = 2; n = 0
    if path in TEMPLATES:
        # On a template page, copy that matches this item's own CMS fields lives in the CMS, not on the template.
        slug, coll = path.rsplit('/', 1)[1], TEMPLATES[path][1]
        values = [norm(line) for v in sources['cms'] if v['collection'] == coll and v['itemSlug'] == slug for line in [v['value'], *v['value'].split('\n')] if line.strip()]
        for sec in sections.get(path, []):
            for b in sec['blocks']:
                t = norm(b['text'])
                if t in values or (len(t) > 15 and any(t in v for v in values)): b['cms'] = True; b['coll'] = coll
    for sec in sections.get(path, []):
        blocks = sec['blocks']
        if not blocks: continue
        # A slide or card counts as CMS only if one of its longer lines is CMS text; short labels ("rooms", "dining") match by accident.
        by_group = {}
        for b in blocks:
            if b['group'] is not None and not b['cms']: by_group.setdefault(b['group'], []).append(b)
        for g, items in by_group.items():
            if any(len(b['text']) >= 15 and cms_index.get(norm(b['text'])) for b in items):
                for b in items: b['cms'] = True
        cms_blocks = [b for b in blocks if b['cms']]
        own_blocks = [b for b in blocks if not b['cms']]
        loc = where(sec, path, blocks)
        key = tuple(b['text'] for b in own_blocks)
        if key in seen_shared and own_blocks: loc = 'component'  # e.g. the footer on a template page: already listed
        n += 1
        label = section_label(sec, n)
        # section header row
        hr = row
        for j in range(1, 10):
            c = ws.cell(row=hr, column=j); c.fill = SEC; c.border = Border(top=edge)
        h = ws.cell(row=hr, column=1, value=label); h.font = Font(bold=True, size=12); h.alignment = WRAP
        tag(ws.cell(row=hr, column=3), loc if own_blocks else 'cms')
        lc = ws.cell(row=hr, column=9, value='Open'); lc.hyperlink = STAGING + path; lc.font = LINKF
        if sec['dialog']: ws.cell(row=hr, column=5, value='Pop-up: opens from a button on this page.').font = Font(italic=True)
        row += 1
        if loc == 'component' and key in seen_shared and own_blocks:
            c = ws.cell(row=row, column=5, value=f'Same as on the {page_name(seen_shared[key])} tab: fill it in there once and it updates everywhere.'); c.font = Font(italic=True, color='666666'); c.alignment = WRAP
            row += 1
        else:
            if loc == 'component' and own_blocks: seen_shared[key] = path
            groups = {}
            for b in own_blocks:
                groups.setdefault(b['group'], []).append(b)
            band = 0
            for g, items in groups.items():
                fill = BANDS[band % 2] if g is not None else BANDS[0]
                if g is not None: band += 1
                first_heading = next((b['text'] for b in items if b['kind'] in ('Heading', 'Button')), items[0]['text'])
                glabel = f"{items[0]['groupKind']} {g + 1}: {first_heading[:40]}" if g is not None else ''
                for b in items:
                    st, k = status(b['text']); counts[k] += 1
                    vals = [glabel, None, None, b['kind'], b['text'], b['night'], st, '', 'Open']
                    for j, v in enumerate(vals, 1):
                        c = ws.cell(row=row, column=j, value=v); c.alignment = WRAP; c.fill = fill
                    ws.cell(row=row, column=3).fill = PatternFill('solid', fgColor=C[loc][1])
                    ws.cell(row=row, column=7).fill = PatternFill('solid', fgColor=STATUS_FILL[k])
                    oc = ws.cell(row=row, column=9)
                    if sec['dialog']: oc.hyperlink = STAGING + path
                    else: oc.hyperlink = link(path, b['text'])
                    oc.font = LINKF
                    row += 1
        if cms_blocks:
            # one collection per section, by majority over the longer lines (short labels like "book now" match many collections)
            votes = {}
            for b in cms_blocks:
                c_ = b.get('coll') or (cms_index.get(norm(b['text'])) if len(b['text']) >= 15 else None)
                if c_: votes[c_] = votes.get(c_, 0) + 1
            coll_ = max(votes, key=votes.get) if votes else title_for_cms
            cols = {coll_: {b['group'] for b in cms_blocks}}
            for coll, gs in cols.items():
                short = coll.split(' ', 1)[-1]
                tag(ws.cell(row=row, column=3), 'cms', 'CMS' if short == 'CMS' else f'CMS: {short}')
                msg = (f'{len(gs)} items from the CMS.' if short == 'CMS' else f'{len(gs)} items from {short}: fill these in on the "CMS - {short}" tab.') if path not in TEMPLATES else f'This page has its own copy in {short}: fill it in on the "CMS - {short}" tab.'
                c = ws.cell(row=row, column=5, value=msg); c.font = Font(italic=True, color='5B2D9E'); c.alignment = WRAP
                row += 1
        # screenshot on the header row
        if sec.get('img') and os.path.exists(f"{CAP}/{sec['img']}"):
            im = PImage.open(f"{CAP}/{sec['img']}").convert('RGB')
            ih = round(im.height * IMG_W / im.width)
            os.makedirs(f'{CAP}/thumbs', exist_ok=True)
            thumb = f"{CAP}/thumbs/{sec['img'].replace('/', '_')}"
            im.resize((IMG_W, ih)).save(thumb, quality=70)
            # estimate the wrapped height of the section's rows; any picture left over goes into a spacer row
            est = 0
            for r in range(hr, row):
                longest = max(len(str(ws.cell(row=r, column=j).value or '')) / w for j, w in ((1, 30), (5, 60), (6, 32)))
                est += 15 * max(1, -(-int(longest) // 1) if longest > 1 else 1)
            need = ih * 0.75 - est
            if need > 0:
                ws.row_dimensions[row].height = need
                for j in range(1, 10): ws.cell(row=row, column=j)
                row += 1
            ws.add_image(XImage(thumb), f'B{hr}')
        row += 1  # blank line between sections

# Page tabs
static_paths = [p for p in sections if p not in TEMPLATES]
static_paths.sort(key=lambda p: (p != '/', p))
for p in static_paths:
    write_page(tab(page_name(p), PAGE_COLS), p, 'CMS')
for p, (name, coll) in TEMPLATES.items():
    if p in sections: write_page(tab(f'Template - {name}', PAGE_COLS), p, coll)

# Collection tabs
COLL_COLS = [('Item', 30), ('Field', 30), ('Where it lives', 30), ('On the site now', 70), ('Status', 15), ('Your copy (leave blank if happy)', 70), ('Open', 9)]
templ_url = {}
for col in json.load(open(os.path.join(os.path.dirname(CAP), 'cms.json'))) if os.path.exists(os.path.join(os.path.dirname(CAP), 'cms.json')) else []:
    if col.get('templateUrl'): templ_url[col['name']] = col['slug']
by_coll = {}
for v in sources['cms']:
    if not v['live'] or v['collection'] in SKIP_COLLECTIONS or SKIP_FIELD.search(v['field']): continue
    if 'night' in v['field'].lower() and not v['value'].strip(): continue  # an empty night field just means it stays the same at night
    by_coll.setdefault(v['collection'], {}).setdefault((v['item'], v['itemSlug']), []).append(v)
for coll, items in by_coll.items():
    ws = tab(f"CMS - {coll.split(' ', 1)[-1]}", COLL_COLS)
    ws.cell(row=1, column=1).value = f'Item ({coll})'
    row = 2
    for band, ((item, islug), fields) in enumerate(items.items()):
        fill = BANDS[band % 2]
        for j in range(1, 8):
            c = ws.cell(row=row, column=j); c.fill = SEC; c.border = Border(top=edge)
        ws.cell(row=row, column=1, value=item).font = Font(bold=True, size=12)
        tag(ws.cell(row=row, column=3), 'cms', f'CMS: {coll}')
        if coll in templ_url:
            oc = ws.cell(row=row, column=7, value='Open'); oc.hyperlink = f'{STAGING}/{templ_url[coll]}/{islug}'; oc.font = LINKF
        row += 1
        for v in sorted(fields, key=lambda v: v['fieldSlug'] != 'name'):
            st, k = status(v['value']); counts[k] += 1
            vals = ['', v['field'], None, v['value'], st, '']
            for j, x in enumerate(vals, 1):
                c = ws.cell(row=row, column=j, value=x); c.alignment = WRAP; c.fill = fill
            tag(ws.cell(row=row, column=3), 'cms', 'CMS')
            ws.cell(row=row, column=5).fill = PatternFill('solid', fgColor=STATUS_FILL[k])
            ws.row_dimensions[row].height = max(18, min(150, 15 * (len(v['value']) // 85 + 1)))
            row += 1
        row += 1

# Start here and Decisions
lines = [('The Guild: website copy', 16, True), ('', 11, False),
    ('Every block of text on the site, laid out page by page so you can see exactly where each line goes.', 11, False),
    ('Each section has a grey header row with a screenshot. Inside a section, slides, cards and items alternate between white and light blue, so you can see which lines belong together.', 11, False),
    ('Every row has an Open link that takes you to the page with that line highlighted.', 11, False), ('', 11, False),
    ('How to fill it in', 12, True),
    ('1. Read "On the site now". If it is right, leave "Your copy" blank.', 11, False),
    ('2. If it needs changing, write the new copy in "Your copy". One version only please, no "or" options.', 11, False),
    ('3. Red "Needs copy" rows are placeholder text: these are the ones we are waiting on.', 11, False),
    ('4. "Night version" is what the line says when the Night button is on. Blank means it stays the same. The night lines there now are our suggestions.', 11, False),
    ('5. The Decisions tab has a few questions where the docs disagree.', 11, False), ('', 11, False),
    ('Where it lives (same colours as Webflow)', 12, True),
    ('Page (blue): edited on that page only.', 11, False),
    ('Component (green): a block built once and reused. "Component (shared)" means the same text on every page, so change it once and it changes everywhere (listed only the first time). "Component, text set on this page" means the block is reused but its words are set per page.', 11, False),
    ('CMS (purple): edited in a CMS collection. Each collection has its own tab with one block per item, for example every room on the Rooms tab.', 11, False),
    ('', 11, False), ('Status colours', 12, True),
    ('Needs copy (red): placeholder, please write it.   From your docs (green): placed from your copy docs, just check it.   Please check (yellow): on the site but not in your docs, confirm or replace.', 11, False),
    ('', 11, False), (f'Staging site: {STAGING}', 11, False)]
for i, (t, size, bold) in enumerate(lines, 1):
    start.cell(row=i, column=1, value=t).font = Font(bold=bold, size=size)
start.column_dimensions['A'].width = 140
for key, r in (('page', 15), ('component', 16), ('cms', 17)): start.cell(row=r, column=1).fill = PatternFill('solid', fgColor=C[key][1])

dec = wb.create_sheet('Decisions', 1)
decisions = [
    ('Lobby Terrace or Garden Terrace?', 'Home and Meetings say "Lobby Terrace". Dining and the meeting pop-ups say "Garden Terrace". Are they the same space, and which name should we use everywhere?'),
    ('Lobby Bar as a meeting space?', 'The meeting pop-up doc has a Lobby Bar pop-up, but the Meetings page doc only lists three spaces. Should the Lobby Bar be a meeting space as well as a dining venue?'),
    ('Council Boardroom one-liner', 'Legal and Corporate: "Refined space for small boards and gatherings". Meetings: "Impeccably appointed space for intimate executive and board meetings". It is one line shared by all three pages. Which one?'),
    ('About the Space or Explore the Space?', 'Garden Terrace and Pool Lounge say "About the Space", Zuma and Lobby Bar say "Explore the Space". The heading is shared, so we need one.'),
    ('Why teams choose The Guild', 'The eight labels are live, but the docs do not give the line under each. The lines there now are written for legal teams, so Corporate reads like it is for lawyers.'),
    ('Dining page intro', 'The Dining doc has three options for the intro ("or"). Which one?'),
    ('Apprentice Queen ADA size', 'The doc says "200 sq. ft | XX sq.m." What is it in square metres?'),
    ('Contact page', 'The Contact doc is empty, so everything on the Contact page needs copy or a check.'),
    ('Wellness pages', 'In-Room Wellness, Fitness Center, Mindful Dining and Wellness Events are marked "Hold Off". Everything on them is placeholder.'),
    ('FAQ answers', 'Every FAQ answer is currently a filler line. Each question needs its own answer (FAQs tab).')]
for j, (h, w) in enumerate([('Question', 40), ('Details', 110), ('Your answer', 60)], 1):
    c = dec.cell(row=1, column=j, value=h); c.fill = HEAD; c.font = HFONT; dec.column_dimensions[get_column_letter(j)].width = w
for i, (q, d) in enumerate(decisions, 2):
    dec.cell(row=i, column=1, value=q).alignment = WRAP; dec.cell(row=i, column=2, value=d).alignment = WRAP; dec.row_dimensions[i].height = 48
wb.save(OUT)
print(OUT, counts, len(wb.sheetnames), 'tabs', os.path.getsize(OUT) // 1024, 'KB')
print(wb.sheetnames)

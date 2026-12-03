"""Client copy sheet v3: one tab per live page (static pages and CMS item pages, named after the page), then an
"About the lists" tab, then one "List - X" tab per collection that is not a page of its own (Offers, FAQs, Map Places...).
Page sections: grey header row with screenshot and "Where it lives"; items alternate shading; rows size to their text.
Usage: python3 build-sheet3.py <capture-dir> <docs-source-dir> <out.xlsx>"""
import glob, json, os, re, sys
from urllib.parse import quote
from PIL import Image as PImage
from openpyxl import Workbook
from openpyxl.drawing.image import Image as XImage
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

CAP, SRC, OUT = sys.argv[1:4]
STAGING = 'https://the-guild-hotel-c34e71.webflow.io'
SITE = 'The Guild'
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

short = lambda coll: coll.split(' ', 1)[-1]
# Collections that are pages (they have a template page on the site) and how their tabs are named.
PAGE_COLLECTIONS = {'dining': 'Dining', 'rooms': 'Rooms', 'legal-corporate': 'Legal', 'happenings': 'Happenings', 'packages': 'Packages',
                    'wellness-experiences': 'Wellness', 'wellness-events': 'Wellness Events', 'blog': 'Blog'}
coll_by_slug = {}
for v in sources['cms']: coll_by_slug[v['slug']] = v['collection']
item_name = {(v['slug'], v['itemSlug']): v['item'] for v in sources['cms']}
SKIP_LISTS = {'media'}
SKIP_FIELD = re.compile(r'seo|settings|slug|alt\b|poster|link|url|video|hover', re.I)

cms_index = {}
for v in sources['cms']:
    if v['live'] and v['value']: cms_index.setdefault(norm(v['value']), v['collection'])

def link(path, text):
    words = text.split()
    frag = ' '.join(words[:6]) if len(words) > 6 else text
    return f"{STAGING}{path}#:~:text={quote(frag, safe='').replace('-', '%2D')}"

def item_of(path):
    parts = path.strip('/').split('/')
    if len(parts) == 2 and parts[0] in PAGE_COLLECTIONS: return parts[0], parts[1]
    return None

def page_name(path):
    if path == '/': return 'Home'
    if path == '__global__': return 'Global'
    it = item_of(path)
    if it: return re.sub(r'[\\/*?:\[\]]', '', f"{PAGE_COLLECTIONS[it[0]]} - {item_name.get(it, it[1])}")[:31]
    return path.strip('/').replace('-', ' ').title()[:31]

# Styles: Webflow colours. Page blue, component green, list purple.
C = {'page': ('Page', 'DCE9FA', '1F4E96'), 'component': ('Component (shared)', 'DDF3E4', '1E6B3C'),
     'instance': ('Component, text set on this page', 'DDF3E4', '1E6B3C'), 'list': ('List', 'EADFFA', '5B2D9E')}
STATUS_FILL = {'placeholder': 'F8D7D0', 'docs': 'DDF3E4', 'check': 'FBEFCB', 'empty': 'EEEEEE'}
HEAD = PatternFill('solid', fgColor='2B2A28'); HFONT = Font(color='FFFFFF', bold=True)
SEC = PatternFill('solid', fgColor='D6D6D6'); BANDS = [PatternFill('solid', fgColor='FFFFFF'), PatternFill('solid', fgColor='EEF2F6')]
WRAP = Alignment(wrap_text=True, vertical='top'); edge = Side(style='medium', color='8A8A8A')
LINKF = Font(color='0563C1', underline='single'); NOTE = Font(italic=True, color='666666')
PAGE_COLS = [('Section / item', 30), ('Screenshot', 46), ('Where it lives', 30), ('Block', 11), ('On the site now', 60), ('Night version', 32), ('Status', 15), ('Your copy (leave blank if happy)', 60), ('Open', 9)]
IMG_W = 320
counts = {'placeholder': 0, 'docs': 0, 'check': 0, 'empty': 0}
used_on = {}  # list collection -> pages that show it

wb = Workbook()
start = wb.active; start.title = 'Start here'

def tab(name, cols):
    ws = wb.create_sheet(name)
    for j, (h, w) in enumerate(cols, 1):
        c = ws.cell(row=1, column=j, value=h); c.fill = HEAD; c.font = HFONT; c.alignment = WRAP
        ws.column_dimensions[get_column_letter(j)].width = w
    ws.freeze_panes = 'A2'
    return ws

def tag(cell, key, label=None):
    name, fill, color = C[key]
    cell.value = label or name; cell.fill = PatternFill('solid', fgColor=fill); cell.font = Font(color=color, bold=True)

def section_label(sec, n):
    if sec['dialog'] and sec.get('_path'): return f"{n}. {sec['title']}"
    if sec['dialog']: return f"{n}. Pop-up: {sec['id'].replace('-', ' ') or sec['title'] or 'pop-up'}"
    if sec['title']: return f"{n}. {sec['title']}"
    heading = next((b['text'] for b in sec['blocks'] if b['kind'] == 'Heading'), None)
    if heading: return f"{n}. {heading[:50]}"
    return f"{n}. {sec['cls'].replace('section_', '').replace('-', ' ').replace('_component', '').capitalize()}"

seen_shared = {}

def write_page(ws, path):
    row = 2; n = 0
    it = item_of(path)
    own_values = []
    if it:
        coll = coll_by_slug.get(it[0])
        own_values = [norm(line) for v in sources['cms'] if v['collection'] == coll and v['itemSlug'] == it[1] for line in [v['value'], *v['value'].split('\n')] if line.strip()]
    page = sources['pages'].get(path, {})
    static = {norm(t) for t in page.get('static', [])}; props = {norm(t) for t in page.get('props', [])}
    real_path = path
    for sec in sections.get(path, []):
        blocks = sec['blocks']
        if not blocks: continue
        path = sec.get('_path', real_path)
        if real_path != '__global__' and gkey(sec) in GLOBALS:
            n += 1
            for j in range(1, 10):
                c = ws.cell(row=row, column=j); c.fill = SEC; c.border = Border(top=edge)
            ws.cell(row=row, column=1, value=f'{n}. {GLOBALS[gkey(sec)][0]}').font = Font(bold=True, size=12)
            tag(ws.cell(row=row, column=3), 'component', 'Global')
            c = ws.cell(row=row, column=5, value=f'Global: {GLOBALS[gkey(sec)][0]}, see the "Global" tab.'); c.font = NOTE
            row += 2
            continue
        # this page's own CMS fields are just this page's copy
        for b in blocks:
            t = norm(b['text'])
            b['own'] = bool(own_values) and (t in own_values or (len(t) > 15 and any(t in v for v in own_values)))
        # lists shown on the page: CMS items, or slides/cards whose longer lines are CMS text
        by_group = {}
        for b in blocks:
            if b['group'] is not None and not b['cms'] and not b['own']: by_group.setdefault(b['group'], []).append(b)
        for g, items in by_group.items():
            if any(len(b['text']) >= 15 and cms_index.get(norm(b['text'])) for b in items):
                for b in items: b['cms'] = True
        # sliders that loop add copies of their slides: keep the first of each identical group
        seen_groups, dup = set(), set()
        for g in dict.fromkeys(b['group'] for b in blocks if b['group'] is not None):
            sig = tuple(b['text'] for b in blocks if b['group'] == g)
            if sig in seen_groups: dup.add(g)
            seen_groups.add(sig)
        blocks = [b for b in blocks if b['group'] not in dup]
        list_blocks = [b for b in blocks if b['cms'] and not b['own']]
        own_blocks = [b for b in blocks if not (b['cms'] and not b['own'])]
        key = tuple(b['text'] for b in own_blocks if not b['own'])
        if own_blocks and all(b['own'] for b in own_blocks): loc = 'page'
        elif key in seen_shared and key: loc = 'component'
        elif own_blocks and sum(norm(b['text']) in static for b in own_blocks) * 2 >= len(own_blocks): loc = 'page'
        elif own_blocks and any(norm(b['text']) in props for b in own_blocks): loc = 'instance'
        elif it and own_blocks and not any(b['own'] for b in own_blocks): loc = 'component'  # template text: same on every page of this kind
        elif own_blocks: loc = 'page' if any(b['own'] for b in own_blocks) else 'component'
        else: loc = 'list'
        n += 1
        hr = row
        for j in range(1, 10):
            c = ws.cell(row=hr, column=j); c.fill = SEC; c.border = Border(top=edge)
        h = ws.cell(row=hr, column=1, value=section_label(sec, n)); h.font = Font(bold=True, size=12); h.alignment = WRAP
        label = None
        if it and loc == 'component' and key not in seen_shared: label = f'Same on every {PAGE_COLLECTIONS[it[0]]} page'
        if real_path == '__global__': loc, label = 'component', 'Global'
        tag(ws.cell(row=hr, column=3), loc, label)
        lc = ws.cell(row=hr, column=9, value='Open'); lc.hyperlink = STAGING + path; lc.font = LINKF
        note = ' '.join(x for x in [('Pop-up: opens from a button on the page.' if sec['dialog'] else ''), sec.get('_used', '')] if x)
        if note: ws.cell(row=hr, column=5, value=note).font = Font(italic=True)
        row += 1
        if loc == 'component' and key in seen_shared and key:
            c = ws.cell(row=row, column=5, value=f'Same as on the "{seen_shared[key]}" tab: fill it in there once and it updates everywhere.'); c.font = NOTE; c.alignment = WRAP
            row += 1
        else:
            if loc in ('component',) and key: seen_shared[key] = page_name(path)
            groups = {}
            for b in own_blocks: groups.setdefault(b['group'], []).append(b)
            band = 0
            for g, items in groups.items():
                fill = BANDS[band % 2] if g is not None else BANDS[0]
                if g is not None: band += 1
                first = next((b['text'] for k_ in ('Heading', 'Label', 'Text', 'Button') for b in items if b['kind'] == k_), items[0]['text'])
                glabel = f"{items[0]['groupKind']} {g + 1}: {first[:40]}" if g is not None and len(groups) > 1 else ''
                for b in items:
                    st, k = status(b['text']); counts[k] += 1
                    for j, v in enumerate([glabel, None, None, b['kind'], b['text'], b['night'], st, '', 'Open'], 1):
                        c = ws.cell(row=row, column=j, value=v); c.alignment = WRAP; c.fill = fill
                    ws.cell(row=row, column=3).fill = PatternFill('solid', fgColor=C['page' if b['own'] else loc][1])
                    ws.cell(row=row, column=7).fill = PatternFill('solid', fgColor=STATUS_FILL[k])
                    oc = ws.cell(row=row, column=9); oc.hyperlink = STAGING + path if sec['dialog'] else link(path, b['text']); oc.font = LINKF
                    row += 1
        if list_blocks:
            votes = {}
            for b in list_blocks:
                c_ = cms_index.get(norm(b['text'])) if len(b['text']) >= 15 else None
                if c_: votes[c_] = votes.get(c_, 0) + 1
            if not votes:  # short lines only (names): match them exactly
                for b in list_blocks:
                    c_ = cms_index.get(norm(b['text']))
                    if c_: votes[c_] = votes.get(c_, 0) + 1
            coll = max(votes, key=votes.get) if votes else None
            cslug = next((v['slug'] for v in sources['cms'] if v['collection'] == coll), None)
            if cslug in PAGE_COLLECTIONS: src_label = f'From the {PAGE_COLLECTIONS[cslug]} pages'
            elif coll: src_label = f'List: {short(coll)}'; used_on.setdefault(coll, []).append(page_name(path))
            else: src_label = 'List'
            lkey = ('list', tuple(b['text'] for b in list_blocks))
            if cslug == 'faqs':
                c = ws.cell(row=row, column=5, value=f'{len({b["group"] for b in list_blocks})} FAQs: fill these in on the "List - FAQs" tab.'); c.font = Font(italic=True, color='5B2D9E'); c.alignment = WRAP
                tag(ws.cell(row=row, column=3), 'list', src_label); row += 1
            elif lkey in seen_shared:
                c = ws.cell(row=row, column=5, value=f'Same as on the "{seen_shared[lkey]}" tab.'); c.font = NOTE; c.alignment = WRAP
                tag(ws.cell(row=row, column=3), 'list', src_label); row += 1
            else:
                seen_shared[lkey] = page_name(path)
                groups = {}
                for b in list_blocks: groups.setdefault(b['group'], []).append(b)
                for band, (g, items) in enumerate(groups.items()):
                    fill = BANDS[band % 2]
                    first = next((b['text'] for k_ in ('Heading', 'Label', 'Text', 'Button') for b in items if b['kind'] == k_), items[0]['text'])
                    glabel = f"{items[0]['groupKind'] or 'Item'} {(g or 0) + 1}: {first[:40]}"
                    for b in items:
                        st, k = status(b['text']); counts[k] += 1
                        for j, v in enumerate([glabel, None, None, b['kind'], b['text'], b['night'], st, '', 'Open'], 1):
                            c = ws.cell(row=row, column=j, value=v); c.alignment = WRAP; c.fill = fill
                        tag(ws.cell(row=row, column=3), 'list', src_label)
                        ws.cell(row=row, column=7).fill = PatternFill('solid', fgColor=STATUS_FILL[k])
                        oc = ws.cell(row=row, column=9); oc.hyperlink = STAGING + path if sec['dialog'] else link(path, b['text']); oc.font = LINKF
                        row += 1
        if sec.get('img') and os.path.exists(f"{CAP}/{sec['img']}"):
            im = PImage.open(f"{CAP}/{sec['img']}").convert('RGB')
            ih = round(im.height * IMG_W / im.width)
            os.makedirs(f'{CAP}/thumbs', exist_ok=True)
            thumb = f"{CAP}/thumbs/{sec['img'].replace('/', '_')}"
            im.resize((IMG_W, ih)).save(thumb, quality=70)
            est = sum(15 * max(1, -(-max(len(str(ws.cell(row=r, column=j).value or '')) for j in (1, 5, 6)) // 60)) for r in range(hr, row))
            need = ih * 0.75 - est
            if need > 0:
                ws.row_dimensions[row].height = need
                row += 1
            ws.add_image(XImage(thumb), f'B{hr}')
        row += 1

# Globals: sections with the same copy on many pages (booking banner, footer, offers slider...). Listed once on the Global tab.
FRIENDLY = {'cta-booking-newsletter': 'Booking banner', 'footer': 'Footer', 'overlay-detail-panel-modal': 'Booking pop-up',
            'faq-accordion': 'FAQs section', 'offers-slider': 'Offers slider', 'map-feature': 'Neighborhood map'}
gkey = lambda sec: (sec['cls'], tuple(b['text'] for b in sec['blocks'] if not b['cms']))
occ = {}
for p_, secs in sections.items():
    for sec in secs:
        k = gkey(sec)
        if k[1]: occ.setdefault(k, []).append((p_, sec))
GLOBALS = {}
for k, uses in occ.items():
    pages_ = {u[0] for u in uses}
    if len(pages_) >= 10 or (len(pages_) >= 3 and any(not item_of(x) for x in pages_)):
        name = next((v for c_, v in FRIENDLY.items() if c_ in k[0]), None) or uses[0][1]['title'] or k[0]
        first = sorted(uses, key=lambda u: (u[0] != '/', u[0]))[0]
        GLOBALS[k] = (name, len(pages_), first)
gws = tab('Global', PAGE_COLS)
sections['__global__'] = []
for k, (name, npages, (p_, sec)) in sorted(GLOBALS.items(), key=lambda x: -x[1][1]):
    g = dict(sec); g['title'] = name; g['_path'] = p_; g['_used'] = f'Used on {npages} pages' if npages < len(sections) - 1 else 'Used on every page'
    sections['__global__'].append(g)
write_page(gws, '__global__')

# Page tabs: static pages, then CMS pages grouped by kind
static_paths = sorted([p for p in sections if not item_of(p) and p != '__global__'], key=lambda p: (p != '/', p))
item_paths = sorted([p for p in sections if item_of(p)], key=lambda p: (list(PAGE_COLLECTIONS).index(item_of(p)[0]), page_name(p)))
names = set()
for p in static_paths + item_paths:
    name = page_name(p)
    while name in names: name = name[:29] + '2'
    names.add(name)
    write_page(tab(name, PAGE_COLS), p)

# About the lists, then the lists
about = wb.create_sheet('About the lists')
about.column_dimensions['A'].width = 130
about_lines = [('About the lists', 16, True), ('', 11, False),
    ('Some content is not a page of its own but a list that pages pull from: the offers slider, the FAQs, the places on the maps, the amenities on each room, and so on.', 11, False),
    ('Each list has its own tab after this one, named "List - ..." (for example "List - Offers"), with one block per item.', 11, False), ('', 11, False),
    ('Why they are useful', 12, True),
    ('Write an item once and it appears everywhere that list is used. Change an FAQ answer on the List - FAQs tab and every page showing that FAQ updates.', 11, False),
    ('You can see every item side by side, so it is easy to keep them consistent (same length, same tone) and spot gaps.', 11, False),
    ('Adding a new item (another offer, another FAQ) is just another block on that tab.', 11, False), ('', 11, False),
    ('How to read a list tab', 12, True),
    ('Each item has a grey header row. Under it, every piece of text the item has (for example Name, Walk time, Text), with what is on the site now and a column for your copy.', 11, False),
    ('The line under the tab header says which pages use the list.', 11, False),
    ('On the page tabs, list content is shown in place with a purple "List" tag, so you can read each page in full. You can edit it there or on the list tab, whichever is easier. FAQs are only on their list tab.', 11, False)]
for i, (t, size, bold) in enumerate(about_lines, 1):
    c = about.cell(row=i, column=1, value=t); c.font = Font(bold=bold, size=size); c.alignment = WRAP

LIST_COLS = [('Item', 30), ('Text', 30), ('Where it lives', 18), ('On the site now', 70), ('Status', 15), ('Your copy (leave blank if happy)', 70)]
by_coll = {}
for v in sources['cms']:
    if not v['live'] or v['slug'] in PAGE_COLLECTIONS or v['slug'] in SKIP_LISTS or SKIP_FIELD.search(v['field']): continue
    if 'night' in v['field'].lower() and not v['value'].strip(): continue
    by_coll.setdefault(v['collection'], {}).setdefault(v['item'], []).append(v)
for coll in sorted(by_coll, key=short):
    ws = tab(f'List - {short(coll)}'[:31], LIST_COLS)
    ws.cell(row=1, column=1).value = f'Item ({short(coll)})'
    pages = sorted(set(used_on.get(coll, [])))
    c = ws.cell(row=2, column=1, value=f"Used on: {', '.join(pages) if pages else 'linked from other content (no page shows the full list)'}"); c.font = NOTE
    row = 3
    for band, (item, fields) in enumerate(by_coll[coll].items()):
        fill = BANDS[band % 2]
        for j in range(1, 7):
            c = ws.cell(row=row, column=j); c.fill = SEC; c.border = Border(top=edge)
        ws.cell(row=row, column=1, value=item).font = Font(bold=True, size=12)
        tag(ws.cell(row=row, column=3), 'list', 'List item')
        row += 1
        for v in sorted(fields, key=lambda v: v['fieldSlug'] != 'name'):
            st, k = status(v['value']); counts[k] += 1
            for j, x in enumerate(['', v['field'].replace(' - ', ': '), None, v['value'], st, ''], 1):
                c = ws.cell(row=row, column=j, value=x); c.alignment = WRAP; c.fill = fill
            ws.cell(row=row, column=3).fill = PatternFill('solid', fgColor=C['list'][1])
            ws.cell(row=row, column=5).fill = PatternFill('solid', fgColor=STATUS_FILL[k])
            row += 1
        row += 1

# Start here and Decisions
lines = [(f'{SITE}: website copy', 16, True), ('', 11, False),
    ('Every block of text on the site, one tab per page, laid out in page order so you can see exactly where each line goes.', 11, False),
    ('Each section has a grey header row with a screenshot. Inside a section, slides and cards alternate between white and light blue, so you can see which lines belong together.', 11, False),
    ('Every row has an Open link that takes you to the page with that line highlighted.', 11, False), ('', 11, False),
    ('How to fill it in', 12, True),
    ('1. Read "On the site now". If it is right, leave "Your copy" blank.', 11, False),
    ('2. If it needs changing, write the new copy in "Your copy". One version only please, no "or" options.', 11, False),
    ('3. Red "Needs copy" rows are placeholder text: these are the ones we are waiting on.', 11, False),
    ('4. "Night version" is what the line says when the Night button is on. Blank means it stays the same. The night lines there now are our suggestions.', 11, False),
    ('5. The Decisions tab has a few questions where the docs disagree.', 11, False), ('', 11, False),
    ('Where it lives', 12, True),
    ('Page (blue): written on that page only.', 11, False),
    ('Component (green): a block reused across pages. "Component (shared)" or "Same on every ... page" means the same text everywhere, so it is listed once and changing it changes it everywhere. "Component, text set on this page" means the block is reused but its words are set per page.', 11, False),
    ('Global (green): blocks that appear on many pages, like the booking banner, footer and offers slider. They are written once on the Global tab, and each page just shows where they sit.', 11, False),
    ('List (purple): content pulled from a list, like the offers slider or the FAQs. Lists have their own tabs at the end, see "About the lists".', 11, False),
    ('', 11, False), ('Status colours', 12, True),
    ('Needs copy (red): placeholder, please write it.   From your docs (green): placed from your copy docs, just check it.   Please check (yellow): on the site but not in your docs, confirm or replace.', 11, False),
    ('', 11, False), (f'Staging site: {STAGING}', 11, False)]
for i, (t, size, bold) in enumerate(lines, 1):
    c = start.cell(row=i, column=1, value=t); c.font = Font(bold=bold, size=size); c.alignment = WRAP
start.column_dimensions['A'].width = 140
for key, r in (('page', 15), ('component', 16), ('list', 17)): start.cell(row=r, column=1).fill = PatternFill('solid', fgColor=C[key][1])

dec = wb.create_sheet('Decisions', 1)
decisions = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'decisions.json')))
for j, (h, w) in enumerate([('Question', 40), ('Details', 110), ('Your answer', 60)], 1):
    c = dec.cell(row=1, column=j, value=h); c.fill = HEAD; c.font = HFONT; dec.column_dimensions[get_column_letter(j)].width = w
for i, (q, d) in enumerate(decisions, 2):
    dec.cell(row=i, column=1, value=q).alignment = WRAP; dec.cell(row=i, column=2, value=d).alignment = WRAP
wb.save(OUT)
print(OUT, counts, len(wb.sheetnames), 'tabs', os.path.getsize(OUT) // 1024, 'KB')
print(wb.sheetnames)

import pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
total, added, skipped = 0, 0, 0
for p in root.rglob('*.html'):
    rel = p.relative_to(root)
    parts = rel.parts
    if any(x in parts for x in ('_qa-v9', '_qa-final', '_design', 'docs')):
        continue
    total += 1
    s = p.read_text(encoding='utf-8')
    if 'theme.css' in s:
        skipped += 1
        continue
    if 'app.css' not in s:
        skipped += 1
        continue

    # depth detection: lv*/ subdir uses ../assets/, root uses assets/
    if len(parts) > 1 and parts[0].startswith('lv'):
        prefix = '../assets/'
    else:
        prefix = 'assets/'

    needle = f'<link rel="stylesheet" href="{prefix}app.css">'
    if needle not in s:
        skipped += 1
        print(f'SKIP (path mismatch): {p}')
        continue

    replacement = f'<link rel="stylesheet" href="{prefix}theme.css">\n  <link rel="stylesheet" href="{prefix}app.css">'
    s2 = s.replace(needle, replacement, 1)
    if s != s2:
        p.write_text(s2, encoding='utf-8')
        added += 1
        print(f'ADD theme.css: {p}')

print(f'--- total={total} added={added} skipped={skipped} ---')

from playwright.sync_api import sync_playwright
import pathlib, json

root = pathlib.Path(__file__).resolve().parent.parent
out = root / '_qa-v9' / 'after_screens'
out.mkdir(parents=True, exist_ok=True)

targets = [
    ('lv1', 'user', 'c'),
    ('lv2', 'user', 'c'),
    ('lv3', 'user', 'c'),
    ('lv4', 'user', 'c'),
    ('lv5', 'user', 'c'),
    ('lv6', 'user', 'c'),
    ('lv7', 'user', 'c'),
]

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    # Set localStorage role
    page.add_init_script("localStorage.setItem('mrx_role', 'c');")
    results = []
    for lv, role, mrx_role in targets:
        url = f'file:///{(root / lv / f"{role}.html").as_posix()}'
        page.goto(url, wait_until='networkidle')
        page.wait_for_timeout(1200)
        # Test 1: click first table row, count modals after 300ms
        page.evaluate("""
            const rows = document.querySelectorAll('table tbody tr');
            window.__modalCountBefore = document.querySelectorAll('.modal.active, #mrxx-modal-bd[style*=\"flex\"], [class*=\"reasoning-modal\"][class*=\"active\"]').length;
        """)
        page.screenshot(path=str(out / f'{lv}-{role}.png'), full_page=False)
        results.append({'lv': lv, 'role': role, 'url': url})
    browser.close()
print(json.dumps(results, indent=2))
print(f'Saved to: {out}')

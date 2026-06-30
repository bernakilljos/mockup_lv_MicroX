from playwright.sync_api import sync_playwright
import pathlib

root = pathlib.Path(__file__).resolve().parent.parent
out = root / '_qa-v9' / 'final_screens'
out.mkdir(parents=True, exist_ok=True)

# Targets: (lv, role, click_selector_for_modal_test)
targets = [
    ('lv1', 'user', 'table.data-table tbody tr'),
    ('lv2', 'user', '#agentTableBody tr'),
    ('lv3', 'user', '#userEventsTableBody tr'),
    ('lv4', 'user', '.scenario-table-wrap tbody tr'),
    ('lv5', 'user', None),
    ('lv6', 'user', '.cycle-item'),
    ('lv7', 'user', None),
]

results = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.add_init_script("""
        localStorage.setItem('mrx_role', 'c');
        localStorage.setItem('mrx_employee_id', 'EMP001');
        localStorage.setItem('mrx_login_time', String(Date.now()));
    """)
    for lv, role, sel in targets:
        url = f'file:///{(root / lv / f"{role}.html").as_posix()}'
        page.goto(url, wait_until='networkidle')
        page.wait_for_timeout(1500)
        # Full page first
        page.screenshot(path=str(out / f'{lv}-{role}-page.png'), full_page=False)

        # Count modals BEFORE click
        modals_before = page.evaluate("""
            () => ({
                mrxx: !!document.getElementById('mrxx-modal-bd') && document.getElementById('mrxx-modal-bd').style.display === 'flex',
                count: document.querySelectorAll('.modal.active, .modal.show, .reasoning-modal.active, [class*="modal"][style*="display: flex"]').length
            })
        """)

        # Click first table row if selector available
        modal_after = None
        if sel:
            try:
                page.click(sel + ':first-child', timeout=3000)
                page.wait_for_timeout(600)
                modal_after = page.evaluate("""
                    () => {
                        const mrxxBd = document.getElementById('mrxx-modal-bd');
                        const mrxxOpen = mrxxBd && (mrxxBd.style.display === 'flex' || mrxxBd.style.display === 'block');
                        const others = Array.from(document.querySelectorAll('.modal.active, .modal.show, .reasoning-modal.active'));
                        const visible = others.filter(m => {
                            const cs = getComputedStyle(m);
                            return cs.display !== 'none' && cs.visibility !== 'hidden';
                        });
                        return {
                            mrxxOpen: mrxxOpen,
                            otherCount: visible.length,
                            otherIds: visible.map(m => m.id || m.className)
                        };
                    }
                """)
                page.screenshot(path=str(out / f'{lv}-{role}-modal.png'), full_page=False)
            except Exception as e:
                modal_after = {'error': str(e)}
        results.append({
            'lv': lv, 'role': role,
            'modals_before': modals_before,
            'modal_after_click': modal_after
        })
    browser.close()

import json
print(json.dumps(results, indent=2, ensure_ascii=False))

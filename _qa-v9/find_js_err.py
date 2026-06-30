"""JS syntax error 위치 진단"""
import os
os.environ['PYTHONIOENCODING']='utf-8'
from playwright.sync_api import sync_playwright
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    ctx = b.new_context(viewport={'width':1440,'height':900})
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: print('PE:', str(e)))
    pg.on('console', lambda m: (print('C.'+m.type+':', m.text[:250]) if m.type in ('error','warning') else None))
    url = 'file:///' + str((BASE/'index-c.html')).replace('\\','/')
    pg.goto(url, wait_until='domcontentloaded', timeout=10000)
    pg.wait_for_timeout(2000)
    b.close()

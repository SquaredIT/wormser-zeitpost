"""Prüft Layout, Entwürfe und PNG-Export mit dem lokalen Server auf Port 8117."""
import os
from pathlib import Path
from struct import unpack
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


def ready(page):
    page.wait_for_selector('#save:enabled', timeout=15000)
    assert page.locator('#panel').evaluate('el => el.scrollWidth <= el.clientWidth')


def export(page, folder, size):
    ready(page)
    with page.expect_download() as save:
        page.click('#save')
    dest = Path(folder) / save.value.suggested_filename
    save.value.save_as(dest)
    data = dest.read_bytes()
    assert data.startswith(b'\x89PNG\r\n\x1a\n') and unpack('>II', data[16:24]) == size
    assert len(data) > 40000


def check(browser, folder, width):
    page = browser.new_page(viewport={'width': width, 'height': 720}, is_mobile=width <= 760,
                            has_touch=width <= 760, reduced_motion='reduce')
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8117/#bruecke')
    page.click('.write')
    ready(page)
    assert page.locator('.formats [aria-pressed=true]').get_attribute('data-format') == (
        'portrait' if width <= 760 else 'landscape')
    # Measure ink, including ascenders and descenders, in the exported coordinate system.
    page.evaluate("""() => {
      const proto=CanvasRenderingContext2D.prototype, drawText=proto.fillText;
      proto.fillText=function(text,x,y,...args){
        if(this.canvas.id==='card' && text && this.font.includes('Hand')){
          const m=this.measureText(text), portrait=this.canvas.width===1200;
          const left=portrait?40:960,top=portrait?910:360,right=this.canvas.width-30,bottom=this.canvas.height-28;
          if(x-m.actualBoundingBoxLeft<left || x+m.actualBoundingBoxRight>right ||
             y-m.actualBoundingBoxAscent<top || y+m.actualBoundingBoxDescent>bottom)
            window.overflow.push(text);
          window.lines++;
        }
        drawText.call(this,text,x,y,...args);
      };
      window.overflow=[];window.lines=0
    }""")
    for mode, size in [('portrait', (1200, 1500)), ('landscape', (1800, 1120))]:
        page.click('[data-format='+mode+']')
        page.click('#example')
        ready(page)
        for i in range(9):
            page.select_option('#motive', str(i))
            ready(page)
            assert page.locator('#greet').input_value() == page.evaluate('stops[cardIndex].greeting')
        value = ('Liebe Grüße vom Rhein! Wir sehen uns am Marktplatz. ' * 3)[:148]
        for msg in [value, 'W'*148, 'ÄÖÜ\n'*37, 'Viele Grüße!\n\nDein Anton']:
            page.fill('#greet', msg)
            ready(page)
        page.select_option('#motive', '1')
        assert page.locator('#greet').input_value() == msg
        export(page, folder, size)
    assert page.evaluate('window.lines') > 18
    assert not page.evaluate('window.overflow')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        for width in (320, 390, 768, 1366):
            check(browser, folder, width)
        browser.close()

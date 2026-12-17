"""Optionaler Test mit Playwright und Chromium gegen die lokal laufende Zeitpost."""
import os

from playwright.sync_api import sync_playwright


def check_drag(page, session):
    pair = page.locator('.pair')
    rect = pair.bounding_box()
    value = page.locator('#swipe')
    y = rect['y'] + rect['height'] / 2

    def touch(action, percent=0, dy=0):
        x = rect['x'] + rect['width'] * percent / 100
        points = [] if action in ('End', 'Cancel') else [{'x': x, 'y': y + dy}]
        session.send('Input.dispatchTouchEvent', {'type': 'touch' + action, 'touchPoints': points})

    # Check the moving edge while the finger is still down, including sub-percent steps.
    touch('Start', int(value.input_value()))
    page.wait_for_timeout(550)
    for pos in [32, 13, 61.3, 61.7, 85, 103, 27]:
        touch('Move', pos)
        expected = rect['x'] + rect['width'] * min(pos, 100) / 100
        page.wait_for_function("""x => {
            const edge = document.querySelector('.divider').getBoundingClientRect()
            return Math.abs(edge.x + edge.width/2 - x) < 0.6
        }""", arg=expected, timeout=1000)
    touch('End')
    assert value.input_value() == '27'
    touch('Start', 90)
    touch('Cancel')
    assert value.input_value() == '27'
    touch('Start', 70)
    touch('End')
    assert value.input_value() == '70'
    value.press('ArrowLeft')
    assert value.input_value() == '69'

    touch('Start', 16)
    for dy in [-3, -9, -18, -40, -75]:
        touch('Move', 16, dy)
    touch('End')
    page.wait_for_function("document.querySelector('#panel').scrollTop > 0")
    assert value.input_value() == '69'


def check_mobile(base):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        page = browser.new_page(viewport={'width': 390, 'height': 650},
                                has_touch=True, is_mobile=True, reduced_motion='reduce')
        session = page.context.new_cdp_session(page)
        page.goto(base + '#bruecke', wait_until='networkidle')
        for width in (320, 390, 768, 1366):
            page.set_viewport_size({'width': width, 'height': 650})
            source = page.locator('footer .source-link')
            assert source.is_visible()
            assert source.get_attribute('href') == 'https://github.com/SquaredIT/wormser-zeitpost'
            assert 'noreferrer' in source.get_attribute('rel').split()
            assert page.locator('footer .byline').evaluate('(row) => row.scrollWidth <= row.clientWidth')
        page.set_viewport_size({'width': 390, 'height': 650})
        page.tap('#about')
        info_source = page.locator('.aboutbody .source-link')
        assert info_source.is_visible()
        assert info_source.get_attribute('href') == source.get_attribute('href')
        page.click('.close')
        page.locator('.compare').first.tap()
        check_drag(page, session)
        page.click('.close')
        page.click('#cityalbum')
        page.click('[data-plate="marktplatz"]')
        check_drag(page, session)
        page.click('.close')
        page.wait_for_url(base + '#bruecke')
        page.tap('#airView')
        page.wait_for_selector('.air-pair')
        assert page.url.endswith('#luftbilder/bruecke')
        check_drag(page, session)
        page.tap('[data-area="bahnhof"]')
        page.tap('[data-years="1997-2003"]')
        page.tap('#airZoom')
        assert page.url.endswith('#luftbilder/bahnhof/1997-2003')
        assert page.locator('.air-scale').inner_text() == '50 m'
        assert page.locator('.air-after img').get_attribute('src') == 'luftbilder/bahnhof/2003.jpg'
        page.go_back()
        page.wait_for_selector('#panel', state='hidden')
        assert page.url.endswith('#bruecke')
        assert not page.context.cookies()
        assert page.evaluate('caches.keys()') == []
        assert page.evaluate('navigator.serviceWorker.getRegistrations()') == []
        browser.close()


if __name__ == '__main__':
    check_mobile('http://127.0.0.1:8117/')

"""Optionaler Test mit Playwright und Chromium gegen die lokal laufende Zeitpost."""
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
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={'width': 390, 'height': 650},
                                has_touch=True, is_mobile=True, reduced_motion='reduce')
        session = page.context.new_cdp_session(page)
        page.goto(base + '#bruecke', wait_until='networkidle')
        page.locator('.compare').first.tap()
        check_drag(page, session)
        page.click('.close')
        page.click('#cityalbum')
        page.click('[data-plate="marktplatz"]')
        check_drag(page, session)
        assert not page.context.cookies()
        assert page.evaluate('caches.keys()') == []
        assert page.evaluate('navigator.serviceWorker.getRegistrations()') == []
        browser.close()


if __name__ == '__main__':
    check_mobile('http://127.0.0.1:8117/')

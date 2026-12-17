"""Vorlesen mit echten MP3-Dateien in Chromium testen. Der lokale Server läuft auf Port 8117."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def check_stories(browser, base, width, touch):
    page = browser.new_page(viewport={'width': width, 'height': 720},
                            is_mobile=touch, has_touch=touch, reduced_motion='reduce')
    page.set_default_timeout(5000)
    requests, errors = [], []
    page.on('request', lambda request: requests.append(request.url))
    page.on('pageerror', lambda error: errors.append(str(error)))
    press = page.tap if touch else page.click
    page.goto(base + '#bruecke')
    stories = page.evaluate('stops.map(s => s.id)')
    assert len(stories) == 9 and stories[0] == 'bruecke'
    press('.read')
    button = page.locator('#talk')
    player = page.locator('#panel.story audio#narration')

    for i, site in enumerate(stories):
        assert urlsplit(page.url).fragment == site
        url = base + 'audio/' + site + '.mp3'
        expect(button).to_have_text('Vorlesen')
        expect(player).to_have_count(1)
        assert not player.get_attribute('src')
        assert url not in requests, 'Aufnahme vor dem ersten Abspielen geladen'
        audio = player.element_handle()
        press('#talk')
        expect(button).to_have_text('Pause')
        page.wait_for_function('a => !a.paused && a.currentTime > 0 && a.duration > 0', arg=audio)
        assert audio.evaluate('a => a.currentSrc') == url
        assert url in requests
        assert page.locator('#panel').evaluate('el => el.scrollWidth <= el.clientWidth'), site

        if i == 0:
            assert base + 'assets/rhein-leise.mp3' in requests
            press('#readMusic')
            expect(page.locator('#readMusic')).to_have_attribute('aria-pressed', 'false')
            press('#readMusic')
            expect(page.locator('#readMusic')).to_have_attribute('aria-pressed', 'true')
            press('#talk')
            expect(button).to_have_text('Weiter')
            assert audio.evaluate('a => a.paused && a.currentTime > 0')
            offset = audio.evaluate('a => a.currentTime')
            press('#talk')
            expect(button).to_have_text('Pause')
            page.wait_for_function('([a, t]) => !a.paused && a.currentTime > t', arg=[audio, offset])

        press('.nextstory' if i < len(stories) - 1 else '#panel .close')
        # Auch die aus dem Dialog entfernte Aufnahme muss gestoppt sein.
        page.wait_for_function("a => a.paused && !a.getAttribute('src')", arg=audio)
        audio.dispose()

    expect(page.locator('#panel')).to_be_hidden()
    if page.evaluate('!!window.speechSynthesis && !!window.SpeechSynthesisUtterance'):
        page.route('**/audio/*.mp3', lambda route: route.abort())
        press('.read')
        press('#talk')
        expect(button).to_have_text('Gerätestimme')
        press('#panel .close')

    external = [url for url in requests if urlsplit(url).scheme in ('http', 'https')
                and urlsplit(url).netloc != urlsplit(base).netloc]
    assert not external, external
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        for width, touch in ((320, True), (1366, False)):
            check_stories(browser, 'http://127.0.0.1:8117/', width, touch)
        browser.close()

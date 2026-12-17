"""Mit echten lokalen Aufnahmen alle Szenenwechsel beschleunigt testen."""
import os

from playwright.sync_api import expect, sync_playwright


def run(browser, base):
    page = browser.new_page(viewport={'width': 320, 'height': 650},
                            has_touch=True, is_mobile=True, reduced_motion='reduce')
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + '#bruecke')
    page.tap('.watch')
    track = page.locator('#filmVoice')
    play = page.locator('#play')
    page.wait_for_function('!document.querySelector("#river").paused')
    page.tap('#fvolume')
    expect(page.locator('#fvolume')).to_have_attribute('aria-pressed', 'false')
    assert page.locator('#river').evaluate('el => el.paused')
    page.tap('#fvolume')
    page.tap('#fvoice')
    assert track.evaluate('el => el.paused')
    page.tap('#fvoice')
    page.tap('#play')
    assert track.evaluate('el => el.paused')
    page.tap('#play')
    for index in range(1, 19):
        expect(page.locator('#counter')).to_have_text(f'{index} / 18', timeout=10000)
        url = f'audio/zeitreise/{index:02}.mp3'
        expect(track).to_have_attribute('src', url)
        page.wait_for_function('''url=>{
          const el=document.querySelector('#filmVoice');
          return el.currentSrc.endsWith(url) && el.duration>1 && el.currentTime>0 && !el.paused
        }''', arg=url)
        assert page.locator('#panel').evaluate('el=>el.scrollWidth<=el.clientWidth')
        assert page.locator('#filmhead').inner_text() == page.evaluate(f'chronology[{index-1}][1]')
        track.evaluate('el => { el.playbackRate = 5 }')
    expect(play).to_have_attribute('aria-label', 'Wiederholen', timeout=10000)
    page.tap('#play')
    expect(page.locator('#counter')).to_have_text('1 / 18')
    page.tap('#fnext')
    expect(page.locator('#counter')).to_have_text('2 / 18')
    page.tap('#fprev')
    expect(page.locator('#counter')).to_have_text('1 / 18')
    page.tap('.close')
    page.wait_for_function('document.querySelector("#river").paused && document.querySelector("#filmVoice").paused')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        run(browser, 'http://127.0.0.1:8117/')
        browser.close()

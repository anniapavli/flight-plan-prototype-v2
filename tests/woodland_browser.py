"""Focused Chromium checks on the subdirectory build. No screenshots."""
import shutil
from playwright.sync_api import sync_playwright

base='http://localhost:4212/flight-plan-prototype-v2/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport={'width':393,'height':852},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    q=p.locator
    tap=p.tap
    key=p.keyboard.press
    def step(i):
        assert q('#wood').get_attribute('data-step')==str(i),errors
        assert q('.phone').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        assert not q('a[href],#mobile img[src*="photos/"]').count()
        if 1<=i<=3:
            bg=q('#w-bg')
            bg.evaluate('e=>e.decode()')
            assert '/artwork/v2/' in bg.get_attribute('src')
            assert bg.evaluate('e=>e.offsetWidth>=393 && e.offsetHeight>=852')
        print(i,q('#wood h1').inner_text(),q('.phone').evaluate('e=>e.scrollHeight'))
    def forward():
        q('#w-next').press('Enter')
    def inspect(i):
        q(f'[data-tree="{i}"]').press('Enter')
    def check_cards():
        for i in range(5):
            q('#choices button').nth(i).tap()
            tap('#turn')
            photos=q('#side .spot img')
            assert photos.count()==(2 if i<3 else 1)
            for photo in photos.all():
                assert photo.get_attribute('alt')
                photo.evaluate('e=>e.decode()')
            assert not q('a[href]').count()
            p.wait_for_function("document.querySelector('#side canvas').getContext('2d').getImageData(0,0,100,100).data.some(x=>x)")
            if i in (0,3,4):
                with p.expect_download() as dl: tap('#save')
                assert dl.value.path().stat().st_size>100000
            tap('#turn')
            assert not q('#side .spot').count()
        key('Escape')
    p.goto(base)
    for bird in ['swift','woodpecker']:
        tap('#open-'+bird)
        tap('#bird-wings')
        assert not q('#bird .spot, #bird a, #bird img[src*="photos/"]').count()
        key('Escape')
    tap('#promise-0')
    check_cards()
    tap('#open-qr')
    p.wait_for_url(base+'#mobile')
    tap('#missions .fp-btn')
    step(0)
    assert 'Endangered' in q('#w-scene').inner_text()
    forward()
    step(1)
    assert q('#w-next').is_disabled()
    tap('[data-plant="2"]')
    tap('[data-spot="0"]')
    tap('[data-plant="3"]')
    tap('[data-spot="1"]')
    tap('#check-spots')
    assert q('#w-feedback').get_attribute('data-status')=='retry'
    tap('#clear-spots')
    p.drag_and_drop('[data-plant="0"]','[data-spot="1"]')
    assert q('[data-plant="0"]').is_disabled()
    q('[data-plant="1"]').press('Enter')
    q('[data-spot="0"]').press('Space')
    tap('#check-spots')
    assert 'future' in q('.clearing').get_attribute('src')
    forward()
    step(2)
    tap('[data-tree="0"]')
    q('#w-clue button').nth(1).tap()
    assert q('#w-next').is_disabled()
    q('#w-clue button').first.tap()
    box=q('.panorama').bounding_box()
    p.mouse.move(box['x']+230,box['y']+80)
    p.mouse.down()
    p.mouse.move(box['x']+90,box['y']+80,steps=6)
    p.mouse.up()
    assert '2 of 3' in q('#w-location').inner_text()
    inspect(1)
    q('#w-clue button').first.tap()
    tap('#w-right')
    inspect(2)
    q('#w-clue button').last.tap()
    forward()
    step(3)
    for i in range(3):
        if i: tap('#w-right')
        inspect(i)
        assert q('#w-clue button').is_disabled()==(i<2)
    for i,kind in [(1,'caution'),(0,'retry'),(1,'caution'),(2,'success')]:
        tap('#w-right' if kind=='success' or (i==1 and '1 of 3' in q('#w-location').inner_text()) else '#w-left')
        tap('#w-clue button')
        assert q('#w-feedback').get_attribute('data-status')==kind
        assert q('#w-next').is_enabled()==(kind=='success')
    tap('#w-back')
    step(2)
    forward()
    forward()
    step(4)
    assert 'physical promise card' in q('.m-sheet__action').inner_text()
    p.get_by_role('button',name='Choose a digital card',exact=True).tap()
    assert q('.phone #promise').is_visible() and q('#mission').is_hidden()
    assert q('.phone #choices button').count()==5
    check_cards()
    assert p.evaluate("document.activeElement.textContent")=='Choose a digital card'
    forward()
    assert p.url.endswith('#mobile/swift')
    tap('#w-back')
    tap('#missions .fp-btn')
    step(4)
    tap('#return-physical')
    assert q('#scene').is_visible()
    tap('#open-qr')
    tap('#missions .fp-btn')
    tap('#w-restart')
    step(0)
    forward()
    assert q('#check-spots').is_disabled()
    p.goto(base+'#mobile/woodpecker')
    p.reload()
    step(0)
    assert not errors,errors
    print('PASS')
    browser.close()

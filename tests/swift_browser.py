"""Focused 393 x 852 Playwright check on the built subdirectory site."""
import shutil
from playwright.sync_api import sync_playwright

base='http://localhost:4213/flight-plan-prototype-v2/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport={'width':393,'height':852},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(3500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    q,tap=p.locator,p.tap
    def stage(i):
        assert q('#wood').get_attribute('data-step')==str(i),errors
        assert not q('#mobile img[src*="photos/"],a[href]').count()
        assert q('.phone').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        if 1<=i<=3:
            bg=q('#w-bg')
            bg.evaluate('e=>e.decode()')
            assert '/artwork/v2/' in bg.get_attribute('src')
            assert bg.evaluate('e=>e.offsetWidth>=393 && e.offsetHeight>=852')
        print(q('#wood h1').inner_text(),q('.phone').evaluate('e=>e.scrollHeight'))
    def forward():
        q('#w-next').press('Enter')
    def decide(i):
        q('[data-decision]').nth(i).tap()
        assert q('#w-feedback').get_attribute('data-status')==['retry','caution','success'][i]
        assert q('#w-next').is_enabled()==(i==2)
    def plant(i,n):
        q('[data-plant]').nth(i).tap()
        q('[data-spot]').nth(n).tap()
    p.goto(base)
    tap('#open-qr')
    q('#missions .fp-btn').last.tap()
    stage(0)
    assert 'Threatened in Canada' in q('#w-scene').inner_text()
    forward()
    stage(1)
    tap('[data-view="0"]')
    assert q('[data-decision]').first.is_disabled()
    q('[data-view="1"]').press('Space')
    assert q('.cutaway').is_visible()
    decide(0)
    assert q('.cap').is_visible()
    decide(1)
    assert q('.cap').is_hidden()
    decide(2)
    forward()
    stage(2)
    for width,height in [(320,640),(375,812),(430,932),(393,852)]:
        p.set_viewport_size(dict(width=width,height=height))
        assert p.evaluate('''()=>{
          const bg=document.querySelector('#w-bg').getBoundingClientRect();
          const tray=document.querySelector('.plant-options').getBoundingClientRect();
          return [...document.querySelectorAll('.pots button')].every((button,i)=>{
            const pot=button.querySelector('.pot').getBoundingClientRect();
            const x=bg.left+bg.width*(i+.5)/3, y=bg.top+bg.height*.711;
            return Math.abs(pot.left+pot.width/2-x)<2 && Math.abs(pot.bottom-pot.height*.15-y)<3
              && tray.top>=button.getBoundingClientRect().bottom
              && document.elementFromPoint(x,y)?.closest('button')===button;
          });
        }''')
    assert q('#check-spots').is_disabled()
    plant(3,0)
    plant(4,1)
    plant(2,2)
    tap('#check-spots')
    assert q('#w-next').is_disabled() and q('.feeding').is_hidden()
    tap('[data-spot="1"]')
    assert q('#check-spots').is_disabled()
    plant(0,1)
    tap('#check-spots')
    assert q('#w-feedback').get_attribute('data-status')=='caution'
    tap('#clear-spots')
    p.drag_and_drop('[data-plant="1"]','[data-spot="2"]')
    assert q('[data-plant="1"]').is_disabled()
    q('[data-plant="0"]').press('Enter')
    q('[data-spot="0"]').press('Enter')
    plant(2,1)
    assert q('.air-bug:visible').count()==3 and q('#w-next').is_disabled()
    tap('#check-spots')
    assert q('.feeding').is_visible() and q('.feeding').evaluate('e=>!e.getAnimations().length')
    tap('#clear-spots')
    p.emulate_media(reduced_motion='no-preference')
    for i in range(3): plant(i,i)
    tap('#check-spots')
    assert q('.feeding').evaluate('e=>e.getAnimations().length')
    assert q('#w-next').is_enabled()
    p.emulate_media(reduced_motion='reduce')
    forward()
    stage(3)
    for i in range(3):
        decide(i)
        assert q('.air-bug:visible').count()==i+1
        assert q('.sprayer').is_visible()==(i<2)
    tap('#w-back')
    stage(2)
    forward()
    forward()
    stage(4)
    assert 'physical promise card' in q('.m-sheet__action').inner_text()
    p.get_by_role('button',name='Choose a digital card',exact=True).tap()
    assert q('.phone #promise').is_visible() and q('#mission').is_hidden()
    assert q('.phone #choices button').count()==5
    tap('#turn')
    assert q('.spot img').get_attribute('src').endswith('swift-real.webp')
    assert not q('a[href]').count()
    tap('#promise .close-btn')
    stage(4)
    assert q('#mission').is_visible()
    forward()
    assert p.url.endswith('#mobile/woodpecker')
    tap('#w-back')
    q('#missions .fp-btn').last.tap()
    stage(4)
    tap('#return-physical')
    assert q('#scene').is_visible()
    tap('#open-qr')
    q('#missions .fp-btn').last.tap()
    p.get_by_role('button',name='Replay Chimney Swift').tap()
    stage(0)
    forward()
    assert q('[data-decision]').last.is_disabled()
    tap('[data-view="0"]')
    tap('#w-restart')
    stage(0)
    assert not errors,errors
    print('PASS')
    browser.close()

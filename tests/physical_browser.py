"""Run from project root with the two dist servers in BUILD_STATUS.md and Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
import sys

shots = Path('screenshots')
shots.mkdir(exist_ok=True)
errors = []
pw = sync_playwright().start()
browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
root = 'http://localhost:4180/'
sub = 'http://localhost:4181/flight-plan-prototype-v2/'

def start(w,h,base,reduced=True):
    global page,click,key,q
    page = browser.new_page(viewport={'width':w,'height':h},has_touch=w<900,
                            reduced_motion='reduce' if reduced else 'no-preference')
    page.set_default_timeout(4000)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
    page.goto(base)
    click,key,q = page.click,page.keyboard.press,page.locator

def shot(name):
    page.evaluate('document.fonts.ready')
    page.evaluate('Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode()))')
    page.wait_for_timeout(110)
    page.screenshot(path=shots/(name+'.jpg'),quality=88)

def close():
    key('Escape')
    assert q('.closeup:visible').count()==0

def drag(sel,dx,dy,cancel=False):
    box=q(sel).bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+dx,y+dy,steps=8)
    if cancel:
        q(sel).evaluate("e=>e.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1}))")
    page.mouse.up()

def check_layout():
    el=q('.closeup:visible')
    assert el.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),el.get_attribute('id')
    assert el.get_attribute('aria-labelledby')
    assert q('.closeup:visible .close-btn:focus').count()==1
    key('Shift+Tab')
    assert el.evaluate('e=>e.contains(document.activeElement) && getComputedStyle(document.activeElement).outlineStyle!="none"')
    key('Tab')
    assert q('.closeup:visible .close-btn:focus').count()==1
    el.evaluate('e=>e.scrollTop=0')

def regression():
    start(1440,900,root)
    shot('01-exhibition')
    click('#open-food')
    shot('02-food')
    assert q('#puzzle button').count()==6 and q('#slots .slot').count()==3
    click('.left[data-id=beetle]')
    click('.right[data-id=acorn]')
    assert '0/3' in q('#feedback').inner_text()
    page.drag_and_drop('.left[data-id=beetle]','.right[data-id=beetle]')
    assert q('.joined').count()==1
    close()
    click('#open-food')
    assert q('.joined').count()==1
    for item in ('berries','acorn'):
        assert q('#summary').is_hidden()
        for half in ('right','left'):
            q('.'+half+'[data-id='+item+']').press('Enter')
    assert q('#summary').is_visible()
    shot('04-food-complete')
    click('#reset')
    assert q('.joined').count()==0
    close()
    click('#open-maze')
    drag('#insect',0,-150)
    assert 'right' in q('#maze-status').inner_text()
    shot('05-maze')
    key('ArrowRight')
    close()
    click('#open-maze')
    assert 'up' in q('#maze-status').inner_text()
    for direction in ['Right','Up','Left']:
        click('[data-dir='+direction+']')
    assert 'Dead end' in q('#maze-status').inner_text()
    shot('06-maze-dead-end')
    for d in ['Right','Down','Left','Up','Right','Up','Right']:
        assert q('#maze-summary').is_hidden()
        key('Arrow'+d)
    assert q('#maze-summary').is_visible()
    assert not q('#delivery').evaluate('e=>e.getAnimations().length')
    shot('07-chicks-fed')
    click('#maze-reset')
    assert q('#maze-summary').is_hidden()
    close()
    click('#open-housing')
    q('#prediction').select_option(index=1)
    shot('08-prediction')
    flaps=q('.flap').all()
    for i in [1,2,1,1]:
        flaps[i].press('Space')
        assert q('#housing-summary').is_hidden()
    close()
    click('#open-housing')
    assert q('.flap[aria-expanded=true]').count()==2
    assert q('#prediction').input_value()=='Turbine roof vent'
    shot('09-two-flaps')
    flaps[0].click()
    assert q('#housing-summary').is_visible()
    shot('10-housing')
    click('#housing-reset')
    assert q('#prediction').is_enabled() and q('#housing-summary').is_hidden()
    assert not q('.flap[aria-expanded=true]').count()
    close()
    click('#open-pull')
    shot('11-insects')
    moth='[aria-label="Hanging moth"]'
    drag(moth,0,22)
    drag(moth,0,80,True)
    assert not q('.tether span').first.inner_text()
    drag(moth,0,75)
    assert q('.tether span').first.inner_text()=='Explored'
    assert 'translateY(0px)' in q(moth).get_attribute('style')
    close()
    click('#open-pull')
    for i in [0,2,2,1]:
        assert q('#pull-summary').is_hidden()
        q('.tether button').nth(i).press('Enter')
    assert q('#pull-summary').is_visible()
    shot('12-insects-complete')
    click('#pull-reset')
    assert q('#pull-summary').is_hidden() and not q('#pull-fact').inner_text()
    close()
    for i,id in enumerate(['woodpecker','swift']):
        click('#open-'+id)
        assert ('Threatened' if i else 'Endangered') in q('#bird-status').inner_text()
        shot(str(13+i*2)+'-'+id)
        click('#bird-wings')
        assert q('#bird-art').evaluate('e=>e.classList.contains("spread")')
        assert not q('#bird img[src*="photos/"], #bird a').count()
        q('#bird').evaluate('e=>e.scrollTop=e.scrollHeight')
        shot(str(14+i*2)+'-'+id+'-wings')
        close()
    click('#open-arch')
    shot('17-arch')
    assert not q('#arch .profiles, #card-detail, [data-earned]').count()
    click('#arch-promise')
    assert q('#promise').is_visible()
    key('Escape')
    assert q('#arch-promise:focus').count()
    assert q('#arch').is_visible()
    close()
    for i in range(5):
        sel='#promise-'+str(i)
        click(sel)
        assert q('#side h2').inner_text()==q('#choices button').nth(i).inner_text()
        shot(f'20-{i+1}-front')
        click('#turn')
        assert q('#side .spot img').count()==(2 if i<3 else 1)
        assert not q('#side a').count()
        shot(f'21-{i+1}-back')
        with page.expect_download() as dl:
            click('#save')
        dl.value.save_as(shots/f'22-{i+1}-saved.png')
        click('#turn')
        assert q('#side img').is_visible()
        close()
        assert q(sel+':focus').count()
    click('#promise-0')
    for i in range(5):
        q('.stacks button').nth(i).click()
        assert q('#side h2').inner_text()==q('#choices button').nth(i).inner_text()
    q('#choices button').first.click()
    assert q('#side h2').inner_text()=='Plant for Insects'
    page.evaluate('window.print=()=>window.printCalled=true')
    click('#print')
    assert page.evaluate('window.printCalled')
    page.emulate_media(media='print')
    assert q('#side canvas').is_visible() and q('#choices').is_hidden()
    page.emulate_media(media='screen')
    close()
    click('#open-qr')
    page.wait_for_url(root+'#mobile')
    shot('23-mobile-handoff')
    click('#return-physical')
    assert q('#open-qr:focus').count()
    page.close()
    print('physical sequence passed')

def responsive():
    for w,h in [(1440,900),(1280,800),(393,852),(375,812),(320,700),(852,393)]:
        start(w,h,sub)
        shot(f'24-scene-{w}')
        for button in q('.hotspot').all():
            name=button.get_attribute('id')
            button.evaluate("e=>e.scrollIntoView({inline:'center'})")
            assert button.evaluate("""e=>{let r=e.getBoundingClientRect();
              return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}"""),name
            if name=='open-qr': continue
            if w<900: button.tap()
            else: button.click()
            check_layout()
            if name=='open-housing':
                for flap in q('.flap').all(): flap.click()
                assert q('#housing-summary').is_visible()
            if name=='open-food' and w<900:
                assert q('#puzzle button').count()==6
                for half in ['left','right']: q('.'+half+'[data-id=acorn]').tap()
                assert q('.joined').count()==1
            if name=='open-pull' and w<900:
                for button2 in q('.tether button').all(): button2.tap()
                assert q('#pull-summary').is_visible()
            if w==393 and name in ['open-housing','open-food','open-pull','open-maze','promise-1']:
                shot('25-phone-'+name)
            if name=='open-housing' and w in [1280,852,320]: shot('26-flaps-'+str(w))
            close()
            assert q('#'+name+':focus').count(),name
        print('layout passed',w,h)
        page.close()
    for base in [root,sub]:
        start(375,812,base)
        q('#open-qr').tap()
        page.wait_for_url(base+'#mobile')
        for route in ['#mobile','#mobile/woodpecker','#mobile/swift']:
            page.goto(base+route)
            page.reload()
            q('#mission' if '/' in route else '#selection').wait_for(state='visible')
        page.close()
        print('routes passed',base)

def motion():
    start(1280,800,root,False)
    click('#open-pull')
    page.wait_for_timeout(350)
    for i in range(2):
        drag('[aria-label="Hanging moth"]',0,65)
        assert bool(q('.swoop').first.evaluate('e=>e.getAnimations().length'))==(i==0)
        if i==0:
            q('.swoop').first.evaluate('e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=408}')
            shot('27-swoop')
            q('.swoop').first.evaluate('e=>e.getAnimations()[0].finish()')
    click('#pull-reset')
    assert q('.swoop').first.evaluate('e=>!e.getAnimations().length')
    close()
    click('#open-maze')
    page.wait_for_timeout(350)
    for d in ['Right','Up','Right','Up','Right']: key('Arrow'+d)
    assert q('#delivery').evaluate('e=>e.getAnimations().length')
    q('#delivery').evaluate('e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=577}')
    shot('28-delivery')
    click('#maze-reset')
    assert q('#delivery').evaluate('e=>!e.getAnimations().length')
    page.close()
    print('motion passed')

try:
    if len(sys.argv)==1 or "regression" in sys.argv: regression()
    if len(sys.argv)==1 or "responsive" in sys.argv: responsive()
    if len(sys.argv)==1 or "motion" in sys.argv: motion()
    assert not errors,errors
finally:
    print('browser errors',errors)
    browser.close()
    pw.stop()

import { reveal } from './feedback.js';
import * as wood from './logic/woodpecker.js';
import * as swift from './logic/swift.js';
import { birds } from './logic/arch.js';
import { renderSwift, syncSwift, help as swiftHelp } from './swift.js';
import { planting, syncPlanting, survey, help as woodlandHelp } from './woodland.js';
import { openPromise } from './promises.js';

const root = document.querySelector('#wood');
const get = selector => root.querySelector(selector);
const scene = get('#w-scene');
const next = get('#w-next');
const read = get('#w-read');
const heading = get('h1');
const help = get('#w-help');
const question = get('.m-question');
const feedback = get('#w-feedback');
const result = get('#w-result');
const actions = get('#w-actions');
const overall = get('#overall');
const returnLink = document.querySelector('#return-physical');

const woodTitles = ['Protect the Woodland','Restore the Food Supply','Protect Nesting Sites','Balance Development and Conservation','Woodland mission complete'];
const swiftTitles = ['Protect the Skies','Save a Nesting Site','Build an Insect-Friendly Balcony','Skip the Spray','Skies mission complete'];

// Supplied artwork for each mission. Pictures are decorative; the text beside them says the same.
const ART = {
  woodpecker: {
    hero: '/artwork/B06_W01_woodpecker-perched.png',
    bg: ['/artwork/v2/V2_B04_01_woodland-restoration-base.png','/artwork/v2/V2_B04_02_woodland-restoration-future.png'],
    steps: woodTitles.slice(1,4),
    intro: '<strong>Red-headed Woodpecker</strong><br>'+birds.woodpecker.status+'<br>Removing mature and standing dead trees for development can take away nesting cavities and food. Help this bird find both.',
    done: '<ul class="m-takeaways" aria-label="Three takeaways"><li>Native shrubs and oaks provide berries, acorns and insects as they grow.</li><li>Keep safe standing dead trees for nesting. Ask professionals about hazards.</li><li>Ecological assessment can help planners avoid potential nests and keep woodland connected.</li></ul>'
  },
  swift: {
    hero: '/artwork/v2/V2_B01_01_swift-glide.png',
    bg: ['/artwork/v2/V2_B06_01_chimney-exterior.png','/artwork/v2/V2_B06_05_community-garden-base.png'],
    steps: swiftTitles.slice(1,4),
    intro: '<strong>Chimney Swift</strong><br>'+birds.swift.status+'<br>These long-winged birds catch insects in flight. Capping, lining or removing suitable chimneys can take away nests. Fewer insects mean less food.',
    done: '<ul class="m-takeaways" aria-label="Three takeaways"><li>Ask experts to check for nesting swifts and plan safe maintenance timing.</li><li>Native flowers blooming in different seasons support flying insects.</li><li>Identify plant problems first. Avoid unnecessary sprays to protect the swift’s food.</li></ul>'
  }
};
const states = {woodpecker:wood.initial(),swift:swift.initial()};
const completed = new Set();
let id, state, isSwift, sites, titles, ready, update, art;
const position = () => state.stage===3 ? state.plan : state.tree;
const otherBird = () => isSwift ? 'woodpecker' : 'swift';
let route;
let speech;
const synth = window.speechSynthesis;

function setReadLabel(text) { read.setAttribute('aria-label', text); read.title = text; }
export function stopReading() {
  if (speech) synth.cancel();
  speech = null;
  read.setAttribute('aria-pressed','false');
  setReadLabel(read.disabled ? 'Read aloud is not available in this browser' : 'Read aloud');
}
read.disabled = !synth || !window.SpeechSynthesisUtterance;
stopReading();
read.onclick = () => {
  if (speech) return stopReading();
  const text = [...scene.children].map(el => el.classList.contains('panorama')
    ? sites[position()][0] : el.hidden ? '' : el.innerText);
  const extra = result.hidden ? [] : [get('#w-result-title').innerText, get('#w-fact').innerText];
  const line = new SpeechSynthesisUtterance([heading.innerText, help.innerText, ...text, feedback.innerText, ...extra].filter(Boolean).join('. '));
  speech = line;
  read.setAttribute('aria-pressed','true');
  setReadLabel('Stop reading');
  line.onend = line.onerror = event => {
    if (speech !== line) return;
    speech = null;
    read.disabled = event.type === 'error';
    stopReading();
  };
  synth.speak(line);
};

const img = (src, cls='', pos) => '<img class="'+cls+'" src="'+src+'" alt="" draggable="false"'+(pos?' style="object-position:'+pos+'"':'')+'>';

function sheet(body) {
  return '<div class="m-hero fp-hero-disc">'+img(art.hero)+'</div><div class="fp-sheet m-sheet"><div class="m-sheet__title"></div>'+body+'</div>';
}
function steps(current) {
  return '<ol class="fp-steps">'+art.steps.map((label,i) =>
    '<li class="fp-step'+(i===current?' is-current':'')+'"'+(i===current?' aria-current="step"':'')+'><span class="fp-step__num">'+(i+1)+'</span><span class="fp-step__label">'+label+'</span></li>').join('')+'</ol>';
}

function habitat() {
  const pictures = sites.map(site=>['/artwork/v2/V2_B05_'+site[2]+'.png']);
  const zoom = i => pictures[i][2] ? ' style="transform:'+pictures[i][2]+';transform-origin:'+pictures[i][3]+'"' : '';
  return '<div class="woods panorama m-pan"><div class="track">'+sites.map(([name],i)=>
      '<button data-tree="'+i+'" aria-label="Inspect '+name+'"><span class="m-site"><span class="m-site__frame">'+img(pictures[i][0],'m-site__img',pictures[i][1]).replace('<img ','<img'+zoom(i)+' ')+'</span><span class="m-site__name">'+name+'</span></span></button>'
    ).join('')+'</div></div>'+
    '<div class="w-tools m-pager"><button id="w-left" class="fp-icon-btn" aria-label="Look left"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span id="w-location" aria-live="polite"></span><button id="w-right" class="fp-icon-btn" aria-label="Look right"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>'+
    '<div id="w-clue" class="m-clue"></div>';
}

// Move a persistent element (focus/handlers intact) to where this screen needs it.
const place = (el, parent) => { if (el.parentNode !== parent) parent.append(el); };

function sync() {
  const s = state;
  const i = s.stage;
  // Progress pill
  const done = i===4 ? 3 : Math.max(0,i-1) + (i>=1 && i<=3 && ready(s) ? 1 : 0);
  root.querySelectorAll('.fp-progress__seg').forEach((seg,n) => seg.classList.toggle('is-done', n < done));
  get('#w-segs').setAttribute('aria-label', done+' of 3 challenges done');

  if (i>=1 && i<=3) {
    result.hidden = true;
    if (feedback.parentNode !== root) result.before(feedback);
    const background=get('#w-bg');
    if (isSwift) syncSwift(scene,s,background);
    else if (i===1) syncPlanting(scene,s);
    else survey(scene,s,act);
    if (!isSwift) {
      // Extend the current wide illustration behind the entire phone without
      // cropping the playable foreground or changing its gesture coordinates.
      const source=i===1 ? get('.clearing') : get('[data-tree="'+position()+'"] img');
      if (background.src!==source.src) background.src=source.src;
    }
    const icons={hint:'• ',retry:'↺ ',caution:'△ ',success:'✓ '};
    feedback.className='m-note';
    feedback.dataset.status=s.status;
    feedback.textContent=(icons[s.status] || '')+s.feedback;
    actions.hidden=false;
    next.disabled=!ready(s);
    next.textContent=i===3?'Finish mission':'Continue';
    return;
  }
  delete feedback.dataset.status;
  feedback.textContent='';
  actions.hidden=true;
  next.disabled=false;
  const other=otherBird();
  next.textContent=i===0?'Start challenge 1':
    (completed.has(other)?'Replay ':'Continue to ')+birds[other].name;
}

// Trees and plans: arriving at a tree or plan shows its details and decisions straight away
// (the same 'inspect' action a tap used to send), so no separate tap-to-inspect is needed.
function autoInspect() {
  if (isSwift || (state.stage!==2 && state.stage!==3)) return;
  const seen = state.stage===2 ? state.inspected : state.reviewed;
  if (!seen[position()]) state = states[id] = update(state,'inspect');
}

function act(action,value) {
  stopReading();
  const previous = state;
  const oldPosition = position();
  state = states[id] = update(state,action,value);
  autoInspect();
  if (action==='restart') completed.delete(id);
  if (state.stage===4) completed.add(id);
  if (state.stage !== previous.stage || action==='restart') return render();
  sync();
  if (state.feedback !== previous.feedback) reveal(feedback);
  if (action==='look' && position()!==oldPosition) get('[data-tree="'+position()+'"]').focus({preventScroll:true});
  if (action==='inspect' && !isSwift) {
    const clue=get('#w-clue');
    clue.tabIndex=-1;
    clue.focus({preventScroll:true});
    clue.scrollIntoView({block:'nearest'});
  }
  if (['choose','respond','check'].includes(action) && state.feedback) {
    feedback.tabIndex=-1;
    feedback.focus({preventScroll:true});
    (ready(state)?next:feedback).scrollIntoView({block:'nearest'});
  }
}

function enablePan() {
  const area = get('.panorama');
  const track = get('.track');
  let drag;
  let suppressTap = false;

  area.onpointerdown = e => {
    if (drag || !e.isPrimary || e.button!==0) return;
    // A second gesture can catch the track anywhere during its settle.
    const offset = track.getBoundingClientRect().left-area.getBoundingClientRect().left;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,offset,width:area.clientWidth};
    suppressTap = false;
    track.classList.add('panning');
    track.style.transform = 'translateX('+offset+'px)';
    (e.target.closest('button') || area).setPointerCapture(e.pointerId);
  };
  function settle() {
    drag = null;
    track.classList.remove('panning');
    sync();
  }
  area.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX-drag.x;
    const dy = e.clientY-drag.y;
    if (!suppressTap && Math.max(Math.abs(dx),Math.abs(dy))<7) return;
    if (!suppressTap && Math.abs(dy)>Math.abs(dx)) {
      suppressTap = true;
      settle();
      return;
    }
    suppressTap = true;
    const x = Math.max(-(sites.length-1)*drag.width,Math.min(0,drag.offset+dx));
    track.style.transform = 'translateX('+x+'px)';
  };
  area.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    const delta = drag.x-e.clientX;
    drag = null;
    track.classList.remove('panning');
    if (Math.abs(delta)>30) {
      suppressTap = true;
      act('look',position()+Math.sign(delta));
    } else sync();
  };
  area.onpointercancel = area.onlostpointercapture = e => {
    if (drag?.id === e.pointerId) {
      suppressTap = true;
      settle();
    }
  };
  area.onclick = e => {
    if (e.target.closest('[data-tree]') && (!suppressTap || !e.detail)) act('inspect');
  };
  get('#w-left').onclick = () => act('look',position()-1);
  get('#w-right').onclick = () => act('look',position()+1);

}

function render() {
  const i = state.stage;
  if (!isSwift) sites = i===3 ? wood.plans : wood.trees;
  get('#w-progress').textContent = i===0 ? 'Mission intro' : i===4 ? 'Mission complete' : 'Challenge '+i+' of 3';
  root.dataset.bird = id;
  root.dataset.step = i;
  root.className = 'm-mission '+(isSwift ? 'fp-swift' : 'fp-wood');
  root.closest('#mission').dataset.step = i;
  // Intro and completion sit in the mission's own V2 environment: before, then after.
  if (i===0 || i===4) get('#w-bg').src = art.bg[i===0?0:1];
  actions.before(overall);
  overall.hidden = i!==4 || completed.size!==2;
  returnLink.textContent = i===4 ? 'Finish Flight Plan' : 'Return to exhibition';
  returnLink.hidden = false;
  heading.textContent = titles[i];
  get('#w-restart').hidden = i===0 && (isSwift ? !state.seen.some(Boolean) : !state.slots.some(x=>x!==null));
  help.textContent = '';
  question.hidden = i===0 || i===4;
  heading.className = 'fp-question__title';
  question.prepend(heading);
  place(next, actions);

  if (i===0) {
    scene.innerHTML = sheet('<p class="fp-sheet__body">'+art.intro+'</p>'+steps(0)+'<div class="m-sheet__action"></div>');
  }
  if (!isSwift && i>=1 && i<=3) {
    help.textContent=woodlandHelp[i];
    if (i===1) planting(scene,act);
    else {
      scene.innerHTML=habitat();
      enablePan();
    }
  }
  if (isSwift && i>=1 && i<=3) {
    help.textContent=swiftHelp[i];
    renderSwift(scene,i,act);
  }
  if (i===4) {
    scene.innerHTML = sheet(art.done+'<div class="m-sheet__action"></div>');
    get('.m-sheet__action').append(overall);
    const promise=document.createElement('button');
    const reminder=document.createElement('p');
    reminder.textContent='Pick up a physical promise card at the exhibition to remind you of one way to help. Already left?';
    get('.m-sheet__action').append(reminder);
    promise.className='m-pill';
    promise.textContent='Choose a digital card';
    promise.onclick=()=>{ stopReading(); openPromise(isSwift?4:3,promise); };
    get('.m-sheet__action').append(promise);
    const replay=document.createElement('button');
    replay.className='m-pill';
    replay.textContent='Replay '+birds[id].name;
    replay.onclick=()=>act('restart');
    get('.m-sheet__action').append(replay);
  }
  if (i===0 || i===4) {
    heading.className = '';
    get('.m-sheet__title').append(heading);
    get('.m-sheet__action').append(next);
  }
  sync();
  root.closest('.phone').scrollTop = 0;
  heading.focus({preventScroll:true});
  reveal(scene);
}

get('#w-back').onclick = () => state.stage===0 ? route('#mobile') : act('back');
get('#w-restart').onclick = () => act('restart');
next.onclick = () => {
  if (state.stage!==4) return act('next');
  const other=otherBird();
  if (completed.has(other)) {
    states[other]=(isSwift?wood:swift).initial();
    completed.delete(other);
  }
  route('#mobile/'+other);
};
export function showMission(birdId,navigate) {
  id = birdId;
  state = states[id];
  isSwift = id==='swift';
  art = ART[id];
  titles = isSwift ? swiftTitles : woodTitles;
  ({ready,update} = isSwift ? swift : wood);
  route = navigate;
  render();
}

// Desktop preview: scale the fixed 393 × 852 phone to fit the window instead of reflowing it.
const fitPhone = () => document.documentElement.style.setProperty('--phone-scale', String(Math.min(1, (innerHeight - 32) / 852, (innerWidth - 32) / 393)));
addEventListener('resize', fitPhone);
fitPhone();

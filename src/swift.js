import {plants,maintenance,garden} from './logic/swift.js';
import {bindPlanting} from './planting.js';

const art='/artwork/v2/V2_';
const plant=i=>art+'B07_0'+(i+2)+'_balcony-'+plants[i][2]+'.png';
// The same restored insect illustrations as the physical Pull for Insects station.
const bugs=['B05_I02_moth','B05_I03_fly','B05_I04_gnat'].map((name,i)=>
  '<img class="air-bug bug-'+i+'" src="/artwork/'+name+'.png" alt="">').join('');
const pictures= ['01_chimney-exterior','02_chimney-interior-cutaway','03_chimney-blocking-cap',
  '04_balcony-base','05_community-garden-base','06_garden-sprayer'].map(name=>art+'B06_'+name+'.png');

export const help=[
  '', 'Swifts enter this chimney. The masonry needs attention. Inspect both views before deciding.',
  'Grow early, mid and late blooms where safe and permitted. Drag or tap a plant, then a pot. Tap a planted pot to clear it.',
  'Some leaves in the community garden are damaged. What would you recommend?'
];

function balcony(scene,act) {
  scene.innerHTML=`<div class="sky-frame balcony" role="group" aria-label="Sunny balcony with three planting pots">

    ${bugs}<img class="feeding" hidden src="${art}B01_04_swift-swoop-catch.png" alt="A swift swoops to catch a flying insect">
    <div class="pots">${[0,1,2].map(i=>`<button data-spot="${i}">
      <img class="stem" hidden alt=""><img class="pot" src="${art}B07_01_balcony-empty-pot.png" alt="">
      <span>${i+1}</span></button>`).join('')}</div>
    </div>
    <div class="plant-options">${plants.map(([name,season],i)=>`<button data-plant="${i}">
      <img src="${plant(i)}" alt="" draggable="false"><span>${name}<small>${season}</small></span></button>`).join('')}</div>
    <div class="plant-tools"><button id="clear-spots">Reset pots</button><button id="check-spots">Check blooms</button></div>`;
  bindPlanting(scene,act);
}
export function renderSwift(scene,stage,act) {
  if (stage===2) return balcony(scene,act);
  const nest=stage===1;
  scene.innerHTML=(nest?`<div class="sky-frame chimney">

      <img class="cutaway" hidden src="${pictures[1]}" alt="A twig nest attached to the inside wall">
      <img class="cap" hidden src="${pictures[2]}" alt="A cap blocks the opening">
    </div>
    <div class="views">${['Exterior','Interior'].map((name,i)=>`<button data-view="${i}">Inspect ${name.toLowerCase()}</button>`).join('')}</div>
    <p class="sky-note" role="status"></p>`:
    `<div class="sky-frame garden" role="img" aria-label="Community garden with flowers and vegetables">

      ${bugs}<img class="sprayer" hidden src="${pictures[5]}" alt="Garden sprayer">
    </div><p class="sky-note">Flying insects illustrate food availability. Actual populations vary.</p>`)+
    '<div class="sky-decisions">'+(nest?maintenance:garden).map(([label],i)=>
      '<button data-decision="'+i+'">'+label+'</button>').join('')+'</div>';
  scene.querySelectorAll('[data-view]').forEach((button,i)=>button.onclick=()=>act('inspect',i));
  scene.querySelectorAll('[data-decision]').forEach((button,i)=>button.onclick=()=>act(nest?'choose':'respond',i));
}

export function syncSwift(scene,s,background) {
  const source = s.stage===1 ? pictures[s.view] : pictures[s.stage===2?3:4];
  if (background.getAttribute('src')!==source) background.src=source;
  background.classList.toggle('interior',s.stage===1 && s.view===1);
  const get=selector=>scene.querySelector(selector);
  if (s.stage===1) {
    get('.cutaway').hidden=s.view!==1;

    get('.cap').hidden=s.view!==0 || s.maintenance!==0;
    scene.querySelectorAll('[data-view]').forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(s.view===i && s.seen[i]));
      button.textContent=(s.seen[i]?'✓ ':'Inspect ')+(s.seen[i]?(i?'Interior':'Exterior'):(i?'interior':'exterior'));
    });
    get('.sky-note').textContent=!s.seen[s.view]?'Select each view to inspect the site.':
      s.view===1?'Swifts attach a twig nest to a rough vertical wall with saliva. Check for active nests before work.':
      s.maintenance===0?'A cap would block the entrance.':'Swifts use this open masonry chimney. Repairs could affect their access.';
  }
  if (s.stage===2) {
    scene.querySelectorAll('[data-plant]').forEach((b,i)=>{
      b.disabled=s.slots.includes(i);
      b.setAttribute('aria-pressed',String(s.selected===i));
    });
    scene.querySelectorAll('[data-spot]').forEach((b,i)=>{
      const item=s.slots[i],stem=b.querySelector('.stem');
      stem.hidden=item===null;
      if (item!==null) stem.src=plant(item);
      b.disabled=s.restored;
      b.setAttribute('aria-label','Pot '+(i+1)+', '+(item===null?'empty':plants[item][0])+
        (s.selected!==null?', plant '+plants[s.selected][0]:item!==null && !s.restored?', remove':''));
    });
    get('.plant-options').hidden=get('#check-spots').hidden=s.restored;
    get('#check-spots').disabled=s.slots.includes(null);
    get('.feeding').hidden=!s.restored;
  }
  if (s.stage===3) get('.sprayer').hidden=s.garden===null || s.garden===2;
  scene.querySelectorAll('.air-bug').forEach((bug,i)=>{
    bug.hidden=s.stage===2?!s.slots.includes(i):i>=[1,2,3][s.garden??2];
  });
  const choice=s.stage===1?s.maintenance:s.garden;
  scene.querySelectorAll('[data-decision]').forEach((button,i)=>{
    button.disabled=choice===2 || (s.stage===1 && !s.seen.every(Boolean));
    button.setAttribute('aria-pressed',String(choice===i));
  });
}

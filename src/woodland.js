import { bindPlanting } from './planting.js';
import {plants,trees,plans,decisions} from './logic/woodpecker.js';

const base = '/artwork/v2/V2_B04_';
const image = i => '<img draggable="false" alt="" src="'+base+plants[i][1]+'.png">';
export const help = [
  '', 'Plant for berries and acorns. Drag an item or select it and tap a spot. Tap a filled spot to remove it.',
  'Swipe or use the arrows. Inspect each tree and decide how to manage it.',
  'Inspect all three plans. Then return to the one you recommend and choose it.'
];

export function planting(scene,act) {
  scene.innerHTML = '<div class="planting"><img class="clearing" alt="Woodland clearing with two bare planting spots">'+
    '<button data-spot="0"></button><button data-spot="1"></button><strong hidden>As plants mature</strong></div>'+
    '<div class="plant-options">'+plants.map(([name],i)=>'<button data-plant="'+i+'">'+image(i)+name+'</button>').join('')+'</div>'+
    '<div class="plant-tools"><button id="clear-spots">Reset spots</button><button id="check-spots">Check choices</button></div>';
  bindPlanting(scene,act);
}

export function syncPlanting(scene,s) {
  const get = selector => scene.querySelector(selector);
  const clearing = get('.clearing');
  clearing.src=base+(s.restored?'02_woodland-restoration-future':'01_woodland-restoration-base')+'.png';
  clearing.alt=s.restored?'A berry shrub and young oak growing in the restored woodland':'Woodland clearing with two planting spots';
  get('.planting strong').hidden=!s.restored;
  scene.querySelectorAll('[data-spot]').forEach((b,i)=>{
    const item=s.slots[i];
    b.hidden=s.restored;
    b.innerHTML=item===null?'＋ '+(i+1):image(item);
    b.setAttribute('aria-label','Spot '+(i+1)+(item===null?', empty':', '+plants[item][0])+
      (s.selected!==null?', place '+plants[s.selected][0]:item!==null?', remove':''));
  });
  scene.querySelectorAll('[data-plant]').forEach((b,i)=>{
    b.disabled=s.slots.includes(i);
    b.setAttribute('aria-pressed',String(s.selected===i));
  });
  get('.plant-options').hidden=get('#check-spots').hidden=s.restored;
  get('#check-spots').disabled=s.slots.includes(null);
}

export function survey(scene,s,act) {
  const tree=s.stage===2, i=tree?s.tree:s.plan;
  const items=tree?trees:plans, seen=tree?s.inspected:s.reviewed;
  const count=(tree?s.resolved:seen).filter(Boolean).length;
  const clue=scene.querySelector('#w-clue');
  const label=tree?'Tree':'Plan';
  scene.querySelector('#w-location').textContent=label+' '+(i+1)+' of 3';
  scene.querySelector('#w-left').disabled=i===0;
  scene.querySelector('#w-right').disabled=i===2;
  scene.querySelector('.track').style.transform='translateX('+(-100*i)+'%)';
  scene.querySelectorAll('[data-tree]').forEach((b,n)=>{
    b.inert=n!==i;
    b.querySelector('.m-site__name').textContent=(seen[n]?'':'Inspect · ')+items[n][0];
  });
  clue.innerHTML='<strong>'+count+' of 3 '+(tree?'trees resolved':'plans inspected')+'</strong>';
  if (!seen[i]) return;
  const detail=document.createElement('p');
  detail.textContent=items[i][1];
  clue.append(detail);
  if (tree && s.resolved[i]) {
    detail.textContent+=' ✓ '+(i===2?decisions[2]:decisions[0])+'.';
    return;
  }
  if (!tree && s.protected) {
    detail.textContent+=' ✓ Revised footprint recommended after ecological assessment. Further review is required.';
    return;
  }
  const labels=tree?decisions:['Choose this plan'];
  labels.forEach((text,n)=>{
    const b=document.createElement('button');
    b.textContent=text;
    b.disabled=!tree && count<3;
    b.onclick=()=>act(tree?'choose':'respond',tree?n:i);
    clue.append(b);
  });
}

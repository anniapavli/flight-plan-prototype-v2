import { birds } from './logic/arch.js';
import { promises } from './logic/promises.js';
import { sync } from './exhibit.js';

const panel = document.querySelector('#promise');
const get = selector => panel.querySelector(selector);
const side = get('#side');
const turn = get('#turn');
const status = get('#save-status');
const art = card => '/artwork/v2/' + card.image;
let opener, current, parentPanel;

const credit = 'Photo supplied for this prototype; source to be confirmed.';
const photo = id => '/artwork/v2/photos/'+id+'-real.webp';
const phone = document.querySelector('#mobile .phone');
const home = panel.parentNode;
const sibling = panel.nextSibling;
let phoneScroll=0;

// Reuse the single illustrated QR on the mounted master. No encoded destination.
function drawSymbol(ctx,x,y,size) {
  const master = document.querySelector('.scene-image');
  const w=master.naturalWidth, h=master.naturalHeight;
  ctx.drawImage(master,.395*w,.875*h,.045*w,.079*h,x,y,size,size);
}

export function openPromise(index,button) {
  opener=button;
  parentPanel=button.closest('.closeup');
  if (parentPanel) parentPanel.hidden=true;
  const digital=phone.contains(button);
  if (digital) {
    phoneScroll=phone.scrollTop;
    phone.append(panel);
    phone.scrollTop=0;
  }
  get('.close-btn span').textContent=parentPanel?'Back to information arch':digital?'Back to mission':'Back to exhibition';
  preview(promises[index]);
  panel.hidden=false;
  sync();
  // In the phone the choices are one swipeable row: start with the opened card's chip in view.
  if (digital) get('#choices [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
  get('.close-btn').focus();
}

function preview(card, back = false) {
  current = card;
  status.textContent = '';
  for (const button of panel.querySelectorAll('[data-card]')) {
    button.setAttribute('aria-pressed', String(promises[button.dataset.card] === card));
  }
  // Back priority: the action, the reason, the resource with its illustrated QR, then a small ID reminder.
  side.className = back ? 'is-back' : 'is-front';
  side.innerHTML = '<h2>'+card.title+'</h2>' + (back
    ? '<p class="card-label">My action</p><p class="card-action">'+card.action+'</p>'+
      '<p class="card-label">Why it matters</p><p class="card-fact">'+card.fact+'</p>'+
      '<div class="resource"><canvas width="100" height="100" role="img" aria-label="Illustrated QR code"></canvas><span><strong>'+card.resource+'</strong><small>Simulated QR code</small></span></div>'+
      '<section class="spot"><h3>Spot one in real life</h3>'+card.species.map(id=>
        '<figure><img alt="'+birds[id].alt+'" src="'+photo(id)+'"><figcaption>'+birds[id].name+'</figcaption></figure>').join('')+
      '<small>'+credit+'</small></section>'
    : '<div class="card-art"><img alt="" src="'+art(card)+'"></div><p class="card-flip-hint">Flip for your action</p>');
  if (back) {
    const canvas=side.querySelector('canvas');
    document.querySelector('.scene-image').decode().then(()=>drawSymbol(canvas.getContext('2d'),0,0,100));
  }
  turn.textContent = back ? 'Flip to front' : 'Flip to back';
}
promises.forEach((card,i) => {
  const stack = document.querySelector('#promise-'+i);
  stack.onclick = () => openPromise(i,stack);
  for (const container of ['.stacks','#choices']) {
    const button = document.createElement('button');
    button.dataset.card = i;
    if (container === '.stacks') {
      button.style.left = (5+i*18.1)+'%';
      button.setAttribute('aria-label',card.title);
    } else button.textContent = card.title;
    button.onclick = () => {
      preview(card);
      if (phone.contains(panel) || matchMedia('(max-width:860px)').matches) {
        turn.focus({preventScroll:true});
        side.scrollIntoView({block:'start'});
      }
    };
    get(container).append(button);
  }
});
// In the phone the choices are one horizontal row. Touch and horizontal trackpad swipes scroll it
// natively; this adds mouse dragging and turns a vertical wheel over the row into a sideways scroll.
// Only the row scrolls: the page and the phone frame never move.
{
  const row = get('#choices');
  const inPhone = () => phone.contains(panel) && row.scrollWidth > row.clientWidth;
  let drag = null, dragged = false;
  row.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !inPhone()) return;
    drag = { x: e.clientX, left: row.scrollLeft, id: e.pointerId };
    dragged = false;
  });
  row.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!dragged && Math.abs(dx) > 6) {
      dragged = true;
      row.setPointerCapture(e.pointerId);
      row.classList.add('is-dragging');
    }
    if (dragged) row.scrollLeft = drag.left - dx;
  });
  const end = () => { drag = null; row.classList.remove('is-dragging'); };
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);
  // A drag is not a choice: swallow the click that follows it.
  row.addEventListener('click', e => {
    if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; }
  }, true);
  row.addEventListener('wheel', e => {
    if (!inPhone() || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    const max = row.scrollWidth - row.clientWidth;
    const next = Math.max(0, Math.min(max, row.scrollLeft + e.deltaY));
    if (next === row.scrollLeft) return;
    e.preventDefault();
    row.scrollLeft = next;
  }, { passive: false });
}

get('.close-btn').onclick = () => {
  panel.hidden = true;
  if (parentPanel) parentPanel.hidden=false;
  if (phone.contains(panel)) {
    home.insertBefore(panel,sibling);
    phone.scrollTop=phoneScroll;
  }
  sync();
  opener.focus();
};
turn.onclick = () => preview(current, !side.querySelector('.spot'));
get('#print').onclick = () => {
  preview(current,true);
  window.print();
};

// Save the illustration and both sides' text together, entirely on-device.
// Same order as the card back: action, reason, resource + simulated QR, then the ID reminder.
const ink='#4a2511', soft='#6b4a33', leaf='#17834a', display='"Lilita One", sans-serif', body='Nunito, sans-serif';
function wrap(ctx,text,x,y,width,lineHeight) {
  let line='';
  for (const word of text.split(' ')) {
    if (line && ctx.measureText(line+word).width > width) {
      ctx.fillText(line.trim(),x,y);
      line='';
      y+=lineHeight;
    }
    line+=word+' ';
  }
  ctx.fillText(line.trim(),x,y);
  return y+lineHeight;
}
function roundBox(ctx,x,y,w,h,r,fill,stroke) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x,y,w,h,r) : ctx.rect(x,y,w,h);
  ctx.fillStyle=fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth=6;
    ctx.strokeStyle=stroke;
    ctx.stroke();
  }
}
async function download(card) {
  const image = new Image();
  image.src = art(card);
  await image.decode();
  try {
    await Promise.all([document.fonts.load('400 40px "Lilita One"'),document.fonts.load('800 40px Nunito'),document.fonts.load('700 40px Nunito')]);
  } catch {}
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1850;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(0,0,1080,canvas.height);
  roundBox(ctx,36,48,1008,canvas.height-84,40,'rgba(74,37,17,.18)');
  roundBox(ctx,36,36,1008,canvas.height-84,40,'#fff8e8');
  const x = 84, width = 912;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#b4381a';
  ctx.font = '800 28px '+body;
  ctx.fillText('FLIGHT PLAN  ·  PICK YOUR PROMISE',x,108);
  ctx.fillStyle = leaf;
  ctx.font = '400 72px '+display;
  ctx.fillText(card.title,x,186,width);
  roundBox(ctx,x,220,width,430,30,'#ffe9a8');
  const scale = Math.min(width/image.width,400/image.height);
  ctx.drawImage(image,(1080-image.width*scale)/2,235,image.width*scale,image.height*scale);
  let y = 726;
  const label = text => {
    ctx.fillStyle = '#b4381a';
    ctx.font = '800 26px '+body;
    ctx.fillText(text.toUpperCase(),x,y);
    y += 50;
  };
  label('My action');
  ctx.fillStyle = ink;
  ctx.font = '800 44px '+body;
  y = wrap(ctx,card.action,x,y,width,58)+14;
  label('Why it matters');
  ctx.fillStyle = soft;
  ctx.font = '700 36px '+body;
  y = wrap(ctx,card.fact,x,y,width,48)+20;
  const photos=card.species.map(id=>Object.assign(new Image(),{src:photo(id)}));
  await Promise.all(photos.map(p=>p.decode()));
  roundBox(ctx,x,y,width,160,26,'#ffffff','#e9d9b8');
  drawSymbol(ctx,x+22,y+22,116);
  ctx.fillStyle = ink;
  ctx.font = '400 40px '+display;
  ctx.fillText(card.resource,x+166,y+76,width-190);
  ctx.fillStyle = soft;
  ctx.font = '700 28px '+body;
  ctx.fillText('Simulated QR code',x+166,y+118);
  y = Math.max(y+200,1440);
  ctx.fillStyle = '#e9d9b8';
  ctx.fillRect(x,y-36,width,3);
  ctx.fillStyle = ink;
  ctx.font = '400 34px '+display;
  ctx.fillText('Spot one in real life',x,y+4);
  ctx.textAlign='center';
  photos.forEach((p,i)=>{
    const cx=photos.length===1?540:310+460*i;
    const w=Math.min(400,200*p.width/p.height), h=w*p.height/p.width;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(cx-w/2,y+32,w,h,20) : ctx.rect(cx-w/2,y+32,w,h);
    ctx.clip();
    ctx.drawImage(p,cx-w/2,y+32,w,h);
    ctx.restore();
    ctx.fillStyle = ink;
    ctx.font = '800 26px '+body;
    ctx.fillText(birds[card.species[i]].name,cx,y+h+70);
  });
  ctx.fillStyle = soft;
  ctx.font = '700 22px '+body;
  ctx.fillText(credit,540,canvas.height-80,width);
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'Flight Plan - '+card.title+'.png';
  link.click();
}
get('#save').onclick = async () => {
  const card = current;
  try {
    await download(card);
    if (current === card) status.textContent = '↓ Download requested. You can also print this card.';
  } catch {
    status.textContent = 'PNG unavailable. Use Print card instead.';
  }
};

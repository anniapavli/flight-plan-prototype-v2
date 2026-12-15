// Shared tap, keyboard and pointer placement for both habitats.
export function bindPlanting(scene,act) {
  const get = selector => scene.querySelector(selector);
  get('#clear-spots').onclick=()=>act('reset');
  get('#check-spots').onclick=()=>act('check');
  for (const b of scene.querySelectorAll('[data-spot]')) b.onclick=()=>act('place',Number(b.dataset.spot));
  let drag;
  for (const b of scene.querySelectorAll('[data-plant]')) {
    const i=Number(b.dataset.plant);
    let moved=false;
    b.onclick=e=>{ if (!moved || !e.detail) act('select',i); };
    b.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0 || drag) return;
      moved=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove=e=>{
      if (drag?.id!==e.pointerId) return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if (!moved && Math.hypot(dx,dy)<6) return;
      moved=true;
      b.classList.add('plant-drag');
      b.style.transform='translate('+dx+'px,'+dy+'px)';
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      if (drag?.id!==e.pointerId) return;
      drag=null;
      const spot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-spot]');
      b.classList.remove('plant-drag');
      b.style.transform='';
      if (e.type==='pointerup' && moved && spot) {
        act('select',i);
        act('place',Number(spot.dataset.spot));
      }
    };
  }
}


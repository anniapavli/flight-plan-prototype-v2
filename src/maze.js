import { nodes, edges, exits, trace } from './logic/maze.js';
import { sync } from './exhibit.js';

const get = id => document.getElementById(id);
const maze = get('maze');
const token = get('insect');
const board = get('board').querySelector('svg');
const summary = get('maze-summary');
const controls = get('directions');
let point = nodes.start;
let drag;

get('grooves').setAttribute('d', edges.map(([a,b]) => 'M'+nodes[a]+'L'+nodes[b]).join(' '));
for (const [id, [x,y]] of [['origin',nodes.start],['nest',nodes.cavity]]) {
  get(id).setAttribute('cx',x);
  get(id).setAttribute('cy',y);
}

function release() {
  if (!drag) return;
  token.releasePointerCapture(drag.id);
  drag = null;
  token.classList.remove('moving');
}

function render() {
  token.style.left = point[0]/580*100+'%';
  token.style.top = point[1]/420*100+'%';
  const done = point === nodes.cavity;
  const paths = done ? {} : exits(point);
  const directions = Object.keys(paths);
  for (const button of controls.children) {
    button.setAttribute('aria-disabled', String(!paths[button.dataset.dir]));
  }
  const delivered = done && summary.hidden;
  summary.hidden = !done;
  token.hidden = done;
  if (delivered && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    get('delivery').animate([
      {transform:'translate(-130%,70%)',opacity:0},
      {transform:'translate(0,0)',opacity:1,offset:.55},
      {opacity:0}
    ], 1050);
  }
  if (done) release();
  const dead = directions.length === 1 && (point[0] !== nodes.start[0] || point[1] !== nodes.start[1]);
  const message = done ? '✓ You helped feed the chicks!' :
    (dead ? 'Dead end. Trace back ' : 'Available moves: ') + directions.join(', ').toLowerCase() + '.';
  if (get('maze-status').textContent !== message) get('maze-status').textContent = message;
}

function position(event) {
  const p = new DOMPoint(event.clientX,event.clientY).matrixTransform(board.getScreenCTM().inverse());
  return [p.x,p.y];
}

token.onpointerdown = event => {
  if (drag || !summary.hidden || event.button !== 0 || !event.isPrimary) return;
  event.preventDefault();
  if (!maze.contains(document.activeElement)) get("maze-back").focus({preventScroll:true});
  const press = position(event);
  drag = { id:event.pointerId, last:point, offset:press.map((v,i)=>v-point[i]) };
  token.setPointerCapture(drag.id);
  token.classList.add('moving');
};
function move(event) {
  if (event.pointerId !== drag?.id) return;
  // Retain corner samples when the browser batches fast pointer events.
  const samples = event.getCoalescedEvents?.() || [];
  for (const sample of samples.length ? samples : [event]) {
    const aim = position(sample).map((v,i)=>v-drag.offset[i]);
    point = trace(point,drag.last,aim);
    drag.last = aim;
    if (point === nodes.cavity) break;
  }
  render();
}
token.onpointermove = move;
token.onpointerup = event => {
  if (event.pointerId !== drag?.id) return;
  move(event);
  release();
};
token.onlostpointercapture = token.onpointercancel = event => {
  if (event.pointerId === drag?.id) release();
};

function step(direction) {
  if (drag || !summary.hidden) return;
  point = exits(point)[direction] || point;
  render();
}
controls.onclick = event => step(event.target.dataset.dir);
maze.onkeydown = event => {
  if (!event.key.startsWith('Arrow')) return;
  event.preventDefault();
  if (!event.repeat) step(event.key.slice(5));
};

get('open-maze').onclick = () => {
  maze.hidden = false;
  sync();
  get('maze-back').focus();
};
get('maze-back').onclick = () => {
  release();
  get('delivery').getAnimations().forEach(a => a.cancel());
  maze.hidden = true;
  sync();
  get('open-maze').focus();
};
get('maze-reset').onclick = () => {
  release();
  get('delivery').getAnimations().forEach(a => a.cancel());
  point = nodes.start;
  render();
};
render();

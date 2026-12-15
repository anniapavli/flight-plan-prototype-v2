// Exhibition shell: one flattened artwork stays mounted; stations open as
// foreground close-ups over a blurred, darkened copy of the same scene.
import { birds } from './logic/arch.js';

const $ = selector => document.querySelector(selector);
const scene = $('#scene');
const header = $('.scene-header');
const closeups = () => [...document.querySelectorAll('.closeup')];

// Call after any close-up is shown or hidden, before moving focus.
export function sync() {
  const open = closeups().find(section => !section.hidden);
  scene.classList.toggle('dimmed', !!open);
  scene.inert = header.inert = !!open;
  document.documentElement.classList.toggle('overlay-open', !!open);
  if (open) open.scrollTop = 0;
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = closeups().find(section => !section.hidden);
  if (!open) return;
  event.preventDefault();
  open.querySelector('nav .close-btn').click();
});

// Bird inspection: bounded pose change between two supplied illustrations.
const pose = {
  woodpecker: {
    eyebrow: 'Tree · Bird model', accent: 'fp-wood',
    rest: ['/artwork/B06_W01_woodpecker-perched.png', 'Red-headed Woodpecker perched on a branch with wings folded'],
    open: ['/artwork/B06_W02_woodpecker-flying.png', 'Red-headed Woodpecker with wings spread, showing large white wing patches'],
    labels: ['Spread wings', 'Fold wings'],
    notes: ['Wings folded. Look for the all-red head and neck.', 'Wings spread. The big white wing patches are easy to spot in flight.']
  },
  swift: {
    eyebrow: 'Chimney · Bird model', accent: 'fp-swift',
    rest: ['/artwork/v2/V2_B01_01_swift-glide.png', 'Chimney Swift gliding with long, swept-back wings'],
    open: ['/artwork/v2/V2_B01_02_swift-upstroke.png', 'Chimney Swift climbing with wings raised'],
    labels: ['Raise wings', 'Sweep wings back'],
    notes: ['Gliding. Long, curved wings and a short tail help it catch insects in the air.', 'Wings raised. Chimney Swifts spend most of their day flying.']
  }
};
const bird = $('#bird');
const art = $('#bird-art');
const wings = $('#bird-wings');
let current = 'woodpecker';
let opener;

function render(spread) {
  const data = pose[current];
  const [src, alt] = spread ? data.open : data.rest;
  art.src = src;
  art.alt = alt;
  art.classList.toggle('spread', spread);
  wings.setAttribute('aria-pressed', String(spread));
  wings.textContent = data.labels[spread ? 1 : 0];
  $('#bird-pose').textContent = data.notes[spread ? 1 : 0];
}

function inspect(id, button) {
  current = id;
  opener = button;
  const data = pose[id];
  bird.className = 'closeup ' + data.accent;
  $('#bird-eyebrow').textContent = data.eyebrow;
  $('#bird-title').textContent = birds[id].name;
  $('#bird-habitat').textContent = birds[id].habitat;
  $('#bird-food').textContent = birds[id].food;
  // Status reads as a listed-status chip followed by its plain-language meaning.
  const [level, meaning = ''] = birds[id].status.split(' · ');
  const chip = document.createElement('strong');
  chip.textContent = level;
  $('#bird-status').replaceChildren(chip, ' ' + meaning);
  $('#bird-id').textContent = birds[id].identification;
  $('#bird-action').textContent = birds[id].action;
  render(false);
  bird.hidden = false;
  sync();
  $('#bird-back').focus();
}
const toggle = () => render(wings.getAttribute('aria-pressed') !== 'true');
wings.onclick = toggle;
art.onclick = toggle;
$('#open-woodpecker').onclick = event => inspect('woodpecker', event.currentTarget);
$('#open-swift').onclick = event => inspect('swift', event.currentTarget);
$('#bird-back').onclick = () => {
  bird.hidden = true;
  sync();
  opener?.focus();
};

// Completion summaries are screen-reader announcements only; the explanation is permanent copy under each title.

document.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const panel = closeups().find(el => !el.hidden);
  if (!panel) return;
  const items = [...panel.querySelectorAll('button:enabled,select:enabled,a[href]')]
    .filter(el => el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
  const first = items[0], last = items.at(-1);
  if (document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
});

// Portrait screens pan the full artwork sideways. Start centred.
export function centre() {
  scene.scrollLeft = Math.max(0, (scene.scrollWidth - scene.clientWidth) / 2);
  scene.scrollTop = Math.max(0, (scene.scrollHeight - scene.clientHeight) / 2);
}
$('.scene-image').decode?.().then(centre, centre);
addEventListener('resize', centre);

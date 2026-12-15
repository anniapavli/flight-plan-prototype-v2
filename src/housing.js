import { sync } from './exhibit.js';
import { createExploration } from './logic/exploration.js';
const housing = document.querySelector('#housing');
const openHousing = document.querySelector('#open-housing');
const summary = housing.querySelector('#housing-summary');
const panels = [...housing.querySelectorAll('article')];
const explored = createExploration(panels);
const live = housing.querySelector('#housing-live');

function setOpen(panel, open) {
  const button = panel.querySelector('button');
  const info = panel.querySelector('.inside');
  if (open) explored.visit(panel);
  button.setAttribute('aria-expanded', String(open));
  button.querySelector('.grip').textContent = open ? 'Close flap' : 'Lift flap';
  button.querySelector('.visited').textContent = explored.has(panel) ? 'Explored' : '';
  info.setAttribute('aria-hidden', String(!open));
  summary.hidden = !explored.complete;
  housing.querySelector('#read-reveals').innerHTML = panels.filter(p => p.querySelector('.inside').getAttribute('aria-hidden') === 'false')
    .map(p => '<p><strong>'+p.querySelector('h2').textContent+'</strong> · '+p.querySelector('.inside p').textContent+'</p>').join('');
}

for (const panel of panels) {
  const info = panel.querySelector('.inside');
  const button = document.createElement('button');
  button.className = 'flap';
  button.setAttribute('aria-controls', info.id);
  button.innerHTML = '<span class="cover"></span><span class="visited"></span><span class="grip"></span>';
  button.querySelector('.cover').textContent = panel.querySelector('h2').textContent;
  button.setAttribute('aria-labelledby', info.id + '-title ' + info.id + '-action ' + info.id + '-visited');
  panel.querySelector('h2').id = info.id + '-title';
  button.querySelector('.grip').id = info.id + '-action';
  button.querySelector('.visited').id = info.id + '-visited';
  const short = document.createElement('strong');
  short.className = 'verdict';
  short.textContent = info.querySelector('p').textContent.split(':')[0];
  info.append(short);
  panel.insertBefore(button, info);
  button.onclick = () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    setOpen(panel, open);
    live.textContent = panel.querySelector('h2').textContent + '. ' + (open ? info.querySelector('p').textContent : 'Closed.');
  };
  setOpen(panel, false);
}

housing.querySelector('#housing-reset').onclick = () => {
  explored.clear();
  live.textContent = 'Flaps reset.';
  panels.forEach(panel => setOpen(panel, false));
};

function showHousing(show) {
  housing.hidden = !show;
  sync();
  (show ? housing.querySelector('#housing-back') : openHousing).focus();
}
openHousing.onclick = () => showHousing(true);
housing.querySelector('#housing-back').onclick = () => showHousing(false);

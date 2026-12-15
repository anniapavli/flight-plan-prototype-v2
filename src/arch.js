import { openPromise } from './promises.js';
import { showMission, stopReading } from './mission.js';
import { birds, missionFor } from './logic/arch.js';
import { sync, centre } from './exhibit.js';

const $ = selector => document.querySelector(selector);
const arch = $('#arch');
const mobile = $('#mobile');
let transition;
let returnTo;

// All progress belongs to this page visit. Reload only after explicit confirmation.
const restart = $('#visit-reset');
$('.exhibition').addEventListener('click', event => {
  if (event.target.closest('button')) restart.hidden = false;
});
restart.onclick = () => {
  if (confirm('Clear both missions and all activities for a new visitor?')) {
    window.scrollTo(0,0);
    location.reload();
  }
};
$('#arch-promise').onclick = event => openPromise(0,event.currentTarget);

function exhibition(show) {
  $('.exhibition').hidden = $('header').hidden = !show;
}

function showArch() {
  arch.hidden = false;
  sync();
  $('#arch-back').focus();
}

$('#open-arch').onclick = showArch;
$('#arch-back').onclick = () => {
  arch.hidden = true;
  sync();
  restart.hidden = false;
  $('#open-arch').focus();
};

for (const [id,bird] of Object.entries(birds)) {
  // Mission card (design-system MissionCard): art panel, name, the three challenges, one Let's play button.
  const missionCard = document.createElement('div');
  const steps = id === 'swift' ? 'Protect the Skies · Chimneys, blooms and insects' : 'Protect the Woodland · Food, nesting trees and development';
  missionCard.className = (id === 'swift' ? 'fp-swift' : 'fp-wood')+' fp-mission';
  // V2 environment with the mission's own illustrated bird in front of it.
  const scene = id === 'swift' ? '/artwork/v2/V2_B06_01_chimney-exterior.png' : '/artwork/v2/V2_B04_01_woodland-restoration-base.png';
  const hero = id === 'swift' ? '/artwork/v2/V2_B01_01_swift-glide.png' : '/artwork/B06_W02_woodpecker-flying.png';
  missionCard.innerHTML = '<div class="fp-mission__art m-art"><img class="m-art__scene" src="'+scene+'" alt=""><img class="m-art__bird" src="'+hero+'" alt=""></div>'+
    '<div class="fp-mission__body"><h2 class="fp-mission__title">'+bird.name+'</h2><p class="fp-mission__meta">'+steps+'</p></div>';
  const choice = document.createElement('button');
  choice.className = 'fp-btn fp-btn--sm';
  choice.textContent = "Let's play";
  choice.setAttribute('aria-label', "Let's play: "+bird.name+' mission');
  choice.onclick = () => route('#mobile/'+id);
  missionCard.append(choice);
  $('#missions').append(missionCard);
}

function route(hash) {
  history.replaceState(null,'',location.pathname + location.search + hash);
  const id = missionFor(hash);
  $('#handoff').hidden = true;
  exhibition(false);
  mobile.hidden = false;
  $('#selection').hidden = !!id;
  stopReading();
  $('#mission').hidden = !id;
  $('#return-physical').textContent = 'Return to exhibition';
  $('#return-physical').hidden = false;
  $('#wood').hidden = !id;
  if (id) return showMission(id,route);
  $('.phone').scrollTop = 0;
  $('#selection h1').focus();
}

for (const qr of document.querySelectorAll('.qr')) {
  qr.onclick = () => {
    returnTo = qr.id === 'open-qr' ? qr : $('#open-arch');
    arch.hidden = true;
    sync();
    exhibition(false);
    $('#handoff').hidden = false;
    window.scrollTo(0,0);
    transition = setTimeout(() => route('#mobile'), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360);
  };
}
$('#choose-again').onclick = () => route('#mobile');
$('#return-physical').onclick = () => {
  stopReading();
  clearTimeout(transition);
  history.replaceState(null,'',location.pathname + location.search);
  mobile.hidden = true;
  exhibition(true);
  centre();
  restart.hidden = false;
  (returnTo || $('#open-arch')).focus();
};
if (location.hash === '#mobile' || location.hash.startsWith('#mobile/')) {
  exhibition(false);
  route(location.hash);
}

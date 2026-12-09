const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width:740px)');
const meter = document.querySelector('.progress span');
const film = document.querySelector('.film');
const navLinks = [...document.querySelectorAll('.story-nav a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const stepItems = [...document.querySelectorAll('[data-step]')];
const yearButtons = [...document.querySelectorAll('[data-year]')];
const shares = {2024:'59.7%',2025:'72.2%',2026:'77.5%'};
const route = document.querySelector('.route');
const routeButtons = [...route.querySelectorAll('button')];

function showYear(year) {
  document.querySelector('.chart-year').textContent = year + ' 年 Q3';
  document.querySelector('.chart-share').textContent = shares[year];
  yearButtons.forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.year === year)));
  stepItems.forEach(item => item.classList.toggle('is-active', item.dataset.step === year));
}
let activeStep;
yearButtons.forEach(btn => btn.addEventListener('click', () => showYear(btn.dataset.year)));

function showRoute(choice) {
  route.style.setProperty('--route', routeButtons.indexOf(choice) / (routeButtons.length - 1));
  routeButtons.forEach(btn => {
    const selected = btn === choice;
    btn.setAttribute('aria-pressed', String(selected));
    document.getElementById(btn.dataset.route).hidden = !selected;
  });
}
routeButtons.forEach(btn => btn.addEventListener('click', () => showRoute(btn)));
showRoute(routeButtons[0]);

let scheduled = false;
function readPosition() {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  meter.style.transform = 'scaleX(' + (scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0) + ')';
  let index = 0;
  sections.forEach((section, i) => {if(section.getBoundingClientRect().top <= innerHeight * .38) index = i;});
  navLinks.forEach((link,i) => {
    if (i === index) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  if (!reduced.matches && !mobile.matches) {
    const ratio = Math.min(1, Math.max(0, scrollY / film.offsetHeight));
    film.style.setProperty('--shot', String(1 - ratio * .08));
  }
  if (!mobile.matches) {
    const threshold = innerHeight * .56;
    const step = stepItems.find(item => {
      const rect = item.getBoundingClientRect();
      return rect.top <= threshold && rect.bottom > threshold;
    });
    if (step && step !== activeStep) {
      activeStep = step;
      showYear(step.dataset.step);
    }
    if (!step) activeStep = null;
  }
  scheduled = false;
}
function requestRead() {
  if (!scheduled) {scheduled = true;requestAnimationFrame(readPosition);}
}
addEventListener('scroll', requestRead, {passive:true});
addEventListener('resize', requestRead);
readPosition();

const videos = document.querySelectorAll('video');
videos.forEach(video => {
  function fallback() {video.hidden = true;video.nextElementSibling.hidden = false;}
  video.addEventListener('error', fallback);
  video.querySelector('source').addEventListener('error', fallback);
});
if ('IntersectionObserver' in window) {
  const playerObserver = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
    if (!isIntersecting && !target.paused) target.pause();
  }),{threshold:.05});
  videos.forEach(video => playerObserver.observe(video));
}

['need','city'].forEach(group => {
  const controls = [...document.querySelectorAll('[data-select="' + group + '"]')];
  function select(choice) {
    controls.forEach(btn => {
      const selected = btn === choice;
      btn.setAttribute('aria-pressed', String(selected));
      document.getElementById(btn.dataset.target).hidden = !selected;
    });
    requestRead();
  }
  controls.forEach(btn => btn.addEventListener('click', () => select(btn)));
  if (controls.length) select(controls[0]);
});

const boarding = document.getElementById('boarding');
const boardingStart = boarding.querySelector('.boarding-start');
boardingStart.addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (reduced.matches) return;
  event.preventDefault();
  if (boarding.classList.contains('is-leaving')) return;
  const card = boarding.querySelector('.boarding-card');
  let done = false;
  function enterFilm() {
    if (done) return;
    done = true;
    clearTimeout(fallback);
    boarding.classList.remove('is-leaving');
    const opening = document.getElementById('opening');
    opening.focus({preventScroll:true});
    location.hash = 'opening';
    opening.scrollIntoView({block:'start'});
  }
  const fallback = setTimeout(enterFilm, 780);
  card.addEventListener('animationend', enterFilm, {once:true});
  boarding.classList.add('is-leaving');
});

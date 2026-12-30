(() => {



const bankCard = document.querySelector('.card.bank');
const packageBox = bankCard.querySelector('.box');
const packageMotion = matchMedia('(prefers-reduced-motion: no-preference)');
let rotationFrame = 0;
function updatePackageRotation() {
  rotationFrame = 0;
  if (!packageMotion.matches) return;
  const rect = bankCard.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, (innerHeight - rect.top) / (innerHeight + rect.height)));
  packageBox.style.setProperty('--turn', (34 - 68 * progress) + 'deg');
}
function schedulePackageRotation() {
  if (!rotationFrame && packageMotion.matches) rotationFrame = requestAnimationFrame(updatePackageRotation);
}
window.addEventListener('scroll', schedulePackageRotation, {passive: true});
window.addEventListener('resize', schedulePackageRotation);
packageMotion.addEventListener('change', schedulePackageRotation);
updatePackageRotation();

const themeButton = document.querySelector('.theme-toggle');
const themeRoot = document.documentElement;
let selectedTheme = window.portfolioTheme;
try { selectedTheme ||= localStorage.getItem('portfolio-theme'); } catch {}

function applyTheme(theme) {
  const light = theme === 'light';
  const nextThemeLabel = light ? 'Включить тёмную тему' : 'Включить светлую тему';
  themeRoot.dataset.theme = light ? 'light' : 'dark';
  themeButton.setAttribute('aria-label', nextThemeLabel);
  themeButton.title = nextThemeLabel;
}
applyTheme(selectedTheme);
themeButton.addEventListener('click', () => {
  const nextTheme = themeRoot.dataset.theme === 'light' ? 'dark' : 'light';
  window.portfolioTheme = nextTheme;
  try { localStorage.setItem('portfolio-theme', nextTheme); } catch {}
  window.revealTheme(themeButton, () => applyTheme(nextTheme));
});
document.documentElement.addEventListener('pointerleave', () => document.body.classList.remove('has-pointer-gradient'));

const pointerMotion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
window.addEventListener('pointermove', event => {
  if (!pointerMotion.matches || event.pointerType === 'touch') return;
  const style = document.body.style;
  style.setProperty('--pointer-x', event.clientX + 'px');
  style.setProperty('--pointer-y', event.clientY + 'px');
  document.body.classList.add('has-pointer-gradient');
}, {passive: true});
pointerMotion.addEventListener('change', () => document.body.classList.remove('has-pointer-gradient'));
const disclosures = [...document.querySelectorAll('.site-nav details')];
function closeMenus(except) {
  for (const item of disclosures) if (item !== except) item.open = false;
}
for (const item of disclosures) {
  item.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || !matchMedia('(any-hover: hover)').matches) return;
    closeMenus(item);
    item.open = true;
  });
  item.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !item.contains(document.activeElement)) item.open = false;
  });
  item.addEventListener('toggle', () => { if (item.open) closeMenus(item); });
  item.addEventListener('keydown', event => {
    if (event.key === 'Escape' && item.open) {
      item.open = false;
      item.querySelector('summary').focus();
    }
  });
}
document.addEventListener('click', event => {
  if (!event.target.closest('.site-nav details')) closeMenus();
});

})();

(()=>{
  const enabled=matchMedia('(hover:hover) and (pointer:fine) and (min-width:721px) and (prefers-reduced-motion:no-preference)');
  for(const card of document.querySelectorAll('#work > .card')){
    card.addEventListener('pointermove',event=>{
      if(!enabled.matches || event.pointerType==='touch') return;
      const rect=card.getBoundingClientRect();
      const pull=t=>((t-.5)*8).toFixed(2)+'px';
      card.style.setProperty('--pull-x',pull((event.clientX-rect.left)/rect.width));
      card.style.setProperty('--pull-y',pull((event.clientY-rect.top)/rect.height));
    });
    const reset=()=>{
      card.style.removeProperty('--pull-x');
      card.style.removeProperty('--pull-y');
    };
    card.addEventListener('pointerleave',reset);
    card.addEventListener('pointercancel',reset);
    enabled.addEventListener('change',reset);
  }
})();

;(() => {
  const box = document.querySelector('.toolbox');
  const button = box.querySelector('button');
  const list = box.querySelector('#design-tools');
  let pinned = false;
  function show(open) {
    button.setAttribute('aria-expanded', String(open));
    list.setAttribute('aria-hidden', String(!open));
  }
  function close() { pinned = false; show(false); }
  button.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') show(true);
  });
  box.addEventListener('pointerleave', () => { if (!pinned) show(false); });
  button.addEventListener('click', () => { pinned = !pinned; show(pinned); });
  document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  box.addEventListener('focusout', close);
})();

(() => {
  const key = 'bragiy.analytics.v1';
  const panel = document.querySelector('#cookies-panel');
  const open = document.querySelector('#cookies-open');
  let active = false;
  let reopened = false;
  function start() {
    if (active || location.hostname !== 'bragiy.ru') return;
    active = true;

    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=114672545', 'ym');

    ym(114672545, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});

  }
  function apply(choice) {
    panel.hidden = choice === 'yes' || choice === 'no';
    if (choice === 'yes') start();
    else if (active) {
      window.ym?.(114672545, 'destruct');
      location.reload();
    }
  }
  open.hidden = false;
  open.onclick = () => {
    reopened = true;
    panel.hidden = false;
    panel.querySelector('button').focus();
  };
  panel.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      try { localStorage.setItem(key, button.value); } catch {}
      apply(button.value);
      if (reopened) open.focus({preventScroll:true});
    };
  });
  function sync() {
    let choice;
    try { choice = localStorage.getItem(key); } catch {}
    apply(choice);
  }
  window.addEventListener('storage', event => {
    if (!event.key || event.key === key) sync();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  sync();
})();
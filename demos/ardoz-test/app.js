/* Ardoz — code commun aux trois pages. Vanille, zéro dépendance. */
(function(){
  'use strict';

  /* --- Thème : clair / sombre, choix retenu s'il est possible de l'écrire --- */
  var R = document.documentElement;
  try{ var m = localStorage.getItem('ardoz.theme'); if(m) R.setAttribute('data-theme', m); }catch(e){}

  function sombreActif(){
    var t = R.getAttribute('data-theme');
    if(t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches;
  }
  var bascule = document.querySelector('.bascule');
  if(bascule){
    bascule.addEventListener('click', function(){
      var v = sombreActif() ? 'light' : 'dark';
      R.setAttribute('data-theme', v);
      try{ localStorage.setItem('ardoz.theme', v); }catch(e){}
      bascule.setAttribute('aria-label', v === 'dark' ? 'Switch to light' : 'Switch to dark');
    });
  }

  /* --- Révélation au défilement. La classe posée est .vu, jamais une classe
         de mise en page, et un garde-fou la pose de toute façon au bout de 2,5 s
         pour qu'aucune page ne puisse rester blanche. ------------------------ */
  var cibles = [].slice.call(document.querySelectorAll('.mo'));
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  function toutMontrer(){ cibles.forEach(function(el){ el.classList.add('vu'); }); }

  if(calme || !('IntersectionObserver' in window)){
    toutMontrer();
  }else{
    var obs = new IntersectionObserver(function(lots){
      lots.forEach(function(l){
        if(l.isIntersecting){ l.target.classList.add('vu'); obs.unobserve(l.target); }
      });
    }, { rootMargin:'0px 0px -8% 0px', threshold:0.08 });
    cibles.forEach(function(el){ obs.observe(el); });
    setTimeout(toutMontrer, 2500);
  }

  /* --- Petit compteur. setInterval, jamais requestAnimationFrame : rAF ne
         tourne pas dans un onglet caché et le chiffre resterait figé. -------- */
  window.compter = function(el, fin, dec, suffixe){
    var pas = 0, n = 34, dep = 0;
    var id = setInterval(function(){
      pas++;
      var p = pas / n; p = 1 - Math.pow(1 - p, 3);
      var v = dep + (fin - dep) * p;
      el.textContent = (dec ? v.toFixed(dec) : Math.round(v)) + (suffixe || '');
      if(pas >= n){ clearInterval(id); el.textContent = (dec ? fin.toFixed(dec) : fin) + (suffixe || ''); }
    }, 26);
  };

  /* --- Formulaires d'attente : ils ne sont reliés à rien, et ils le disent.
         Les champs arrivent DÉSACTIVÉS dans le HTML et ne sont réveillés que
         par ce script : sans JavaScript, aucune soumission n'est possible,
         donc aucune adresse ne peut partir dans l'URL. Et querySelectorAll,
         pas querySelector : un second formulaire sur la page passerait sinon
         à travers, et soumettrait pour de vrai. ------------------------------ */
  [].forEach.call(document.querySelectorAll('form[data-attente]'), function(f){
    [].forEach.call(f.querySelectorAll('[disabled]'), function(el){ el.disabled = false; });
    f.addEventListener('submit', function(ev){
      ev.preventDefault();
      var rep = f.querySelector('.form-rep');
      if(rep) rep.classList.add('on');
      var ch = f.querySelector('input[type="email"]');
      if(ch) ch.value = '';
    });
  });
})();

(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader = $('.loader');
  window.addEventListener('load', () => setTimeout(() => { loader?.classList.add('done'); document.body.classList.add('js-ready'); }, 650));
  setTimeout(() => { loader?.classList.add('done'); document.body.classList.add('js-ready'); }, 2200);

  // Mobile navigation
  const toggle = $('.menu-toggle'), mobileNav = $('.mobile-nav');
  function closeNav(){ toggle.classList.remove('active'); toggle.setAttribute('aria-expanded','false'); mobileNav.classList.remove('open'); mobileNav.setAttribute('aria-hidden','true'); document.body.classList.remove('locked'); }
  toggle?.addEventListener('click', () => {
    const open = !mobileNav.classList.contains('open');
    toggle.classList.toggle('active', open); toggle.setAttribute('aria-expanded', String(open));
    mobileNav.classList.toggle('open', open); mobileNav.setAttribute('aria-hidden', String(!open)); document.body.classList.toggle('locked', open);
  });
  $$('.mobile-nav a').forEach(a => a.addEventListener('click', closeNav));

  // Menu category filtering and synchronized feature image
  const tabs = $$('.menu-tab'), dishes = $$('.dish'), feature = $('#menu-feature-image');
  function activateDish(dish){
    if (!dish || !feature) return;
    const next = dish.dataset.image;
    if (next && feature.src !== next) {
      feature.style.opacity = '0';
      setTimeout(() => { feature.src = next; feature.onload = () => { feature.style.opacity = '1'; }; }, 170);
    }
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => { t.classList.toggle('active', t===tab); t.setAttribute('aria-selected', String(t===tab)); });
    const category = tab.dataset.category;
    const visible = dishes.filter(d => category === 'all' || d.dataset.category === category);
    dishes.forEach(d => { d.classList.toggle('hidden', !visible.includes(d)); });
    activateDish(visible[0]);
  }));
  dishes.forEach(d => d.addEventListener('mouseenter', () => activateDish(d)));
  dishes.forEach(d => d.addEventListener('focusin', () => activateDish(d)));

  // Gallery lightbox
  const items = $$('.gallery-item'), lightbox = $('.lightbox'), lightboxImg = $('.lightbox img'), count = $('.lightbox-count');
  let current = 0, previousFocus = null;
  function showImage(index){ current = (index + items.length) % items.length; lightboxImg.src = items[current].dataset.full; lightboxImg.alt = $('img', items[current]).alt; count.textContent = `${String(current+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`; }
  function openLightbox(index){ previousFocus = document.activeElement; showImage(index); lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden','false'); document.body.classList.add('locked'); $('.lightbox-close').focus(); }
  function closeLightbox(){ lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden','true'); document.body.classList.remove('locked'); if(previousFocus) previousFocus.focus(); }
  items.forEach((item,i) => item.addEventListener('click', () => openLightbox(i)));
  $('.lightbox-close').addEventListener('click', closeLightbox);
  $('.lightbox-prev').addEventListener('click', () => showImage(current-1));
  $('.lightbox-next').addEventListener('click', () => showImage(current+1));
  lightbox.addEventListener('click', e => { if(e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if(e.key === 'Escape') closeLightbox();
    if(e.key === 'ArrowLeft') showImage(current-1);
    if(e.key === 'ArrowRight') showImage(current+1);
  });

  // Motion enhancement: GSAP when available, CSS remains the fallback.
  function initMotion(){
    if (reduceMotion || !window.gsap) { $$('.reveal').forEach(el => {el.style.opacity=1;el.style.transform='none';}); $$('.image-reveal').forEach(el=>el.style.clipPath='inset(0)'); return; }
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-kicker',{y:18,opacity:0,duration:.8,delay:.2,ease:'power3.out'});
    gsap.from('.hero-title .title-line',{y:70,opacity:0,stagger:.12,duration:1.05,delay:.22,ease:'power4.out'});
    gsap.from('.hero-image-main',{clipPath:'inset(0 0 100% 0)',duration:1.3,delay:.45,ease:'power4.inOut'});
    gsap.from('.hero-image-small',{clipPath:'inset(100% 0 0 0)',duration:1,delay:.8,ease:'power3.inOut'});
    gsap.from('.hero-bottom',{y:20,opacity:0,duration:.8,delay:.8,ease:'power3.out'});
    if (window.ScrollTrigger) {
      gsap.utils.toArray('.story-heading,.story-photo-wrap,.menu-heading,.menu-tabs,.menu-feature,.dish,.signature-copy,.signature-img,.gallery-heading,.gallery-item,.contacts-main,.contact-card').forEach((el,i)=>{
        gsap.from(el,{y:35,opacity:0,duration:.85,delay:el.classList.contains('dish')?0:0,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
      });
      gsap.to('.hero-image-main img',{yPercent:8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
      gsap.to('.signature-img.large img',{yPercent:7,ease:'none',scrollTrigger:{trigger:'.signature',start:'top bottom',end:'bottom top',scrub:true}});
    }
  }
  const motionWait = setInterval(() => { if(window.gsap || performance.now()>4500){ clearInterval(motionWait); initMotion(); } },100);
})();

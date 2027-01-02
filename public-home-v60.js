/* Gifted Brainz v61 — public homepage with one consistent light appearance. */
(function(){
  'use strict';
  var heroTimer=null;
  var backgrounds=[
    'assets/cover-bg-student-female.jpg',
    'assets/cover-bg-cbt-hall.png',
    'assets/cover-bg-answer-sheet.jpg',
    'assets/cover-bg-books.jpg'
  ];
  function apply(){
    document.documentElement.dataset.gbTheme='light';
    document.documentElement.style.colorScheme='light';
    document.documentElement.classList.remove('dark','dark-mode');
    document.body&&document.body.classList.remove('admin-theme','student-dark','dark','dark-mode');
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content='#0b2d5c';
  }
  function stopCarousel(){
    if(heroTimer){window.clearInterval(heroTimer);heroTimer=null;}
  }
  function render(){
    var root=document.getElementById('app');
    if(!root)return;
    stopCarousel();
    var slides=backgrounds.map(function(src,index){
      return '<div class="gb60-hero-slide'+(index===0?' is-active':'')+'" style="background-image:url(&quot;'+src+'&quot;)" aria-hidden="true"></div>';
    }).join('');
    root.innerHTML=
      '<main class="gb60-public-home">'+
        '<header class="gb60-home-nav">'+
          '<a class="gb60-brand" href="'+location.pathname+'"><img src="assets/logo-full.png" alt="Gifted Brainz"><span><strong>GIFTED BRAINZ</strong><small>ASSESSMENT HUB · EXAMINATION &amp; ACADEMY</small></span></a>'+
          '<button type="button" class="gb60-home-menu-toggle" aria-label="Open homepage menu" aria-expanded="false" aria-controls="gb60HomeActions" onclick="gb60ToggleHomeMenu(this)"><span class="gb60-menu-glyph" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon('menu',18):'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>')+'</span></button>'+
          '<div class="gb60-home-actions" id="gb60HomeActions">'+
            '<a class="gb60-nav-admin" href="'+location.pathname+'?admin=1">Administrator Login</a>'+
            '<a class="gb60-nav-student" href="'+location.pathname+'?student=1">Student Login</a>'+
          '</div>'+
        '</header>'+
        '<section class="gb60-hero" aria-label="Gifted Brainz Assessment Examination Academy">'+
          '<div class="gb60-hero-slides" aria-hidden="true">'+slides+'</div>'+
          '<div class="gb60-hero-shade" aria-hidden="true"></div>'+
          '<div class="gb60-hero-content">'+
            '<span class="gb60-eyebrow">GIFTED BRAINZ · ASSESSMENT EXAMINATION ACADEMY</span>'+
            '<h1>Prepare with purpose.<br><em>Perform with confidence.</em></h1>'+
            '<p>A focused digital space for examination practice, learning and academic progress. Choose your portal to continue.</p>'+
            '<div class="gb60-entry-actions">'+
              '<a class="gb60-student-entry" href="'+location.pathname+'?student=1"><span class="gb60-entry-icon" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon('graduation',22):'')+'</span><span><strong>Student Login</strong><small>Continue with your Google account</small></span><b class="gb60-entry-arrow" aria-hidden="true">→</b></a>'+
              '<a class="gb60-admin-entry" href="'+location.pathname+'?admin=1"><span class="gb60-entry-icon" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon('grid',22):'')+'</span><span><strong>Administrator Login</strong><small>Manage the assessment platform</small></span><b class="gb60-entry-arrow" aria-hidden="true">→</b></a>'+
            '</div>'+
          '</div>'+
          '<div class="gb60-slide-dots" aria-hidden="true">'+backgrounds.map(function(_,i){return '<span class="'+(i===0?'active':'')+'"></span>';}).join('')+'</div>'+
        '</section>'+
        '<footer class="gb60-home-footer"><span>GIFTED BRAINZ</span><span>NO CRAMMING, JUST UNDERSTANDING</span><span>Assessment Hub · Examination &amp; Academy</span></footer>'+
      '</main>';
    apply();
    var slideEls=Array.prototype.slice.call(root.querySelectorAll('.gb60-hero-slide'));
    var dots=Array.prototype.slice.call(root.querySelectorAll('.gb60-slide-dots span'));
    if(slideEls.length>1&&!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)){
      var current=0;
      heroTimer=window.setInterval(function(){
        slideEls[current].classList.remove('is-active');
        if(dots[current])dots[current].classList.remove('active');
        current=(current+1)%slideEls.length;
        slideEls[current].classList.add('is-active');
        if(dots[current])dots[current].classList.add('active');
      },6500);
    }
  }
  window.gb60ToggleHomeMenu=function(button){
    var panel=document.getElementById('gb60HomeActions');
    if(!panel||!button)return;
    var isOpen=panel.classList.toggle('is-open');
    button.setAttribute('aria-expanded',String(isOpen));
    button.setAttribute('aria-label',isOpen?'Close homepage menu':'Open homepage menu');
  };
  window.gb60ApplyTheme=apply;
  window.gb60RenderPublicHome=render;
  apply();
})();
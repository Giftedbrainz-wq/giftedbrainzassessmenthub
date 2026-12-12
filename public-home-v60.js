/* Gifted Brainz v60 — public homepage, entry choices and persistent appearance mode. */
(function(){
  'use strict';
  var KEY='gb:appearance-mode';
  var heroTimer=null;
  var backgrounds=[
    'assets/cover-bg-student-female.jpg',
    'assets/cover-bg-cbt-hall.png',
    'assets/cover-bg-answer-sheet.jpg',
    'assets/cover-bg-books.jpg'
  ];
  function mode(){
    try{return localStorage.getItem(KEY)==='dark'?'dark':'light';}
    catch(error){return 'light';}
  }
  function apply(){
    var value=mode();
    document.documentElement.dataset.gbTheme=value;
    document.documentElement.style.colorScheme=value;
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=value==='dark'?'#0b1422':'#0b2d5c';
    document.querySelectorAll('.gb-theme-toggle').forEach(function(button){
      var dark=value==='dark';
      var icon=button.querySelector('.gb-theme-icon');
      var label=button.querySelector('.gb-theme-label');
      if(icon)icon.textContent=dark?'☀':'◐';
      if(label)label.textContent=dark?'Light mode':'Dark mode';
      button.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
      button.setAttribute('aria-pressed',dark?'true':'false');
      button.title=dark?'Switch to light mode':'Switch to dark mode';
    });
  }
  function toggle(){
    try{localStorage.setItem(KEY,mode()==='dark'?'light':'dark');}
    catch(error){}
    apply();
  }
  function button(){
    var dark=mode()==='dark';
    return '<button type="button" class="gb-theme-toggle" onclick="gb60ToggleTheme()" aria-label="'+(dark?'Switch to light mode':'Switch to dark mode')+'" aria-pressed="'+(dark?'true':'false')+'" title="'+(dark?'Switch to light mode':'Switch to dark mode')+'"><span class="gb-theme-icon" aria-hidden="true">'+(dark?'☀':'◐')+'</span><span class="gb-theme-label">'+(dark?'Light mode':'Dark mode')+'</span></button>';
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
          '<div class="gb60-home-actions">'+button()+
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
              '<a class="gb60-student-entry" href="'+location.pathname+'?student=1"><span class="gb60-entry-icon" aria-hidden="true">🎓</span><span><strong>Student Login</strong><small>Continue with your Google account</small></span><b aria-hidden="true">→</b></a>'+
              '<a class="gb60-admin-entry" href="'+location.pathname+'?admin=1"><span class="gb60-entry-icon" aria-hidden="true">▣</span><span><strong>Administrator Login</strong><small>Manage the assessment platform</small></span><b aria-hidden="true">→</b></a>'+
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
  window.gb60ApplyTheme=apply;
  window.gb60ToggleTheme=toggle;
  window.gb60ThemeToggleButton=button;
  window.gb60RenderPublicHome=render;
  apply();
})();
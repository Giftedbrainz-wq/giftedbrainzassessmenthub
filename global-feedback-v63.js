/* Gifted Brainz v63 — shared native emoji icon family and one central application loader. */
(function(){
  'use strict';
  if(window.__gb63FeedbackInstalled)return;
  window.__gb63FeedbackInstalled=true;

  /* Shared line-icon renderer. System controls use monochrome SVG; user-selected
     Academy subject emoji and selected brand/achievement decoration remain intact. */
  var iconPaths={
    house:'<path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M9 21v-6h6v6"/>',
    grid:'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
    chart:'<path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 6-7"/>',
    'chart-bars':'<path d="M3 21h18"/><rect x="5" y="11" width="3" height="7" rx="1"/><rect x="11" y="6" width="3" height="12" rx="1"/><rect x="17" y="3" width="3" height="15" rx="1"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    graduation:'<path d="m2 10 10-6 10 6-10 6-10-6Z"/><path d="M6 12v5c3.5 3 8.5 3 12 0v-5"/><path d="M22 10v6"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    megaphone:'<path d="m3 11 18-5v12L3 13v-2Z"/><path d="m7 14 2 7h4l-2-6"/><path d="M21 10v4"/>',
    trend:'<path d="M3 17 9 11l4 4 8-9"/><path d="M15 6h6v6"/>',
    clipboard:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M9 5.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.5M8 11h8M8 15h8"/>',
    book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    'book-open':'<path d="M12 7v14"/><path d="M3 18V5a2 2 0 0 1 2-2h2a5 5 0 0 1 5 5 5 5 0 0 1 5-5h2a2 2 0 0 1 2 2v13"/><path d="M3 18a3 3 0 0 1 3-3h2a4 4 0 0 1 4 4 4 4 0 0 1 4-4h2a3 3 0 0 1 3 3"/>',
    pen:'<path d="m15 5 4 4"/><path d="M4 20 5 16 16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z"/><path d="M13 7 17 11"/>',
    sparkles:'<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14Z"/>',
    trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>',
    message:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
    library:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z"/><path d="M4 6h16M8 3v18"/>',
    brain:'<path d="M12 18V5a3 3 0 0 0-5.8-1.1A4 4 0 0 0 4 11a4 4 0 0 0 3 7.8A3 3 0 0 0 12 18Z"/><path d="M12 18V5a3 3 0 0 1 5.8-1.1A4 4 0 0 1 20 11a4 4 0 0 1-3 7.8A3 3 0 0 1 12 18ZM8 8h.01M16 8h.01M7 13h.01M17 13h.01"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    puzzle:'<path d="M19 13h-2a2 2 0 1 0-4 0h-2V9h2a2 2 0 1 0 0-4h-2V3H5v6H3v6h2v6h6v-2a2 2 0 1 1 4 0v2h6v-8h-2Z"/>',
    medal:'<circle cx="12" cy="8" r="6"/><path d="m8.2 13.1-1.4 8 5.2-2.8 5.2 2.8-1.4-8"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    'arrow-right':'<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-up-right':'<path d="M7 17 17 7M7 7h10v10"/>',
    upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    calculator:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    'circle-help':'<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.1 1.9c-1.1.9-1.7 1.3-1.7 2.6M12 17h.01"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
    alert:'<path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    link:'<path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7"/>',
    star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    bot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M9 16h6"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    flag:'<path d="M5 21V4M5 4c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>',
    x:'<path d="m6 6 12 12M18 6 6 18"/>',
    'credit-card':'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    'lock-keyhole':'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    naira:'<circle cx="12" cy="12" r="9"/><path d="M8 6v12M16 6v12M8 6l8 12M6 10h12M6 14h12"/>',
    diamond:'<path d="m12 2 9 8-9 12-9-12 9-8Z"/><path d="M2.5 10h19M8 10l4 12 4-12M8 10l4-8 4 8"/>',
    monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    certificate:'<path d="M4 3h16v14H4z"/><path d="M8 7h8M8 11h5M9 17l-1 5 4-2 4 2-1-5"/>',
    play:'<path d="m8 5 12 7-12 7V5Z"/>',
    download:'<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
    refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 12-2l2.5 5M4 12l2.5 5a7 7 0 0 0 12 0"/>',
    hourglass:'<path d="M6 2h12M6 22h12M7 2v5l5 5 5-5V2M7 22v-5l5-5 5 5v5"/>',
    copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    'arrow-left':'<path d="M19 12H5M11 18l-6-6 6-6"/>',
    'arrow-down':'<path d="M12 5v14M6 13l6 6 6-6"/>',
    circle:'<circle cx="12" cy="12" r="9"/>',
    'file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    lightbulb:'<path d="M9 18h6M10 22h4M8.5 14.5A7 7 0 1 1 15.5 14.5c-.8.7-1.1 1.5-1.2 3h-4.6c-.1-1.5-.4-2.3-1.2-3Z"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    camera:'<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="3"/>',
    sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>'
  };
  function icon(name,size){
    var markup=iconPaths[String(name||'').trim()];
    if(!markup)return '';
    var n=Math.max(12,Math.min(32,Number(size)||18));
    return '<svg class="gb62-svg-icon" aria-hidden="true" viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-.125em;flex:0 0 auto">'+markup+'</svg>';
  }
  var glyphToIcon={
    '▦':'grid','▤':'clipboard','▧':'library','⊞':'plus','◷':'clock','⌂':'house','◎':'target',
    '✦':'sparkles','✉':'mail','✓':'check','▥':'chart','▣':'clipboard','✗':'x','★':'star',
    '☆':'star','✏':'pen','✏️':'pen','✎':'pen','✧':'sparkles','◫':'monitor','♙':'user',
    '⏱':'clock','⏱️':'clock','▶':'play','▶️':'play','↧':'download','↻':'refresh','⧉':'copy',
    '×':'x','＋':'plus','○':'circle','◉':'target','ⓘ':'info',
    '⚠':'alert','⚠️':'alert','❌':'x','🔄':'refresh','📋':'clipboard','🧠':'brain',
    '📚':'book','📖':'book-open','📄':'file-text','📂':'library','🗂':'library','🗂️':'library',
    '🧩':'puzzle','🔒':'lock-keyhole','🔐':'lock-keyhole','🛡':'shield','🛡️':'shield',
    '🌍':'globe','🎓':'graduation','📤':'upload','🔍':'search','🔔':'bell','📎':'file',
    '📅':'calendar','🗓':'calendar','🗓️':'calendar','🧮':'calculator','❓':'circle-help',
    '➕':'plus','🗑':'trash','🗑️':'trash','🔗':'link','🤖':'bot','🎯':'target',
    '👁':'eye','👁️':'eye','🖼':'image','🖼️':'image','💳':'credit-card','💎':'diamond',
    '🖥':'monitor','🖥️':'monitor','📜':'certificate','📥':'download','⏳':'hourglass',
    '⌛':'hourglass','⏰':'clock','🎥':'video','💡':'lightbulb','✍':'pen','✍️':'pen',
    '✒':'pen','💬':'message','👤':'user','👥':'users','📣':'megaphone','📝':'file-text',
    '🎚':'sliders','🎚️':'sliders','⭐':'star','📕':'book','📁':'library','🌐':'globe',
    '📦':'library','📆':'calendar','📷':'camera','📸':'camera'
  };
  var iconSelectors='.ic,[class*="icon"],[class*="Icon"],[aria-hidden="true"],.gb61-nav-icon,.gb61-stat-icon,.gb61-quick-icon,.gb-choice-icon,.gb-subject-symbol,.gb-student-assessment-icon,.gb-student-resource-icon,.gb-student-group-icon,.gb-card-logo,.gb-account-emblem,.gb60-entry-icon,.gb61-course-placeholder,.gb61-chart-empty>span,.gb61-sidebar-motto>span,.gb61-welcome-decoration>span,.gb-academy-empty-workspace>span,.gb-programme-image>span,.gb-portal-empty>span,.gb63-admin-tab-icon,.gb-academy-row-icon,.gb-student-course-cover,.gb-student-resource-access,.gb-card-arrow,.gb-learning-link-card>span,.gb-academy-lesson-row>span,.gb-medal,.gb-rank-time,.feedback-spinner,.feedback-empty-icon,.gb-hero-stats>div>span,.quiz-engagement>span,.optional-channel-arrow,.extraction-step-num,.gb-quiz-stat-icon';
  var prefixSelectors='button,h1,h2,h3,h4,summary,b,strong,a,.empty,.tag,.gb55-card-title h3,.gb55-student-card h3,.gb-academy-empty-workspace h2,.gb60-entry-actions strong,.gb-student-resource-access,.gb-shared-passage-note,.extract-warning,.passage-preview>b';
  var preserveEmojiSelectors='.gb-subject-emoji,.gb-subject-inline-emoji,.gb-academy-emoji-icon,.gb-academy-subject-page-icon,.gb-student-course-cover';
  function shouldPreserveEmoji(node){return Boolean(node&&node.closest&&node.closest(preserveEmojiSelectors));}
  function normalizeIconNode(node){
    if(!node||shouldPreserveEmoji(node)||node.querySelector('svg')||
       (node.classList&&(node.classList.contains('gb62-svg-icon')||node.classList.contains('gb63-icon-prefix')))||
       node.querySelector('.gb62-svg-icon,.gb63-icon-prefix'))return;
    var key=(node.textContent||'').trim().replace(/[\uFE0E\uFE0F]/g,'');
    var iconName=glyphToIcon[key];
    if(!iconName)return;
    node.innerHTML=icon(iconName,18);
    node.classList.add('gb62-icon-ready');
  }
  function normalizePrefixNode(node){
    if(!node||shouldPreserveEmoji(node)||node.classList&&node.classList.contains('gb60-entry-arrow')||
       node.querySelector('.gb63-icon-prefix'))return;
    var first=node.firstChild;
    if(!first||first.nodeType!==3)return;
    var value=first.nodeValue||'',trimmed=value.replace(/^\s+/,'');
    if(!trimmed)return;
    var keys=Object.keys(glyphToIcon).sort(function(a,b){return b.length-a.length;});
    for(var i=0;i<keys.length;i++){
      var glyph=keys[i];
      if(trimmed.indexOf(glyph)!==0)continue;
      var leading=value.slice(0,value.indexOf(trimmed));
      var wrapper=document.createElement('span');
      wrapper.className='gb63-icon-prefix';
      wrapper.setAttribute('aria-hidden','true');
      wrapper.innerHTML=icon(glyphToIcon[glyph],16);
      node.insertBefore(wrapper,first);
      first.nodeValue=leading+trimmed.slice(glyph.length).replace(/^[\uFE0E\uFE0F]/,'').replace(/^\s+/,' ');
      return;
    }
  }
  function normalizeIcons(root){
    if(!root||!root.querySelectorAll)return;
    if(root.matches&&root.matches(iconSelectors))normalizeIconNode(root);
    if(root.matches&&root.matches(prefixSelectors))normalizePrefixNode(root);
    root.querySelectorAll(iconSelectors).forEach(normalizeIconNode);
    root.querySelectorAll(prefixSelectors).forEach(normalizePrefixNode);
  }
  window.gb62Icon=icon;
  window.gb62NormalizeIcons=normalizeIcons;

  var indicator=null,showTimer=null,hideTimer=null,sequence=0;
  var compactIndicator=null,compactShowTimer=null,compactHideTimer=null,compactActive=0;
  var fullPageActive=0,inlineActive=0;
  var controlCandidate=null,candidateTimer=null;
  var controls=new Map();
  var tickets=new Map();
  var savedFetch=window.fetch.bind(window);

  function requestDetails(input,init){
    try{
      var raw=input&&input.url?input.url:input;
      var u=new URL(String(raw),location.href);
      if(u.origin!==location.origin||!/(?:^|\/)api\/?$/.test(u.pathname))return null;
      var method=String(init&&init.method||input&&input.method||'GET').toUpperCase();
      var feedback=String(init&&init.gbFeedback||'auto').toLowerCase();
      if(feedback==='none')return null;
      return {action:u.searchParams.get('action')||'request',method:method,feedback:feedback};
    }catch(error){return null;}
  }
  function isAdmin(){
    try{
      if(window.__gb63EntryMode==='student')return false;
      if(window.__gb63EntryMode==='admin')return true;
      return new URLSearchParams(location.search).has('admin')||!!localStorage.getItem('gb_admin_token');
    }catch(error){return window.__gb63EntryMode==='admin';}
  }
  function isStudent(){
    try{
      if(window.__gb63EntryMode==='admin')return false;
      if(window.__gb63EntryMode==='student')return true;
      return new URLSearchParams(location.search).has('student')||!!localStorage.getItem('gb_student_token');
    }catch(error){return window.__gb63EntryMode==='student';}
  }
  function isFullPageOperation(details){
    if(details.feedback==='full')return true;
    if(details.feedback==='compact')return false;
    return [
      'health','bootstrap','bootstrapAdmin','login',
      'student-google-login','student-login',
      'public-quiz','pool-session-start',
      'attempt-start','attempt','attempt-submit'
    ].indexOf(details.action)>=0;
  }
  function isCompactOperation(details){
    if(details.feedback==='compact')return true;
    if(details.feedback==='full'||details.feedback==='none')return false;
    return [
      // Use the floating compact indicator only for section reads that do
      // not already render their own local loading state. Most screens use a
      // single in-page spinner; clicked actions use their own button spinner.
      'feedback-list','admin-intelligence-topics'
    ].indexOf(details.action)>=0;
  }
  function makeOverlay(action){
    if(!indicator){
      indicator=document.createElement('main');
      indicator.className='gb63-loader-overlay';
      indicator.setAttribute('role','status');
      indicator.setAttribute('aria-live','polite');
      indicator.setAttribute('aria-atomic','true');
      indicator.innerHTML=
        '<div class="gb63-page-spinner" role="status" aria-live="polite">'+
          '<i class="gb63-compact-spinner" aria-hidden="true"></i>'+
          '<span>Loading...</span>'+
        '</div>';
      (document.body||document.documentElement).appendChild(indicator);
    }
    return indicator;
  }
  function makeCompactIndicator(){
    if(compactIndicator)return compactIndicator;
    compactIndicator=document.createElement('div');
    compactIndicator.className='gb63-compact-indicator';
    compactIndicator.setAttribute('role','status');
    compactIndicator.setAttribute('aria-live','polite');
    compactIndicator.setAttribute('aria-atomic','true');
    compactIndicator.innerHTML='<i class="gb63-compact-spinner" aria-hidden="true"></i><span class="gb63-compact-label">Loading...</span>';
    (document.body||document.documentElement).appendChild(compactIndicator);
    return compactIndicator;
  }
  function setCompactMessage(){
    if(!compactActive||fullPageActive)return;
    var activeTickets=Array.from(tickets.entries()).filter(function(entry){return entry[1].compact;}).sort(function(a,b){return a[0]-b[0];});
    if(!activeTickets.length)return;
    makeCompactIndicator();
    var node=compactIndicator;
    var text=node.querySelector('.gb63-compact-label');
    if(text&&text.textContent!=='Loading...')text.textContent='Loading...';
  }
  function scheduleCompactIndicator(){
    if(!compactActive||fullPageActive)return;
    if(compactHideTimer){clearTimeout(compactHideTimer);compactHideTimer=null;}
    if(compactShowTimer)clearTimeout(compactShowTimer);
    compactShowTimer=setTimeout(function(){
      compactShowTimer=null;
      if(!compactActive||fullPageActive)return;
      var node=makeCompactIndicator();
      setCompactMessage();
      node.classList.add('is-visible');
    },160);
  }
  function hideCompactIndicator(){
    if(compactShowTimer){clearTimeout(compactShowTimer);compactShowTimer=null;}
    if(compactHideTimer)clearTimeout(compactHideTimer);
    compactHideTimer=setTimeout(function(){
      compactHideTimer=null;
      if(compactActive||fullPageActive)return;
      if(compactIndicator)compactIndicator.classList.remove('is-visible');
    },140);
  }
  function candidateAllowed(node){
    if(!node||!node.isConnected||node.disabled||node.dataset.gb63NoLoader!==undefined)return false;
    if(node.closest('.gb61-sidebar-nav,.gb-portal-nav,.nav,.section-tabs,.gb60-home-actions'))return false;
    var text=(node.textContent||node.getAttribute('aria-label')||'').trim().toLowerCase();
    if(/^(cancel|close|back|previous|next|home|menu|sign out)$/.test(text))return false;
    return true;
  }
  function setControlBusy(node){
    if(!candidateAllowed(node)||controls.has(node)||fullPageActive)return;
    var spinner=document.createElement('span');
    spinner.className='gb63-inline-spinner';
    spinner.setAttribute('aria-hidden','true');
    node.appendChild(spinner);
    controls.set(node,{spinner:spinner,disabled:node.disabled});
    node.setAttribute('aria-busy','true');
    if('disabled'in node)node.disabled=true;
  }
  function clearControls(){
    controls.forEach(function(saved,node){
      try{
        if(saved.spinner.parentNode)saved.spinner.parentNode.removeChild(saved.spinner);
        node.disabled=saved.disabled;
        node.removeAttribute('aria-busy');
      }catch(error){}
    });
    controls.clear();
  }
  function begin(details){
    var id=++sequence;
    var candidateReady=Boolean(controlCandidate&&candidateAllowed(controlCandidate.node)&&Date.now()-controlCandidate.time<2500);
    var fullPage=isFullPageOperation(details);
    var compact=!fullPage&&(details.feedback==='compact'||(!candidateReady&&isCompactOperation(details)));
    var inline=!fullPage&&!compact&&candidateReady;
    var silent=!fullPage&&!compact&&!inline;
    tickets.set(id,{fullPage:fullPage,compact:compact,inline:inline,silent:silent,action:details.action,startedAt:Date.now()});

    if(fullPage){
      fullPageActive++;
      clearControls();
      if(compactShowTimer){clearTimeout(compactShowTimer);compactShowTimer=null;}
      if(compactIndicator)compactIndicator.classList.remove('is-visible');
      if(hideTimer){clearTimeout(hideTimer);hideTimer=null;}
      if(showTimer)clearTimeout(showTimer);
      showTimer=setTimeout(function(){
        if(!fullPageActive)return;
        var node=makeOverlay(details.action);
        node.classList.add('is-visible');
      },0);
    }else if(compact){
      compactActive++;
      if(!fullPageActive)scheduleCompactIndicator();
    }else if(inline){
      inlineActive++;
      if(!fullPageActive&&candidateReady)setControlBusy(controlCandidate.node);
    }
    // Silent background requests are still tracked so their fetch lifecycle
    // remains consistent, but they create no loading UI.
    return id;
  }
  function finish(id){
    var ticket=tickets.get(id);
    if(!ticket)return;
    tickets.delete(id);
    if(ticket.silent)return;

    if(ticket.fullPage){
      fullPageActive=Math.max(0,fullPageActive-1);
      if(fullPageActive>0)return;
      if(showTimer){clearTimeout(showTimer);showTimer=null;}
      hideTimer=setTimeout(function(){
        if(fullPageActive)return;
        if(indicator)indicator.classList.remove('is-visible');
        clearControls();
        if(compactActive)scheduleCompactIndicator();
      },160);
    }else if(ticket.compact){
      compactActive=Math.max(0,compactActive-1);
      if(compactActive){
        scheduleCompactIndicator();
      }else{
        hideCompactIndicator();
      }
    }else if(ticket.inline){
      inlineActive=Math.max(0,inlineActive-1);
      if(!inlineActive&&!fullPageActive)setTimeout(clearControls,100);
    }
  }
  window.fetch=function(input,init){
    var details=requestDetails(input,init);
    if(!details)return savedFetch(input,init);
    var ticket=begin(details);
    var ended=false;
    var fallbackTimer=setTimeout(function(){complete();},60000);
    function complete(){
      if(ended)return;
      ended=true;
      clearTimeout(fallbackTimer);
      finish(ticket);
    }
    var result;
    try{result=savedFetch(input,init);}
    catch(error){complete();throw error;}
    return Promise.resolve(result).then(function(response){
      if(!response){complete();return response;}
      var wrapped=false;
      ['text','json','blob','arrayBuffer','formData'].forEach(function(method){
        if(typeof response[method]!=='function')return;
        try{
          var original=response[method].bind(response);
          Object.defineProperty(response,method,{
            configurable:true,
            value:function(){return Promise.resolve(original()).finally(complete);}
          });
          wrapped=true;
        }catch(error){}
      });
      if(!wrapped)complete();
      return response;
    },function(error){complete();throw error;});
  };
  function clicked(event){
    var node=event.target&&event.target.closest?event.target.closest('button,input[type="submit"],[role="button"]'):null;
    if(!node||!candidateAllowed(node))return;
    controlCandidate={node:node,time:Date.now()};
    if(candidateTimer)clearTimeout(candidateTimer);
    candidateTimer=setTimeout(function(){controlCandidate=null;},3000);
  }
  document.addEventListener('click',clicked,true);
  document.addEventListener('submit',function(event){
    var node=event.submitter||event.target&&event.target.querySelector('button[type="submit"],input[type="submit"]');
    if(node&&candidateAllowed(node))controlCandidate={node:node,time:Date.now()};
  },true);

  function bootSplash(){
    var root=document.getElementById('app');
    if(!root||!root.querySelector('.gb63-initial-fallback'))return;
    root.innerHTML='<div class="gb-page-loading gb63-initial-fallback" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootSplash,{once:true});else bootSplash();

  function watch(){
    var root=document.getElementById('app');
    if(root&&window.MutationObserver){
      normalizeIcons(root);
      var observer=new MutationObserver(function(records){
        records.forEach(function(record){
          record.addedNodes&&record.addedNodes.forEach(function(node){
            if(node.nodeType===1)normalizeIcons(node);
          });
        });
      });
      observer.observe(root,{childList:true,subtree:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
})();
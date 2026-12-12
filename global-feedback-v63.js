/* Gifted Brainz v63 — shared SVG icon family and one central application loader. */
(function(){
  'use strict';
  if(window.__gb63FeedbackInstalled)return;
  window.__gb63FeedbackInstalled=true;

  var iconPaths={
    house:'<path d="m3 10 9-7 9 7"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-7h6v7"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    chart:'<path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 6-8"/>',
    'chart-bars':'<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
    graduation:'<path d="m2 10 10-6 10 6-10 6-10-6Z"/><path d="M6 12.5V17c3.8 2.7 8.2 2.7 12 0v-4.5"/><path d="M22 10v6"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    megaphone:'<path d="m3 11 18-5v12L3 13v-2Z"/><path d="m7 14 2 6h4l-2-5"/><path d="M21 10h2M21 15h2"/>',
    trend:'<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
    clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6V2H9zM9 11h6M9 15h6"/>',
    book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    'book-open':'<path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H12v19H4.5A2.5 2.5 0 0 0 2 23.5z"/><path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H12v19h7.5a2.5 2.5 0 0 1 2.5 2.5z"/>',
    pen:'<path d="m12 19 7-7 3 3-7 7H12v-3Z"/><path d="m18 13 3 3"/><path d="M4 20h5"/><path d="M4 16h5"/><path d="M4 12h5"/>',
    sparkles:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z"/>',
    trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>',
    message:'<path d="M21 11.5a8.5 8.5 0 0 1-9 8.5 9.5 9.5 0 0 1-4-.9L3 21l1.9-4.5A8.5 8.5 0 1 1 21 11.5Z"/>',
    library:'<path d="M4 4v16M9 3v18M14 5l5-2 3 17-5 2z"/><path d="m16 8 3-.7"/>',
    brain:'<path d="M12 18V5"/><path d="M8 7a3 3 0 0 1 5.5-1.5A3.5 3.5 0 0 1 19 9a3 3 0 0 1-1 5.8A3.2 3.2 0 0 1 12 18"/><path d="M12 18a3.2 3.2 0 0 1-6-3.2A3 3 0 0 1 5 9a3.5 3.5 0 0 1 5.5-3.5A3 3 0 0 1 12 7"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    puzzle:'<path d="M9 3h3a2 2 0 1 1 4 0h3v6a2 2 0 1 0 0 4v6h-6a2 2 0 1 0-4 0H3v-6a2 2 0 1 0 0-4V3h6Z"/>',
    medal:'<circle cx="12" cy="8" r="6"/><path d="m8.2 13-1.2 9 5-3 5 3-1.2-9"/>',
    check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    'arrow-right':'<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-up-right':'<path d="M7 17 17 7M7 7h10v10"/>',
    upload:'<path d="M12 16V4m-5 5 5-5 5 5"/><path d="M4 20h16"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    file:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/>',
    shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    calculator:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2"/>',
    'circle-help':'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.2 2c-1.1.8-1.7 1.1-1.7 2.5M12 17h.01"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>',
    alert:'<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
    link:'<path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2a5 5 0 0 0 7.1 7.1l1.1-1.1"/>',
    star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    bot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M8 16h8"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    crown:'<path d="m2 8 5 4 5-8 5 8 5-4-2 12H4L2 8Z"/>',
    eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/>',
    flag:'<path d="M5 21V4M5 4c5-3 9 3 14 0v11c-5 3-9-3-14 0"/>',
    x:'<path d="m6 6 12 12M18 6 6 18"/>',
    'credit-card':'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    'lock-keyhole':'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',
    naira:'<path d="M7 4v16M17 4v16M7 4l10 16M5 9h14M5 15h14"/>',
    diamond:'<path d="m12 3 9 9-9 9-9-9 9-9Z"/>',
    monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    certificate:'<circle cx="12" cy="9" r="6"/><path d="m8 14-1 8 5-3 5 3-1-8"/><path d="m9.5 9 1.7 1.7L15 7"/>',
    play:'<path d="m8 5 12 7-12 7V5Z"/>',
    download:'<path d="M12 4v12m-5-5 5 5 5-5"/><path d="M4 20h16"/>',
    refresh:'<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3"/>',
    hourglass:'<path d="M6 2h12M6 22h12M7 2v4a5 5 0 0 0 5 5 5 5 0 0 1 5 5v4M17 2v4a5 5 0 0 1-5 5 5 5 0 0 0-5 5v4"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    'arrow-left':'<path d="M19 12H5m6 6-6-6 6-6"/>',
    'arrow-down':'<path d="M12 4v16m-6-6 6 6 6-6"/>',
    circle:'<circle cx="12" cy="12" r="8"/>',
    lightbulb:'<path d="M9 18h6M10 22h4M8.5 14.5A7 7 0 1 1 15.5 14.5c-.8.6-1.3 1.3-1.5 2.5h-4c-.2-1.2-.7-1.9-1.5-2.5Z"/><path d="M12 3v2M4.9 5.9l1.4 1.4M19.1 5.9l-1.4 1.4"/>',
  };
  var glyphs={
    '🏠':'house','📊':'chart','🌐':'globe','🎓':'graduation','👥':'users','📣':'megaphone','📈':'trend',
    '📝':'clipboard','📚':'book','✍':'pen','✦':'sparkles','🏆':'trophy','💬':'message','🗂️':'library',
    '🧠':'brain','⚙️':'settings','▦':'grid','▤':'clipboard','▧':'library','⊞':'grid','◷':'clock',
    '⌂':'house','◎':'user','✉':'mail','🗓':'calendar','👤':'user','✓':'check','▥':'chart','📅':'calendar','🔔':'bell','📄':'file','🔒':'shield',
    '🧩':'puzzle','▣':'grid','🏅':'medal','✅':'check','🔍':'search','📤':'upload','🧮':'calculator','❓':'circle-help','➕':'plus','🗑':'trash','⚠':'alert','🔐':'lock-keyhole','🔒':'lock-keyhole','🔗':'link','★':'star','☆':'star','🤖':'bot','🎯':'target','👑':'crown','👁':'eye','🖼':'image','🏁':'flag','✗':'x','💳':'credit-card','✏':'pen','✎':'pen','📖':'book-open','📕':'book','📘':'book','🗂':'library','⚙':'settings','✧':'sparkles','➤':'arrow-right','🏡':'house','◫':'monitor','♙':'user','₦':'naira','◇':'diamond','▨':'file','▥':'chart','⏳':'hourglass','⌛':'hourglass','⏱':'clock','▶':'play','↧':'download','↻':'refresh','⧉':'copy','↩':'arrow-left','→':'arrow-right','←':'arrow-left','↗':'arrow-up-right','↻':'refresh','↧':'download','↩':'arrow-left','×':'x','＋':'plus','○':'circle','◉':'circle','💡':'lightbulb','👑':'crown','🥈':'medal','🥉':'medal','ⓘ':'circle-help','›':'arrow-right','↦':'arrow-right','↲':'arrow-left'
  };
  function icon(name,size){
    var key=glyphs[String(name||'')]||String(name||'');
    var path=iconPaths[key];
    if(!path)return '';
    var n=Math.max(12,Math.min(28,Number(size)||18));
    return '<svg class="gb62-svg-icon" xmlns="http://www.w3.org/2000/svg" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+path+'</svg>';
  }
  var iconSelectors='.ic,[class*="icon"],[class*="Icon"],[aria-hidden="true"],.gb61-nav-icon,.gb61-stat-icon,.gb61-quick-icon,.gb-choice-icon,.gb-subject-symbol,.gb-student-assessment-icon,.gb-student-resource-icon,.gb-student-group-icon,.gb-card-logo,.gb-account-emblem,.gb60-entry-icon,.gb61-course-placeholder,.gb61-chart-empty>span,.gb61-sidebar-motto>span,.gb61-welcome-decoration>span,.gb-academy-empty-workspace>span,.gb-programme-image>span,.gb-portal-empty>span,.gb63-admin-tab-icon,.gb-academy-row-icon,.gb-student-course-cover,.gb-student-resource-access,.gb-card-arrow,.gb-learning-link-card>span,.gb-academy-lesson-row>span,.gb-medal,.gb-rank-time,.feedback-spinner,.feedback-empty-icon,.gb-hero-stats>div>span,.quiz-engagement>span,.optional-channel-arrow,.extraction-step-num,.gb-quiz-stat-icon';
  var prefixSelectors='button,h1,h2,h3,h4,summary,b,strong,a,.empty,.tag,.gb55-card-title h3,.gb55-student-card h3,.gb-academy-empty-workspace h2,.gb60-entry-actions strong,.gb-student-resource-access,.gb-shared-passage-note,.extract-warning,.passage-preview>b';
  function normalizeIconNode(node){
    if(!node||node.querySelector('svg'))return;
    var key=(node.textContent||'').trim().replace(/[\uFE0E\uFE0F]/g,'');
    var svg=icon(key,18);
    if(svg){node.innerHTML=svg;node.classList.add('gb62-icon-ready');}
  }
  function normalizePrefixNode(node){
    if(!node||node.querySelector('.gb63-icon-prefix'))return;
    var first=node.firstChild;
    if(!first||first.nodeType!==3)return;
    var value=first.nodeValue||'',trimmed=value.replace(/^\s+/,'');
    var candidates=Object.keys(glyphs).sort(function(a,b){return b.length-a.length;});
    for(var i=0;i<candidates.length;i++){
      var glyph=candidates[i];
      if(trimmed.indexOf(glyph)!==0)continue;
      var svg=icon(glyph,16);
      if(!svg)continue;
      var wrapper=document.createElement('span');
      wrapper.className='gb63-icon-prefix';
      wrapper.setAttribute('aria-hidden','true');
      wrapper.innerHTML=svg;
      var leading=value.slice(0,value.indexOf(trimmed));
      node.insertBefore(wrapper,first);
      first.nodeValue=leading+trimmed.slice(glyph.length).replace(/^[\\uFE0E\\uFE0F]/,'').replace(/^\\s+/,' ');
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

  var indicator=null,showTimer=null,hideTimer=null,messageTimer=null,sequence=0,messageIndex=0;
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
      return {action:u.searchParams.get('action')||'request',method:method};
    }catch(error){return null;}
  }
  function isAdmin(){
    try{return new URLSearchParams(location.search).has('admin')||!!localStorage.getItem('gb_admin_token');}catch(error){return false;}
  }
  function isStudent(){
    try{return new URLSearchParams(location.search).has('student')||!!localStorage.getItem('gb_student_token');}catch(error){return false;}
  }
  function labelFor(action){
    var labels={
      health:isAdmin()?'Preparing administrator access…':'Checking Gifted Brainz services…',
      login:'Signing in to the administrator portal…',
      bootstrap:'Preparing administrator dashboard…',
      'admin-students':'Loading student records…',
      'admin-engagement':'Loading announcements, messages and payments…',
      'admin-academy':'Loading Academy management…',
      'ai-generate':'Generating questions with AI…',
      'ai-extract':'Extracting your uploaded content…',
      'ai-save-batch':'Saving generated questions…',
      'quiz-create':'Creating your assessment…',
      'quiz-update':'Saving assessment settings…',
      'quiz-publish':'Publishing your assessment…',
      'question-save':'Saving question…',
      'question-add':'Adding question…',
      'question-media':'Loading question media…',
      'student-assignment-submit':'Submitting your assignment…',
      'student-message-create':'Sending your message…',
      'student-message-reply':'Sending your reply…',
      'student-lesson-complete':'Recording your lesson progress…',
      'student-dashboard':'Preparing your student portal…',
      'student-google-login':'Completing Google sign-in…',
      'student-login':'Signing in to your student portal…',
      'student-verify-email-code':'Verifying your email address…',
      'student-send-email-code':'Sending your verification code…',
      'student-resend-email-code':'Sending a new verification code…',
      'public-auth-config':'Preparing secure Google sign-in…',
      'student-logout':'Signing you out…',
      'portal-public':'Loading the assessment catalogue…',
      'academy-public':'Loading Academy programmes…',
      'student-academy':'Loading your Academy courses…',
      'student-engagement':'Loading student updates…',
      'student-results':'Loading your results…',
      'student-library':'Loading your CBT Library…',
      'public-library':'Opening CBT Library…',
      'public-pool':'Preparing Question Pools…',
      'attempt-start':'Preparing your examination…',
      attempt:'Saving your examination progress…',
      'attempt-submit':'Submitting your examination…',
      'challenge-submit':'Submitting your answers…',
      'pool-practice-submit':'Checking your practice answers…',
      'question-bulk-delete':'Deleting selected questions…',
      'quiz-save':'Saving assessment…',
      'portal-save':'Publishing portal changes…',
      'academy-save':'Saving Academy changes…',
      upload:'Uploading your file…',
      'admin-student-password':'Updating student access…'
    };
    if(labels[action])return labels[action];
    if(/^quiz-(create|update|publish|duplicate)/.test(action))return 'Saving your assessment…';
    if(/^question-/.test(action)||/^builder-/.test(action))return 'Updating the Question Bank…';
    if(/^library-/.test(action))return 'Updating CBT Library…';
    if(/^pool-/.test(action))return 'Updating Question Pools…';
    if(/^admin-engagement/.test(action))return 'Updating student engagement records…';
    if(/^admin-academy/.test(action))return 'Updating Academy records…';
    if(/upload|import/i.test(action))return 'Uploading and processing your file…';
    if(/delete|remove|revoke/i.test(action))return 'Applying your changes…';
    if(/save|create|update|publish|assign|submit/i.test(action))return isAdmin()?'Saving administrator changes…':'Saving your progress…';
    if(action.indexOf('student-')===0)return 'Updating your learning space…';
    if(action.indexOf('admin-')===0)return 'Updating administrator records…';
    if(action.indexOf('pool-')===0)return 'Loading your practice workspace…';
    if(action.indexOf('attempt')===0)return 'Preparing your examination…';
    if(isAdmin())return 'Preparing the administrator portal…';
    if(isStudent())return 'Preparing your student portal…';
    return 'Preparing Gifted Brainz…';
  }
  function isFullPageOperation(details){
    // Full-screen loading is reserved for genuine entry points and critical
    // transitions. Ordinary list reads, tab changes, saves and updates use
    // the compact indicator or the spinner attached to the initiating control.
    return [
      'health','bootstrap','bootstrapAdmin','login',
      'student-dashboard','student-google-login','student-login',
      'attempt-start','attempt-submit'
    ].indexOf(details.action)>=0;
  }
  function makeOverlay(){
    if(indicator)return indicator;
    indicator=document.createElement('main');
    indicator.className='gb63-loader-overlay';
    indicator.setAttribute('role','status');
    indicator.setAttribute('aria-live','polite');
    indicator.setAttribute('aria-atomic','true');
    indicator.innerHTML=
      '<section class="gb63-loader-card">'+
        '<div class="gb63-loader-emblem"><img src="assets/icon.png" alt="Gifted Brainz"></div>'+
        '<span class="gb63-loader-brand">GIFTED BRAINZ</span>'+
        '<h1 class="gb63-loader-title">Preparing Gifted Brainz…</h1>'+
        '<p class="gb63-loader-subtitle">Getting everything ready for you.</p>'+
        '<div class="gb63-loader-progress" aria-hidden="true"><i></i></div>'+
        '<p class="gb63-loader-caption">Please wait while we prepare this page.</p>'+
      '</section>';
    (document.body||document.documentElement).appendChild(indicator);
    return indicator;
  }
  function makeCompactIndicator(){
    if(compactIndicator)return compactIndicator;
    compactIndicator=document.createElement('div');
    compactIndicator.className='gb63-compact-indicator';
    compactIndicator.setAttribute('role','status');
    compactIndicator.setAttribute('aria-live','polite');
    compactIndicator.setAttribute('aria-atomic','true');
    compactIndicator.innerHTML='<i class="gb63-compact-spinner" aria-hidden="true"></i><span class="gb63-compact-label">Loading…</span>';
    (document.body||document.documentElement).appendChild(compactIndicator);
    return compactIndicator;
  }
  function setCompactMessage(){
    if(!compactActive||fullPageActive)return;
    var activeTickets=Array.from(tickets.entries()).filter(function(entry){return entry[1].compact;}).sort(function(a,b){return a[0]-b[0];});
    if(!activeTickets.length)return;
    var ticket=activeTickets[activeTickets.length-1][1];
    var label=labelFor(ticket.action);
    var node=makeCompactIndicator();
    var text=node.querySelector('.gb63-compact-label');
    if(text&&text.textContent!==label)text.textContent=label;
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
  function messageSteps(action){
    var steps={
      bootstrap:['Opening administrator portal…','Loading administrator dashboard data…','Preparing your administration workspace…'],
      health:['Preparing administrator access…','Checking the application services…','Opening the administrator portal…'],
      'student-dashboard':['Preparing your student portal…','Loading your profile and assessments…','Organising your learning progress…'],
      'student-google-login':['Completing Google sign-in…','Verifying your student account…','Preparing your student portal…'],
      'student-login':['Signing in to your student portal…','Checking your account details…','Preparing your student session…'],
      'student-verify-email-code':['Verifying your email address…','Confirming your student account…','Preparing your student session…'],
      'attempt-start':['Preparing your examination…','Loading your examination questions…','Setting up your examination workspace…'],
      'attempt-submit':['Submitting your examination…','Processing your answers…','Saving your examination result…'],
      attempt:['Saving your examination progress…','Synchronising your answers…','Updating your examination session…'],
      'portal-public':['Loading the assessment catalogue…','Retrieving published examination categories…','Preparing the catalogue for you…'],
      'student-library':['Opening your CBT Library…','Retrieving available collections…','Preparing your library…'],
      'student-results':['Loading your results…','Retrieving your assessment history…','Preparing your performance summary…'],
      'student-academy':['Opening your Academy…','Loading your enrolled courses…','Preparing your learning space…'],
      bootstrapAdmin:['Opening administrator portal…','Loading administrator records…','Preparing your dashboard…'],
      'admin-students':['Loading student records…','Retrieving student groups and access…','Preparing student management…'],
      'admin-engagement':['Loading engagement and operations…','Retrieving announcements, messages and payments…','Preparing the operations workspace…'],
      'admin-academy':['Opening Academy management…','Loading courses and learning records…','Preparing Academy management…'],
      'student-send-email-code':['Sending your verification code…','Contacting the email service…','Preparing the verification step…'],
      'student-resend-email-code':['Sending a new verification code…','Contacting the email service…','Updating your verification request…']
    };
    if(steps[action])return steps[action];
    var first=labelFor(action);
    if(action==='login')return [first,'Checking administrator credentials…','Preparing your administrator session…'];
    if(action==='quiz-publish'||/^quiz-(create|update|publish|duplicate)/.test(action))return [first,'Saving assessment details…','Preparing the assessment update…'];
    if(/^question-/.test(action)||/^builder-/.test(action))return [first,'Processing question data…','Saving your Question Bank changes…'];
    if(/^upload|import/.test(action))return [first,'Uploading and processing your file…','Finishing the upload…'];
    if(/^attempt/.test(action))return [first,'Processing examination data…','Preparing the next examination state…'];
    return [first,'Retrieving the requested information…','Preparing the page for display…'];
  }
  function setLoaderMessage(){
    if(!indicator||!fullPageActive)return;
    var activeTickets=Array.from(tickets.entries()).filter(function(entry){return entry[1].fullPage;}).sort(function(a,b){return a[0]-b[0];});
    if(!activeTickets.length)return;
    var ticket=activeTickets[activeTickets.length-1][1];
    var steps=messageSteps(ticket.action);
    var elapsed=Math.max(0,Date.now()-ticket.startedAt);
    var index=Math.min(steps.length-1,Math.floor(elapsed/1900));
    var title=indicator.querySelector('.gb63-loader-title');
    if(title&&title.textContent!==steps[index])title.textContent=steps[index];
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
    var compact=!fullPage&&!candidateReady;
    tickets.set(id,{fullPage:fullPage,compact:compact,action:details.action,startedAt:Date.now()});
    if(fullPage){
      fullPageActive++;
      clearControls();
      if(compactShowTimer){clearTimeout(compactShowTimer);compactShowTimer=null;}
      if(compactIndicator)compactIndicator.classList.remove('is-visible');
      if(hideTimer){clearTimeout(hideTimer);hideTimer=null;}
      if(showTimer)clearTimeout(showTimer);
      showTimer=setTimeout(function(){
        if(!fullPageActive)return;
        var node=makeOverlay();
        setLoaderMessage();
        node.classList.add('is-visible');
      },0);
      if(!messageTimer){
        messageTimer=setInterval(function(){setLoaderMessage();},1700);
      }
    }else{
      inlineActive++;
      if(candidateReady&&!fullPageActive){
        setControlBusy(controlCandidate.node);
      }else if(compact){
        compactActive++;
        scheduleCompactIndicator();
      }
    }
    return id;
  }
  function finish(id){
    var ticket=tickets.get(id);
    if(!ticket)return;
    tickets.delete(id);
    if(ticket.fullPage){
      fullPageActive=Math.max(0,fullPageActive-1);
      if(fullPageActive>0){setLoaderMessage();return;}
      if(showTimer){clearTimeout(showTimer);showTimer=null;}
      if(messageTimer){clearInterval(messageTimer);messageTimer=null;}
      hideTimer=setTimeout(function(){
        if(fullPageActive)return;
        if(indicator)indicator.classList.remove('is-visible');
        clearControls();
        if(compactActive)scheduleCompactIndicator();
      },160);
    }else{
      inlineActive=Math.max(0,inlineActive-1);
      if(ticket.compact){
        compactActive=Math.max(0,compactActive-1);
        if(compactActive){
          setCompactMessage();
          scheduleCompactIndicator();
        }else{
          hideCompactIndicator();
        }
      }
      if(!inlineActive&&!fullPageActive){
        setTimeout(clearControls,100);
      }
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
    root.innerHTML='<main class="gb63-loader-screen"><section class="gb63-loader-card"><div class="gb63-loader-emblem"><img src="assets/icon.png" alt="Gifted Brainz"></div><span class="gb63-loader-brand">GIFTED BRAINZ</span><h1 class="gb63-loader-title">Opening your learning space…</h1><p class="gb63-loader-subtitle">Preparing examinations, learning and student services.</p><div class="gb63-loader-progress"><i></i></div><p class="gb63-loader-caption">Please wait while we prepare this page.</p></section></main>';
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
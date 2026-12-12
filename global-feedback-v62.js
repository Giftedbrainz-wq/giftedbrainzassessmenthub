/* Gifted Brainz v62 — shared operation feedback and consistent SVG icon system. */
(function(){
  'use strict';
  if(window.__gb62FeedbackInstalled)return;
  window.__gb62FeedbackInstalled=true;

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
  };
  var glyphs={
    '🏠':'house','📊':'chart','🌐':'globe','🎓':'graduation','👥':'users','📣':'megaphone','📈':'trend',
    '📝':'clipboard','📚':'book','✍':'pen','✦':'sparkles','🏆':'trophy','💬':'message','🗂️':'library',
    '🧠':'brain','⚙️':'settings','▦':'grid','▤':'clipboard','▧':'library','⊞':'grid','◷':'clock',
    '⌂':'house','◎':'user','✉':'mail','🗓':'calendar','👤':'user','✓':'check','▥':'chart','📅':'calendar','🔔':'bell','📄':'file','🔒':'shield',
    '🧩':'puzzle','▣':'grid','🏅':'medal','✅':'check','🔍':'search','📤':'upload','🧮':'calculator','❓':'circle-help','➕':'plus','🗑':'trash','⚠':'alert','🔐':'lock-keyhole','🔒':'lock-keyhole','🔗':'link','★':'star','☆':'star','🤖':'bot','🎯':'target','👑':'crown','👁':'eye','🖼':'image','🏁':'flag','✗':'x','💳':'credit-card','✏':'pen','✎':'pen','📖':'book-open','📕':'book','📘':'book','🗂':'library','⚙':'settings','✧':'sparkles','➤':'arrow-right','🏡':'house'
  };
  function icon(name,size){
    var key=glyphs[String(name||'')]||String(name||'');
    var path=iconPaths[key];
    if(!path)return '';
    var n=Math.max(12,Math.min(28,Number(size)||18));
    return '<svg class="gb62-svg-icon" xmlns="http://www.w3.org/2000/svg" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+path+'</svg>';
  }
  function normalizeIcons(root){
    if(!root||!root.querySelectorAll)return;
    var selectors='.ic,[class*="icon"],[class*="Icon"],[aria-hidden="true"],.gb61-nav-icon,.gb61-stat-icon,.gb61-quick-icon,.gb-choice-icon,.gb-subject-symbol,.gb-student-assessment-icon,.gb-student-resource-icon,.gb-student-group-icon,.gb-card-logo,.gb-account-emblem,.gb60-entry-icon,.gb61-course-placeholder,.gb61-chart-empty>span,.gb61-sidebar-motto>span';
    root.querySelectorAll(selectors).forEach(function(node){
      if(node.querySelector('svg'))return;
      var key=(node.textContent||'').trim().replace(/[\\uFE0E\\uFE0F]/g,'');
      var svg=icon(key,18);
      if(svg){node.innerHTML=svg;node.classList.add('gb62-icon-ready');}
    });
  }

  window.gb62Icon=icon;
  window.gb62NormalizeIcons=normalizeIcons;

  var indicator=null,showTimer=null,hideTimer=null,active=0,sequence=0;
  var controlCandidate=null,candidateTimer=null;
  var controls=new Map();
  var messages=new Map();
  var savedFetch=window.fetch.bind(window);

  function makeIndicator(){
    if(indicator)return indicator;
    indicator=document.createElement('div');
    indicator.className='gb62-operation-indicator';
    indicator.setAttribute('role','status');
    indicator.setAttribute('aria-live','polite');
    indicator.setAttribute('aria-atomic','true');
    indicator.innerHTML='<span class="gb62-operation-spinner" aria-hidden="true"></span><span class="gb62-operation-message">Working…</span><span class="gb62-operation-track"><i></i></span>';
    (document.body||document.documentElement).appendChild(indicator);
    return indicator;
  }
  function requestDetails(input){
    try{
      var raw=input&&input.url?input.url:input;
      var u=new URL(String(raw),location.href);
      if(u.origin!==location.origin||!/(?:^|\/)api\/?$/.test(u.pathname))return null;
      return {action:u.searchParams.get('action')||'request',method:'GET'};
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
      health:isAdmin()?'Opening administrator portal…':'Checking Gifted Brainz services…',
      login:'Signing in to the administrator portal…',
      bootstrap:'Opening administrator portal…',
      'admin-students':'Loading student records…',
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
      'library-sync':'Synchronising your CBT Library…',
      'pool-session-start':'Preparing your Question Pool session…',
      'student-dashboard':'Opening your student workspace…',
      'student-google-login':'Securing your student sign-in…',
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
      attempt:'Submitting your examination…',
      'attempt-submit':'Submitting your examination…',
      'challenge-submit':'Submitting your answers…',
      'pool-practice-submit':'Checking your practice answers…',
      'question-bulk-delete':'Deleting selected questions…',
      'quiz-save':'Saving assessment…',
      'portal-save':'Publishing portal changes…',
      'academy-save':'Saving Academy changes…',
      'upload':'Uploading your file…',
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
    if(isAdmin())return 'Loading administrator information…';
    if(isStudent())return 'Loading your student workspace…';
    return 'Loading Gifted Brainz…';
  }
  function candidateAllowed(node){
    if(!node||!node.isConnected||node.disabled||node.dataset.gb62NoLoader!==undefined)return false;
    if(node.closest('.gb61-sidebar-nav,.gb-portal-nav,.nav,.section-tabs,.gb60-home-actions'))return false;
    var text=(node.textContent||node.getAttribute('aria-label')||'').trim().toLowerCase();
    if(/^(cancel|close|back|previous|next|home|menu|sign out)$/.test(text))return false;
    return true;
  }
  function setControlBusy(node){
    if(!candidateAllowed(node)||controls.has(node))return;
    var spinner=document.createElement('span');
    spinner.className='gb62-inline-spinner';
    spinner.setAttribute('aria-hidden','true');
    node.appendChild(spinner);
    controls.set(node,{spinner:spinner,disabled:node.disabled});
    node.setAttribute('aria-busy','true');
    if('disabled'in node)node.disabled=true;
  }
  function clearControls(){
    controls.forEach(function(saved,node){
      try{if(saved.spinner.parentNode)saved.spinner.parentNode.removeChild(saved.spinner);node.disabled=saved.disabled;node.removeAttribute('aria-busy');}catch(error){}
    });
    controls.clear();
  }
  function begin(action){
    active++;
    var id=++sequence;
    messages.set(id,labelFor(action));
    if(hideTimer){clearTimeout(hideTimer);hideTimer=null;}
    if(controlCandidate&&candidateAllowed(controlCandidate.node)&&Date.now()-controlCandidate.time<1600)setControlBusy(controlCandidate.node);
    if(showTimer)clearTimeout(showTimer);
    showTimer=setTimeout(function(){
      if(!active)return;
      var node=makeIndicator();
      var message=Array.from(messages.values()).slice(-1)[0]||'Working…';
      node.querySelector('.gb62-operation-message').textContent=message;
      node.classList.add('is-visible');
    },160);
    return id;
  }
  function finish(id){
    active=Math.max(0,active-1);
    messages.delete(id);
    if(active>0){
      if(indicator&&indicator.classList.contains('is-visible')){
        var currentMessage=Array.from(messages.values()).slice(-1)[0]||'Working…';
        indicator.querySelector('.gb62-operation-message').textContent=currentMessage;
      }
      return;
    }
    if(showTimer){clearTimeout(showTimer);showTimer=null;}
    hideTimer=setTimeout(function(){
      if(active)return;
      if(indicator)indicator.classList.remove('is-visible');
      clearControls();
    },240);
  }
  window.fetch=function(input,init){
    var details=requestDetails(input);
    if(!details)return savedFetch(input,init);
    var ticket=begin(details.action);
    var ended=false;
    function complete(){if(ended)return;ended=true;finish(ticket);}
    var result;
    try{result=savedFetch(input,init);}catch(error){complete();throw error;}
    return Promise.resolve(result).then(function(response){
      if(!response)return response;
      try{
        if(typeof response.text==='function'){
          var originalText=response.text.bind(response);
          response.text=function(){return Promise.resolve(originalText()).finally(complete);};
        }
        if(typeof response.json==='function'){
          var originalJson=response.json.bind(response);
          response.json=function(){return Promise.resolve(originalJson()).finally(complete);};
        }
      }catch(error){complete();}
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
    if(node&&candidateAllowed(node)){controlCandidate={node:node,time:Date.now()};}
  },true);

  function bootSplash(){
    var root=document.getElementById('app');
    if(!root||!root.querySelector('.startup-fallback'))return;
    root.innerHTML='<main class="gb62-boot-splash" role="status" aria-live="polite"><div class="gb62-boot-brand"><img src="assets/icon.png" alt="Gifted Brainz"></div><span class="gb62-boot-kicker">GIFTED BRAINZ ASSESSMENT HUB</span><h1>Opening your learning space</h1><p>Preparing examinations, learning and student services.</p><div class="gb62-boot-spinner" aria-hidden="true"></div><div class="gb62-boot-progress"><i></i></div></main>';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootSplash,{once:true});else bootSplash();

  var observer;
  function watch(){
    var root=document.getElementById('app');
    if(root&&window.MutationObserver){
      normalizeIcons(root);
      observer=new MutationObserver(function(records){
        records.forEach(function(record){
          record.addedNodes&&record.addedNodes.forEach(function(node){
            if(node.nodeType===1){if(node.matches&&node.matches('.ic,[class*="icon"],[class*="Icon"],[aria-hidden="true"],.gb61-nav-icon,.gb61-stat-icon,.gb61-quick-icon,.gb-choice-icon,.gb-subject-symbol,.gb-student-assessment-icon,.gb-student-resource-icon,.gb-student-group-icon,.gb-card-logo,.gb-account-emblem,.gb60-entry-icon,.gb61-course-placeholder,.gb61-chart-empty>span,.gb61-sidebar-motto>span'))normalizeIcons(node.parentNode||root);else normalizeIcons(node);}
          });
        });
      });
      observer.observe(root,{childList:true,subtree:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
})();
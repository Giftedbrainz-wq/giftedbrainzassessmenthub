/* Gifted Brainz v63 — shared native emoji icon family and one central application loader. */
(function(){
  'use strict';
  if(window.__gb63FeedbackInstalled)return;
  window.__gb63FeedbackInstalled=true;

  /* One shared emoji renderer for administrator, student and public portals. */
  var emojiByName={
    house:'🏠',grid:'🗂️',chart:'📊','chart-bars':'📊',globe:'🌍',graduation:'🎓',
    users:'👥',megaphone:'📣',trend:'📈',clipboard:'📋',book:'📚','book-open':'📖',
    pen:'✍️',sparkles:'✨',trophy:'🏆',message:'💬',library:'🗂️',brain:'🧠',
    settings:'⚙️',clock:'⏰',mail:'✉️',user:'👤',puzzle:'🧩',medal:'🏅',
    check:'✅','arrow-right':'','arrow-up-right':'',upload:'📤',search:'🔍',
    bell:'🔔',file:'📎',shield:'🛡️',calendar:'📅',calculator:'🧮',
    'circle-help':'❓',menu:'🗂️',plus:'➕',trash:'🗑️',alert:'⚠️',link:'🔗',
    star:'⭐',bot:'🤖',target:'🎯',crown:'👑',eye:'👁️',image:'🖼️',flag:'🏁',
    x:'❌','credit-card':'💳','lock-keyhole':'🔒',naira:'💰',diamond:'💎',
    monitor:'🖥️',certificate:'📜',play:'▶️',download:'📥',refresh:'🔄',
    hourglass:'⏳',copy:'📋','arrow-left':'','arrow-down':'',circle:'⚪',
    'file-text':'📄',video:'🎥',lightbulb:'💡'
  };
  /* Convert legacy monochrome pictograms to genuine platform-rendered emoji.
     Existing emoji values are deliberately left untouched so subject choices
     made by an administrator remain exactly as selected. */
  var legacySymbols={
    '▦':'🗂️','▤':'📋','▧':'🗂️','⊞':'➕','◷':'⏰','⌂':'🏠','◎':'🎯',
    '✦':'✨','✉':'✉️','✓':'✅','▥':'📊','▣':'📋','✗':'❌','★':'⭐',
    '☆':'⭐','✏':'✏️','✎':'✏️','✧':'✨','➤':'','◫':'🖥️','♙':'👤',
    '₦':'💰','◇':'💎','▨':'📄','⏱':'⏱️','▶':'▶️','↧':'📥','↻':'🔄',
    '⧉':'📋','↩':'','→':'','←':'','↗':'','×':'❌','＋':'➕',
    '○':'⚪','◉':'🎯','ⓘ':'ℹ️','›':'','↦':'','↲':''
  };
  function emojiFor(value){
    var key=String(value||'').trim().replace(/[\uFE0E\uFE0F]/g,'');
    return emojiByName[key]||legacySymbols[key]||'';
  }
  function icon(name,size){
    var emoji=emojiFor(name);
    if(!emoji)return '';
    var n=Math.max(12,Math.min(32,Number(size)||18));
    return '<span class="gb62-emoji-icon" aria-hidden="true" style="font-size:'+n+'px">'+emoji+'</span>';
  }
  var iconSelectors='.ic,[class*="icon"],[class*="Icon"],[aria-hidden="true"],.gb61-nav-icon,.gb61-stat-icon,.gb61-quick-icon,.gb-choice-icon,.gb-subject-symbol,.gb-student-assessment-icon,.gb-student-resource-icon,.gb-student-group-icon,.gb-card-logo,.gb-account-emblem,.gb60-entry-icon,.gb61-course-placeholder,.gb61-chart-empty>span,.gb61-sidebar-motto>span,.gb61-welcome-decoration>span,.gb-academy-empty-workspace>span,.gb-programme-image>span,.gb-portal-empty>span,.gb63-admin-tab-icon,.gb-academy-row-icon,.gb-student-course-cover,.gb-student-resource-access,.gb-card-arrow,.gb-learning-link-card>span,.gb-academy-lesson-row>span,.gb-medal,.gb-rank-time,.feedback-spinner,.feedback-empty-icon,.gb-hero-stats>div>span,.quiz-engagement>span,.optional-channel-arrow,.extraction-step-num,.gb-quiz-stat-icon';
  var prefixSelectors='button,h1,h2,h3,h4,summary,b,strong,a,.empty,.tag,.gb55-card-title h3,.gb55-student-card h3,.gb-academy-empty-workspace h2,.gb60-entry-actions strong,.gb-student-resource-access,.gb-shared-passage-note,.extract-warning,.passage-preview>b';
  function normalizeIconNode(node){
    if(node&&node.classList&&node.classList.contains('gb60-entry-arrow'))return;
    if(!node||node.querySelector('svg')||
       (node.classList&&(node.classList.contains('gb62-emoji-icon')||node.classList.contains('gb63-emoji-prefix')))||
       node.querySelector('.gb62-emoji-icon,.gb63-emoji-prefix'))return;
    var key=(node.textContent||'').trim().replace(/[\uFE0E\uFE0F]/g,'');
    if(['➤','↩','→','←','↗','›','↦','↲'].indexOf(key)>=0){node.textContent='';return;}
    var emoji=emojiFor(key);
    if(emoji){node.innerHTML=icon(key,18);node.classList.add('gb62-icon-ready');}
  }
  function normalizePrefixNode(node){
    if(node&&node.classList&&node.classList.contains('gb60-entry-arrow'))return;
    if(!node||node.querySelector('.gb63-emoji-prefix'))return;
    var first=node.firstChild;
    if(!first||first.nodeType!==3)return;
    var value=first.nodeValue||'',trimmed=value.replace(/^\s+/,'');
    var candidates=Object.keys(legacySymbols).sort(function(a,b){return b.length-a.length;});
    for(var i=0;i<candidates.length;i++){
      var glyph=candidates[i];
      if(trimmed.indexOf(glyph)!==0)continue;
      var emoji=legacySymbols[glyph];
      if(!emoji){
        if(['➤','↩','→','←','↗','›','↦','↲'].indexOf(glyph)>=0){
          first.nodeValue=leading+trimmed.slice(glyph.length).replace(/^[\uFE0E\uFE0F]/,'').replace(/^\s+/,' ');
          return;
        }
        continue;
      }
      var wrapper=document.createElement('span');
      wrapper.className='gb63-emoji-prefix';
      wrapper.setAttribute('aria-hidden','true');
      wrapper.textContent=emoji;
      var leading=value.slice(0,value.indexOf(trimmed));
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
/* Gifted Brainz Assessment Examination Academy student portal. */
(function () {
  'use strict';
  const API='/api', RECENT_KEY='gb:academy:recent:';
  const state={client:null,config:null,session:null,user:null,initPromise:null,catalog:[],subjects:[],subject:'',search:'',busy:false,recovery:false};
  const esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});};
  const STUDENT_SUPPORT_ERROR='We could not complete this request. Please contact the administrator for assistance.';
  function nameOf(user){
    const m=user&&user.user_metadata?user.user_metadata:{};
    const n=String(m.full_name||m.name||m.display_name||m.preferred_username||'').trim();
    if(n)return n;
    return (String(user&&user.email||'').split('@')[0]||'Student').replace(/[._+-]+/g,' ').replace(/\b[a-z]/g,function(c){return c.toUpperCase();})||'Student';
  }
  function avatarOf(user){const m=user&&user.user_metadata?user.user_metadata:{};return String(m.avatar_url||m.picture||m.photo_url||'').trim();}
  function sync(session){
    state.session=session||null;state.user=session&&session.user?session.user:null;
    try{if(state.user&&state.user.email)localStorage.setItem('gb:candidate-email:v2',state.user.email);else localStorage.removeItem('gb:candidate-email:v2');}catch(_){}
  }
  async function init(){
    if(state.initPromise)return state.initPromise;
    state.initPromise=(async function(){
      const r=await fetch(API+'?action=academy-config',{headers:{accept:'application/json'}});
      const c=await r.json().catch(function(){return {};});
      if(!r.ok||!c.configured)throw new Error(c.error||'Student sign-in has not been configured yet.');
      if(!window.supabase||typeof window.supabase.createClient!=='function')throw new Error('The secure sign-in service did not load. Refresh this page and try again.');
      state.config=c;
      state.client=window.supabase.createClient(c.supabaseUrl,c.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});
      state.client.auth.onAuthStateChange(function(event,session){
        sync(session);
        if(event==='PASSWORD_RECOVERY'){state.recovery=true;renderAuth('recovery','Choose a new password for your account.','success');}
      });
      const s=await state.client.auth.getSession();if(s.error)throw s.error;sync(s.data?s.data.session:null);
      return state.client;
    })().catch(function(e){state.initPromise=null;throw e;});
    return state.initPromise;
  }
  function hasResourceRoute(){
    const p=new URLSearchParams(location.search);
    return ['quiz','launch','result','resultToken','library','pool','challenge','challengeResult','biltzQuiz','boost','biltz'].some(function(k){return p.has(k);});
  }
  function token(){return String(state.session&&state.session.access_token||'');}
  function message(text,kind){
    const n=document.getElementById('academyAuthMessage');if(!n)return;
    n.textContent=!text?'':kind==='success'?text:STUDENT_SUPPORT_ERROR;
    n.className='academy-message '+(kind||'error');n.hidden=!text;
  }
  function busy(on,label){
    state.busy=!!on;
    document.querySelectorAll('[data-academy-submit]').forEach(function(b){
      if(b.dataset.originalLabel===undefined)b.dataset.originalLabel=b.textContent;
      b.disabled=state.busy;b.textContent=state.busy?(label||'Please wait…'):b.dataset.originalLabel;
    });
    const google=document.getElementById('academyGoogleSignIn');
    if(google){
      google.disabled=state.busy;
      const text=google.querySelector('[data-academy-label]');
      if(text)text.textContent=state.busy?(label||'Please wait…'):'Continue with Google';
    }
  }
  function stopHeroCarousel(root){
    if(root&&root.__academyHeroTimer){
      window.clearInterval(root.__academyHeroTimer);
      root.__academyHeroTimer=null;
    }
  }
  function startHeroCarousel(root){
    stopHeroCarousel(root);
    const host=root&&root.querySelector('.academy-hero-slides');
    if(!host)return;
    const slides=Array.prototype.slice.call(host.querySelectorAll('.academy-hero-slide'));
    if(slides.length<2)return;
    const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduceMotion)return;
    let active=0;
    root.__academyHeroTimer=window.setInterval(function(){
      slides[active].classList.remove('is-active');
      active=(active+1)%slides.length;
      slides[active].classList.add('is-active');
    },6500);
  }
  function themeControl(){
    const dark=document.documentElement&&document.documentElement.dataset.gbTheme==='dark';
    return '<button type="button" class="gb-theme-toggle academy-theme-toggle" onclick="toggleGbTheme()" aria-label="'+(dark?'Switch to light mode':'Switch to dark mode')+'" aria-pressed="'+(dark?'true':'false')+'"><span class="gb-theme-icon" aria-hidden="true">'+(dark?'☀':'◐')+'</span><span class="gb-theme-label">'+(dark?'Light mode':'Dark mode')+'</span></button>';
  }
  function heroSlidesMarkup(){
    const backgrounds=[
      'assets/cover-bg-student-female.jpg',
      'assets/cover-bg-cbt-hall.png',
      'assets/cover-bg-answer-sheet.jpg',
      'assets/cover-bg-books.jpg'
    ];
    return backgrounds.map(function(src,index){
      return '<div class="academy-hero-slide'+(index===0?' is-active':'')+'" style="background-image:url(&quot;'+src+'&quot;)" aria-hidden="true"></div>';
    }).join('');
  }
  function landingView(){
    const root=document.getElementById('app');
    if(!root)return;
    root.innerHTML=
      '<main class="academy-page academy-public-home">'+
      '<header class="academy-home-nav">'+
      '<a class="academy-brand" href="'+esc(location.pathname)+'"><img src="assets/icon.png" alt=""><span><strong>GIFTED BRAINZ</strong><small>ASSESSMENT EXAMINATION ACADEMY</small></span></a>'+
      '<nav class="academy-main-nav" aria-label="Main navigation"><a href="#academyHome">Home</a><a href="#academyAbout">About the academy</a></nav>'+
      '<div class="academy-nav-actions">'+themeControl()+'<a class="academy-admin-link academy-nav-login" href="'+esc(location.pathname)+'?admin=1">Administrator Login</a><a class="academy-nav-cta" href="'+esc(location.pathname)+'?student=1">Student Login</a></div></header>'+
      '<section class="academy-hero academy-public-hero" id="academyHome">'+
      '<div class="academy-hero-slides" aria-hidden="true">'+heroSlidesMarkup()+'</div><div class="academy-hero-overlay" aria-hidden="true"></div>'+
      '<div class="academy-public-hero-inner"><div class="academy-hero-copy">'+
      '<div class="academy-hero-overline">GIFTED BRAINZ <span>•</span> ASSESSMENT EXAMINATION ACADEMY</div>'+
      '<h1>Prepare with purpose.<br><em>Perform with confidence.</em></h1>'+
      '<p>A dedicated digital space for examination practice, focused learning and academic growth. Access assessments and build confidence for every next step.</p>'+
      '<div class="academy-hero-actions"><a class="academy-hero-primary" href="'+esc(location.pathname)+'?student=1">Student Login <span aria-hidden="true">→</span></a><a class="academy-hero-secondary" href="'+esc(location.pathname)+'?admin=1">Administrator Login</a></div>'+
      '<div class="academy-hero-note"><span aria-hidden="true">✦</span> Learn with focus. Practise with confidence. Keep moving forward.</div>'+
      '</div></div></section>'+
      '<section class="academy-public-footer" id="academyAbout"><span>GIFTED BRAINZ</span><span>Assessment Examination Academy</span><span class="academy-public-footer-spacer"></span>'+themeControl()+'</section>'+
      '<footer class="academy-footer">Gifted Brainz Assessment Examination Academy <span>•</span> Prepare well. Achieve more.</footer></main>';
    startHeroCarousel(root);
  }
  function authView(mode,msg,kind){
    const root=document.getElementById('app');
    if(!root)return;
    stopHeroCarousel(root);
    const view=mode==='signup'?'signup':mode==='reset'?'reset':mode==='recovery'?'recovery':'signin';
    const title=view==='signup'?'Create your account':view==='reset'?'Reset your password':view==='recovery'?'Choose a new password':'Student Login';
    const subtitle=view==='signup'?'Create your Gifted Brainz account with your email address and a password.':view==='reset'?'We will send a secure password-reset link if the account exists.':view==='recovery'?'Choose a new password for your Gifted Brainz account.':'Sign in with your email and password, or continue with Google.';
    const shownMessage=msg?(kind==='success'?msg:STUDENT_SUPPORT_ERROR):'';
    const fields=view==='signup'
      ? '<label>Full name<input name="fullName" type="text" autocomplete="name" maxlength="100" required placeholder="Enter your full name"></label><label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com"></label><label>Password<input name="password" type="password" autocomplete="new-password" minlength="8" required placeholder="At least 8 characters"></label>'
      : view==='signin'
        ? '<label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com"></label><label>Password<input name="password" type="password" autocomplete="current-password" required placeholder="Enter your password"></label>'
        : view==='reset'
          ? '<label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com"></label>'
          : '<label>New password<input name="password" type="password" autocomplete="new-password" minlength="8" required placeholder="At least 8 characters"></label><label>Confirm new password<input name="confirmPassword" type="password" autocomplete="new-password" minlength="8" required placeholder="Enter the password again"></label>';
    const submitLabel=view==='signup'?'Create account':view==='reset'?'Send reset link':view==='recovery'?'Update password':'Sign in';
    const googleMarkup=(view==='signin'||view==='signup')
      ? '<button id="academyGoogleSignIn" class="academy-google-button academy-google-only-button" type="button"><span class="academy-google-mark" aria-hidden="true">G</span><span data-academy-label>Continue with Google</span></button><div class="academy-divider"><span>OR USE EMAIL</span></div>'
      : '';
    const utility=view==='signin'
      ? '<div class="academy-auth-utility"><button type="button" class="academy-text-button" data-academy-mode="reset">Forgot password?</button></div>'
      : '';
    const switchMarkup=view==='signin'
      ? '<div class="academy-auth-switch">New to Gifted Brainz? <button type="button" class="academy-text-button" data-academy-mode="signup">Create an account</button></div>'
      : view==='signup'
        ? '<div class="academy-auth-switch">Already have an account? <button type="button" class="academy-text-button" data-academy-mode="signin">Sign in</button></div>'
        : view==='reset'
          ? '<div class="academy-auth-switch"><button type="button" class="academy-text-button" data-academy-mode="signin">Back to sign in</button></div>'
          : '';
    root.innerHTML=
      '<main class="academy-page academy-student-login-page">'+
      '<header class="academy-login-nav"><a class="academy-brand" href="'+esc(location.pathname)+'"><img src="assets/icon.png" alt=""><span><strong>GIFTED BRAINZ</strong><small>ASSESSMENT EXAMINATION ACADEMY</small></span></a>'+themeControl()+'</header>'+
      '<section class="academy-google-only-wrap"><div class="academy-google-only-card academy-email-auth-card">'+
      '<a class="academy-login-logo" href="'+esc(location.pathname)+'" aria-label="Return to homepage"><img src="assets/icon.png" alt="Gifted Brainz"></a>'+
      '<div class="academy-kicker academy-centre">STUDENT PORTAL</div><h1>'+title+'</h1>'+
      '<p class="academy-google-only-sub">'+subtitle+'</p>'+
      (shownMessage?'<div id="academyAuthMessage" class="academy-message '+(kind||'error')+'" role="alert">'+esc(shownMessage)+'</div>':'<div id="academyAuthMessage" class="academy-message" role="alert" hidden></div>')+
      googleMarkup+
      '<form id="academyEmailForm" class="academy-auth-form" novalidate>'+fields+'<button class="academy-primary-button" type="submit" data-academy-submit>'+submitLabel+'</button></form>'+
      utility+switchMarkup+
      ((view==='signin'||view==='signup')?'<p class="academy-auth-note">Email and password accounts are ready to use immediately. No email verification code is required.</p>':'')+
      '<a class="academy-login-home-link" href="'+esc(location.pathname)+'">← Back to homepage</a>'+
      '</div></section>'+
      '<footer class="academy-footer">Gifted Brainz Assessment Examination Academy</footer></main>';
    const form=document.getElementById('academyEmailForm');
    if(form)form.addEventListener('submit',function(event){event.preventDefault();submit(view,new FormData(form));});
    root.querySelectorAll('[data-academy-mode]').forEach(function(button){
      button.addEventListener('click',function(){authView(button.getAttribute('data-academy-mode'));});
    });
    const google=document.getElementById('academyGoogleSignIn');
    if(google)google.addEventListener('click',googleSignIn);
  }
  async function submit(mode,values){
    try{
      await init();busy(true);
      if(mode==='reset'){
        const email=String(values.get('email')||'').trim().toLowerCase();
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Enter a valid email address.');
        const r=await state.client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname+'?reset=1'});
        if(r.error)throw r.error;
        authView('signin','If that email address belongs to an account, a password-reset link has been sent.','success');return;
      }
      if(mode==='recovery'){
        const password=String(values.get('password')||''),confirm=String(values.get('confirmPassword')||'');
        if(password.length<8)throw new Error('Use a password with at least 8 characters.');
        if(password!==confirm)throw new Error('The passwords do not match.');
        const r=await state.client.auth.updateUser({password:password});if(r.error)throw r.error;
        await state.client.auth.signOut();sync(null);state.recovery=false;
        history.replaceState({},'',location.pathname+'?student=1');
        authView('signin','Your password has been updated. Sign in with your new password.','success');return;
      }
      const email=String(values.get('email')||'').trim().toLowerCase(),password=String(values.get('password')||'');
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Enter a valid email address.');
      if(password.length<8)throw new Error('Your password must contain at least 8 characters.');
      if(mode==='signup'){
        const fullName=String(values.get('fullName')||'').trim();
        if(!fullName)throw new Error('Enter your full name.');
        if(fullName.length>100)throw new Error('Your name must be 100 characters or fewer.');
        const response=await fetch(API+'?action=academy-signup',{
          method:'POST',
          headers:{'content-type':'application/json',accept:'application/json'},
          body:JSON.stringify({email:email,password:password,fullName:fullName})
        });
        const created=await response.json().catch(function(){return {};});
        if(!response.ok)throw new Error(created.error||'Your account could not be created. Please try again.');
        const signedIn=await state.client.auth.signInWithPassword({email:email,password:password});
        if(signedIn.error)throw new Error('Your account was created, but automatic sign-in did not complete. Sign in with the email and password you just created.');
        sync(signedIn.data?signedIn.data.session:null);await afterSignIn();
      }else{
        const r=await state.client.auth.signInWithPassword({email:email,password:password});
        if(r.error)throw r.error;
        sync(r.data?r.data.session:null);await afterSignIn();
      }
    }catch(e){message(e&&e.message?e.message:'Unable to complete sign in. Please try again.');}
    finally{busy(false);}
  }
  async function googleSignIn(){
    try{
      await init();busy(true,'Opening Google sign in…');
      const r=await state.client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
      if(r.error)throw r.error;
    }catch(e){message(e&&e.message?e.message:'Google sign in is unavailable. Please try email sign in.');busy(false);}
  }
  async function afterSignIn(){if(hasResourceRoute()){location.reload();return;}await renderHome();}
  async function requireSignedIn(){
    try{
      await init();const r=await state.client.auth.getSession();if(r.error)throw r.error;sync(r.data?r.data.session:null);
      if(state.user&&token())return true;
      authView('signin','Please sign in before accessing this assessment.');return false;
    }catch(e){authView('signin',e&&e.message?e.message:'Student sign in is temporarily unavailable.');return false;}
  }
  function recentKey(){return RECENT_KEY+String(state.user&&state.user.id||'student');}
  function recentList(){try{const a=JSON.parse(localStorage.getItem(recentKey())||'[]');return Array.isArray(a)?a.slice(0,8):[];}catch(_){return [];}}
  function recordRecent(item){
    if(!item||!item.slug||!state.user)return;
    const a=recentList().filter(function(x){return x.slug!==item.slug;});
    a.unshift({slug:item.slug,title:item.title||'Assessment',subjects:Array.isArray(item.subjects)?item.subjects:[],accessedAt:new Date().toISOString()});
    try{localStorage.setItem(recentKey(),JSON.stringify(a.slice(0,8)));}catch(_){}
  }
  function openAssessment(item){if(!item||!item.slug)return;recordRecent(item);location.assign(location.pathname+'?quiz='+encodeURIComponent(item.slug));}
  async function loadCatalog(){
    const t=token();if(!t)throw new Error('Your session has expired. Sign in again.');
    const r=await fetch(API+'?action=academy-catalog',{headers:{accept:'application/json',authorization:'Bearer '+t}});
    const d=await r.json().catch(function(){return {};});if(!r.ok)throw new Error(d.error||'Published examinations could not be loaded.');
    state.catalog=Array.isArray(d.assessments)?d.assessments:[];state.subjects=Array.isArray(d.subjects)?d.subjects:[];
  }
  function filtered(){
    const q=state.search.toLowerCase().trim();
    return state.catalog.filter(function(item){
      const okSubject=!state.subject||(item.subjects||[]).some(function(s){return String(s).toLowerCase()===state.subject.toLowerCase();});
      const hay=[item.title,item.description].concat(item.subjects||[]).join(' ').toLowerCase();
      return okSubject&&(!q||hay.indexOf(q)>=0);
    });
  }
  function examCard(item,compact){
    const tags=(item.subjects||[]).slice(0,3).map(function(s){return '<span>'+esc(s)+'</span>';}).join('')||'<span>General assessment</span>';
    return '<article class="academy-exam-card'+(compact?' compact':'')+'"><div class="academy-exam-card-top"><span class="academy-status">PUBLISHED</span><span class="academy-exam-duration">'+(Number(item.duration)||0)+' min</span></div>'+
      '<h3>'+esc(item.title||'Untitled examination')+'</h3><p>'+esc(item.description||'Published examination available in the academy.')+'</p>'+
      '<div class="academy-subject-tags">'+tags+'</div><div class="academy-exam-card-bottom"><span>'+(Number(item.questionCount)||0)+' questions</span>'+
      '<button type="button" class="academy-open-button" data-academy-open="'+esc(item.slug)+'">Open examination</button></div></article>';
  }
  function bindExamButtons(root){
    root.querySelectorAll('[data-academy-open]').forEach(function(b){
      b.addEventListener('click',function(){
        const slug=b.getAttribute('data-academy-open');
        const item=state.catalog.find(function(x){return x.slug===slug;})||recentList().find(function(x){return x.slug===slug;});
        if(item)openAssessment(item);
      });
    });
  }
  function recentMarkup(){
    const recent=recentList();
    if(!recent.length)return '<div class="academy-empty"><strong>No recent assessments yet</strong><span>Assessments you open will appear here for quick access.</span></div>';
    return '<div class="academy-recent-list">'+recent.map(function(x){
      return '<button type="button" class="academy-recent-item" data-academy-open="'+esc(x.slug)+'"><span class="academy-recent-icon">A</span><span class="academy-recent-copy"><strong>'+esc(x.title||'Assessment')+'</strong><small>'+esc((x.subjects||[]).join(' · ')||'Examination')+'</small></span><span class="academy-recent-arrow">→</span></button>';
    }).join('')+'</div>';
  }
  function exploreMarkup(){
    const list=filtered();
    const options=state.subjects.map(function(s){return '<option value="'+esc(s)+'"'+(s===state.subject?' selected':'')+'>'+esc(s)+'</option>';}).join('');
    const cards=list.length?list.map(function(x){return examCard(x,false);}).join(''):'<div class="academy-empty academy-empty-wide"><strong>No published examinations found</strong><span>Try another subject or clear your search. New assessments appear here when published.</span></div>';
    return '<section class="academy-section" id="academyExplore"><div class="academy-section-heading"><div><div class="academy-kicker">YOUR EXAMINATION LIBRARY</div><h2>Explore examinations</h2><p>Choose a subject and find an assessment that matches your learning goals.</p></div><span class="academy-count" id="academyExamCount">'+list.length+' available</span></div>'+
      '<div class="academy-explore-controls"><label class="academy-subject-select"><span>Subject</span><select id="academySubject"><option value="">Choose a subject</option>'+options+'</select></label>'+
      '<label class="academy-search"><span>Search</span><input id="academySearch" type="search" placeholder="Search examinations…" value="'+esc(state.search)+'"></label></div>'+
      '<div id="academyExamGrid" class="academy-exam-grid">'+cards+'</div></section>';
  }
  function refreshExplorer(){
    const grid=document.getElementById('academyExamGrid'),count=document.getElementById('academyExamCount'),list=filtered();
    if(count)count.textContent=list.length+' available';
    if(grid){grid.innerHTML=list.length?list.map(function(x){return examCard(x,false);}).join(''):'<div class="academy-empty academy-empty-wide"><strong>No published examinations found</strong><span>Try another subject or clear your search.</span></div>';bindExamButtons(grid);}
  }
  function renderHomeView(){
    const name=nameOf(state.user),avatar=avatarOf(state.user),root=document.getElementById('app');
    if(!root)return;
    const published=state.catalog.slice().sort(function(a,b){return (Date.parse(b.createdAt||'')||0)-(Date.parse(a.createdAt||'')||0);}).slice(0,4);
    root.innerHTML='<main class="academy-page academy-home"><header class="academy-homebar"><a class="academy-brand" href="'+esc(location.pathname)+'"><img src="assets/icon.png" alt=""><span><strong>GIFTED BRAINZ</strong><small>ASSESSMENT EXAMINATION ACADEMY</small></span></a>'+
      '<div class="academy-account">'+themeControl()+(avatar?'<img class="academy-avatar" src="'+esc(avatar)+'" alt="">':'<span class="academy-avatar academy-avatar-fallback">'+esc(name.slice(0,1).toUpperCase())+'</span>')+
      '<span class="academy-account-name">'+esc(name)+'</span><button type="button" id="academySignOut" class="academy-signout">Sign out</button></div></header>'+
      '<section class="academy-welcome"><div><div class="academy-kicker">STUDENT DASHBOARD</div><h1>Welcome, '+esc(name)+'.</h1><p>Your examinations, recent activity and newly published assessments are gathered here.</p></div><div class="academy-welcome-mark"><img src="assets/icon.png" alt=""></div></section>'+
      '<section class="academy-section"><div class="academy-section-heading"><div><div class="academy-kicker">PICK UP WHERE YOU LEFT OFF</div><h2>Recent assessments</h2></div></div>'+recentMarkup()+'</section>'+
      '<section class="academy-section"><div class="academy-section-heading"><div><div class="academy-kicker">NEW IN THE ACADEMY</div><h2>Recently published</h2><p>New examinations released by the academy.</p></div></div>'+
      '<div class="academy-exam-grid academy-published-grid">'+(published.length?published.map(function(x){return examCard(x,true);}).join(''):'<div class="academy-empty academy-empty-wide"><strong>No published assessments yet</strong><span>New examinations will appear here when the academy publishes them.</span></div>')+'</div></section>'+
      exploreMarkup()+'<footer class="academy-footer">Gifted Brainz Assessment Examination Academy <span>•</span> Build knowledge that lasts.</footer></main>';
    bindExamButtons(root);
    const signout=document.getElementById('academySignOut');
    if(signout)signout.addEventListener('click',async function(){
      signout.disabled=true;signout.textContent='Signing out…';
      try{await state.client.auth.signOut();}catch(_){}
      sync(null);history.replaceState({},'',location.pathname);landingView();
    });
    const subject=document.getElementById('academySubject');
    if(subject)subject.addEventListener('change',function(e){state.subject=e.target.value||'';refreshExplorer();});
    const search=document.getElementById('academySearch');
    if(search)search.addEventListener('input',function(e){state.search=e.target.value||'';refreshExplorer();});
  }
  async function renderHome(){
    if(!state.user)return authView('signin');
    const root=document.getElementById('app');
    stopHeroCarousel(root);
    if(root)root.innerHTML='<main class="academy-loading"><img src="assets/icon.png" alt=""><div class="academy-spinner"></div><h1>Preparing your academy</h1><p>Loading your published examinations.</p></main>';
    try{await loadCatalog();renderHomeView();}
    catch(e){
      renderHomeView();
      const n=document.createElement('div');n.className='academy-message error academy-catalog-warning';n.textContent=STUDENT_SUPPORT_ERROR;
      const target=document.getElementById('academyExplore');if(target)target.prepend(n);
    }
  }
  async function startHome(){
    try{
      await init();
      const params=new URLSearchParams(location.search);
      if(state.recovery||params.has('reset'))return authView('recovery','Choose a new password for your account.','success');
      if(state.user)return renderHome();
      if(params.get('student')==='1')return authView('signin');
      return landingView();
    }catch(e){
      const params=new URLSearchParams(location.search);
      if(params.get('student')==='1')authView('signin',STUDENT_SUPPORT_ERROR);
      else landingView();
      const root=document.getElementById('app');
      if(root&&!params.has('student')){
        const note=document.createElement('div');note.className='academy-message error academy-home-service-note';
        note.textContent=STUDENT_SUPPORT_ERROR;
        const hero=root.querySelector('.academy-hero-copy');if(hero)hero.appendChild(note);
      }
    }
  }
  window.GBAcademyPortal={
    startHome:startHome,
    requireSignedIn:requireSignedIn,
    getAccessToken:token,
    getDisplayName:function(){return nameOf(state.user);},
    getCatalogItem:function(slug){return state.catalog.find(function(x){return x.slug===slug;})||null;},
    recordRecent:recordRecent
  };
})();
/* Gifted Brainz v59.1.0 — branded learner gateway and email registration. */
var gb59AuthMode='signin';
function gb59SetAuthMode(mode){if(state.authBusy)return;gb59AuthMode=mode==='signup'?'signup':'signin';state.studentPortalError='';renderStudentAccountPage();}
function gb59LoginMarkup(){
 var signup=gb59AuthMode==='signup';
 var errorHtml=state.studentPortalError?'<div class="gb-account-error" role="alert">'+esc(state.studentPortalError)+'</div>':'';
 var emailButton=state.authBusy?(signup?'Creating account…':'Signing you in…'):(signup?'Create account':'Sign in with email');
 var emailFields=(signup?'<div class="gb-account-field"><label for="gbStudentFullName">Full name</label><input id="gbStudentFullName" name="name" type="text" autocomplete="name" maxlength="160" placeholder="Enter your full name" required></div>':'')+
 '<div class="gb-account-field"><label for="gbStudentEmail">Email address</label><input id="gbStudentEmail" name="email" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" required></div>'+
 '<div class="gb-account-field"><label for="gbStudentPassword">Password</label><input id="gbStudentPassword" name="password" type="password" autocomplete="'+(signup?'new-password':'current-password')+'" minlength="8" maxlength="128" placeholder="'+(signup?'At least 8 characters':'Enter your password')+'" required></div>'+
 (signup?'<div class="gb-account-field"><label for="gbStudentConfirmPassword">Confirm password</label><input id="gbStudentConfirmPassword" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="Enter your password again" required></div>':'');
 var submitHandler=signup?'studentAccountRegisterSubmit()':'studentAccountLoginSubmit()';
 var helper=signup?'Already have a Gifted Brainz account? <button type="button" class="gb59-inline-link" onclick="gb59SetAuthMode(&quot;signin&quot;)">Sign in</button>':'New to Gifted Brainz? <button type="button" class="gb59-inline-link" onclick="gb59SetAuthMode(&quot;signup&quot;)">Create an account</button>';
 return '<main class="gb59-auth-page"><div class="gb59-auth-shell">'+
 '<header class="gb59-auth-brand"><img src="assets/logo-full.png" alt="Gifted Brainz Assessment Hub"><span><strong>GIFTED BRAINZ</strong><small>ASSESSMENT HUB · EXAMINATION & ACADEMY</small></span></header>'+
 '<div class="gb59-auth-grid"><section class="gb59-auth-card"><span class="gb59-auth-kicker">YOUR LEARNING SPACE</span>'+
 '<h1>'+(signup?'Create your account':'Welcome to Gifted Brainz Assessment Hub')+'</h1>'+
 '<p class="gb59-auth-intro">'+(signup?'Create your learner account to access examinations, assessments, learning programmes and your personal progress.':'Sign in to access examinations, assessments, learning programmes and your personal progress dashboard.')+'</p>'+
 '<div class="gb59-auth-tabs" role="tablist" aria-label="Account access">'+
 '<button type="button" role="tab" aria-selected="'+(!signup)+'" class="'+(!signup?'is-active':'')+'" onclick="gb59SetAuthMode(&quot;signin&quot;)" '+(state.authBusy?'disabled':'')+'>Sign In</button>'+
 '<button type="button" role="tab" aria-selected="'+signup+'" class="'+(signup?'is-active':'')+'" onclick="gb59SetAuthMode(&quot;signup&quot;)" '+(state.authBusy?'disabled':'')+'>Create Account</button></div>'+errorHtml+
 '<div class="gb59-google-section"><div id="gbGoogleButton" class="gb59-google-button"></div><p id="gbGoogleStatus" class="gb59-google-status" aria-live="polite">Connecting to Google sign-in…</p></div>'+
 '<div class="gb59-auth-divider"><span>OR '+(signup?'CREATE AN ACCOUNT':'SIGN IN')+' WITH EMAIL</span></div>'+
 '<form class="gb59-email-form" onsubmit="event.preventDefault();'+submitHandler+'">'+emailFields+
 '<button class="gb-btn gb-btn-navy gb-account-submit" type="submit" '+(state.authBusy?'disabled':'')+'>'+emailButton+' <span>→</span></button></form>'+
 '<div class="gb59-auth-help"><strong>'+(signup?'Welcome to Gifted Brainz':'New to Gifted Brainz?')+'</strong><span>'+(signup?'You can also create your learner profile using Google. Your account will be ready as soon as registration is complete.':'Create an account with your name, email and password, or continue with Google. Existing students can sign in with their registered details.')+'</span></div>'+
 '<p class="gb59-auth-switch">'+helper+'</p><p class="gb59-auth-privacy">Your account keeps your assessments, results and learning progress together. Sign out whenever you use a shared device.</p></section>'+
 '<aside class="gb59-auth-aside"><div class="gb59-auth-aside-mark">✦</div><span class="gb59-auth-kicker">LEARN · PRACTISE · GROW</span><h2>One account. Your complete learning journey.</h2>'+
 '<div class="gb59-auth-benefit"><span>01</span><div><strong>Assessment Centre</strong><small>Find published examinations and subject-based practice.</small></div></div>'+
 '<div class="gb59-auth-benefit"><span>02</span><div><strong>Gifted Brainz Academy</strong><small>Explore courses, lessons and guided learning.</small></div></div>'+
 '<div class="gb59-auth-benefit"><span>03</span><div><strong>Your progress</strong><small>Return to recent assessments and review your results.</small></div></div></aside></div>'+
 '<footer class="gb59-auth-footer">© '+new Date().getFullYear()+' Gifted Brainz Assessment Hub · No cramming, just understanding.</footer></div></main>';
}
function gb59CreateGoogleNonce() {
  var bytes = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes, function (byte) { return byte.toString(16).padStart(2, '0'); }).join('');
}
function gb59PrepareGoogleSignIn() {
  if (!state.googleAuthConfigLoaded && !state.googleAuthConfigLoading) {
    state.googleAuthConfigLoading = true;
    api('public-auth-config').then(function (config) {
      if (config.authConfigApiVersion !== 'v59.2.0') {
        throw new Error('The Google authentication API is out of date. Deploy the latest v58-preview API function.');
      }
      state.googleClientId = String(config.googleClientId || '');
      state.googleAuthConfigError = state.googleClientId
        ? ''
        : 'Google sign-in is not configured in this EdgeOne environment. Add the GOOGLE_CLIENT_ID environment variable.';
    }).catch(function (error) {
      var status = Number(error && error.status) || 0;
      var detail = status ? ' (HTTP ' + status + ')' : (error && error.message ? ' (' + String(error.message).slice(0, 140) + ')' : '');
      state.googleClientId = '';
      state.googleAuthConfigError = 'Google sign-in configuration could not be loaded' + detail + '. Check that the latest API is deployed to this same website environment. Email sign-in remains available.';
    }).finally(function () {
      state.googleAuthConfigLoaded = true;
      state.googleAuthConfigLoading = false;
      gb59MountGoogleButton();
    });
    return;
  }
  gb59MountGoogleButton();
}
function gb59MountGoogleButton() {
  var host = document.getElementById('gbGoogleButton');
  var status = document.getElementById('gbGoogleStatus');
  if (!host) return;
  if (!state.googleAuthConfigLoaded) {
    if (status) status.textContent = 'Connecting to Google sign-in…';
    gb59PrepareGoogleSignIn();
    return;
  }
  if (!state.googleClientId) {
    if (status) status.textContent = state.googleAuthConfigError || 'Google sign-in has not been connected yet. Use your registered email and password.';
    return;
  }
  if (!window.google || !window.google.accounts || !window.google.accounts.id) {
    if (status) status.textContent = 'Loading secure Google sign-in…';
    window.setTimeout(gb59MountGoogleButton, 450);
    return;
  }
  if (!state.googleNonce) state.googleNonce = gb59CreateGoogleNonce();
  if (state.googleInitializedNonce !== state.googleNonce) {
    window.google.accounts.id.initialize({
      client_id: state.googleClientId,
      nonce: state.googleNonce,
      callback: handleGoogleCredential,
      context: 'signin',
      ux_mode: 'popup',
      auto_select: false
    });
    state.googleInitializedNonce = state.googleNonce;
  }
  host.innerHTML = '';
  window.google.accounts.id.renderButton(host, {
    type: 'standard', theme: 'outline', size: 'large', text: 'continue_with',
    shape: 'rectangular', logo_alignment: 'left',
    width: Math.max(220, Math.min(360, host.clientWidth || 320))
  });
  if (status) status.textContent = 'Use your Google account to continue.';
}
async function handleGoogleCredential(response) {
  if (state.authBusy) return;
  var credential = String(response && response.credential || '');
  var nonce = state.googleNonce;
  if (!credential || !nonce) {
    state.studentPortalError = 'Google did not return a sign-in credential. Please try again.';
    render();
    return;
  }
  state.authBusy = true;
  state.studentPortalError = '';
  renderStudentAccountPage();
  try {
    var result = await api('student-google-login', { method: 'POST', body: { credential: credential, nonce: nonce } });
    studentAuth.token = result.token;
    storage.set('gb_student_token', studentAuth.token);
    state.studentAccount = result.student;
    state.studentAccountData = null;
    state.studentPortalError = '';
    state.authBusy = false;
    state.googleNonce = '';
    state.googleInitializedNonce = '';
    if (gbHasPendingProtectedRoute()) { location.reload(); return; }
    state.studentPortalPage = 'loading';
    render();
    await loadStudentAccountDashboard();
  } catch (error) {
    state.authBusy = false;
    state.googleNonce = '';
    state.googleInitializedNonce = '';
    state.studentPortalError = error.message || 'Google sign-in failed. Please try again.';
    state.studentPortalPage = 'login';
    render();
  }
}
function gbHasPendingProtectedRoute() {
  var params = new URLSearchParams(location.search);
  return ['quiz','result','resultToken','library','pool','launch','challenge','challengeResult','biltz','biltzQuiz','boost'].some(function (key) { return params.has(key); });
}
function gb59RecentAssessmentsKey() {
  var student = state.studentAccount || state.studentAccountData && state.studentAccountData.student || {};
  var identity = String(student.id || student.email || 'signed-out').toLowerCase();
  return 'gb_recent_assessments:' + identity;
}
function gb59RecordRecentAssessment(slug) {
  var quiz = (state.portalQuizzes || []).find(function (item) { return String(item.slug) === String(slug); });
  var key = gb59RecentAssessmentsKey();
  var previous = [];
  try { previous = JSON.parse(storage.get(key) || '[]'); } catch (error) { previous = []; }
  var record = { slug: String(slug || ''), title: String(quiz && quiz.title || 'Assessment'), accessedAt: new Date().toISOString() };
  var next = [record].concat(Array.isArray(previous) ? previous.filter(function (item) { return item && item.slug !== record.slug; }) : []).slice(0, 8);
  storage.set(key, JSON.stringify(next));
}
function gb59StudentDashboardDiscoveryBlocks() {
  var published = (state.portalQuizzes || []).filter(function (item) { return item.status === 'published'; });
  var records = [];
  try { records = JSON.parse(storage.get(gb59RecentAssessmentsKey()) || '[]'); } catch (error) { records = []; }
  var bySlug = new Map(published.map(function (item) { return [String(item.slug), item]; }));
  var recent = (Array.isArray(records) ? records : []).map(function (item) { return bySlug.get(String(item && item.slug || '')); }).filter(Boolean).slice(0, 4);
  var card = function (quiz, label) {
    return '<article class="gb59-discovery-card"><div class="gb59-discovery-card-top"><span>▤</span><em>' + esc(label) + '</em></div>' +
      '<strong>' + esc(quiz.title) + '</strong><p>' + esc(quiz.description || 'Published assessment') + '</p>' +
      '<small>' + (Number(quiz.duration) || 0) + ' minutes · Pass mark ' + (Number(quiz.pass_mark) || 0) + '%</small>' +
      '<button class="gb-btn gb-btn-navy" onclick="studentAccountOpenAssessment(&quot;' + escAttr(quiz.slug) + '&quot;)">Open assessment →</button></article>';
  };
  return '<section class="gb59-dashboard-shortcuts">' +
    '<button class="gb59-shortcut gb59-shortcut-assessment" onclick="portalGo(&#39;assessments&#39;)"><span>▤</span><div><strong>Assessment Centre</strong><small>Explore JAMB, WAEC, NECO and other published examinations.</small></div><b>→</b></button>' +
    '<button class="gb59-shortcut gb59-shortcut-academy" onclick="portalGo(&#39;academy&#39;)"><span>⌂</span><div><strong>Gifted Brainz Academy</strong><small>Browse programmes, courses and guided learning.</small></div><b>→</b></button>' +
    '</section>' +
    '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">PICK UP WHERE YOU LEFT OFF</span><h2>Recently accessed assessments</h2></div></div>' +
      (recent.length ? '<div class="gb59-discovery-grid">' + recent.map(function (quiz) { return card(quiz, 'RECENTLY OPENED'); }).join('') + '</div>' : '<div class="gb59-discovery-empty">Assessments you open will appear here for quick access.</div>') +
    '</section>' +
    '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">FRESH FROM GIFTED BRAINZ</span><h2>Recently published assessments</h2></div><button class="gb-text-link" onclick="portalGo(&#39;assessments&#39;)">Browse all examinations →</button></div>' +
      (published.length ? '<div class="gb59-discovery-grid">' + published.slice(0, 4).map(function (quiz) { return card(quiz, 'PUBLISHED'); }).join('') + '</div>' : '<div class="gb59-discovery-empty">New assessments will appear here when they are published.</div>') +
    '</section>';
}

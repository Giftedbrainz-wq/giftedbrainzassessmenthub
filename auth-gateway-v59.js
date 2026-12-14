/* Gifted Brainz v59.1.0 — branded learner gateway and email registration. */
var gb59AuthMode='signin';
var gb59GoogleScriptWaitAttempts=0;
var gb59GoogleScriptRetryTimer=null;
function gb59SetAuthMode(mode){
  if(state.authBusy)return;
  var allowed=['signin','signup','verify','forgot','reset'];
  gb59AuthMode=allowed.includes(mode)?mode:'signin';
  if(gb59AuthMode==='reset'&&!state.passwordResetToken&&!new URLSearchParams(location.search).get('reset'))gb59AuthMode='forgot';
  state.studentPortalError='';
  state.studentPortalNotice='';
  renderStudentAccountPage();
}
function gb59LoginMarkup(){
  var mode=gb59AuthMode||'signin';
  if(mode==='reset'&&!state.passwordResetToken&&!new URLSearchParams(location.search).get('reset'))mode='forgot';
  var errorHtml=state.studentPortalError?'<div class="gb60-login-error" role="alert">'+esc(state.studentPortalError)+'</div>':'';
  var noticeHtml=state.studentPortalNotice?'<div class="gb63-login-notice" role="status">'+esc(state.studentPortalNotice)+'</div>':'';
  var tabs=(mode==='signin'||mode==='signup')
    ? '<div class="gb63-auth-tabs" role="tablist" aria-label="Student account access">'+
      '<button type="button" role="tab" aria-selected="'+(mode==='signin'?'true':'false')+'" class="'+(mode==='signin'?'active':'')+'" onclick="gb59SetAuthMode(\'signin\')">Sign In</button>'+
      '<button type="button" role="tab" aria-selected="'+(mode==='signup'?'true':'false')+'" class="'+(mode==='signup'?'active':'')+'" onclick="gb59SetAuthMode(\'signup\')">Create Account</button></div>'
    : '';
  var title=mode==='verify'?'Verify your email address':mode==='forgot'?'Forgot your password?':mode==='reset'?'Create a new password':'Student Login';
  var form='';
  if(mode==='verify'){
    form='<div class="gb63-auth-pane">'+
      '<p class="gb63-auth-intro">We sent a six-digit verification code to <strong>'+esc(state.emailVerificationEmail||'your email address')+'</strong>. Enter the code to activate your student account. The code expires after 10 minutes.</p>'+
      '<label class="gb63-field-label" for="gbStudentVerificationCode">Six-digit verification code</label>'+
      '<input class="gb63-auth-input gb63-verification-code" id="gbStudentVerificationCode" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="000000" onkeydown="if(event.key===\'Enter\')studentAccountVerifyEmailCode()">'+
      '<button type="button" class="gb63-auth-primary" onclick="studentAccountVerifyEmailCode()" '+(state.authBusy?'disabled':'')+'>'+(state.authBusy?'Verifying…':'Verify email address')+'</button>'+
      '<button type="button" class="gb63-auth-text" onclick="studentAccountResendEmailCode()" '+(state.authBusy?'disabled':'')+'>Resend verification code</button>'+
      '<button type="button" class="gb63-auth-text" onclick="gb59SetAuthMode(\'signup\')">Use a different email address</button>'+
      '</div>';
  }else if(mode==='signin'){
    form='<div class="gb63-auth-pane">'+
      '<p class="gb63-auth-intro">Sign in with your Google account or registered email address.</p>'+
      '<div id="gbGoogleButton" class="gb59-google-button gb60-google-button"></div>'+
      '<p id="gbGoogleStatus" class="gb59-google-status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span> Loading...</p>'+
      '<div class="gb63-auth-divider"><span>OR SIGN IN WITH EMAIL</span></div>'+
      '<label class="gb63-field-label" for="gbStudentEmail">Email address</label>'+
      '<input class="gb63-auth-input" id="gbStudentEmail" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com">'+
      '<label class="gb63-field-label" for="gbStudentPassword">Password</label>'+
      '<input class="gb63-auth-input" id="gbStudentPassword" type="password" autocomplete="current-password" maxlength="128" placeholder="Enter your password" onkeydown="if(event.key===\'Enter\')studentAccountLoginSubmit()">'+
      '<button type="button" class="gb63-auth-primary" onclick="studentAccountLoginSubmit()" '+(state.authBusy?'disabled':'')+'>'+(state.authBusy?'Signing in…':'Sign in with email')+'</button>'+
      '<button type="button" class="gb63-auth-text" onclick="gb59SetAuthMode(\'forgot\')">Forgot password?</button>'+
      '</div>';
  }else if(mode==='signup'){
    form='<div class="gb63-auth-pane">'+
      '<p class="gb63-auth-intro">Create your Gifted Brainz student account with Google, or use your name, email address and password.</p>'+
      '<div id="gbGoogleButton" class="gb59-google-button gb60-google-button"></div>'+
      '<p id="gbGoogleStatus" class="gb59-google-status" aria-live="polite">Use Google to create a new account or access an existing account.</p>'+
      '<div class="gb63-auth-divider"><span>OR CREATE WITH EMAIL</span></div>'+
      '<label class="gb63-field-label" for="gbStudentFullName">Full name</label>'+
      '<input class="gb63-auth-input" id="gbStudentFullName" type="text" autocomplete="name" maxlength="160" placeholder="Enter your full name">'+
      '<label class="gb63-field-label" for="gbStudentEmail">Email address</label>'+
      '<input class="gb63-auth-input" id="gbStudentEmail" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com">'+
      '<label class="gb63-field-label" for="gbStudentPassword">Create password</label>'+
      '<input class="gb63-auth-input" id="gbStudentPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="At least 8 characters">'+
      '<label class="gb63-field-label" for="gbStudentConfirmPassword">Confirm password</label>'+
      '<input class="gb63-auth-input" id="gbStudentConfirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="Enter your password again" onkeydown="if(event.key===\'Enter\')studentAccountRegisterSubmit()">'+
      '<button type="button" class="gb63-auth-primary" onclick="studentAccountRegisterSubmit()" '+(state.authBusy?'disabled':'')+'>'+(state.authBusy?'Creating account…':'Create account')+'</button>'+
      '<p class="gb63-auth-footnote">We will send a six-digit verification code to your email address before activating your account.</p>'+
      '</div>';
  }else if(mode==='forgot'){
    form='<div class="gb63-auth-pane">'+
      '<p class="gb63-auth-intro">Enter the email address linked to your student account. If it matches an active account, we will send a secure password reset link.</p>'+
      '<label class="gb63-field-label" for="gbPasswordResetEmail">Email address</label>'+
      '<input class="gb63-auth-input" id="gbPasswordResetEmail" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com">'+
      '<button type="button" class="gb63-auth-primary" onclick="studentAccountPasswordResetRequest()" '+(state.authBusy?'disabled':'')+'>'+(state.authBusy?'Sending link…':'Send password reset link')+'</button>'+
      '<button type="button" class="gb63-auth-text" onclick="gb59SetAuthMode(\'signin\')">Back to sign in</button>'+
      '</div>';
  }else{
    form='<div class="gb63-auth-pane">'+
      '<p class="gb63-auth-intro">Choose a new password for your Gifted Brainz student account.</p>'+
      '<label class="gb63-field-label" for="gbStudentNewPassword">New password</label>'+
      '<input class="gb63-auth-input" id="gbStudentNewPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="At least 8 characters">'+
      '<label class="gb63-field-label" for="gbStudentConfirmNewPassword">Confirm new password</label>'+
      '<input class="gb63-auth-input" id="gbStudentConfirmNewPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="Enter the password again" onkeydown="if(event.key===\'Enter\')studentAccountPasswordResetConfirm()">'+
      '<button type="button" class="gb63-auth-primary" onclick="studentAccountPasswordResetConfirm()" '+(state.authBusy?'disabled':'')+'>'+(state.authBusy?'Updating password…':'Update password')+'</button>'+
      '<button type="button" class="gb63-auth-text" onclick="gb59SetAuthMode(\'signin\')">Back to sign in</button>'+
      '</div>';
  }
  return '<main class="gb60-student-login">'+
    '<header class="gb60-login-nav">'+
      '<a class="gb60-brand" href="'+location.pathname+'"><img src="assets/logo-full.png" alt="Gifted Brainz"><span><strong>GIFTED BRAINZ</strong><small>ASSESSMENT HUB · EXAMINATION &amp; ACADEMY</small></span></a>'+
    '</header>'+
    '<section class="gb60-login-main"><div class="gb60-login-card gb63-login-card">'+
      '<div class="gb60-login-emblem"><img src="assets/icon.png" alt="Gifted Brainz"></div>'+
      '<span class="gb60-login-kicker">STUDENT PORTAL</span>'+
      '<h1>'+title+'</h1>'+
      tabs+errorHtml+noticeHtml+form+
      '<a class="gb60-back-home" href="'+location.pathname+'"> Back to homepage</a>'+
    '</div></section>'+
    '<footer class="gb60-login-footer">Gifted Brainz Assessment Examination Academy</footer>'+
  '</main>';
}
function gb59CreateGoogleNonce() {
  var bytes = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes, function (byte) { return byte.toString(16).padStart(2, '0'); }).join('');
}
function gb59PrepareGoogleSignIn() {
  // Mount immediately only after the public auth configuration has finished.
  if (state.googleAuthConfigLoaded) {
    gb59MountGoogleButton();
    return;
  }

  // A second render can request Google sign-in while the first config request
  // is still pending. Do not call the mount function from this branch:
  // gb59MountGoogleButton() delegates back here while the config is pending,
  // which previously created an unbounded synchronous recursion.
  if (state.googleAuthConfigLoading) return;

  state.googleAuthConfigLoading = true;
  api('public-auth-config').then(function (config) {
    if (config.authConfigApiVersion !== 'v59.2.0') {
      throw new Error('Google sign-in is temporarily unavailable. Please contact the administrator.');
    }
    state.googleClientId = String(config.googleClientId || '');
    state.googleAuthConfigError = state.googleClientId
      ? ''
      : 'Google sign-in is temporarily unavailable. Please contact the administrator.';
  }).catch(function (error) {
    state.googleClientId = '';
    state.googleAuthConfigError = 'Google sign-in is temporarily unavailable. Please contact the administrator.';
  }).finally(function () {
    state.googleAuthConfigLoaded = true;
    state.googleAuthConfigLoading = false;
    if (document.getElementById('gbGoogleButton')) gb59MountGoogleButton();
  });
}
function gb59MountGoogleButton() {
  var host = document.getElementById('gbGoogleButton');
  var status = document.getElementById('gbGoogleStatus');
  if (!host) return;
  if (!state.googleAuthConfigLoaded) {
    if (status) status.innerHTML = '<span class="gb63-small-loading" aria-hidden="true"></span> Loading...';
    gb59PrepareGoogleSignIn();
    return;
  }
  if (!state.googleClientId) {
    gb59ShowGoogleRetry(status, state.googleAuthConfigError || 'Google sign-in is not available yet. Please contact the administrator.');
    return;
  }
  if (!window.google || !window.google.accounts || !window.google.accounts.id) {
    if (gb59GoogleScriptWaitAttempts >= 20) {
      gb59ShowGoogleRetry(status, 'Google sign-in could not finish loading. Check your connection and try again.');
      return;
    }
    if (status) status.innerHTML = '<span class="gb63-small-loading" aria-hidden="true"></span> Loading Google sign-in…';
    gb59GoogleScriptWaitAttempts += 1;
    if (!gb59GoogleScriptRetryTimer) {
      gb59GoogleScriptRetryTimer = window.setTimeout(function () {
        gb59GoogleScriptRetryTimer = null;
        gb59MountGoogleButton();
      }, 450);
    }
    return;
  }
  if (gb59GoogleScriptRetryTimer) {
    window.clearTimeout(gb59GoogleScriptRetryTimer);
    gb59GoogleScriptRetryTimer = null;
  }
  gb59GoogleScriptWaitAttempts = 0;
  if (!state.googleNonce) state.googleNonce = gb59CreateGoogleNonce();
  var googleMode = gb59AuthMode === 'signup' ? 'signup' : 'signin';
  if (state.googleInitializedNonce !== state.googleNonce || state.googleInitializedMode !== googleMode) {
    window.google.accounts.id.initialize({
      client_id: state.googleClientId,
      nonce: state.googleNonce,
      callback: handleGoogleCredential,
      context: googleMode,
      ux_mode: 'popup',
      auto_select: false
    });
    state.googleInitializedNonce = state.googleNonce;
    state.googleInitializedMode = googleMode;
  }
  host.innerHTML = '';
  window.google.accounts.id.renderButton(host, {
    type: 'standard', theme: 'outline', size: 'large',
    text: googleMode === 'signup' ? 'signup_with' : 'continue_with',
    shape: 'rectangular', logo_alignment: 'left',
    width: Math.max(220, Math.min(360, host.clientWidth || 320))
  });
  if (status) status.textContent = googleMode === 'signup'
    ? 'A new account will be created automatically for a new Google email address.'
    : 'Use your Google account to continue.';
}
function gb59ShowGoogleRetry(status, message) {
  if (!status) return;
  status.textContent = message + ' ';
  var retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'gb63-auth-text';
  retry.textContent = 'Try again';
  retry.addEventListener('click', gb59RetryGoogleSignIn);
  status.appendChild(retry);
}
function gb59RetryGoogleSignIn() {
  if (state.authBusy) return;
  if (gb59GoogleScriptRetryTimer) {
    window.clearTimeout(gb59GoogleScriptRetryTimer);
    gb59GoogleScriptRetryTimer = null;
  }
  gb59GoogleScriptWaitAttempts = 0;
  state.googleAuthConfigLoaded = false;
  state.googleAuthConfigLoading = false;
  state.googleClientId = '';
  state.googleAuthConfigError = '';
  state.googleNonce = '';
  state.googleInitializedNonce = '';
  state.googleInitializedMode = '';
  var currentScript = document.getElementById('gbGoogleIdentityScript');
  if (currentScript && !(window.google && window.google.accounts && window.google.accounts.id)) {
    var replacement = document.createElement('script');
    replacement.id = 'gbGoogleIdentityScript';
    replacement.async = true;
    replacement.src = 'https://accounts.google.com/gsi/client';
    currentScript.replaceWith(replacement);
  }
  var status = document.getElementById('gbGoogleStatus');
  if (status) status.innerHTML = '<span class="gb63-small-loading" aria-hidden="true"></span> Retrying Google sign-in…';
  gb59PrepareGoogleSignIn();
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
    state.googleInitializedMode = '';
    gb59GoogleScriptWaitAttempts = 0;
    toast(result.accountCreated ? 'Your Gifted Brainz account has been created with Google.' : 'You have signed in with Google.');
    if (gbHasPendingProtectedRoute()) { location.reload(); return; }
    state.studentPortalPage = 'loading';
    render();
    await loadStudentAccountDashboard();
  } catch (error) {
    state.authBusy = false;
    state.googleNonce = '';
    state.googleInitializedNonce = '';
    state.googleInitializedMode = '';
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
    return '<article class="gb59-discovery-card"><div class="gb59-discovery-card-top"><span>📋</span><em>' + esc(label) + '</em></div>' +
      '<strong>' + esc(quiz.title) + '</strong><p>' + esc(quiz.description || 'Published assessment') + '</p>' +
      '<small>' + (Number(quiz.duration) || 0) + ' minutes · Pass mark ' + (Number(quiz.pass_mark) || 0) + '%</small>' +
      '<button class="gb-btn gb-btn-navy" onclick="studentAccountOpenAssessment(&quot;' + escAttr(quiz.slug) + '&quot;)">Open assessment </button></article>';
  };
  return '<section class="gb59-dashboard-shortcuts">' +
    '<button class="gb59-shortcut gb59-shortcut-assessment" onclick="portalGo(&#39;assessments&#39;)"><span>📋</span><div><strong>Assessment Centre</strong><small>Explore JAMB, WAEC, NECO and other published examinations.</small></div><b></b></button>' +
    '<button class="gb59-shortcut gb59-shortcut-academy" onclick="portalGo(&#39;academy&#39;)"><span>🏠</span><div><strong>Gifted Brainz Academy</strong><small>Browse programmes, courses and guided learning.</small></div><b></b></button>' +
    '</section>' +
    '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">PICK UP WHERE YOU LEFT OFF</span><h2>Recently accessed assessments</h2></div></div>' +
      (recent.length ? '<div class="gb59-discovery-grid">' + recent.map(function (quiz) { return card(quiz, 'RECENTLY OPENED'); }).join('') + '</div>' : '<div class="gb59-discovery-empty">Assessments you open will appear here for quick access.</div>') +
    '</section>' +
    '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">FRESH FROM GIFTED BRAINZ</span><h2>Recently published assessments</h2></div><button class="gb-text-link" onclick="portalGo(&#39;assessments&#39;)">Browse all examinations </button></div>' +
      (published.length ? '<div class="gb59-discovery-grid">' + published.slice(0, 4).map(function (quiz) { return card(quiz, 'PUBLISHED'); }).join('') + '</div>' : '<div class="gb59-discovery-empty">New assessments will appear here when they are published.</div>') +
    '</section>';
}

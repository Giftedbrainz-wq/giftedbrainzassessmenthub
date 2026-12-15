/* Gifted Brainz v59.1.0 — branded learner gateway and email registration. */
var gb59GoogleScriptWaitAttempts=0;
var gb59GoogleScriptRetryTimer=null;
function gb59LoginMarkup(){
  var params=new URLSearchParams(location.search);
  var challengeRoute=params.has('challenge');
  var cbtRoute=params.has('quiz')||params.has('launch')||challengeRoute;
  var errorHtml=state.studentPortalError?'<div class="gb60-login-error" role="alert">'+esc(state.studentPortalError)+'</div>':'';
  var noticeHtml=state.studentPortalNotice?'<div class="gb63-login-notice" role="status">'+esc(state.studentPortalNotice)+'</div>':'';
  var intro=challengeRoute
    ?'Sign in with your Google account to enter this Theory Question. After signing in, you will return to the same question.'
    :cbtRoute
      ?'Sign in with your Google account to access this CBT. After signing in, you will be taken straight to the assessment.'
      :'Continue with your Google account to access the Student Portal. New students are registered automatically.';
  var form='<div class="gb63-auth-pane">'+
    '<p class="gb63-auth-intro">'+intro+'</p>'+
    '<div id="gbGoogleButton" class="gb59-google-button gb60-google-button"></div>'+
    '<p id="gbGoogleStatus" class="gb59-google-status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span> Loading...</p>'+
    '</div>';
  return '<main class="gb60-student-login">'+
    '<header class="gb60-login-nav">'+
      '<a class="gb60-brand" href="'+location.pathname+'"><img src="assets/logo-full.png" alt="Gifted Brainz"><span><strong>GIFTED BRAINZ</strong><small>ASSESSMENT HUB · EXAMINATION &amp; ACADEMY</small></span></a>'+
    '</header>'+
    '<section class="gb60-login-main"><div class="gb60-login-card gb63-login-card">'+
      '<div class="gb60-login-emblem"><img src="assets/icon.png" alt="Gifted Brainz"></div>'+
      '<span class="gb60-login-kicker">'+(challengeRoute?'THEORY QUESTION ACCESS':(cbtRoute?'CBT ACCESS':'STUDENT PORTAL'))+'</span>'+
      '<h1>'+(challengeRoute?'Sign in to enter the question':(cbtRoute?'Sign in to continue':'Student Login'))+'</h1>'+
      errorHtml+noticeHtml+form+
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
    state.googleInitializedMode = 'signin';
  }
  host.innerHTML = '';
  window.google.accounts.id.renderButton(host, {
    type: 'standard', theme: 'outline', size: 'large', text: 'continue_with',
    shape: 'rectangular', logo_alignment: 'left',
    width: Math.max(220, Math.min(360, host.clientWidth || 320))
  });
  if (status) status.textContent = 'Use your Google account to continue.';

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
    return '<article class="gb59-discovery-card"><div class="gb59-discovery-card-top"><span class="gb59-shortcut-icon">📋</span><em>' + esc(label) + '</em></div>' +
      '<strong>' + esc(quiz.title) + '</strong><p>' + esc(quiz.description || 'Published assessment') + '</p>' +
      '<small>' + (Number(quiz.duration) || 0) + ' minutes · Pass mark ' + (Number(quiz.pass_mark) || 0) + '%</small>' +
      '<button class="gb-btn gb-btn-navy" onclick="studentAccountOpenAssessment(&quot;' + escAttr(quiz.slug) + '&quot;)">Open assessment </button></article>';
  };
  return '<section class="gb59-dashboard-shortcuts">' +
    '<button class="gb59-shortcut gb59-shortcut-assessment" onclick="portalGo(&#39;assessments&#39;)"><span class="gb59-shortcut-icon">📋</span><div><strong>Assessment Centre</strong><small>Explore JAMB, WAEC, NECO and other published examinations.</small></div><b></b></button>' +
    '<button class="gb59-shortcut gb59-shortcut-academy" onclick="portalGo(&#39;academy&#39;)"><span class="gb59-shortcut-icon">🏠</span><div><strong>Gifted Brainz Academy</strong><small>Browse programmes, courses and guided learning.</small></div><b></b></button>' +
    '</section>' +
    '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">PICK UP WHERE YOU LEFT OFF</span><h2>Recently accessed assessments</h2></div></div>' +
      (recent.length ? '<div class="gb59-discovery-grid">' + recent.map(function (quiz) { return card(quiz, 'RECENTLY OPENED'); }).join('') + '</div>' : '<div class="gb59-discovery-empty">Assessments you open will appear here for quick access.</div>') +
    '</section>' +
    '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">FRESH FROM GIFTED BRAINZ</span><h2>Recently published assessments</h2></div><button class="gb-text-link" onclick="portalGo(&#39;assessments&#39;)">Browse all examinations </button></div>' +
      (published.length ? '<div class="gb59-discovery-grid">' + published.slice(0, 4).map(function (quiz) { return card(quiz, 'PUBLISHED'); }).join('') + '</div>' : '<div class="gb59-discovery-empty">New assessments will appear here when they are published.</div>') +
    '</section>';
}

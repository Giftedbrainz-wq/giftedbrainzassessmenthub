const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const API='/api';
const TAB_SWITCH_LIMIT=3;
const storage={get(key){try{return localStorage.getItem(key)||'';}catch{return '';}},set(key,value){try{localStorage.setItem(key,value);}catch{}},remove(key){try{localStorage.removeItem(key);}catch{}}};
const auth={token:storage.get('gb_admin_token')};
const studentAuth={token:storage.get('gb_student_token')};
const app=$('#app');
const theme={mode:'light'};
const studentTheme={mode:'light'};
const state={adminRequested:new URLSearchParams(location.search).has('admin'),portalPreview:new URLSearchParams(location.search).has('portal'),portalPage:'home',portalBrowseMode:false,academyPreviewMode:false,portalSelection:{},portalConfig:null,portalQuizzes:[],academyPublicCourses:[],portalLoaded:false,portalLoading:false,googleClientId:'',googleAuthConfigLoaded:false,googleAuthConfigLoading:false,googleAuthConfigError:'',googleNonce:'',googleInitializedNonce:'',googleInitializedMode:'',authBusy:false,portalModal:null,studentPortalPage:'',studentAccount:null,studentAccountData:null,studentAcademyData:null,studentAcademyLoading:false,studentAcademyError:'',studentShareHydrating:false,studentProgrammePreview:false,studentProgrammeShortCode:'',studentPendingProgrammeCode:'',sharedProgrammeRouteKey:'',studentCourseId:'',studentLessonId:'',academyAdminData:null,academyAdminLoaded:false,academyAdminLoading:false,academyAdminError:'',academyAdminTab:'modules',academySelectedCourseId:'',academyModal:null,operationsData:null,operationsLoaded:false,operationsLoading:false,operationsError:'',operationsTab:'overview',operationsSelectedThreadId:'',operationsEditingAnnouncementId:'',operationsEditingPlanId:'',intelligenceData:null,intelligenceLoaded:false,intelligenceLoading:false,intelligenceError:'',intelligenceTab:'overview',intelligenceFrom:'',intelligenceTo:'',intelligenceGroupId:'',intelligenceQuizId:'',intelligenceStudentId:'',intelligenceTopicData:null,intelligenceTopicLoading:false,intelligenceTopicError:'',studentEngagementData:null,studentEngagementLoading:false,studentOperationsThreadId:'',students:[],studentGroups:[],studentAccessRules:[],studentAssignments:[],studentAdminLoaded:false,studentAdminTab:'students',studentAdminModal:null,libraryActivationCode:null,resourceActivationCodes:{},resourceActivationNewCode:null,adminWhatsAppNumber:'',page:'dashboard',quizzes:[],questions:[],attempts:[],leaderboards:{},libraries:[],feedback:[],feedbackLoading:false,bootstrapWarnings:[],activeQuiz:null,modal:null,aiDraft:[],student:null,studentQuiz:null,studentStage:'intro',studentAnswers:{},studentFlags:new Set(),studentIndex:0,studentSection:null,studentSectionIndexes:{},studentAttemptId:null,studentAttemptToken:null,studentAttemptNumber:0,studentMaxAttempts:1,whatsappOpened:false,studentImageCache:{},studentImagePending:new Set(),studentImageFailed:new Set(),tabSwitchPending:false,timeLeft:0,timer:null,startedAt:null,violations:0,submitting:false,submitError:null,submitRetryCount:0,lastSubmitAuto:false,autoSubmitQueued:false,studentFeedbackSending:false,studentFeedbackSubmitted:false,studentLeaderboardOpen:false,studentLeaderboardRows:[],studentLeaderboardLoading:false,selectedQuestionIds:new Set(),builderSelectedIds:new Set(),deviceId:null,authError:'',health:null,healthLoading:false,healthChecked:false,authRecovery:false,
pools:[],poolActivationCode:null,poolTopicQuestions:{},poolTopicQuestionsLoading:{},poolQuestionSelection:new Set(),
studentPool:null,studentPoolStage:'topics',studentPoolSelectedTopics:new Set(),studentPoolMode:'study',studentPoolQuestions:[],studentPoolIndex:0,studentPoolAnswers:{},studentPoolFlags:new Set(),studentPoolFeedbackMap:{},studentPoolAttempt:null,studentPoolTimeLeft:0,studentPoolTimer:null,studentPoolResult:null,studentPoolSubmitting:false,studentPoolStarting:false,studentPoolPracticeCount:'',studentPoolPracticeDuration:'',biltzChallenges:[],biltzLoaded:false,biltzLoading:false,biltzFormVisible:false,biltzEditId:null,biltzParticipantsFor:null,biltzParticipants:[],biltzParticipantsLoading:false,biltzLeaderboard:null,biltzCountdownTimer:null,studentBiltz:null,studentBiltzParticipant:null,studentBiltzPage:false,studentBiltzSlug:'',studentBiltzMessage:'',studentBiltzRegistering:false};
const GB_STUDENT_SUPPORT_MESSAGE='Something went wrong. Please contact the administrator for assistance.';
let gbStudentPortalErrorValue='';
Object.defineProperty(state,'studentPortalError',{
  enumerable:true,
  get(){return gbStudentPortalErrorValue;},
  set(value){gbStudentPortalErrorValue=value?(state.adminRequested?String(value):GB_STUDENT_SUPPORT_MESSAGE):'';}
});
function gbStudentSafeError(error){
  if(state.adminRequested)return error;
  const safe=new Error(GB_STUDENT_SUPPORT_MESSAGE);
  if(error&&typeof error==='object'){
    safe.status=error.status||0;
    if(error.payload!==undefined)safe.payload=error.payload;
    safe.name=error.name||'Error';
  }
  return safe;
}
function gbStudentSafeToastText(value){
  const raw=String(value??'');
  if(state.adminRequested||!raw)return raw;
  const looksLikeError=/^(?:error\b|unable\b|could not\b|couldn't\b|cannot\b|invalid\b|incorrect\b|enter\b|select\b|choose\b|no\b|not\b|failed\b|failure\b|something went wrong\b|request failed\b|network\b|connection\b|a[n]?\b.*\b(?:required|must|cannot|could not|couldn't|failed|invalid|incorrect|unavailable|missing|expired|not found|already exists|not assigned|not available|too many|too large|not ready|not configured)\b|this .*(?:not|unavailable|expired|missing|invalid)\b|your .*(?:not|expired|failed|invalid|incorrect|unavailable|could not|couldn't|must|is required)\b|the .*(?:not|failed|unavailable|invalid|incorrect|could not|couldn't|must|is required|expired|missing|not found)\b)/i.test(raw.trim())||/\b(?:could not|couldn't|cannot|can't|failed|failure|invalid|incorrect|unavailable|expired|missing|not found|not available|not assigned|not configured|not ready|too many|too large|is required|are required|must be|has expired|already exists)\b/i.test(raw);
  return looksLikeError?GB_STUDENT_SUPPORT_MESSAGE:raw;
}

function forceLightAppearance(){document.documentElement.dataset.gbTheme='light';document.documentElement.style.colorScheme='light';document.documentElement.classList.remove('dark','dark-mode');document.body?.classList.remove('admin-theme','student-dark','dark','dark-mode');try{localStorage.removeItem('gb:appearance-mode');}catch(error){}const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content='#0B2D5C';}
function applyAdminTheme(){forceLightAppearance();}
function applyStudentTheme(){forceLightAppearance();}
function officialLogoHtml(){return `<div class="official-logo-frame"><img class="official-leaderboard-logo" src="assets/icon.png" alt="Gifted Brainz official logo"></div>`;}
function studentThemeToggle(){return '';}
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const escAttr=s=>esc(s);
const PORTAL_DEFAULT_CONFIG={
  brand:{name:'GIFTED BRAINZ',subtitle:'ASSESSMENT, EXAMINATION & ACADEMY',tagline:'No cramming, just understanding.'},
  exams:[
    {id:'jamb-utme',name:'JAMB UTME',description:'Practice examinations and structured UTME preparation.',logoUrl:'',accent:'#D7A944',status:'draft',subjects:[]},
    {id:'waec',name:'WAEC',description:'Subject-based practice and revision assessments.',logoUrl:'',accent:'#1C6B57',status:'draft',subjects:[]},
    {id:'neco',name:'NECO',description:'Practice tests and examination preparation.',logoUrl:'',accent:'#5C4B9B',status:'draft',subjects:[]},
    {id:'post-utme',name:'POST-UTME',description:'University admission screening practice.',logoUrl:'',accent:'#1E6D9C',status:'draft',subjects:[]},
    {id:'english-proficiency',name:'ENGLISH PROFICIENCY',description:'English language proficiency and aptitude assessments.',logoUrl:'',accent:'#A56C2A',status:'draft',subjects:[]}
  ],
  programmes:[
    {id:'utme-premium',name:'UTME Premium Academic Programme',description:'Structured lessons, guided practice and mock examinations for UTME candidates.',details:'A guided preparation programme combining teaching, practice and assessment.',imageUrl:'',status:'draft',duration:'',ctaLabel:'Enrolment information',ctaUrl:'',outline:['Core subject lessons','Guided practice and assignments','Timed mock examinations','Progress review']},
    {id:'english-mastery',name:'English Mastery Programme',description:'Develop accuracy, confidence and proficiency in English.',details:'A focused programme for grammar, vocabulary, comprehension and effective communication.',imageUrl:'',status:'draft',duration:'',ctaLabel:'Enrolment information',ctaUrl:'',outline:['Grammar and usage','Vocabulary development','Comprehension and summary','Practice assessments']}
  ]
};
function portalClone(value){return JSON.parse(JSON.stringify(value));}
function portalImage(value){const v=String(value||'').trim();if(/^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(v)&&v.length<400000)return v;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}}
function portalNormalizeConfig(raw){
  const value=raw&&typeof raw==='object'?raw:PORTAL_DEFAULT_CONFIG;
  const brand=value.brand&&typeof value.brand==='object'?value.brand:{};
  const exams=Array.isArray(value.exams)?value.exams:PORTAL_DEFAULT_CONFIG.exams;
  const programmes=Array.isArray(value.programmes)?value.programmes:PORTAL_DEFAULT_CONFIG.programmes;
  return {
    brand:{name:String(brand.name||'GIFTED BRAINZ').slice(0,60),subtitle:String(brand.subtitle||'ASSESSMENT, EXAMINATION & ACADEMY').slice(0,100),tagline:String(brand.tagline||'No cramming, just understanding.').slice(0,120)},
    exams:exams.slice(0,60).map((x,i)=>({id:String(x.id||`exam-${i+1}`).slice(0,80),name:String(x.name||'Untitled examination').slice(0,80),description:String(x.description||'').slice(0,300),logoUrl:portalImage(x.logoUrl),accent:/^#[0-9a-f]{6}$/i.test(x.accent||'')?x.accent:'#D7A944',status:x.status==='published'?'published':'draft',subjects:(Array.isArray(x.subjects)?x.subjects:[]).slice(0,40).map((y,j)=>({id:String(y.id||`subject-${i+1}-${j+1}`).slice(0,80),name:String(y.name||'Subject').slice(0,80),quizIds:Array.isArray(y.quizIds)?y.quizIds.map(String).slice(0,100):[]}))})),
    programmes:programmes.slice(0,60).map((x,i)=>({id:String(x.id||`programme-${i+1}`).slice(0,80),name:String(x.name||'Untitled programme').slice(0,100),description:String(x.description||'').slice(0,350),details:String(x.details||'').slice(0,4000),imageUrl:portalImage(x.imageUrl),status:x.status==='published'?'published':'draft',duration:String(x.duration||'').slice(0,80),ctaLabel:String(x.ctaLabel||'Enrolment information').slice(0,60),ctaUrl:portalSafeUrl(x.ctaUrl),outline:(Array.isArray(x.outline)?x.outline:String(x.outline||'').split(/\r?\n/)).map(v=>String(v||'').trim().slice(0,180)).filter(Boolean).slice(0,30)}))
  };
}
function portalSafeUrl(value){try{const u=new URL(String(value||''));return u.protocol==='https:'&&!u.username&&!u.password?u.href.slice(0,1000):'';}catch{return '';}}
function portalSlugId(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,64)||`item-${Date.now().toString(36)}`;}
function portalRandomId(prefix='item'){try{return `${prefix}-${crypto.randomUUID()}`;}catch{return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;}}
const safeImageSrc=value=>{const v=String(value??'').trim();const dataOk=/^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i.test(v);if(dataOk)return v;try{const u=new URL(v);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:'';}catch{return '';}};
const MAX_STORED_IMAGE_CHARS=1200000;
// Document imports may contain up to 1,000 questions. The save API retains its
// per-request 500-row safety limit; the client commits smaller verified batches.
const MAX_DOCUMENT_EXTRACTION_QUESTIONS=1000;
const DOCUMENT_EXTRACT_CHUNK_QUESTIONS=25;
const DRAFT_SAVE_BATCH_SIZE=100;
const DRAFT_REVIEW_PAGE_SIZE=25;
async function compressImageDataForUpload(value,maxChars=1100000){
  const src=safeImageSrc(value);
  if(!src)return null;
  if(!src.startsWith('data:image/')||src.length<=maxChars)return src;
  if(typeof Image==='undefined'||typeof document==='undefined')return src;
  return await new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>{
      try{
        const maxDimension=1600;
        const scale=Math.min(1,maxDimension/(img.naturalWidth||img.width||1),maxDimension/(img.naturalHeight||img.height||1));
        const canvas=document.createElement('canvas');
        canvas.width=Math.max(1,Math.round((img.naturalWidth||img.width||1)*scale));
        canvas.height=Math.max(1,Math.round((img.naturalHeight||img.height||1)*scale));
        const ctx=canvas.getContext('2d',{alpha:false});
        ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        let quality=0.78;let out=canvas.toDataURL('image/jpeg',quality);
        while(out.length>maxChars&&quality>0.42){quality-=0.06;out=canvas.toDataURL('image/jpeg',quality);}
        if(out.length<=maxChars){resolve(out);return;}
        let w=canvas.width,h=canvas.height;
        for(let attempt=0;attempt<4&&out.length>maxChars;attempt++){
          w=Math.max(640,Math.round(w*0.82));h=Math.max(480,Math.round(h*0.82));
          const smaller=document.createElement('canvas');smaller.width=w;smaller.height=h;
          const c2=smaller.getContext('2d',{alpha:false});c2.fillStyle='#ffffff';c2.fillRect(0,0,w,h);c2.drawImage(img,0,0,w,h);
          out=smaller.toDataURL('image/jpeg',0.64);
        }
        resolve(out.length<=maxChars?out:null);
      }catch{resolve(null);}
    };
    img.onerror=()=>resolve(null);
    img.src=src;
  });
}
const fmt=s=>{s=Math.max(0,Math.floor(Number(s)||0));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
const num=s=>{const n=Number(s);if(!Number.isFinite(n))return '0';return Number.isInteger(n)?String(n):n.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')};
const wholeScore=score=>{const n=Number(score);return Number.isFinite(n)?String(Math.round(n)):'0';};
const leaderboardScore=score=>wholeScore(score);
const leaderboardScoreLabel=score=>wholeScore(score);
const scoreOverTotalLabel=(score,total)=>`${wholeScore(score)} / ${wholeScore(total)}`;
const leaderboardRankLabel=rank=>String(Math.max(1,Math.trunc(Number(rank)||0)));
const percentLabel=p=>`${Math.round(Number(p)||0)}%`;
const subjectScoresHtml=(items,aggregate,total)=>{
  const rows=Array.isArray(items)?items.filter(x=>x&&String(x.name||'').trim()):[];
  if(rows.length<2)return '';
  return `<section class="subject-score-panel" aria-label="Subject scores"><div class="subject-score-heading"><div><div class="eyebrow">SUBJECT / SECTION PERFORMANCE</div><h3>Scores by Subject / Section</h3><p class="sub">Your earned score in each subject or section.</p></div></div><div class="subject-score-grid">${rows.map((x,i)=>`<div class="subject-score-item"><span>${esc(x.name)}</span><strong>${leaderboardScore(x.score)}</strong></div>`).join('')}</div><div class="aggregate-score-row"><span>Aggregate</span><strong>${scoreOverTotalLabel(aggregate,total)}</strong></div></section>`;
};
const sanitizeFileName=s=>String(s||'leaderboard').replace(/[^a-z0-9]+/gi,'-').replace(/^-+|-+$/g,'').slice(0,80)||'leaderboard';
const getDeviceId=()=>{
 if(state.deviceId)return state.deviceId;
 const key='gb_device_id_v1';let id=storage.get(key);
 if(!id){try{id=sessionStorage.getItem(key)||''}catch{}}
 if(!id){try{id=decodeURIComponent(document.cookie.split('; ').find(x=>x.startsWith(key+'='))?.split('=').slice(1).join('=')||'')}catch{}}
 if(!/^[A-Za-z0-9_-]{8,200}$/.test(id))id='';
 if(!id){try{id=crypto.randomUUID()}catch{id=`gb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,12)}`;}}
 storage.set(key,id);
 try{sessionStorage.setItem(key,id)}catch{}
 try{document.cookie=key+'='+encodeURIComponent(id)+'; Max-Age=31536000; Path=/; SameSite=Lax; Secure'}catch{}
 state.deviceId=id;return id;
};
// Students sign in with their email instead of typing a display name on
// every attempt. The email itself is the saved, reusable identity (a
// convenience setting on this browser, never an authentication credential —
// there is no password); the name shown everywhere (leaderboard, results,
// certificates) is derived automatically from the email's local part so
// nobody types or edits a name directly.
const CANDIDATE_EMAIL_KEY='gb:candidate-email:v2';
function gbSecureUuid(){
  if(globalThis.crypto?.randomUUID)return crypto.randomUUID();
  if(!globalThis.crypto?.getRandomValues)throw new Error('A secure browser connection is needed before submission.');
  const b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
  const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}
const DEFAULT_STUDENT_FIELDS=[{key:'email',label:'Email address',type:'email',required:true,leaderboard:true}];
function isLikelyEmail(value){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value||'').trim());}
// "ada.lovelace99@gmail.com" -> "Ada Lovelace". Falls back to the raw local
// part (title-cased) if nothing sensible can be split out.
function emailDisplayName(email){
  const local=String(email||'').split('@')[0]||'';
  const parts=local.replace(/[0-9]+$/,'').split(/[._\-+]+/).filter(Boolean);
  const words=(parts.length?parts:[local]).map(w=>w.slice(0,1).toUpperCase()+w.slice(1).toLowerCase());
  return words.join(' ').trim()||'Student';
}
const candidateSavedEmail=()=>String(storage.get(CANDIDATE_EMAIL_KEY)||'').trim().slice(0,200);
function candidateEmailField(field){const key=String(field?.key||''),label=String(field?.label||'');return field?.type==='email'||/email/i.test(key)||/email/i.test(label);}
function candidateFullNameField(field){const key=String(field?.key||'').toLowerCase().replace(/[\s-]+/g,'_'),label=String(field?.label||'');return /^(full_name|fullname|name|student_name|candidate_name)$/.test(key)||/^(full|student|candidate)\s*name$|^name$/i.test(label);}
function candidateIdentityField(field){return candidateEmailField(field)||candidateFullNameField(field);}
function candidateNameField(fields){return (fields||[]).find(candidateEmailField)||(fields||[]).find(candidateFullNameField)||null;}
function candidateGoogleStudent(){
 const student=state.studentAccountData?.student||state.studentAccount||{};
 const fullName=String(student.fullName||student.full_name||student.name||'').trim();
 const email=String(student.email||student.emailAddress||'').trim();
 return {fullName,email,authenticated:Boolean(fullName||email)};
}
async function candidateLoadGoogleStudent(){
 let profile=candidateGoogleStudent();
 if(profile.authenticated)return profile;
 if(!studentAuth.token)return null;
 const account=await api('student-dashboard',{feedback:'none'});
 if(account?.student){state.studentAccountData=account;state.studentAccount=account.student;}
 profile=candidateGoogleStudent();
 return profile.authenticated?profile:null;
}
function candidateApplyGoogleIdentity(fields,profile,base){
 const data={...(base||{})};
 const fullName=String(profile?.fullName||(profile?.email?emailDisplayName(profile.email):'Student')).trim()||'Student';
 const email=String(profile?.email||'').trim();
 (fields||[]).forEach(field=>{if(candidateEmailField(field)&&email)data[field.key]=email;else if(candidateFullNameField(field))data[field.key]=fullName;});
 if(email)data.email=email;
 data.full_name=fullName;
 return data;
}
async function advanceStudentIntro(){
 if(state.studentIdentityLoading)return;
 const fields=state.studentQuiz?.student_fields?.length?state.studentQuiz.student_fields:DEFAULT_STUDENT_FIELDS;
 let profile=null;
 if(studentAuth.token){
   profile=candidateGoogleStudent();
   if(!profile.authenticated){
     state.studentIdentityLoading=true;state.studentStage='loading';renderStudent();
     try{profile=await candidateLoadGoogleStudent();}
     catch(error){state.studentIdentityLoading=false;state.studentStage='intro';renderStudent();toast(error.message||'Your Google account details could not be loaded. Please try again.');return;}
     state.studentIdentityLoading=false;
   }
   if(!profile?.authenticated){state.studentStage='intro';renderStudent();toast('Your Google account details could not be verified. Please sign in again before starting this CBT.');return;}
   state.student=candidateApplyGoogleIdentity(fields,profile,state.student);
   state.studentGoogleIdentity=true;
   state.studentSkippedDetails=!fields.some(field=>!candidateIdentityField(field));
 }else{
   const email=candidateSavedEmail(),idField=candidateNameField(fields),isEmailField=idField&&candidateEmailField(idField);
   state.student={...(state.student||{}),...(email&&idField?{[idField.key]:email,...(isEmailField?{full_name:emailDisplayName(email)}:{})}:{})};
   state.studentSkippedDetails=Boolean(email&&idField&&!fields.some(field=>field.key!==idField.key));
   state.studentGoogleIdentity=false;
 }
 state.studentStage=state.studentQuiz?.settings?.subjectChoiceEnabled?'subject-choice':state.studentSkippedDetails?'instructions':'details';
 renderStudent();
}
function changeCandidateName(){
 if(studentAuth.token&&candidateGoogleStudent().authenticated)return toast('Your CBT identity comes from your signed-in Google account.');
 storage.remove(CANDIDATE_EMAIL_KEY);state.student={...(state.student||{})};
 const f=candidateNameField(state.studentQuiz?.student_fields||[]);if(f)delete state.student[f.key];
 delete state.student.full_name;state.studentSkippedDetails=false;state.studentStage='details';renderStudent();
}
const mathHtml=value=>{
  let source=String(value??'');
  if(!source.trim())return '';

  const fallbackMath=(tex,display=false)=>{
    let x=esc(String(tex??'').trim());
    const symbolMap={'\\times':'×','\\div':'÷','\\pm':'±','\\leq':'≤','\\geq':'≥','\\neq':'≠','\\approx':'≈','\\cdot':'·','\\infty':'∞','\\pi':'π','\\theta':'θ','\\alpha':'α','\\beta':'β','\\gamma':'γ','\\delta':'δ','\\lambda':'λ','\\mu':'μ','\\sigma':'σ','\\phi':'φ','\\omega':'ω'};
    Object.entries(symbolMap).forEach(([k,v])=>x=x.replaceAll(k,v));
    x=x.replace(/\\(?:left|right)\b/g,'');
    x=x.replace(/\\begin\{(?:pmatrix|bmatrix|matrix)\}([\s\S]*?)\\end\{(?:pmatrix|bmatrix|matrix)\}/g,(_,body)=>{const rows=body.split(/\\\\/).map(r=>r.split(/&(?:amp;)?/).map(c=>`<span>${c}</span>`).join(''));return `<span class=\"gb-matrix\">${body.split(/\\\\/).map(r=>`<span class=\"gb-matrix-row\">${r.split(/&(?:amp;)?/).map(c=>`<span>${c}</span>`).join('')}</span>`).join('')}</span>`;});
    x=x.replace(/\\sqrt\s*\{([^{}]*)\}/g,'<span class=\"gb-sqrt\">√<span>$1</span></span>');
    let prev='';
    for(let n=0;n<8&&x!==prev;n++){prev=x;x=x.replace(/\\(?:d?frac|tfrac)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'<span class=\"gb-frac\"><span>$1</span><span>$2</span></span>');}
    x=x.replace(/\^\{([^{}]+)\}/g,'<sup>$1</sup>').replace(/\^([A-Za-z0-9]+)/g,'<sup>$1</sup>').replace(/_\{([^{}]+)\}/g,'<sub>$1</sub>').replace(/_([A-Za-z0-9]+)/g,'<sub>$1</sub>');
    return `<span class=\"gb-math-fallback${display?' gb-math-display':''}\">${x}</span>`;
  };
  const renderOne=(tex,display=false)=>{
    const clean=String(tex??'').trim();
    if(!clean)return '';
    if(window.katex?.renderToString){
      try{return window.katex.renderToString(clean,{throwOnError:false,strict:false,displayMode:display,trust:false});}
      catch(error){console.warn('KaTeX fragment render failed',error);return fallbackMath(clean);}
    }
    return fallbackMath(clean);
  };
  const tokens=[];
  const protect=(tex,display=false)=>{const key=`\uE000${tokens.length}\uE001`;tokens.push(renderOne(tex,display));return key;};
  const braceEnd=(text,start)=>{
    if(text[start]!=='{')return -1;
    let depth=0;
    for(let i=start;i<text.length;i++){
      if(text[i]==='{')depth++;
      else if(text[i]==='}'&&--depth===0)return i;
    }
    return -1;
  };
  const consumeCommand=(text,start)=>{
    const m=text.slice(start).match(/^\\(?:d?frac|tfrac|sqrt|binom|text|mathrm|mathbf|mathit|operatorname|overline|underline|vec|bar|hat|widehat|tilde|overrightarrow|overleftarrow|overbrace|underbrace|left|right)\b/);
    if(!m)return -1;
    let end=start+m[0].length;
    while(/\s/.test(text[end]||''))end++;
    if(text[end]==='['){const close=text.indexOf(']',end+1);if(close<0)return -1;end=close+1;while(/\s/.test(text[end]||''))end++;}
    const first=braceEnd(text,end); if(first<0)return -1; end=first+1;
    if(/^\\(?:d?frac|tfrac|binom)\b/.test(m[0])){while(/\s/.test(text[end]||''))end++;const second=braceEnd(text,end);if(second<0)return -1;end=second+1;}
    return end;
  };

  // Convert common shorthand used by administrators and generated content.
  source=source
    .replace(/\bfrac\s*\(\s*([^()\n]+?)\s*\)\s*\(\s*([^()\n]+?)\s*\)/gi,'\\frac{$1}{$2}')
    .replace(/\bsqrt\s*\(\s*([^()\n]+?)\s*\)/gi,'\\sqrt{$1}')
    .replace(/\bmatrix\s*\[([^\]\n]+)\]/gi,(_,body)=>`\\begin{pmatrix}${body.split(';').map(row=>row.split(',').join('&')).join('\\\\')}\\end{pmatrix}`);

  // Explicit delimiters always win.
  source=source.replace(/\\\[([\s\S]*?)\\\]/g,(_,x)=>protect(x,true));
  source=source.replace(/\\\(([\s\S]*?)\\\)/g,(_,x)=>protect(x,false));
  source=source.replace(/\$\$([\s\S]*?)\$\$/g,(_,x)=>protect(x,true));
  source=source.replace(/\$([^$\n]+)\$/g,(_,x)=>protect(x,false));

  // Render balanced LaTeX commands even when the author forgot delimiters.
  let rebuilt='',i=0;
  while(i<source.length){
    if(source[i]==='\\'){
      if(source.startsWith('\\begin{',i)){
        const endTag=source.indexOf('}',i+7);
        if(endTag>0){const env=source.slice(i+7,endTag);const close=source.indexOf(`\\end{${env}}`,endTag+1);if(close>=0){rebuilt+=protect(source.slice(i,close+env.length+6),false);i=close+env.length+6;continue;}}
      }
      const e=consumeCommand(source,i);
      if(e>i){rebuilt+=protect(source.slice(i,e),false);i=e;continue;}
      // Standalone Greek/operators such as \\theta, \\leq, \\pi are kept as a small math token.
      const cm=source.slice(i).match(/^\\(?:alpha|beta|gamma|delta|theta|lambda|mu|pi|sigma|phi|omega|infty|pm|times|div|leq|geq|neq|approx|cdot|degree|sin|cos|tan|log|ln|exp|int|iint|oint|sum|prod|lim|to|rightarrow|leftarrow|leftrightarrow|in|notin|subset|subseteq|cup|cap|emptyset|forall|exists|partial|nabla|angle|triangle|therefore|because|ge|le|ne|pm|mp|circ|degree|infty)\b/);
      if(cm){rebuilt+=protect(cm[0],false);i+=cm[0].length;continue;}
    }
    rebuilt+=source[i++];
  }
  source=rebuilt;

  // Bare equations and expressions containing powers/indices.
  const bareEquation=/(?<![A-Za-z0-9_])((?:[A-Za-z0-9]+(?:\^\{[^{}]+\}|\^[A-Za-z0-9]+|_\{[^{}]+\}|_[A-Za-z0-9]+)?|\\[A-Za-z]+|[+\-*/=<>≤≥]|\s){3,120})(?=$|[,.!?;:]?\s|\)|\])/g;
  source=source.replace(bareEquation,(whole)=>{
    const t=whole.trim();
    const proseWords=t.replace(/\\[A-Za-z]+/g,'').match(/\b[A-Za-z]{3,}\b/g)||[];
    if(/=|<|>|\^|_|\\(?:alpha|beta|gamma|delta|theta|pi|sqrt|frac|sin|cos|tan|log|ln)\b/.test(t) && /[A-Za-z0-9]/.test(t) && proseWords.length===0) return protect(t,false);
    return whole;
  });
  source=source.replace(/(?<![\w])((?:[A-Za-z]|\d+)(?:\^\{[^{}]+\}|\^[A-Za-z0-9]+|_\{[^{}]+\}|_[A-Za-z0-9]+))(?![\w])/g,x=>protect(x,false));

  let html=esc(source);
  tokens.forEach((token,i)=>{html=html.replace(`\uE000${i}\uE001`,token);});
  return html;
};
const richHtml=(value,mode='smart')=>typeof window.GiftedRichContent==='function'?window.GiftedRichContent(value,{mode,mathHtml,katex:window.katex}):mathHtml(value);
function renderMath(root=document){const fn=window.renderMathInElement,katex=window.katex;if(!fn||!katex||!root)return;try{fn(root,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false},{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,strict:false});}catch(error){console.warn('Math rendering failed',error)}}
const toast=t=>{const e=$('#toast');if(!e)return;e.textContent=gbStudentSafeToastText(t);e.classList.add('show');clearTimeout(window._toast);window._toast=setTimeout(()=>e.classList.remove('show'),3000)};
const showPersistentError=t=>{state.authError=String(t||'Something went wrong.');toast(state.authError);};
function appConfirm(title,message,confirmLabel='Confirm'){
  return new Promise(resolve=>{
    let root=$('#modalRoot');
    if(!root){root=document.createElement('div');root.id='modalRoot';document.body.appendChild(root)}
    root.innerHTML=`<div class="modal-backdrop"><div class="modal confirm-modal" role="dialog" aria-modal="true"><div class="modal-head"><div><h2>⚠️ ${esc(title)}</h2><div class="sub">${esc(message)}</div></div><button class="close" data-confirm-cancel aria-label="Close">❌</button></div><div class="toolbar end"><button class="btn btn-ghost" data-confirm-cancel>Cancel</button><button class="btn btn-primary" data-confirm-ok>${esc(confirmLabel)}</button></div></div></div>`;
    const done=v=>{root.innerHTML='';resolve(v)};
    root.querySelectorAll('[data-confirm-cancel]').forEach(e=>e.onclick=()=>done(false));
    root.querySelector('[data-confirm-ok]')?.addEventListener('click',()=>done(true));
  });
}
function syncQuestionSelectionUI(){const selected=state.selectedQuestionIds.size;$$('[data-question-selection-count]').forEach(el=>el.textContent=`${selected} selected`);const deleteBtn=$('[data-question-bulk-delete]');if(deleteBtn)deleteBtn.disabled=!selected;const allSelected=state.questions.length>0&&state.questions.every(q=>state.selectedQuestionIds.has(String(q.id)));const all=$('[data-question-select-all]');if(all){all.checked=allSelected;all.indeterminate=!allSelected&&selected>0;}}
function toggleQuestionSelection(id){const key=String(id);state.selectedQuestionIds.has(key)?state.selectedQuestionIds.delete(key):state.selectedQuestionIds.add(key);syncQuestionSelectionUI();}
function toggleAllQuestions(checked){state.selectedQuestionIds=checked?new Set(state.questions.map(q=>String(q.id))):new Set();$$('[data-question-select]').forEach(el=>{el.checked=checked});syncQuestionSelectionUI();}
async function bulkDeleteQuestions(){
  const ids=[...state.selectedQuestionIds]; if(!ids.length)return toast('Select at least one question.');
  if(!await appConfirm('Delete selected questions?',`${ids.length} question${ids.length===1?'':'s'} will be permanently removed from the Question Bank.`,'Delete selected'))return;
  try{const r=await api('question-bulk-delete',{method:'POST',body:{ids}});state.selectedQuestionIds.clear();await refreshAdmin(`${r.removed||0} question${Number(r.removed)===1?'':'s'} deleted`);}catch(e){toast(e.message)}
}
const api=async(action,{method='GET',query={},body,timeoutMs=0,feedback='auto'}={})=>{
  const u=new URL(API,location.origin);u.searchParams.set('action',action);Object.entries(query||{}).forEach(([k,v])=>u.searchParams.set(k,v));
  const h={'content-type':'application/json','accept':'application/json'};if(auth.token)h.authorization=`Bearer ${auth.token}`;if(studentAuth.token)h['x-student-session']=studentAuth.token;const activationActions=['resource-access-status','result-access','public-library','public-quiz','feedback-submit','question-media','attempt-ai-review','attempt-study-feedback','attempt-study-ai','attempt-start','attempt','leaderboard','public-pool','pool-session-start','pool-study-answer'];const activationCodes=activationActions.includes(action)?getStoredResourceActivationCodes():[];if(activationCodes.length)h['x-gb-activation-codes']=JSON.stringify(activationCodes);if(['result-access','public-library','public-quiz','attempt-ai-review','attempt-start','attempt','question-media','leaderboard','public-pool','pool-session-start','pool-study-answer','pool-study-ai','pool-study-position','pool-study-reset','pool-practice-submit','challenge-submit','biltz-public','biltz-register','biltz-leaderboard','boost-public','boost-register','boost-start','boost-submit'].includes(action))h['x-device-id']=getDeviceId();
  const safeToRetry=['GET','HEAD'].includes(String(method).toUpperCase()) || action==='attempt';
  const maxAttempts=safeToRetry?(action==='attempt'?2:action==='challenge-result'?2:3):1;
  let lastError=null;
  for(let attempt=1;attempt<=maxAttempts;attempt++){
    let r,text;
    const controller=timeoutMs>0?new AbortController():null;
    const timer=controller?setTimeout(()=>controller.abort(),timeoutMs):null;
    try{
      r=await fetch(u,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body),...(controller?{signal:controller.signal}:{}),...(feedback!=='auto'?{gbFeedback:feedback}:{})});
      text=await r.text();
    }catch(error){
      lastError=error;
      if(attempt<maxAttempts){await new Promise(resolve=>setTimeout(resolve,350*Math.pow(2,attempt-1)));continue;}
      const timedOut=error?.name==='AbortError';
      const e=new Error(timedOut?'The result server took too long to respond. Your submission is safe. Tap Retry to check again.':'Unable to connect to the Gifted Brainz server. Check your network or try again.');e.status=0;throw gbStudentSafeError(e);
    }finally{if(timer)clearTimeout(timer);}
    let d={};
    try{d=text?JSON.parse(text):{};}catch{d={error:text?.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()||`Request failed (${r.status})`};}
    if(r.status===401&&auth.token&&action!=='login'&&!action.startsWith('admin-')){storage.remove('gb_admin_token');auth.token='';state.authRecovery=false;render();}
    if(r.status===401&&studentAuth.token&&(['student-dashboard','student-logout'].includes(action)||/^(sign in to your gifted brainz account|your student session has expired)/i.test(String(d.error||'')))){storage.remove('gb_student_token');studentAuth.token='';state.studentAccount=null;state.studentAccountData=null;state.studentPortalError='Your sign-in session has expired. Please sign in again.';state.studentPortalPage='login';render();}
    if(r.ok)return d;
    lastError=new Error(d.error||`Request failed (${r.status})`);lastError.status=r.status;lastError.payload=d;
    if(safeToRetry&&[408,429,500,502,503,504,520,521,522,524].includes(r.status)&&attempt<maxAttempts){
      const retryAfter=Number(r.headers.get('retry-after'));
      const wait=Number.isFinite(retryAfter)?Math.min(5000,Math.max(250,retryAfter*1000)):350*Math.pow(2,attempt-1);
      await new Promise(resolve=>setTimeout(resolve,wait));continue;
    }
    throw gbStudentSafeError(lastError);
  }
  throw gbStudentSafeError(lastError||new Error('Request failed.'));
};
const apiUpload=async(action,{form,query={}}={})=>{
  const url=new URL(API,location.origin);
  url.searchParams.set('action',action);
  Object.entries(query||{}).forEach(([key,value])=>url.searchParams.set(key,value));
  const headers={accept:'application/json'};
  if(auth.token)headers.authorization='Bearer '+auth.token;
  if(studentAuth.token)headers['x-student-session']=studentAuth.token;
  let response,textValue,data={};
  try{
    response=await fetch(url,{method:'POST',headers,body:form});
    textValue=await response.text();
  }catch(error){
    const networkError=new Error('The upload service could not be reached. Check your connection and retry.');
    networkError.status=0;throw gbStudentSafeError(networkError);
  }
  try{data=textValue?JSON.parse(textValue):{};}catch{data={error:'The upload service returned an unreadable response.'};}
  if(response.ok)return data;
  const uploadError=new Error(data.error||'The file upload failed ('+response.status+').');
  uploadError.status=response.status;uploadError.payload=data;
  throw gbStudentSafeError(uploadError);
};
function formatDateTime(value){try{const d=new Date(value);return Number.isNaN(d.getTime())?'Recently':d.toLocaleString(undefined,{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch{return 'Recently';}}
function closeAdminNavigation(){
  const sidebar=document.getElementById('sidebar');
  if(sidebar)sidebar.classList.remove('open');
  const button=document.querySelector('.app-shell .mobile-menu');
  if(button){button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Open navigation');}
}
function toggleAdminNavigation(button){
  const sidebar=document.getElementById('sidebar');
  if(!sidebar)return;
  const isOpen=sidebar.classList.toggle('open');
  if(button){button.setAttribute('aria-expanded',String(isOpen));button.setAttribute('aria-label',isOpen?'Close navigation':'Open navigation');}
}
function pageName(){return {dashboard:'Dashboard',portal:'Portal Manager',academy:'Academy Learning',students:'Students & Access',operations:'Engagement & Operations',intelligence:'Intelligence Centre',quizzes:'Quiz Management',questions:'Question Bank',challenges:'Theory Questions',ai:'AI Question Studio',results:'Student Results',libraries:'CBT Libraries',pools:'Question Pools',analytics:'Performance Analytics',feedback:'Student Feedback',settings:'Settings'}[state.page]||'Gifted Brainz';}
function shell(content){
  const item=(page,icon,label)=>`<button type="button" class="${state.page===page?'active':''}" aria-current="${state.page===page?'page':'false'}" onclick="closeAdminNavigation();nav('${page}')"><span class="ic" aria-hidden="true">${window.gb62Icon?window.gb62Icon(icon,18):''}</span><span>${label}</span></button>`;
  const group=(name,items)=>`<div class="nav-group"><div class="nav-group-title">${name}</div>${items.join('')}</div>`;
  return `<div class="app-shell"><aside class="sidebar" id="sidebar" aria-label="Assessment Hub administrator navigation">
    <div class="brand"><img src="assets/icon-light.png" alt="Gifted Brainz"><div><strong>GIFTED BRAINZ</strong><small>ASSESSMENT HUB</small></div><button class="hub-side-close" aria-label="Close menu" type="button" onclick="closeAdminNavigation()">×</button></div>
    <nav class="nav" aria-label="Admin sections">
      ${group('OVERVIEW',[item('dashboard','house','Dashboard'),item('analytics','chart','Analytics')])}
      ${group('PLATFORM',[item('portal','globe','Portal Manager'),item('academy','graduation','Academy Learning'),item('students','users','Students & Access'),item('operations','megaphone','Engagement & Operations'),item('intelligence','trend','Intelligence Centre')])}
      ${group('ASSESSMENTS',[item('quizzes','clipboard','CBT Tests'),item('questions','book','Question Bank'),item('challenges','pen','Theory Questions'),item('ai','sparkles','AI Question Studio')])}
      ${group('STUDENT ACTIVITY',[item('results','trophy','Results & Leaderboards'),item('feedback','message','Student Feedback')])}
      ${group('LEARNING RESOURCES',[item('libraries','book-open','CBT Library'),item('pools','brain','Question Pools')])}
      ${group('ACCOUNT',[item('settings','settings','Settings')])}
    </nav>
    <div class="sidebar-footer">No cramming, just understanding.<br>Gifted Brainz • Assessment Hub</div>
  </aside>
  <button id="hubMenuScrim" class="hub-menu-scrim" type="button" aria-label="Close navigation" onclick="closeAdminNavigation()"></button>
  <main class="main"><header class="topbar"><div class="top-left"><button type="button" class="mobile-menu" aria-label="Open navigation" aria-expanded="false" aria-controls="sidebar" onclick="toggleAdminNavigation(this)"><span class="hub-hamburger" aria-hidden="true">${window.gb62Icon?window.gb62Icon("menu",18):'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'}</span><span>Menu</span></button><span class="crumb">${esc(pageName())}</span></div>
    <div class="user-chip"><span class="admin-label">Administrator</span><button class="mini hub-signout" onclick="logoutAdmin()" title="Sign out">Sign out</button></div></header>
  <section class="content">${state.bootstrapWarnings?.length?`<div class="system-warning" role="status"><div><strong>Some dashboard data is temporarily unavailable.</strong><div>${state.bootstrapWarnings.slice(0,3).map(w=>`<span>${esc(w)}</span>`).join('')}</div></div><button class="mini" onclick="retryAdminLoad()">🔄 Retry</button></div>`:''}${content}</section></main></div>`;
}
// ------------------------- Public portal and academy catalogue -------------------------
function portalMenuToggle(){const panel=document.getElementById('gbPortalMenuPanel');const button=document.querySelector('.gb-portal-menu-toggle');if(!panel||!button)return;const isOpen=panel.classList.toggle('is-open');button.setAttribute('aria-expanded',String(isOpen));button.setAttribute('aria-label',isOpen?'Close navigation menu':'Open navigation menu');}
function portalMenuClose(){const panel=document.getElementById('gbPortalMenuPanel');const button=document.querySelector('.gb-portal-menu-toggle');if(panel)panel.classList.remove('is-open');if(button){button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Open navigation menu');}}
function portalGo(page,selection={}){portalMenuClose();state.studentPortalPage='';state.academyPreviewMode=false;state.portalBrowseMode=true;state.portalPage=page;state.portalSelection=selection;render();if(page!=='home'&&(!state.portalLoaded||state.portalLoadError||((['academy','programme','course'].includes(page))&&state.academyProgrammesError))){state.portalLoaded=false;loadPortalPublic();}window.scrollTo({top:0,behavior:'smooth'});}
function openAdminLogin(){portalMenuClose();window.__gb63EntryMode='admin';state.academyPreviewMode=false;state.portalBrowseMode=false;state.studentPortalPage='';state.adminRequested=true;render();if(!state.healthChecked)checkHealth();}
function portalPublicExams(){return (state.portalConfig?.exams||[]).filter(x=>x.status==='published');}
function portalPublicProgrammes(){
  if(state.academyProgrammesLoaded){
    return (state.academyProgrammes||[]).filter(p=>p.status==='published').map(p=>({
      ...p,
      accessMode:p.access_mode||'public',
      priceNgn:Number(p.price_ngn??(Number(p.price_kobo||0)/100))||0,
      subscriptionDays:Number(p.subscription_days)||0,
      imageUrl:p.image_url||'',
      ctaUrl:p.cta_url||'',
      ctaLabel:p.cta_label||'Enrolment information'
    }));
  }
  return (state.portalConfig?.programmes||[]).filter(x=>x.status==='published');
}
function portalQuizById(id){return (state.portalQuizzes||[]).find(q=>String(q.id)===String(id));}
function portalBrand(){return state.portalConfig?.brand||PORTAL_DEFAULT_CONFIG.brand;}
function portalHeader(){const b=portalBrand();return `<header class="gb-portal-header"><button class="gb-portal-brand" onclick="portalGo('home')"><img src="assets/icon.png" alt="Gifted Brainz logo"><span><strong>${esc(b.name)}</strong><small>${esc(b.subtitle)}</small></span></button><button type="button" class="gb-portal-menu-toggle" aria-label="Open navigation menu" aria-expanded="false" aria-controls="gbPortalMenuPanel" onclick="portalMenuToggle()"><span></span><span></span><span></span></button><div class="gb-portal-menu-panel" id="gbPortalMenuPanel"><nav class="gb-portal-nav" aria-label="Main navigation"><button class="${state.portalPage==='home'?'active':''}" onclick="portalGo('home')">Home</button><button class="${['assessments','exam','subject'].includes(state.portalPage)?'active':''}" onclick="portalGo('assessments')">Assessment Centre</button><button class="${['academy','programme','course'].includes(state.portalPage)?'active':''}" onclick="portalGo('academy')">Academy</button></nav><div class="gb-portal-actions"><button class="gb-portal-student" onclick="openStudentAccount()">${studentAuth.token?'My dashboard':'Student sign in'}</button><button class="gb-portal-admin" onclick="openAdminLogin()">Administrator</button></div></div></header>`;}
function portalFooter(){const b=portalBrand();return `<footer class="gb-portal-footer"><span>© ${new Date().getFullYear()} ${esc(b.name)}.</span><span>${esc(b.tagline)}</span></footer>`;}
function portalShell(content){
  const workspacePages=['dashboard','dashboard-error','assessments','pools','my-academy','programme','subject','topic','resource','results','services','profile','course'];
  const studentPreview=Boolean(!studentAuth.token&&state.studentProgrammePreview&&state.studentPortalPage==='programme');
  const studentWorkspace=Boolean((studentAuth.token||studentPreview)&&workspacePages.includes(state.studentPortalPage));
  if(!studentWorkspace)return `<div class="gb-portal">${portalHeader()}<main class="gb-portal-main">${content}</main>${portalFooter()}</div>`;
  const student=state.studentAccountData?.student||state.studentAccount||{};
  const fullName=String(student.fullName||'Student').trim()||'Student';
  const initials=fullName.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part.charAt(0).toUpperCase()).join('')||'S';
  const pageTitles={dashboard:'Dashboard','dashboard-error':'Dashboard',assessments:'Assessments',pools:'Question Pools','my-academy':'My Academy',programme:'Programme Details',subject:'Programme Subject',topic:'Learning Topic',resource:'Learning Resource',results:'Results',services:'Student Support',profile:'My Profile',course:'Subject Workspace'};
  const title=pageTitles[state.studentPortalPage]||'Student Workspace';
  const today=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
  const topbarAccount=studentPreview
    ?'<button type="button" class="gb-btn gb-btn-gold" onclick="openAcademyProgrammeSignIn(&quot;'+escAttr(state.studentProgrammeId||'')+'&quot;)">Continue with Google</button>'
    :'<div class="gb61-avatar">'+esc(initials)+'</div><div class="gb61-topbar-user"><strong>'+esc(fullName)+'</strong><small>Student account</small></div><button type="button" class="gb61-signout" onclick="studentAccountLogout()">Sign out</button>';
  const subtitle=studentPreview?'Review the programme details before you enter.':state.studentPortalPage==='dashboard'?'Your learning overview':esc(today);
  return `<div class="gb-portal gb61-student-shell">${portalHeader()}<div class="gb61-main-column"><header class="gb61-topbar"><div class="gb61-topbar-title"><h1>${title}</h1><p>${subtitle}</p></div><div class="gb61-topbar-account${state.studentPortalPage==='programme'?' gb61-programme-topbar-account':''}">${topbarAccount}</div></header><main class="gb-portal-main gb61-content">${content}</main></div></div>`;
}
function portalExamCard(exam){const subjects=(exam.subjects||[]).filter(x=>(x.quizIds||[]).some(id=>portalQuizById(id)));const accent=escAttr(exam.accent||'#D7A944');return `<button class="gb-portal-card gb-exam-card" style="--card-accent:${accent}" onclick="portalGo('exam',{examId:'${escAttr(exam.id)}'})"><span class="gb-card-logo">${exam.logoUrl?`<img src="${escAttr(exam.logoUrl)}" alt="">`:'<span>✨</span>'}</span><span class="gb-card-content"><strong>${esc(exam.name)}</strong><small>${esc(exam.description||'Explore available subjects and assessments.')}</small><em>${subjects.length} subject${subjects.length===1?'':'s'} available</em></span></button>`;}
function portalProgrammeCard(programme){const price=Number(programme.priceNgn)||0;const line=price>0?'₦'+price.toLocaleString('en-NG')+' · '+(Number(programme.subscriptionDays)||0)+' days':programme.accessMode==='private'?'Private · Free access':'Free public programme';return `<button class="gb-portal-card gb-programme-card" onclick="openStudentProgrammeOverview(&quot;${escAttr(programme.id)}&quot;)"><span class="gb-programme-image">${programme.imageUrl?`<img src="${escAttr(programme.imageUrl)}" alt="">`:'<span class="gb-programme-image-fallback">'+(window.gb62Icon?window.gb62Icon('graduation',26):'')+'</span>'}</span><span class="gb-card-content"><strong>${esc(programme.name)}</strong><small>${esc(programme.description||'Explore this learning programme.')}</small><em>${esc(line)}</em></span></button>`;}
function portalHome(){
  if(window.gb60RenderPublicHome){window.gb60RenderPublicHome();return '';}
  // The public homepage bundle is loaded before app.js. If its renderer is
  // absent here, this is a failed asset/startup condition, not an operation
  // that can finish by waiting. Show a useful recovery action instead of an
  // indefinite animated loading screen.
  return '<main class="gb-portal-home-error" role="alert"><section class="gb-portal-home-error-card"><span class="gb-portal-home-error-icon">'+(window.gb62Icon?window.gb62Icon('alert',25):'')+'</span><h1>The academy homepage could not be opened.</h1><p>Please refresh the page to try again.</p><button class="startup-retry" type="button" onclick="window.location.reload()">Try again</button></section></main>';
}

function portalAcademy(){
  const programmes=portalPublicProgrammes().filter(programme=>programme.accessMode!=='private');
  const cards=programmes.map(portalProgrammeCard).join('');
  const warning=state.portalLoadError||state.academyProgrammesError
    ?'<div class="gb-account-error" role="alert">Academy programmes could not be loaded. <button type="button" class="gb-text-link" onclick="state.portalLoaded=false;state.portalLoadError=&quot;&quot;;state.academyProgrammesError=&quot;&quot;;loadPortalPublic()">Try again</button></div>'
    :'';
  const loading=state.portalLoading&&!programmes.length
    ?'<div class="gb-portal-loading"><span class="gb63-small-loading" aria-label="Loading"></span><span>Loading...</span></div>'
    :'';
  return portalShell('<section class="gb-portal-page-head"><span class="gb-portal-kicker">GIFTED BRAINZ LEARNING</span><h1>Gifted Brainz Academy</h1><p>Explore programmes, subjects, topics and learning resources.</p></section>'+
    warning+loading+
    '<section class="gb-portal-catalogue"><div class="gb-portal-section-heading"><div><h2>Available programmes</h2><p>Choose a programme to view its details and subjects.</p></div><span>'+programmes.length+' programme(s)</span></div>'+
    (cards?'<div class="gb-portal-card-grid">'+cards+'</div>':(!state.portalLoading?'<div class="gb-portal-empty"><strong>No published programmes are available yet</strong><p>New programmes will appear here when published.</p></div>':''))+'</section>');
}
function academyProgrammeShortCode(programmeId){
  const id=String(programmeId||'').trim();
  if(!id)return '';
  let hash=14695981039346656037n;
  const prime=1099511628211n,mask=18446744073709551615n;
  for(let i=0;i<id.length;i++){
    hash^=BigInt(id.charCodeAt(i));
    hash=(hash*prime)&mask;
  }
  const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code='';
  for(let i=0;i<10;i++){
    code=alphabet[Number(hash%62n)]+code;
    hash=hash/62n;
  }
  return code;
}
function academyProgrammeByShortCode(code){
  const value=String(code||'').trim();
  if(!value||!Array.isArray(state.academyProgrammes))return null;
  const matches=state.academyProgrammes.filter(p=>academyProgrammeShortCode(p.id)===value);
  return matches.length===1?matches[0]:null;
}
function academyProgrammeShareUrl(programmeId){
  const id=String(programmeId||'').trim();
  if(!id)throw new Error('Choose a programme before creating its share link.');
  const url=new URL(location.href);
  url.search='';
  url.hash='';
  url.searchParams.set('p',academyProgrammeShortCode(id));
  return url.toString();
}
async function academyCopyProgrammeLink(programmeId){
  let shareUrl='';
  try{shareUrl=academyProgrammeShareUrl(programmeId);}
  catch(error){toast(error.message||'The programme link could not be created.');return;}
  try{
    if(navigator.clipboard?.writeText){
      await navigator.clipboard.writeText(shareUrl);
    }else{
      const field=document.createElement('textarea');
      field.value=shareUrl;
      field.setAttribute('readonly','');
      field.style.position='fixed';
      field.style.opacity='0';
      document.body.appendChild(field);
      field.select();
      const copied=document.execCommand('copy');
      field.remove();
      if(!copied)throw new Error('Copy is not available in this browser.');
    }
    toast('Programme link copied. Share it with your students.');
  }catch(error){
    toast('The share link is ready: '+shareUrl);
  }
}
function academyPreviewProgramme(programmeId){
  programmeId=String(programmeId||'');if(!programmeId)return;
  state.academyPreviewMode=true;state.portalBrowseMode=true;state.portalPage='programme';state.portalSelection={programmeId:programmeId};state.studentPortalPage='';
  render();if(!state.portalLoaded&&!state.portalLoading)loadPortalPublic();window.scrollTo({top:0,behavior:'smooth'});
}
function openAcademyProgrammeSignIn(programmeId){
  state.studentPendingProgrammeId=String(programmeId||'');
  state.studentProgrammePreview=false;
  openStudentAccount();
}
async function openStudentProgrammeOverview(programmeId){
  const id=String(programmeId||'').trim();
  if(!id)return;
  state.studentProgrammeId=id;
  state.studentPendingProgrammeId=id;
  state.studentPendingProgrammeCode='';
  state.studentProgrammePreview=!studentAuth.token;
  state.studentPortalError='';
  state.portalBrowseMode=false;
  state.academyPreviewMode=false;
  state.studentPortalPage='loading';
  renderStudentAccountPage();
  if(studentAuth.token){
    if(state.studentAccountData&&state.studentAcademyData&&typeof window.studentAccountOpenProgramme==='function'){
      await window.studentAccountOpenProgramme(id);
    }else{
      await loadStudentAccountDashboard();
    }
    return;
  }
  try{
    if(!state.academyProgrammesLoaded)await loadPortalPublic();
    const programme=(state.academyProgrammes||[]).find(p=>String(p.id)===id);
    if(!programme)throw new Error('This programme is no longer available. Please contact the administrator.');
    state.studentPortalPage='programme';
    render();
  }catch(error){
    state.studentPortalError=error.message||'The programme details could not be loaded.';
    state.studentPortalPage='programme';
    render();
  }
}
async function requestAcademyProgrammeSubscription(programmeId){
  if(!studentAuth.token){openStudentAccount();return;}
  if(state.academySubscriptionSubmitting)return;
  const reference=String(document.getElementById('gbProgrammePaymentReference')?.value||'').trim().slice(0,160);
  state.academySubscriptionSubmitting=true;
  render();
  try{
    const result=await api('student-programme-subscription-request',{
      method:'POST',
      body:{programmeId:String(programmeId),reference},
      feedback:'auto'
    });
    const current=state.studentAcademyData||{courses:[],programmes:[],programmeSubscriptions:[]};
    const subscriptions=[...(current.programmeSubscriptions||[])];
    const programme=portalPublicProgrammes().find(p=>String(p.id)===String(programmeId))||{};
    const item={
      id:result.subscription?.id||'',
      programmeId:String(programmeId),
      programmeName:programme.name||'Academy programme',
      planId:programme.plan_id||'',
      planName:programme.name?programme.name+' access':'Academy programme access',
      status:result.subscription?.status||'pending',
      startsAt:result.subscription?.startsAt||null,
      endsAt:result.subscription?.endsAt||null,
      createdAt:new Date().toISOString()
    };
    const existingIndex=subscriptions.findIndex(x=>String(x.id)===String(item.id)&&item.id);
    if(existingIndex>=0)subscriptions[existingIndex]=item;else subscriptions.unshift(item);
    state.studentAcademyData={...current,programmeSubscriptions:subscriptions};
    state.academySubscriptionProgrammeId='';
    state.academySubscriptionSubmitting=false;
    toast(result.message||'Your payment request has been submitted for verification.');
  }catch(error){
    state.academySubscriptionSubmitting=false;
    toast(error.message||'Your programme subscription request could not be submitted.');
  }
  render();
}
function portalProgrammeDetail(){
  const programme=portalPublicProgrammes().find(p=>String(p.id)===String(state.portalSelection.programmeId));
  if(!programme)return portalAcademy();
  const privateProgramme=programme.accessMode==='private';
  const price=Number(programme.priceNgn)||0;
  const paid=price>0;
  const studentCourses=(state.studentAcademyData?.courses||[]).filter(c=>String(c.portal_programme_id||'')===String(programme.id));
  const publicCourses=(state.academyPublicCourses||[]).filter(c=>String(c.portal_programme_id||'')===String(programme.id));
  const activeProgramme=(state.studentAcademyData?.programmes||[]).find(p=>String(p.id)===String(programme.id));
  const privateAccessConfirmed=Boolean(activeProgramme);
  const adminPreview=Boolean(state.academyPreviewMode&&auth.token);
  const adminPreviewCourses=adminPreview
    ?(academyAdminData().courses||[]).filter(c=>String(c.portal_programme_id||'')===String(programme.id)&&c.status==='published').map(c=>({
      ...c,
      moduleCount:(academyAdminData().modules||[]).filter(m=>String(m.course_id)===String(c.id)&&m.status==='published').length,
      lessonCount:(academyAdminData().lessons||[]).filter(l=>(academyAdminData().modules||[]).some(m=>String(m.course_id)===String(c.id)&&String(m.id)===String(l.module_id))&&l.status==='published').length
    }))
    :[];
  const pending=(state.studentAcademyData?.programmeSubscriptions||[]).find(s=>
    String(s.planId||'')===String(programme.plan_id||'')&&s.status==='pending'
  );
  const activeSubscription=(state.studentAcademyData?.programmeSubscriptions||[]).find(s=>
    String(s.planId||'')===String(programme.plan_id||'')&&s.status==='active'
  );
  const paidAccessActive=!paid||Boolean(activeSubscription);
  const canSeeSubjects=adminPreview||(!privateProgramme||privateAccessConfirmed)&&paidAccessActive;
  const subjects=adminPreview?adminPreviewCourses:(privateProgramme?studentCourses:(canSeeSubjects?publicCourses:[]));
  let action='';
  if(adminPreview){
    action='<span class="gb-programme-note">Administrator preview. Student access and subscription rules remain unchanged.</span>';
  }else if(!studentAuth.token){
    action='<div class="gb-programme-action-copy"><p>Register or sign in to continue to this programme. You will return here after signing in.</p><button class="gb-btn gb-btn-gold" type="button" onclick="openAcademyProgrammeSignIn(&quot;'+escAttr(programme.id)+'&quot;)">Register or sign in</button></div>';
  }else if(privateProgramme&&!privateAccessConfirmed){
    action='<div class="gb-programme-action-copy"><p>This is a private programme. Open its shared link from your student account to confirm access'+(programme.access_password_enabled?' with the programme password.':'.')+'</p><button class="gb-btn gb-btn-gold" type="button" onclick="studentAccountOpenProgramme(&quot;'+escAttr(programme.id)+'&quot;)">Open private programme</button></div>';
  }else if(paid&&pending&&!paidAccessActive){
    action='<div class="gb-programme-pending" role="status"><strong>Payment request submitted</strong><p>Your payment is awaiting administrator verification. Programme access will activate after the payment is verified.</p></div>';
  }else if(paid){
    const expanded=String(state.academySubscriptionProgrammeId||'')===String(programme.id);
    const endLabel=activeSubscription?.endsAt?' · Current access ends '+esc(formatDateTime(activeSubscription.endsAt)):'';
    const renewalPending=pending&&paidAccessActive?'<div class="gb-programme-pending" role="status"><strong>Renewal payment submitted</strong><p>Your current programme access remains active. The renewal will take effect after verification.</p></div>':'';
    const paymentAction=paidAccessActive&&pending?'':(expanded?
      (programme.ctaUrl?'<p><a class="gb-programme-payment-link" href="'+escAttr(programme.ctaUrl)+'" target="_blank" rel="noopener noreferrer">Open payment instructions</a></p>':'<p>Contact the administrator for the current bank-transfer details, then enter your transfer reference below.</p><button class="gb-btn gb-btn-outline" type="button" onclick="openStudentMessageComposer()">Contact administrator</button>')+
      '<div class="gb-programme-subscribe-form"><label for="gbProgrammePaymentReference">Bank transfer reference (optional)</label><input id="gbProgrammePaymentReference" type="text" maxlength="160" placeholder="Enter your transaction reference"><button class="gb-btn gb-btn-gold" type="button" '+(state.academySubscriptionSubmitting?'disabled':'')+' onclick="requestAcademyProgrammeSubscription(&quot;'+escAttr(programme.id)+'&quot;)">'+(state.academySubscriptionSubmitting?'Submitting…':'I have paid — submit for verification')+'</button><button class="gb-btn gb-btn-outline" type="button" onclick="state.academySubscriptionProgrammeId=\'\';render()">Cancel</button></div>'
      :
      '<button class="gb-btn gb-btn-gold" type="button" onclick="state.academySubscriptionProgrammeId=\''+escAttr(programme.id)+'\';render()">'+(paidAccessActive?'Renew programme access':'View payment options')+'</button>');
    action='<div class="gb-programme-action-copy">'+
      (paidAccessActive?'<span class="gb-programme-note">Programme payment is active'+endLabel+'.</span>'+renewalPending:'<p>Subscribe to unlock the programme subjects, topics, learning resources and assigned assessments.</p>')+
      paymentAction+
    '</div>';
  }else{
    action='<span class="gb-programme-note">'+(privateProgramme?'Your private programme access is confirmed.':'This is a free public programme.')+' No payment is required.</span>';
  }
  const subjectCards=subjects.map(c=>adminPreview
    ?'<article class="gb-portal-card gb-programme-card gb-course-card gb-academy-preview-subject"><span class="gb-programme-image">'+(c.cover_image_url?'<img src="'+escAttr(c.cover_image_url)+'" alt="">':'')+'<span class="gb-subject-emoji">'+esc(c.icon_emoji||'📘')+'</span>'+'</span><span class="gb-card-content"><strong>'+esc(c.title)+'</strong><small>'+esc(c.description||'Published programme subject.')+'</small><em>'+Number(c.moduleCount||0)+' topics · '+Number(c.lessonCount||0)+' resources</em></span></article>'
    :portalCourseCard(c)).join('');
  return portalShell(
    '<section class="gb-portal-page-head"><button class="gb-back-link" onclick="portalGo(&quot;academy&quot;)">Gifted Brainz Academy</button><span class="gb-portal-kicker">'+(privateProgramme?'PRIVATE PROGRAMME':'PUBLIC PROGRAMME')+'</span><h1>'+esc(programme.name)+'</h1><p>'+esc(programme.description||'A structured learning programme from Gifted Brainz Academy.')+'</p></section>'+
    '<article class="gb-programme-detail"><div class="gb-programme-detail-image">'+(programme.imageUrl?'<img src="'+escAttr(programme.imageUrl)+'" alt="">':'<span>✨</span>')+'</div><div class="gb-programme-detail-copy"><span class="gb-portal-kicker">PROGRAMME ACCESS</span>'+
    (paid?'<h2>₦'+price.toLocaleString('en-NG')+'</h2><p>'+(Number(programme.subscriptionDays||0)>0?Number(programme.subscriptionDays)+' days of access.':'Subscription duration set by administrator.')+'</p>':'<h2>Free access</h2><p>'+(privateProgramme?'This programme is private and shared with selected students.':'Explore the learning subjects in this free public programme.')+'</p>')+
    '<div class="gb-programme-action">'+action+'</div></div></article>'+
    '<section class="gb-portal-catalogue"><div class="gb-portal-section-heading"><div><h2>Available subjects</h2><p>Choose a subject to view its topics and learning resources.</p></div><span>'+subjects.length+' subject(s)</span></div>'+
    (subjects.length?'<div class="gb-portal-card-grid">'+subjectCards+'</div>':(!canSeeSubjects?'<div class="gb-portal-locked-panel"><strong>Programme subjects are protected</strong><p>'+(paid&&!paidAccessActive?'A valid programme payment is required to view its subjects, topics and learning resources.':'Open the private programme using its shared link'+(programme.access_password_enabled?' and password.':'.'))+'</p></div>':'<div class="gb-portal-empty"><strong>No subjects have been published yet</strong><p>The administrator will add subjects to this programme.</p></div>'))+'</section>'
  );
}

// ------------------------- Academy LMS: public courses and student learning space -------------------------
function portalCourseCard(course){
  return `<button class="gb-portal-card gb-programme-card gb-course-card" onclick="portalGo('course',{courseId:'${escAttr(course.id)}'})"><span class="gb-programme-image">${course.cover_image_url?`<img src="${escAttr(course.cover_image_url)}" alt="">`:''}<span class="gb-subject-emoji">${esc(course.icon_emoji||'📘')}</span></span><span class="gb-card-content"><strong>${esc(course.title)}</strong><small>${esc(course.description||'Structured online course with guided lessons and assignments.')}</small><em>${Number(course.moduleCount)||0} topics · ${Number(course.lessonCount)||0} resources${course.duration?' · '+esc(course.duration):''}</em></span></button>`;
}
function portalCourseDetail(){
  const courseId=String(state.portalSelection.courseId||'');
  const course=(state.academyPublicCourses||[]).find(x=>String(x.id)===courseId)||(state.studentAcademyData?.courses||[]).find(x=>String(x.id)===courseId);
  if(!course)return portalAcademy();
  const enrolled=(state.studentAcademyData?.courses||[]).find(x=>String(x.id)===String(course.id));
  const action=enrolled?`<button class="gb-btn gb-btn-gold" onclick="studentAccountOpenCourse('${escAttr(course.id)}')">Open subject </button>`:(studentAuth.token&&!state.studentAcademyData)?`<button class="gb-btn gb-btn-outline" onclick="openStudentAccount()">Check my enrolment </button>`:course.enrollment_mode==='open'?`<button class="gb-btn gb-btn-gold" onclick="portalCourseStartEnrol('${escAttr(course.id)}')">${studentAuth.token?'Enrol in this course':'Sign in to enrol'} </button>`:`<span class="gb-programme-note">Administrator-assigned enrolment. Contact Gifted Brainz for access.</span>`;
  return portalShell(`<div class="gb-portal-page-head"><button class="gb-back-link" onclick="portalGo('academy')"> Gifted Brainz Academy</button><span class="gb-portal-kicker">ONLINE COURSE</span><h1><span class="gb-subject-inline-emoji">${esc(course.icon_emoji||'📘')}</span>${esc(course.title)}</h1><p>${esc(course.description||'A structured learning course from Gifted Brainz Academy.')}</p></div><article class="gb-programme-detail gb-course-public-detail"><div class="gb-programme-detail-image">${course.cover_image_url?`<img src="${escAttr(course.cover_image_url)}" alt="">`:''}<span class="gb-subject-emoji gb-subject-emoji-large">${esc(course.icon_emoji||'📘')}</span></div><div class="gb-programme-detail-copy"><span class="gb-portal-kicker">COURSE OVERVIEW</span><h2>${esc(course.duration||'Self-paced learning')}</h2><p>${esc(course.description||'Follow structured lessons, complete learning activities and monitor your progress.')}</p><div class="gb-course-stat-row"><span><strong>${Number(course.moduleCount)||0}</strong> Topics</span><span><strong>${Number(course.lessonCount)||0}</strong> Resources</span></div><div class="gb-programme-action">${action}</div></div></article>`);
}
function portalAssessmentCentre(){
  const exams=portalPublicExams();
  const cards=exams.map(exam=>{
    const subjects=(exam.subjects||[]).filter(subject=>(subject.quizIds||[]).some(id=>portalQuizById(id)));
    const accent=escAttr(exam.accent||'#D7A944');
    return '<article class="gb-portal-card gb-exam-card" style="--card-accent:'+accent+'">'+
      '<span class="gb-card-logo">'+(exam.logoUrl?'<img src="'+escAttr(exam.logoUrl)+'" alt="">':'<span>📋</span>')+'</span>'+
      '<span class="gb-card-content"><strong>'+esc(exam.name)+'</strong>'+
      '<small>'+esc(exam.description||'Examination practice and preparation.')+'</small>'+
      '<em>'+subjects.length+' subject'+(subjects.length===1?'':'s')+' with published assessments</em></span></article>';
  }).join('');
  const loading=state.portalLoading&&!exams.length
    ?'<div class="gb-portal-loading"><span class="gb63-small-loading" aria-label="Loading"></span><span>Loading...</span></div>'
    :'';
  const warning=state.portalLoadError
    ?'<div class="gb-account-error" role="alert">Assessment categories could not be loaded. <button type="button" class="gb-text-link" onclick="state.portalLoaded=false;state.portalLoadError=&quot;&quot;;loadPortalPublic()">Try again</button></div>'
    :'';
  return portalShell(
    '<section class="gb-portal-page-head"><span class="gb-portal-kicker">GIFTED BRAINZ EXAMINATION PREPARATION</span><h1>Assessment Centre</h1><p>Explore published examination categories and their available practice assessments.</p></section>'+
    warning+loading+
    '<section class="gb-portal-catalogue"><div class="gb-portal-section-heading"><div><h2>Examination categories</h2><p>Choose the examination area relevant to your preparation.</p></div><span>'+exams.length+' category'+(exams.length===1?'':'ies')+'</span></div>'+
    (cards?'<div class="gb-portal-card-grid">'+cards+'</div>':(!state.portalLoading?'<div class="gb-portal-empty"><strong>No examination categories are currently published</strong><p>Published categories will appear here when they are available.</p></div>':''))+
    '</section>'
  );
}
function portalPage(){
  const page=String(state.portalPage||'home');
  switch(page){
    case 'home': return portalHome();
    case 'assessments':
    case 'exam':
    case 'subject': return portalAssessmentCentre();
    case 'academy': return portalAcademy();
    case 'programme': return portalProgrammeDetail();
    case 'course': return portalCourseDetail();
    default: return portalHome();
  }
}

async function portalCourseStartEnrol(courseId){
  if(!studentAuth.token){state.studentEnrolAfterLogin=courseId;state.portalPage='course';state.portalSelection={courseId};openStudentAccount();return;}
  try{await api('student-academy-enrol',{method:'POST',body:{courseId}});await loadStudentAccountDashboard();studentAccountOpenCourse(courseId);toast('You are enrolled in this course.');}
  catch(error){toast(error.message||'Course enrolment could not be completed.');}
}

// ------------------------- Academy LMS: student course workspace -------------------------
function studentCourseById(courseId){return (state.studentAcademyData?.courses||[]).find(c=>String(c.id)===String(courseId));}
function studentAccountOpenCourse(courseId){
  if(!studentAuth.token){state.studentPortalPage='login';render();return;}
  const course=studentCourseById(courseId);
  if(!course){toast('This course is not currently assigned to your account.');return;}
  if(course.portal_programme_id&&window.studentAccountOpenSubject){window.studentAccountOpenSubject(courseId);return;}
  state.studentCourseId=String(courseId);
  const firstLesson=course.modules?.flatMap(m=>m.lessons||[]).find(l=>l.progress?.status!=='completed')||course.modules?.[0]?.lessons?.[0]||null;
  state.studentLessonId=firstLesson?.id||'';
  state.studentActiveModuleId=String(course.modules?.find(m=>(m.lessons||[]).some(l=>String(l.id)===String(firstLesson?.id)))?.id||course.modules?.[0]?.id||'');
  state.studentPortalPage='course';render();
}
async function studentOpenProgrammeQuestionBank(courseId,moduleId=''){
  state.studentProgrammeQuestionBankCourseId=String(courseId);
  state.studentProgrammeQuestionBankModuleId=String(moduleId||'');
  state.studentProgrammeQuestionBankLoading=true;
  state.studentProgrammeQuestionBankError='';
  state.studentProgrammeQuestionBank=null;
  state.studentProgrammeQuestionBankFeedback={};
  render();
  try{
    const result=await api('student-programme-question-bank',{query:{courseId:courseId,moduleId:moduleId||'',limit:50,offset:0},feedback:'none'});
    state.studentProgrammeQuestionBank=result.questions||[];
  }catch(error){
    state.studentProgrammeQuestionBankError=error.message||'The assigned Question Bank could not be opened.';
  }finally{
    state.studentProgrammeQuestionBankLoading=false;
    render();
  }
}
async function studentAnswerProgrammeQuestionBank(courseId,questionId,selected,moduleId=''){
  const current=state.studentProgrammeQuestionBankFeedback||{};
  if(current[questionId])return;
  state.studentProgrammeQuestionBankFeedback={...current,[questionId]:{loading:true}};
  render();
  try{
    const result=await api('student-programme-question-bank-answer',{method:'POST',body:{courseId:courseId,moduleId:moduleId||'',questionId:questionId,selected:selected},feedback:'auto'});
    state.studentProgrammeQuestionBankFeedback={...state.studentProgrammeQuestionBankFeedback,[questionId]:result};
  }catch(error){
    const next={...state.studentProgrammeQuestionBankFeedback};
    delete next[questionId];
    state.studentProgrammeQuestionBankFeedback=next;
    toast(error.message||'Your answer could not be checked.');
  }
  render();
}
function studentAccountOpenTheoryQuestion(slug){
  const value=String(slug||'').trim();if(!value)return;
  location.href=location.pathname+'?challenge='+encodeURIComponent(value);
}
function studentProgrammeResourcesPanel(course,resources=course.programmeResources||[],moduleId=''){
  const assessments=resources.filter(r=>r.resource_type==='assessment'&&r.assessment);
  const assignments=resources.filter(r=>r.resource_type==='assignment'&&r.assignment);
  const pools=resources.filter(r=>r.resource_type==='question_pool'&&r.questionPool);
  const theoryQuestions=resources.filter(r=>r.resource_type==='theory_question'&&r.theoryQuestion);
  if(!assessments.length&&!assignments.length&&!pools.length&&!theoryQuestions.length)return '';
  let html='';
  html+=assessments.map(r=>'<article class="gb-learning-link-card"><span>'+(window.gb62Icon?window.gb62Icon('clipboard',17):'')+'</span><div><strong>'+esc(r.assessment.title)+'</strong><small>CBT assessment'+(r.moduleTitle?' · '+esc(r.moduleTitle):'')+'</small></div><button class="gb-btn gb-btn-outline" onclick="studentAccountOpenAssessment(&quot;'+escAttr(r.assessment.slug)+'&quot;)">Open CBT</button></article>').join('');
  html+=assignments.map(r=>'<article class="gb-learning-link-card gb-learning-assignment-resource"><span>'+(window.gb62Icon?window.gb62Icon('file-text',17):'')+'</span><div><strong>'+esc(r.assignment.title)+'</strong><small>Assignment from Theory Questions'+(r.moduleTitle?' · '+esc(r.moduleTitle):'')+'</small></div><button class="gb-btn gb-btn-outline" onclick="studentAccountOpenTheoryQuestion(&quot;'+escAttr(r.assignment.slug)+'&quot;)">Open assignment</button></article>').join('');
  html+=pools.map(r=>{
    const topic=r.poolTopic||null;
    const detail=topic?'Question Pool topic · '+topic.name:'Question Pool';
    const onclick=topic?'studentAccountOpenPool(&quot;'+escAttr(r.questionPool.slug)+'&quot;,&quot;'+escAttr(topic.id)+'&quot;)':'studentAccountOpenPool(&quot;'+escAttr(r.questionPool.slug)+'&quot;)';
    return '<article class="gb-learning-link-card"><span>'+(window.gb62Icon?window.gb62Icon('brain',17):'')+'</span><div><strong>'+esc(topic?topic.name:r.questionPool.name)+'</strong><small>'+esc(detail)+(r.moduleTitle?' · '+esc(r.moduleTitle):'')+'</small></div><button class="gb-btn gb-btn-outline" onclick="'+onclick+'">'+(topic?'Open topic':'Open pool')+'</button></article>';
  }).join('');
  html+=theoryQuestions.map(r=>'<article class="gb-learning-link-card gb-learning-theory-resource"><span>'+(window.gb62Icon?window.gb62Icon('file-text',17):'')+'</span><div><strong>'+esc(r.theoryQuestion.title)+'</strong><small>Theory Question · '+esc([r.theoryQuestion.subject,r.theoryQuestion.topic].filter(Boolean).join(' · ')||'Written response')+'</small></div><button class="gb-btn gb-btn-outline" onclick="studentAccountOpenTheoryQuestion(&quot;'+escAttr(r.theoryQuestion.slug)+'&quot;)">Open question</button></article>').join('');
  return html;
}

function studentModuleLearningResources(course,module){
  if(!module)return '';
  const lessons=module.lessons||[];
  const assigned=module.programmeResources||[];
  const firstModule=[...(course.modules||[])].sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0))[0];
  const general=String(module.id)===String(firstModule?.id)?(course.programmeResources||[]).filter(r=>!r.module_id):[];
  const lessonCards=lessons.map(item=>{
    const type=String(item.lesson_type||'article');
    const flashcardSet=academyFlashcardsFromContent(item.content);
    const livePlatform=['WhatsApp','Telegram','Zoom','Google Meet','Other'].includes(item.description)?' · '+item.description:'';
    const label=flashcardSet?'Interactive flashcard set':type==='live'?'Live class link'+livePlatform:type==='video'?'Video lesson':type==='resource'?'Learning material':'Reading / lesson';
    const icon=flashcardSet?'book-open':type==='live'?'video':type==='video'?'play-circle':type==='resource'?'file':'book-open';
    const selected=String(item.id)===String(state.studentLessonId);
    const links=(item.media_url?'<a class="gb-learning-resource-inline-link" href="'+escAttr(item.media_url)+'" target="_blank" rel="noopener noreferrer">'+(type==='live'?'Join live class':type==='video'?'Watch video':'Open link')+'</a>':'')+(item.resource_url?'<a class="gb-learning-resource-inline-link" href="'+escAttr(item.resource_url)+'" target="_blank" rel="noopener noreferrer">Open resource</a>':'');
    const linkedQuiz=item.linkedQuiz?'<div class="gb-learning-linked-quiz"><span>CBT knowledge check</span><strong>'+esc(item.linkedQuiz.title)+'</strong><button type="button" class="gb-btn gb-btn-outline" onclick="studentAccountOpenAssessment(&quot;'+escAttr(item.linkedQuiz.slug)+'&quot;)">Open CBT</button></div>':'';
    return '<article class="gb-learning-link-card gb-module-learning-card"><span>'+(window.gb62Icon?window.gb62Icon(icon,17):'')+'</span><div><strong>'+esc(item.title)+'</strong><small>'+label+(item.duration_minutes?' · '+Number(item.duration_minutes)+' min':'')+'</small></div><button class="gb-btn gb-btn-outline" '+(selected?'disabled':'')+' onclick="state.studentActiveModuleId=&quot;'+escAttr(module.id)+'&quot;;state.studentLessonId=&quot;'+escAttr(item.id)+'&quot;;render()">'+(selected?'Viewing':'Open lesson')+'</button>'+(links?'<div class="gb-learning-resource-links">'+links+'</div>':'')+linkedQuiz+'</article>';
  }).join('');
  const assignedCards=studentProgrammeResourcesPanel(course,assigned,module.id);
  const generalCards=studentProgrammeResourcesPanel(course,general,'');
  if(!lessonCards&&!assignedCards&&!generalCards)return '<section class="gb-learning-assignments gb-module-learning-resources"><div class="gb-student-section-head"><div><span class="gb-portal-kicker">LEARNING RESOURCES</span><h2>Learning resources</h2></div></div><div class="gb-learning-empty">No learning resources have been added to this topic yet.</div></section>';
  return '<section class="gb-learning-assignments gb-module-learning-resources"><div class="gb-student-section-head"><div><span class="gb-portal-kicker">TOPIC LEARNING</span><h2>Learning resources</h2><p>Lessons, live classes, videos, CBT practice and question resources for '+esc(module.title)+'.</p></div><span class="gb-entrant-counter">'+(lessons.length+assigned.length+general.length)+' resource(s)</span></div>'+lessonCards+assignedCards+(generalCards?'<div class="gb-learning-general-resources"><span class="gb-portal-kicker">GENERAL SUBJECT RESOURCES</span>'+generalCards+'</div>':'')+'</section>';
}
function studentCourseWorkspace(){
  const course=studentCourseById(state.studentCourseId);
  if(!course)return portalShell(`<section class="gb-account-page"><div class="gb-account-login-card"><h1>Course not found</h1><p>This course is no longer assigned to your account.</p><button class="gb-btn gb-btn-navy" onclick="studentAccountNavigate('my-academy')">Return to My Academy</button></div></section>`);
  const allLessons=(course.modules||[]).flatMap(m=>m.lessons||[]);
  let lesson=allLessons.find(l=>String(l.id)===String(state.studentLessonId));
  const requestedModule=(course.modules||[]).find(module=>String(module.id)===String(state.studentActiveModuleId||''));
  if(requestedModule&&(!lesson||!(requestedModule.lessons||[]).some(item=>String(item.id)===String(lesson.id)))){
    lesson=(requestedModule.lessons||[])[0]||null;state.studentLessonId=lesson?.id||'';
  }
  if(!requestedModule&&!lesson&&allLessons.length){lesson=allLessons[0];state.studentLessonId=lesson.id;}
  const activeModule=requestedModule||(course.modules||[]).find(module=>(module.lessons||[]).some(item=>String(item.id)===String(lesson?.id)))||(course.modules||[])[0]||null;
  if(activeModule&&!state.studentActiveModuleId)state.studentActiveModuleId=String(activeModule.id);
  const done=lesson?.progress?.status==='completed';
  const media=lesson?.media_url||'',resource=lesson?.resource_url||'';
  const quiz=lesson?.linkedQuiz;
  const lessonContent=lesson?`<article class="gb-learning-lesson"><div class="gb-learning-lesson-top"><div><span class="gb-portal-kicker">${esc(String(lesson.lesson_type||'lesson').toUpperCase())} LESSON</span><h2>${esc(lesson.title)}</h2><p>${esc(lesson.description||'Work through this lesson carefully before moving to the next activity.')}</p></div><span class="gb-learning-status ${done?'completed':'pending'}">${done?'Completed':'In progress'}</span></div>${lesson.content?`<div class="gb-learning-content">${esc(lesson.content).replace(/\n/g,'<br>')}</div>`:''}<div class="gb-learning-lesson-actions"><span>${Number(lesson.duration_minutes)||0} minute${Number(lesson.duration_minutes)===1?'':'s'} ${done?'· Progress saved':''}</span><span class="gb-learning-access-note">${done?'✓ Access completed':lesson.progress?.last_access_type==='live_opened'?'Link accessed · attendance not tracked':'Open the resource to record progress.'}</span></div></article>`:`<article class="gb-learning-lesson gb-learning-empty-lesson"><strong>No separate lesson selected for this topic</strong><p>Open one of the topic's learning resources below to continue.</p></article>`;
  const orderedModules=[...(course.modules||[])].sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0));
  const nextModuleId=orderedModules.find(module=>!module.is_student_completed)?.id||'';
  const currentModuleId=orderedModules.find(module=>module.student_progress_state==='current')?.id||nextModuleId;
  const lessonNav=orderedModules.map((module,index)=>{
    const topicStatus=module.is_student_completed?'completed':module.student_progress_state==='current'||String(module.id)===String(currentModuleId)?'current':module.student_progress_state==='up_next'?'next':'pending';
    const topicLabel=topicStatus==='completed'?'✓ Completed':topicStatus==='current'?'Current Studying':topicStatus==='next'?'Up Next':'Upcoming';
    const resourceCount=(module.lessons||[]).length+(module.programmeResources||[]).length;
    return `<section class="gb-learning-module-nav"><div class="gb-learning-module-heading"><small>TOPIC ${index+1}</small><button type="button" class="gb-learning-module-select" onclick="state.studentActiveModuleId='${escAttr(module.id)}';state.studentLessonId='${escAttr((module.lessons||[])[0]?.id||'')}';render()">${esc(module.title)}</button><span class="gb-learning-status ${topicStatus}">${topicLabel}</span><small>${resourceCount} learning resource(s)</small></div>${(module.lessons||[]).map(item=>`<button class="gb-learning-lesson-link ${String(item.id)===String(lesson?.id)?'active':''} ${item.progress?.status==='completed'?'done':''}" onclick="state.studentActiveModuleId='${escAttr(module.id)}';state.studentLessonId='${escAttr(item.id)}';render()"><span>${item.progress?.status==='completed'?'✓':'⚪'}</span><span><strong>${esc(item.title)}</strong><small>${esc(item.lesson_type)}${item.duration_minutes?' · '+item.duration_minutes+' min':''}</small></span></button>`).join('')||'<small class="gb-learning-empty">Learning resources will appear here.</small>'}</section>`;
  }).join('');
  const moduleLearningResources=studentModuleLearningResources(course,activeModule);
  const assignmentCards=(course.assignments||[]).map(a=>{const submission=a.submission;const late=a.due_at&&Date.parse(a.due_at)<Date.now();return `<article class="gb-learning-assignment"><div class="gb-learning-assignment-head"><div><span class="gb-portal-kicker">ASSIGNMENT · MAX ${Number(a.max_score)||100} MARKS</span><h3>${esc(a.title)}</h3></div><span class="gb-learning-status ${submission?.status==='graded'?'completed':submission?'pending':'pending'}">${submission?.status==='graded'?'Graded':submission?'Submitted':late?'Deadline passed':'Not submitted'}</span></div><p>${esc(a.instructions||'Complete the assignment and submit your written response.')}</p>${a.due_at?`<small class="gb-learning-due">Due: ${esc(formatDateTime(a.due_at))}</small>`:''}${submission?`<div class="gb-learning-submission"><strong>Your submission</strong><p>${esc(submission.response_text||'Response submitted')}</p>${submission.status==='graded'?`<div class="gb-learning-grade"><strong>${Number(submission.score)||0} / ${Number(a.max_score)||100}</strong><span>${esc(submission.feedback||'No additional feedback.')}</span></div>`:`<small>Submitted ${esc(formatDateTime(submission.submitted_at))}. Awaiting marking.</small>`}</div>`:late?'<div class="gb-learning-empty">The deadline has passed. Contact your instructor if an extension is required.</div>':`<div class="gb-learning-submit-form"><label for="gbAssignment_${escAttr(a.id)}">Your response</label><textarea id="gbAssignment_${escAttr(a.id)}" rows="5" maxlength="20000" placeholder="Type your assignment response here…"></textarea><button class="gb-btn gb-btn-navy" onclick="studentSubmitAcademyAssignment('${escAttr(a.id)}')">Submit assignment </button></div>`}</article>`;}).join('');
  return portalShell(`<section class="gb-learning-workspace"><div class="gb-learning-course-head"><button class="gb-back-link" onclick="studentAccountNavigate('my-academy')"> My Academy</button><div class="gb-learning-course-title"><span class="gb-portal-kicker">GIFTED BRAINZ ACADEMY</span><h1>${esc(course.title)}</h1><p>${esc(course.description||'Your structured learning space.')}</p></div><div class="gb-learning-progress"><div><strong>${Number(course.progressPercent)||0}%</strong><small>SUBJECT PROGRESS</small></div><div class="gb-learning-progress-track"><span style="width:${Math.max(0,Math.min(100,Number(course.progressPercent)||0))}%"></span></div><small>${Number(course.completedLessons)||0} of ${Number(course.totalLessons)||0} resources completed</small></div></div><div class="gb-learning-layout"><aside class="gb-learning-sidebar"><div class="gb-learning-sidebar-head"><strong>Subject contents</strong><small>${allLessons.length} lessons</small></div>${lessonNav}</aside><div class="gb-learning-main">${lessonContent}${moduleLearningResources}<section class="gb-learning-assignments"><div class="gb-student-section-head"><div><span class="gb-portal-kicker">PUT YOUR LEARNING INTO PRACTICE</span><h2>Assignments</h2><p>Submit your work here and review your instructor's feedback.</p></div></div>${assignmentCards||'<div class="gb-learning-empty">There are no assignments for this course yet.</div>'}</section></div></div></section>`);
}
async function studentTrackAcademyLessonAccess(lessonId,eventType,details={}){
  try{
    const result=await api('student-lesson-complete',{method:'POST',body:{lessonId,eventType,...(details&&typeof details==='object'?details:{})}});
    await loadStudentAcademyData(false);
    render();
    toast(result?.accessOnly?'Live-class link access recorded. This is not attendance.':eventType==='flashcards_reviewed'?'Flashcard set marked as reviewed.':'Learning progress updated.');
    return result;
  }catch(error){
    toast(error.message||'Resource access could not be recorded.');
    return null;
  }
}
async function studentLaunchAcademyLessonLink(lessonId,url,eventType){
  const safe=String(url||'').trim();
  const isProtectedAcademyFile=/^\/api\?action=student-academy-media-download&assetId=[0-9a-f-]{36}$/i.test(safe);
  if(isProtectedAcademyFile){
    if(!studentAuth.token){openStudentAccount();return;}
    try{
      const response=await fetch(safe,{method:'GET',headers:{'x-student-session':studentAuth.token,'accept':'application/octet-stream'}});
      if(!response.ok){
        let payload={};try{payload=await response.json();}catch{}
        throw new Error(payload.error||'The learning material could not be downloaded. Please try again.');
      }
      const blob=await response.blob();
      if(!blob.size)throw new Error('The learning material is empty. Please contact your instructor.');
      const disposition=response.headers.get('content-disposition')||'';
      const match=disposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i);
      let filename='learning-material';
      try{filename=decodeURIComponent(match?.[1]||match?.[2]||filename);}catch{filename=match?.[2]||filename;}
      const objectUrl=URL.createObjectURL(blob);
      const link=document.createElement('a');
      link.href=objectUrl;link.download=filename;link.rel='noopener';
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(objectUrl),60000);
      await studentTrackAcademyLessonAccess(lessonId,eventType);
      return;
    }catch(error){toast(error.message||'The learning material could not be downloaded.');return;}
  }
  if(!/^https:\/\//i.test(safe)){toast('This learning resource does not have a valid secure link.');return;}
  const opened=window.open(safe,'_blank');
  if(!opened){toast('Your browser blocked the new tab. Allow pop-ups and try again.');return;}
  try{opened.opener=null;}catch{}
  return studentTrackAcademyLessonAccess(lessonId,eventType);
}
async function studentSubmitAcademyAssignment(assignmentId){const responseText=$(`#gbAssignment_${CSS.escape(assignmentId)}`)?.value||'';if(!responseText.trim())return toast('Write your response before submitting.');if(!await appConfirm('Submit this assignment?','After submission, your instructor will be able to review and mark your response.','Submit assignment'))return;try{await api('student-assignment-submit',{method:'POST',body:{assignmentId,responseText}});await loadStudentAcademyData(false);toast('Assignment submitted successfully.');render();}catch(error){toast(error.message||'Assignment could not be submitted.');}}
async function loadStudentAcademyData(showLoading=true){
  if(showLoading){state.studentAcademyLoading=true;render();}
  try{const data=await api('student-academy',{feedback:showLoading?'auto':'none'});state.studentAcademyData=data;}
  catch(error){state.studentAcademyError=gbStudentSafeError(error).message;if(error.status===401){studentAuth.token='';storage.remove('gb_student_token');state.studentPortalPage='login';}}
  finally{state.studentAcademyLoading=false;if(!showLoading&&state.studentPortalPage==='course')render();}
}

// ------------------------- Administrator: Academy LMS management -------------------------
function academyAdminData(){
  return state.academyAdminData||{courses:[],modules:[],lessons:[],assignments:[],enrollments:[],submissions:[],students:[],groups:[],memberships:[],quizzes:[],programmes:[],programmeResources:[],pools:[],libraries:[]};
}
function academySelectedProgramme(){
  return (academyAdminData().programmes||[]).find(p=>String(p.id)===String(state.academySelectedProgrammeId))||null;
}
function academyProgrammeCourses(programmeId){
  return (academyAdminData().courses||[]).filter(c=>String(c.portal_programme_id||'')===String(programmeId||''));
}
function academyFilterProgrammePoolTopics(){
  const selectedPool=String(document.getElementById('gbAcPoolSelect')?.value||'');
  const groups=document.querySelectorAll('[data-pool-topic-group]');
  groups.forEach(group=>{group.hidden=!selectedPool||String(group.dataset.poolId||'')!==selectedPool;});
  academyFilterProgrammeResourcePicker('question_pool');
}
function academyFilterProgrammeResourcePicker(type){
  if(!['assessment','assignment','question_pool','theory_question'].includes(type))return;
  const searchId=type==='assessment'?'gbAcAssessmentSearch':type==='assignment'?'gbAcAssignmentSearch':type==='question_pool'?'gbAcPoolSearch':'gbAcTheorySearch';
  const query=String(document.getElementById(searchId)?.value||'').trim().toLowerCase();
  const selectedLibrary=type==='assessment'?String(document.getElementById('gbAcResourceLibraryFilter')?.value||''):'';
  const selectedPool=type==='question_pool'?String(document.getElementById('gbAcPoolSelect')?.value||''):'';
  document.querySelectorAll('[data-programme-resource-item="'+type+'"]').forEach(label=>{
    const matchesText=!query||String(label.textContent||'').toLowerCase().includes(query);
    const libraryIds=String(label.dataset.libraryIds||'').split(',').filter(Boolean);
    const matchesLibrary=type!=='assessment'||!selectedLibrary||libraryIds.includes(selectedLibrary);
    const matchesPool=type!=='question_pool'||(selectedPool&&String(label.dataset.poolId||'')===selectedPool);
    label.hidden=!(matchesText&&matchesLibrary&&matchesPool);
  });
}
function academySetVisibleProgrammeResources(type,checked){
  if(!['assessment','assignment','question_pool','theory_question'].includes(type))return;
  document.querySelectorAll('[data-programme-resource-item="'+type+'"]').forEach(label=>{
    if(label.hidden)return;
    const input=label.querySelector('input[data-programme-resource="'+type+'"]');
    if(input)input.checked=Boolean(checked);
  });
}
function academySelectedCourse(){
  return academyProgrammeCourses(state.academySelectedProgrammeId).find(c=>String(c.id)===String(state.academySelectedCourseId))||null;
}
async function loadAcademyAdminData(silent=false){
  if(state.academyAdminRequestInFlight)return;
  state.academyAdminRequestInFlight=true;
  state.academyAdminLoading=!silent;
  if(!silent)render();
  try{
    const data=await api('admin-academy',{feedback:'none'});
    state.academyAdminData=data;
    state.academyAdminError='';
    state.academyAdminLoaded=true;
    const programs=data.programmes||[];
    if(!programs.some(p=>String(p.id)===String(state.academySelectedProgrammeId)))state.academySelectedProgrammeId=programs[0]?.id||'';
    const subjects=academyProgrammeCourses(state.academySelectedProgrammeId);
    if(!subjects.some(c=>String(c.id)===String(state.academySelectedCourseId)))state.academySelectedCourseId=subjects[0]?.id||'';
  }catch(error){
    state.academyAdminError=error.message||'Academy management data could not be loaded.';
  }finally{
    state.academyAdminRequestInFlight=false;
    state.academyAdminLoading=false;
    render();
  }
}
function academySelectProgramme(id){
  state.academySelectedProgrammeId=String(id||'');
  state.academySelectedCourseId='';
  state.academyAdminView='programme';
  state.academyAdminTab='modules';
  render();window.scrollTo({top:0,behavior:'smooth'});
}
function academySelectCourse(id){
  state.academySelectedCourseId=String(id||'');
  state.academyAdminView='subject';
  state.academyAdminTab='modules';
  render();window.scrollTo({top:0,behavior:'smooth'});
}
function academyBackToProgrammes(){
  state.academySelectedProgrammeId='';
  state.academySelectedCourseId='';
  state.academyAdminView='programmes';
  render();window.scrollTo({top:0,behavior:'smooth'});
}
function academyBackToProgramme(){
  state.academySelectedCourseId='';
  state.academyAdminView='programme';
  render();window.scrollTo({top:0,behavior:'smooth'});
}
function academyTopicCard(topic,index,lessons,assignedResources=[]){
  const data=academyAdminData();
  const quizById=new Map((data.quizzes||[]).map(q=>[String(q.id),q]));
  const poolById=new Map((data.pools||[]).map(q=>[String(q.id),q]));
  const theoryById=new Map((data.theoryQuestions||[]).map(q=>[String(q.id),q]));
  const buttons='<button class="mini" onclick="academyToggleTopicCompletion(&quot;'+escAttr(topic.id)+'&quot;,'+(topic.is_completed?'false':'true')+')">'+(topic.is_completed?'Undo completion':'Mark completed')+'</button>'+
    '<button class="mini" onclick="academyOpenModal(&quot;module&quot;,&quot;'+escAttr(topic.id)+'&quot;)">Edit topic</button>'+
    '<button class="mini danger" onclick="academyDeleteItem(&quot;module&quot;,&quot;'+escAttr(topic.id)+'&quot;)">Delete</button>';
  const lessonRows=lessons.map(resource=>{
    const flashcardSet=academyFlashcardsFromContent(resource.content);
    const icon=flashcardSet?'layers':resource.lesson_type==='video'||resource.lesson_type==='live'?'video':resource.lesson_type==='resource'?'file':'file-text';
    const type=flashcardSet?'Interactive flashcard set':resource.lesson_type==='live'?'Live class link':resource.lesson_type==='video'?'Video lesson':resource.lesson_type==='resource'?'Learning material':'Reading / lesson';
    const linkedQuiz=quizById.get(String(resource.linked_quiz_id||''));
    return '<div class="gb-academy-lesson-row"><span class="gb-academy-admin-resource-icon">'+(window.gb62Icon?window.gb62Icon(icon,17):'')+'</span>'+
      '<div><strong>'+esc(resource.title)+'</strong><small>'+type+' · '+esc(resource.status)+(linkedQuiz?' · CBT: '+esc(linkedQuiz.title):'')+'</small></div>'+
      '<button class="mini" onclick="academyOpenModal(&quot;lesson&quot;,&quot;'+escAttr(resource.id)+'&quot;)">Edit</button>'+
      '<button class="mini danger" onclick="academyDeleteItem(&quot;lesson&quot;,&quot;'+escAttr(resource.id)+'&quot;)">Delete</button></div>';
  }).join('');
  const assignedRows=assignedResources.map(resource=>{
    const type=resource.resource_type;
    const quiz=type==='assessment'?quizById.get(String(resource.resource_id)):null;
    const pool=type==='question_pool'?poolById.get(String(resource.resource_id)):null;
    const theory=(type==='theory_question'||type==='assignment')?theoryById.get(String(resource.resource_id)):null;
    const title=type==='assessment'?(quiz?.title||'CBT assessment'):type==='question_pool'?(pool?.name||'Question Pool'):(type==='assignment'?(theory?.title||'Assignment'):(theory?.title||'Theory Question'));
    const label=type==='assessment'?'CBT assessment':type==='question_pool'?'Question Pool':type==='assignment'?'Assignment':'Theory Question';
    const icon=type==='assessment'?'clipboard':type==='question_pool'?'brain':'file-text';
    return '<div class="gb-academy-lesson-row gb-academy-assigned-resource-row"><span class="gb-academy-admin-resource-icon">'+(window.gb62Icon?window.gb62Icon(icon,17):'')+'</span><div><strong>'+esc(title)+'</strong><small>'+label+(type==='assignment'?' · From Theory Questions':' · Learning resource')+'</small></div><span class="gb-academy-resource-type-label">Assigned</span></div>';
  }).join('');
  const count=lessons.length+assignedResources.length;
  const allRows=lessonRows+assignedRows;
  return '<article class="gb-academy-module-card"><div class="gb-academy-module-top"><div><small>TOPIC '+(index+1)+' · ORDER '+(Number(topic.sort_order)||0)+'</small>'+
    '<h3>'+esc(topic.title)+'</h3><p>'+esc(topic.description||'No topic description.')+'</p><span class="gb-academy-muted">'+count+' learning resource(s) · '+esc(topic.status)+'</span>'+
    '<div class="gb-academy-topic-admin-status '+(topic.is_completed?'completed':'pending')+'">'+(topic.is_completed?'✓ Topic completed':'Topic not yet completed')+'</div></div>'+
    '<div class="gb-academy-inline-actions">'+buttons+'</div></div><div class="gb-academy-module-lessons"><div class="gb-academy-learning-resource-heading"><strong>Learning Resources</strong><small>'+count+' item(s)</small></div>'+
    (allRows||'<small class="gb-academy-muted">No learning resources under this topic yet.</small>')+
    '</div><div class="gb-academy-topic-resource-actions"><button class="gb-academy-add-lesson gb-academy-add-resource-button" onclick="academyOpenTopicResourceMenu(&quot;'+escAttr(topic.id)+'&quot;)">+ Add Resource</button></div></article>';
}
function academyAdminCoursePanel(course){
  const data=academyAdminData();
  const topics=(data.modules||[]).filter(m=>String(m.course_id)===String(course.id)).sort((a,b)=>Number(a.sort_order)-Number(b.sort_order));
  const lessons=(data.lessons||[]).filter(l=>topics.some(t=>String(t.id)===String(l.module_id)));
  const assignments=(data.assignments||[]).filter(a=>String(a.course_id)===String(course.id));
  const enrollments=(data.enrollments||[]).filter(e=>String(e.course_id)===String(course.id));
  const submissions=(data.submissions||[]).filter(x=>assignments.some(a=>String(a.id)===String(x.assignment_id)));
  const tabs=[['modules','Topics & resources'],['assignments','Assignments'],['enrolments','Enrolments'],['submissions','Submissions']];
  let content='';
  if(state.academyAdminTab==='assignments'){
    content='<div class="gb-academy-list-head"><div><h3>Subject assignments</h3><p>Publish written tasks and set submission deadlines.</p></div><button class="btn btn-primary" onclick="academyOpenModal(&quot;assignment&quot;)">➕ Add assignment</button></div>'+
      (assignments.map(a=>'<article class="gb-academy-admin-row"><span class="gb-academy-row-icon">'+(window.gb62Icon?window.gb62Icon('file-text',18):'')+'</span><div><strong>'+esc(a.title)+'</strong><small>'+(a.due_at?'Due '+esc(formatDateTime(a.due_at)):'No deadline')+' · Max '+(Number(a.max_score)||100)+' marks · '+esc(a.status)+'</small></div>'+
      '<button class="mini" onclick="academyOpenModal(&quot;assignment&quot;,&quot;'+escAttr(a.id)+'&quot;)">Edit</button><button class="mini danger" onclick="academyDeleteItem(&quot;assignment&quot;,&quot;'+escAttr(a.id)+'&quot;)">Delete</button></article>').join('')||'<div class="empty">No assignments added to this subject.</div>');
  }else if(state.academyAdminTab==='enrolments'){
    content='<div class="gb-academy-list-head"><div><h3>Subject enrolments</h3><p>Private programme access is controlled by programme subscriptions.</p></div><button class="btn btn-primary" onclick="academyOpenModal(&quot;enrolment&quot;)">➕ Assign students</button></div>'+
      (enrollments.map(e=>{const st=data.students.find(x=>String(x.id)===String(e.student_id));return '<article class="gb-academy-admin-row"><span class="gb-academy-row-icon">'+(window.gb62Icon?window.gb62Icon('user',18):'')+'</span><div><strong>'+esc(st?.full_name||'Student')+'</strong><small>'+esc(st?.student_code||'')+' · '+esc(st?.email||'')+' · '+esc(e.status)+'</small></div></article>';}).join('')||'<div class="empty">No subject enrolments are recorded.</div>');
  }else if(state.academyAdminTab==='submissions'){
    content='<div class="gb-academy-list-head"><div><h3>Assignment submissions</h3><p>Read submitted work and enter marks with feedback.</p></div></div>'+
      (submissions.map(sub=>{const assignment=assignments.find(x=>String(x.id)===String(sub.assignment_id));const st=data.students.find(x=>String(x.id)===String(sub.student_id));return '<article class="gb-academy-submission-row"><span class="gb-academy-row-icon">'+(window.gb62Icon?window.gb62Icon('clipboard',18):'')+'</span><div><strong>'+esc(st?.full_name||'Student')+' · '+esc(assignment?.title||'Assignment')+'</strong><small>'+esc(formatDateTime(sub.submitted_at))+' · '+esc(sub.status)+'</small><p>'+esc((sub.response_text||'').slice(0,350))+'</p></div><button class="mini" onclick="academyOpenModal(&quot;grade&quot;,&quot;'+escAttr(sub.id)+'&quot;)">Mark / edit</button></article>';}).join('')||'<div class="empty">No assignment submissions.</div>');
  }else{
    content='<div class="gb-academy-list-head"><div><h3>Topics & learning resources</h3><p>Add videos, live classes, learning materials, selected CBT tests, assignments and question practice directly to each topic.</p></div><div class="toolbar"><button class="btn btn-primary" onclick="academyOpenModal(&quot;module&quot;)">➕ Add topic</button></div></div>'+
      (topics.map((topic,index)=>academyTopicCard(topic,index,lessons.filter(l=>String(l.module_id)===String(topic.id)),(data.programmeResources||[]).filter(r=>String(r.programme_id)===String(academySelectedProgramme()?.id||'')&&String(r.subject_course_id||'')===String(course.id)&&String(r.module_id||'')===String(topic.id)))).join('')||'<div class="empty">Create the first topic for this subject.</div>');
  }
  const tabButtons=tabs.map(([key,label])=>'<button class="'+(state.academyAdminTab===key?'active':'')+'" onclick="state.academyAdminTab=&quot;'+key+'&quot;;render()">'+label+'</button>').join('');
  return '<div class="gb-academy-course-panel-head"><div><span class="gb-portal-kicker">SUBJECT WORKSPACE</span><h2><span class="gb-subject-inline-emoji">'+esc(course.icon_emoji||'📘')+'</span>'+esc(course.title)+'</h2><p>'+esc(course.description||'No subject description.')+'</p></div>'+
    '<div class="gb-academy-course-actions"><button class="mini" onclick="academyOpenModal(&quot;course&quot;,&quot;'+escAttr(course.id)+'&quot;)">Edit subject</button><button class="mini danger" onclick="academyDeleteItem(&quot;course&quot;,&quot;'+escAttr(course.id)+'&quot;)">Delete subject</button></div></div>'+
    '<div class="gb-academy-tabs">'+tabButtons+'</div><div class="gb-academy-panel-content">'+content+'</div>';
}
function academyAdminPage(){
  const data=academyAdminData(),programmes=data.programmes||[],allCourses=data.courses||[];
  const programme=academySelectedProgramme(),subjects=academyProgrammeCourses(programme?.id),course=academySelectedCourse();
  const topicCount=(data.modules||[]).filter(m=>subjects.some(c=>String(c.id)===String(m.course_id))).length;
  const lessonCount=(data.lessons||[]).filter(l=>(data.modules||[]).some(m=>subjects.some(c=>String(c.id)===String(m.course_id))&&String(m.id)===String(l.module_id))).length;
  const allProgrammeSubscriptions=data.programmeSubscriptions||[];
  const active=allProgrammeSubscriptions.filter(s=>s.status==='active').length,pending=allProgrammeSubscriptions.filter(s=>s.status==='pending').length;
  const header='<div class="section-head"><div><h1 class="page-title">Gifted Brainz Academy</h1><div class="page-sub">Manage programmes, subjects, topics, resources and student access.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="academyOpenSyllabusManager()">Syllabus library</button><button class="btn btn-primary" onclick="academyOpenModal(&quot;programme&quot;)">➕ Create programme</button></div></div>';
  const error=state.academyAdminError?'<div class="system-warning" role="alert"><strong>'+esc(state.academyAdminError)+'</strong><button class="mini" type="button" onclick="loadAcademyAdminData(false)">Retry Academy</button></div>':'';
  const stats='<div class="grid stats gb-academy-stats"><div class="stat"><div class="label">PROGRAMMES</div><div class="value">'+programmes.length+'</div></div><div class="stat"><div class="label">SUBJECTS</div><div class="value">'+allCourses.length+'</div></div><div class="stat"><div class="label">TOPICS / RESOURCES</div><div class="value">'+topicCount+' / '+lessonCount+'</div></div><div class="stat"><div class="label">ACTIVE PROGRAMME SUBSCRIPTIONS</div><div class="value">'+active+'</div><div class="delta">'+pending+' pending payment review</div></div></div>';
  const programmeSubscriptions=programme?.plan_id?allProgrammeSubscriptions.filter(s=>String(s.plan_id)===String(programme.plan_id)):[];
  const subscriptionPanel=programme?.plan_id&&Number(programme.price_kobo||0)>0?'<section class="card gb-academy-subscription-panel"><div class="gb-academy-list-head"><div><h3>Programme subscriptions</h3><p>Enrolments, payment verification and subscription expiry for this private programme.</p></div><span class="tag">'+programmeSubscriptions.length+' record(s)</span></div>'+
    (programmeSubscriptions.length?programmeSubscriptions.map(s=>{
      const statusLabel=s.status==='active'?'Active':s.status==='pending'?'Awaiting payment':s.status==='scheduled'?'Renewal scheduled':s.status==='expired'?'Expired':s.status==='cancelled'?'Cancelled':esc(s.status);
      const payment=s.payment||null,amount='₦'+(Number(s.amount_kobo||0)/100).toLocaleString('en-NG');
      const daysToExpiry=s.status==='active'&&s.ends_at?Math.ceil((Date.parse(s.ends_at)-Date.now())/86400000):null;
      const expiryWarning=Number.isFinite(daysToExpiry)&&daysToExpiry>=0&&daysToExpiry<=7?'<small class="gb-academy-expiry-warning">'+(window.gb62Icon?window.gb62Icon('alert',14):'')+' Subscription expires in '+daysToExpiry+' day'+(daysToExpiry===1?'':'s')+'. Renewal follow-up is due.</small>':'';
      return '<article class="gb-academy-admin-row"><span class="gb-academy-row-icon">'+(window.gb62Icon?window.gb62Icon('user',18):'')+'</span><div><strong>'+esc(s.studentName||'Student')+' · '+esc(s.studentCode||'')+'</strong><small>'+esc(s.studentEmail||'')+' · '+esc(statusLabel)+' · '+amount+'</small><small>'+(s.ends_at?'Access ends '+esc(formatDateTime(s.ends_at)):'Access period pending')+(payment?' · Payment '+esc(payment.status||'pending')+(payment.method?' · '+esc(payment.method.replace(/_/g,' ')):'')+(payment.reference?' · Ref '+esc(payment.reference):''):'')+'</small>'+expiryWarning+'</div><span class="tag '+(s.status==='active'?'green':s.status==='pending'?'gold':'red')+'">'+esc(statusLabel)+'</span>'+(payment?.status==='pending'?'<button class="mini" onclick="academyReviewProgrammePayment(&quot;'+escAttr(payment.id)+'&quot;,&quot;verified&quot;)">Verify payment</button><button class="mini danger" onclick="academyReviewProgrammePayment(&quot;'+escAttr(payment.id)+'&quot;,&quot;rejected&quot;)">Reject</button>':'')+'</article>';
    }).join(''):'<div class="empty">No students have subscribed to this programme yet. Use “Enrol by student code” to add a student or wait for a student payment request.</div>')+'</section>':'';
  const programmeActions=programme?'<div class="gb-academy-programme-action-groups">'+
    '<section class="gb-academy-programme-action-group"><span class="gb-academy-programme-action-label">PROGRAMME SETTINGS</span><div class="gb-academy-programme-action-buttons"><span class="tag '+(programme.access_mode==='private'?'gold':'green')+'">'+(programme.access_mode==='private'?'Private programme':'Public programme')+'</span>'+
    '<button type="button" class="btn btn-ghost" onclick="academyOpenModal(&quot;programme&quot;,&quot;'+escAttr(programme.id)+'&quot;)">'+(window.gb62Icon?window.gb62Icon('pen',16):'')+'<span>Edit programme</span></button>'+
    (programme.status==='published'?'<button type="button" class="btn btn-ghost" onclick="academyPreviewProgramme(&quot;'+escAttr(programme.id)+'&quot;)">'+(window.gb62Icon?window.gb62Icon('eye',16):'')+'<span>Preview as student</span></button><button type="button" class="btn btn-ghost" onclick="academyCopyProgrammeLink(&quot;'+escAttr(programme.id)+'&quot;)">'+(window.gb62Icon?window.gb62Icon('link',16):'')+'<span>Copy share link</span></button>':'')+
    '<button type="button" class="btn btn-ghost danger" onclick="academyDeleteItem(&quot;programme&quot;,&quot;'+escAttr(programme.id)+'&quot;)">'+(window.gb62Icon?window.gb62Icon('trash',16):'')+'<span>Delete programme</span></button></div></section>'+
    '<section class="gb-academy-programme-action-group"><span class="gb-academy-programme-action-label">PROGRAMME CONTENT</span><div class="gb-academy-programme-action-buttons">'+
    '<button type="button" class="btn btn-primary gb-academy-add-subject-action" onclick="academyOpenModal(&quot;course&quot;)">'+(window.gb62Icon?window.gb62Icon('plus',16):'')+'<span>Add subject</span></button></div></section>'+
    (programme.plan_id&&Number(programme.price_kobo||0)>0?'<section class="gb-academy-programme-action-group"><span class="gb-academy-programme-action-label">STUDENT ACCESS</span><div class="gb-academy-programme-action-buttons"><button type="button" class="btn btn-ghost" onclick="academyOpenModal(&quot;programme-enrolment&quot;)">'+(window.gb62Icon?window.gb62Icon('user',16):'')+'<span>Enrol by student code</span></button></div></section>':'')+'</div>':'';
  const programmeCards=programmes.map(p=>{
    const subjectCount=allCourses.filter(c=>String(c.portal_programme_id)===String(p.id)).length;
    return '<button type="button" class="gb-academy-programme-page-card" onclick="academySelectProgramme(&quot;'+escAttr(p.id)+'&quot;)"><span class="gb-academy-programme-page-icon">'+(p.access_mode==='private'?'🔒':'🎓')+'</span><span class="gb-academy-programme-page-copy"><small>'+(p.access_mode==='private'?'PRIVATE PROGRAMME':'PUBLIC PROGRAMME')+' · '+esc(p.status)+'</small><strong>'+esc(p.name)+'</strong><span>'+esc(p.description||'Structured learning programme.')+'</span></span><span class="gb-academy-programme-page-count">'+subjectCount+' subject'+(subjectCount===1?'':'s')+' <b></b></span></button>';
  }).join('');
  const subjectCards=subjects.map(c=>{
    const modules=(data.modules||[]).filter(m=>String(m.course_id)===String(c.id));
    const lessons=(data.lessons||[]).filter(l=>modules.some(m=>String(m.id)===String(l.module_id)));
    return '<button type="button" class="gb-academy-subject-page-card" onclick="academySelectCourse(&quot;'+escAttr(c.id)+'&quot;)"><span class="gb-academy-subject-page-icon">'+esc(c.icon_emoji||'📘')+'</span><span class="gb-academy-subject-page-copy"><strong>'+esc(c.title)+'</strong><small>'+esc(c.description||'Subject learning workspace')+'</small><em>'+modules.length+' topics · '+lessons.length+' resources</em></span></button>';
  }).join('');
  const programmesPage='<section class="gb-academy-page-heading"><div><span class="gb-portal-kicker">ACADEMY MANAGEMENT</span><h2>Your programmes</h2><p>Choose a programme to manage its subjects, topics, learning resources and student access.</p></div></section>'+
    (state.academyAdminLoading?'<div class="gb-page-loading"><span class="gb63-small-loading"></span><span>Loading programmes...</span></div>':programmes.length?'<div class="gb-academy-programme-page-grid">'+programmeCards+'</div>':'<div class="gb-academy-empty-workspace"><h2>No programmes yet</h2><p>Create a programme first, then add its subjects.</p><button class="btn btn-primary" onclick="academyOpenModal(&quot;programme&quot;)">➕ Create programme</button></div>');
  const programmePage=programme?'<div class="gb-academy-breadcrumb"><button class="gb-back-link" onclick="academyBackToProgrammes()"> All programmes</button><span> / '+esc(programme.name)+'</span></div>'+
    '<section class="gb-academy-programme-summary gb-academy-programme-full-summary"><div><span class="gb-portal-kicker">'+(programme.access_mode==='private'?'PRIVATE PROGRAMME':'PUBLIC PROGRAMME')+'</span><h2>'+esc(programme.name)+'</h2><p>'+esc(programme.description||'A structured learning programme from Gifted Brainz Academy.')+'</p></div><div class="gb-academy-programme-terms">'+(Number(programme.price_kobo||0)>0?'<strong>₦'+(Number(programme.price_kobo||0)/100).toLocaleString('en-NG')+'</strong><small>'+Number(programme.subscription_days||0)+' days access</small>':'<strong>Free access</strong>')+'</div></section>'+
    programmeActions+subscriptionPanel+'<section class="gb-academy-full-subject-list"><div class="gb-academy-page-section-head"><div><span class="gb-portal-kicker">PROGRAMME CONTENT</span><h2>Subjects</h2><p>Select a subject to manage its topics, resources, assignments and enrolments.</p></div><button class="btn btn-primary" onclick="academyOpenModal(&quot;course&quot;)">➕ Add subject</button></div>'+
    (state.academyAdminLoading?'<div class="gb-page-loading"><span class="gb63-small-loading"></span><span>Loading subjects...</span></div>':subjectCards||'<div class="gb-academy-empty-workspace"><h2>No subjects in this programme</h2><p>Add the first subject to begin building the programme.</p></div>')+'</section>'
    :'<div class="gb-academy-empty-workspace"><h2>Programme not found</h2><button class="btn btn-ghost" onclick="academyBackToProgrammes()"> All programmes</button></div>';
  const subjectPage=course?'<div class="gb-academy-breadcrumb"><button class="gb-back-link" onclick="academyBackToProgramme()"> '+esc(programme?.name||'Programme subjects')+'</button><span> / '+esc(course.title)+'</span></div><section class="gb-academy-full-subject-workspace">'+academyAdminCoursePanel(course)+'</section>'
    :'<div class="gb-academy-empty-workspace"><h2>Subject not found</h2><button class="btn btn-ghost" onclick="academyBackToProgramme()"> Back to programme</button></div>';
  const view=state.academyAdminView||'programmes';
  const syllabusPage=academySyllabusManagerHtml();
  const pageContent=view==='syllabus'?syllabusPage:view==='subject'?subjectPage:view==='programme'?programmePage:programmesPage;
  return shell(header+error+stats+'<div class="gb-academy-full-page-view">'+pageContent+'</div>'+(state.academyModal?academyModalHtml():''));
}
function academyOpenSyllabusManager(){
  state.academyAdminView='syllabus';
  loadAcademySyllabusData(true);
}
async function loadAcademySyllabusData(showLoading=true){
  if(showLoading){state.academySyllabusLoading=true;render();}
  try{
    const data=await api('admin-study-syllabus');
    state.academySyllabusData=data;
    state.academySyllabusError='';
  }catch(error){
    state.academySyllabusError=gbStudentSafeError(error).message||'The syllabus library could not be loaded.';
  }finally{
    state.academySyllabusLoading=false;
    if(state.adminPage==='academy'||state.academyAdminView==='syllabus')render();
  }
}
function academySyllabusManagerHtml(){
  const data=state.academySyllabusData||{topics:[],batches:[]};
  const topics=Array.isArray(data.topics)?data.topics:[];
  const batches=Array.isArray(data.batches)?data.batches:[];
  const pending=topics.filter(row=>row.review_status==='pending').length;
  const approved=topics.filter(row=>row.review_status==='approved').length;
  const rejected=topics.filter(row=>row.review_status==='rejected').length;
  const error=state.academySyllabusError?'<div class="system-warning" role="alert">'+esc(state.academySyllabusError)+'<button class="mini" type="button" onclick="loadAcademySyllabusData(true)">Retry</button></div>':'';
  const batchCards=batches.slice(0,20).map(batch=>'<article class="gb-syllabus-batch-card"><div><strong>'+esc(batch.source_name||'Syllabus import')+'</strong><small>'+esc(batch.exam_type)+' · '+Number(batch.row_count||0)+' submitted topic(s) · '+esc(batch.review_status||'pending')+'</small><small>Imported '+esc(formatDateTime(batch.created_at))+'</small></div><span class="tag '+(batch.review_status==='approved'?'green':batch.review_status==='rejected'?'red':'gold')+'">'+esc(batch.review_status)+'</span></article>').join('');
  const topicRows=topics.slice(0,300).map(topic=>{
    const status=topic.review_status||'pending';
    return '<label class="gb-syllabus-topic-row"><input type="checkbox" data-syllabus-topic value="'+escAttr(topic.id)+'" '+(status==='pending'?'':'disabled')+'><span><strong>'+esc(topic.subject)+' · '+esc(topic.topic)+'</strong><small>'+esc(topic.exam_type)+(topic.subtopic?' · '+esc(topic.subtopic):'')+(topic.source_label?' · '+esc(topic.source_label):'')+'</small></span><em class="tag '+(status==='approved'?'green':status==='rejected'||status==='archived'?'red':'gold')+'">'+esc(status)+'</em></label>';
  }).join('');
  return '<section class="gb-academy-page-heading"><div><span class="gb-portal-kicker">ADMINISTRATOR CURRICULUM CONTROL</span><h2>Approved examination syllabi</h2><p>Import syllabus topics for an examination, review the entries and approve them before students can use them in their personalised study planners.</p></div><button type="button" class="btn btn-ghost" onclick="state.academyAdminView=\'programmes\';render()">Back to programmes</button></section>'+
    '<div class="gb-syllabus-stats"><article><small>PENDING REVIEW</small><strong>'+pending+'</strong></article><article><small>APPROVED TOPICS</small><strong>'+approved+'</strong></article><article><small>REJECTED / ARCHIVED</small><strong>'+rejected+'</strong></article></div>'+
    '<section class="card gb-syllabus-import-card"><div class="gb-academy-list-head"><div><h3>Import syllabus topics</h3><p>Paste one topic per line using: Subject | Topic | Subtopic | Description. Every imported topic starts as pending and is hidden from students until approved.</p></div></div>'+
    '<div class="gb-syllabus-import-fields"><label>Examination<input id="gbSyllabusExamType" maxlength="60" placeholder="e.g. UTME 2027"></label><label>Source name<input id="gbSyllabusSourceName" maxlength="180" placeholder="e.g. Official examination syllabus"></label><label>Official source URL (optional)<input id="gbSyllabusSourceReference" type="url" placeholder="https://"></label><label class="gb-syllabus-lines">Topics to import<textarea id="gbSyllabusTopicLines" rows="7" placeholder="Use of English | Lexis and Structure | Synonyms | ...&#10;Mathematics | Algebra | Simultaneous Equations | ..."></textarea></label></div>'+
    '<div class="gb-syllabus-import-footer"><small>Maximum 1,000 valid topics per import. Check the source and spelling before submission.</small><button type="button" class="btn btn-primary" onclick="academyImportSyllabusTopics()">Import as pending</button></div></section>'+
    '<section class="card gb-syllabus-review-card"><div class="gb-academy-list-head"><div><h3>Review topics</h3><p>Select pending topics and approve or reject them. Only approved topics are available for learner study plans.</p></div><button type="button" class="btn btn-ghost" onclick="loadAcademySyllabusData(true)">Refresh</button></div>'+
    '<div class="gb-syllabus-review-actions"><button type="button" class="btn btn-primary" onclick="academyReviewSyllabusTopics(\'approved\')">Approve selected</button><button type="button" class="btn btn-ghost danger" onclick="academyReviewSyllabusTopics(\'rejected\')">Reject selected</button></div>'+
    (state.academySyllabusLoading?'<div class="gb-page-loading"><span class="gb63-small-loading"></span><span>Loading syllabus topics...</span></div>':topicRows||'<div class="empty">No syllabus topics have been imported yet.</div>')+
    (topics.length>300?'<p class="gb-syllabus-limit-note">Showing the first 300 topics. Refine or split large syllabus imports before reviewing.</p>':'')+'</section>'+
    '<section class="card gb-syllabus-batches"><div class="gb-academy-list-head"><div><h3>Import history</h3><p>Review status for recent syllabus imports.</p></div></div>'+(batchCards||'<div class="empty">No import history yet.</div>')+'</section>';
}
async function academyImportSyllabusTopics(){
  const examType=$('#gbSyllabusExamType')?.value?.trim()||'';
  const sourceName=$('#gbSyllabusSourceName')?.value?.trim()||'Administrator syllabus import';
  const sourceReference=$('#gbSyllabusSourceReference')?.value?.trim()||'';
  const lines=String($('#gbSyllabusTopicLines')?.value||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  const topics=lines.map(line=>{
    const parts=line.split('|').map(value=>value.trim());
    return {subject:parts[0]||'',topic:parts[1]||'',subtopic:parts[2]||'',description:parts.slice(3).join(' | ')};
  }).filter(row=>row.subject&&row.topic);
  if(!examType||!topics.length){toast('Enter the examination and at least one valid Subject | Topic line.');return;}
  if(topics.length>1000){toast('Split this import into batches of no more than 1,000 topics.');return;}
  const button=document.querySelector('.gb-syllabus-import-footer .btn-primary');
  if(button){button.disabled=true;button.textContent='Importing…';}
  try{
    const result=await api('admin-study-syllabus-import',{method:'POST',body:{examType,sourceName,sourceReference,sourceFormat:'manual',topics}});
    toast(Number(result.imported||0)+' syllabus topic(s) imported as pending review.');
    if($('#gbSyllabusTopicLines'))$('#gbSyllabusTopicLines').value='';
    await loadAcademySyllabusData(false);
  }catch(error){toast(error.message||'The syllabus import could not be completed.');}
  finally{if(button){button.disabled=false;button.textContent='Import as pending';}}
}
async function academyReviewSyllabusTopics(reviewStatus){
  const topicIds=[...document.querySelectorAll('[data-syllabus-topic]:checked')].map(input=>input.value).filter(Boolean);
  if(!topicIds.length){toast('Select one or more pending syllabus topics.');return;}
  const approved=reviewStatus==='approved';
  if(!await appConfirm(approved?'Approve selected syllabus topics?':'Reject selected syllabus topics?',approved?'Approved topics will become available to learner study planners.':'Rejected topics will remain unavailable to learners.',approved?'Approve topics':'Reject topics'))return;
  try{
    const result=await api('admin-study-syllabus-review',{method:'POST',body:{topicIds,reviewStatus}});
    toast(Number(result.updated||0)+' syllabus topic(s) '+(approved?'approved.':'rejected.'));
    await loadAcademySyllabusData(false);
  }catch(error){toast(error.message||'The syllabus review could not be saved.');}
}

async function academyReviewProgrammePayment(paymentId,decision){
  if(!['verified','rejected'].includes(decision))return;
  const verb=decision==='verified'?'verify':'reject';
  if(!await appConfirm((decision==='verified'?'Verify this payment?':'Reject this payment?'),
    decision==='verified'?'The programme subscription will activate after payment verification.':'The pending programme subscription will be cancelled.',
    decision==='verified'?'Verify payment':'Reject payment'))return;
  try{
    await api('admin-engagement-payment-review',{method:'POST',body:{id:paymentId,status:decision}});
    await loadAcademyAdminData(true);
    toast(decision==='verified'?'Payment verified. Programme access is now active.':'Payment rejected. Programme access remains locked.');
  }catch(error){toast(error.message||'The payment review could not be completed.');}
}
async function academyToggleTopicCompletion(topicId,isCompleted){
  try{
    await api('admin-academy-topic-complete',{method:'POST',body:{topicId,isCompleted}});
    await loadAcademyAdminData(true);
    toast(isCompleted?'Topic marked completed.':'Topic completion removed.');
  }catch(error){toast(error.message||'Topic completion could not be updated.');}
}
const GB_ACADEMY_FLASHCARD_PREFIX='GB_FLASHCARDS_V1:';
function academyFlashcardsFromContent(content){
  const value=String(content||'');
  if(!value.startsWith(GB_ACADEMY_FLASHCARD_PREFIX))return null;
  try{
    const data=JSON.parse(value.slice(GB_ACADEMY_FLASHCARD_PREFIX.length));
    if(data?.version!==1||!Array.isArray(data.cards)||data.cards.length<2||data.cards.length>24)return null;
    const cards=data.cards.map(card=>({front:String(card?.front||''),back:String(card?.back||'')}));
    if(cards.some(card=>!card.front.trim()||!card.back.trim()||card.front.length>450||card.back.length>450))return null;
    return cards;
  }catch{return null;}
}
function academyCaptureFlashcardDraft(){
  return [...document.querySelectorAll('.gb-academy-flashcard-card')].map(row=>({
    front:row.querySelector('[data-flashcard-side="front"]')?.value||'',
    back:row.querySelector('[data-flashcard-side="back"]')?.value||''
  }));
}
function academyRenderFlashcardDraftCards(){
  const cards=Array.isArray(state.academyFlashcardsDraft)?state.academyFlashcardsDraft:[];
  return cards.map((card,index)=>'<article class="gb-academy-flashcard-card" data-flashcard-index="'+index+'"><div class="gb-academy-flashcard-card-head"><strong>Card '+(index+1)+'</strong><button type="button" class="mini danger" '+(cards.length<=2?'disabled':'')+' onclick="academyRemoveFlashcardDraftCard('+index+')">Remove</button></div><div class="gb-academy-flashcard-fields"><label>Front<textarea data-flashcard-side="front" rows="3" maxlength="450" placeholder="Enter the word, question or prompt">'+esc(card.front||'')+'</textarea></label><label>Back<textarea data-flashcard-side="back" rows="3" maxlength="450" placeholder="Enter the meaning, answer or explanation">'+esc(card.back||'')+'</textarea></label></div></article>').join('');
}
function academyAddFlashcardDraftCard(){
  const current=academyCaptureFlashcardDraft();
  if(current.length>=24){toast('A flashcard set can contain up to 24 cards.');return;}
  state.academyFlashcardsDraft=[...current,{front:'',back:''}];
  render();
}
function academyRemoveFlashcardDraftCard(index){
  const current=academyCaptureFlashcardDraft();
  if(current.length<=2){toast('A flashcard set must contain at least two cards.');return;}
  current.splice(Number(index),1);
  state.academyFlashcardsDraft=current;
  render();
}
function academyOpenModal(type,id='',moduleId='',resourceKind=''){
  const d=academyAdminData(),course=academySelectedCourse(),programme=academySelectedProgramme();let item={};
  if(type==='programme')item=id?d.programmes.find(x=>String(x.id)===String(id))||{}:{name:'',description:'',details:'',image_url:'',status:'draft',access_mode:'public',price_kobo:0,subscription_days:30,duration_label:'',cta_label:'Enrolment information',cta_url:'',outline:[]};
  if(type==='programme-resources'){
    const selectedTopic=(d.modules||[]).find(x=>String(x.id)===String(moduleId||''));
    item={programmeId:programme?.id||'',subjectCourseId:selectedTopic?.course_id||course?.id||'',moduleId:selectedTopic?.id||'',resourceKind:resourceKind||'question-practice'};
  }
  if(type==='programme-enrolment')item={programmeId:programme?.id||'',planId:programme?.plan_id||''};
  if(type==='course')item=id?d.courses.find(x=>String(x.id)===String(id))||{}:{title:'',icon_emoji:'📘',description:'',cover_image_url:'',portal_programme_id:programme?.id||'',enrollment_mode:'assigned_only',status:'draft'};
  if(type==='module')item=id?d.modules.find(x=>String(x.id)===String(id))||{}:{course_id:course?.id||'',title:'',description:'',sort_order:(d.modules||[]).filter(m=>String(m.course_id)===String(course?.id)).length+1,status:'published'};
  if(type==='lesson'){
    const existing=id?{...(d.lessons.find(x=>String(x.id)===String(id))||{})}:{module_id:moduleId||d.modules.find(m=>String(m.course_id)===String(course?.id))?.id||'',title:'',description:'',lesson_type:['video','live','resource'].includes(resourceKind)?resourceKind:'article',content:'',media_url:'',resource_url:'',duration_minutes:0,linked_quiz_id:'',sort_order:1,status:'published'};
    const savedCards=academyFlashcardsFromContent(existing.content);
    const flashcardMode=Boolean(savedCards||resourceKind==='flashcards');
    const academyMediaAsset=(d.mediaAssets||[]).find(asset=>String(asset.lesson_id||'')===String(existing.id||''))||null;
    if(academyMediaAsset)existing.resource_url='';
    item={...existing,academyFlashcardMode:flashcardMode,academyMediaAsset};
    state.academyFlashcardsDraft=flashcardMode?(savedCards||[{front:'',back:''},{front:'',back:''}]):null;
  }
  if(type==='assignment')item=id?d.assignments.find(x=>String(x.id)===String(id))||{}:{course_id:course?.id||'',module_id:'',title:'',instructions:'',due_at:'',max_score:100,status:'published'};
  if(type==='grade')item=d.submissions.find(x=>String(x.id)===String(id))||{};
  if(type==='enrolment')item={courseId:course?.id||''};
  state.academyModal={type,id,item};render();
}

function academyOpenTopicResourceMenu(moduleId=''){
  const topic=(academyAdminData().modules||[]).find(row=>String(row.id)===String(moduleId||''));
  if(!topic){toast('Choose a topic before adding a resource.');return;}
  state.academyModal={type:'topic-resource-menu',id:'',item:{moduleId:String(topic.id),subjectCourseId:String(topic.course_id||'')}};
  render();
}
function academyChooseTopicResource(kind){
  const item=state.academyModal?.item||{},moduleId=String(item.moduleId||'');
  if(!moduleId){toast('Choose a topic before adding a resource.');return;}
  if(['video','live','resource'].includes(kind)){academyOpenModal('lesson','',moduleId,kind);return;}
  if(kind==='flashcards'){academyOpenModal('lesson','',moduleId,'flashcards');return;}
  if(['assessment','assignment','question-practice'].includes(kind)){academyOpenModal('programme-resources','',moduleId,kind);return;}
  toast('Choose one of the available learning resource types.');
}
function academyResetUploadRequestId(){
  const item=state.academyModal?.item;
  if(item)item.academyUploadRequestId=crypto.randomUUID();
}
function academyRefreshLessonFields(){
  const modal=state.academyModal;
  if(!modal||modal.type!=='lesson'||modal.item?.academyFlashcardMode)return;
  const item=modal.item;
  const read=(id)=>document.getElementById(id)?.value;
  const type=String(read('gbAcLessonType')||item.lesson_type||'article');
  for(const [id,key] of [['gbAcTitle','title'],['gbAcDescription','description'],['gbAcContent','content'],['gbAcMedia','media_url'],['gbAcResource','resource_url'],['gbAcDuration','duration_minutes'],['gbAcPlatform','live_platform'],['gbAcQuiz','linked_quiz_id']]){
    const value=read(id);if(value!==undefined)item[key]=value;
  }
  item.lesson_type=type;
  render();
}
function academyResourceTypeMenuHtml(item,data){
  const topic=(data.modules||[]).find(row=>String(row.id)===String(item.moduleId||''));
  const choices=[
    ['video','Video lessons','play-circle','Add a recorded video lesson.'],
    ['live','Live class links','radio-tower','Add a link for a scheduled live class.'],
    ['resource','Documents and learning materials','file-text','Add notes, documents or downloadable materials.'],
    ['flashcards','Interactive flashcard sets','book-open','Create a set of question-and-answer cards for revision.'],
    ['assessment','CBT assessments','clipboard-check','Choose individual published tests from a CBT Library.'],
    ['assignment','Assignments','file-pen-line','Choose individual assignments from Theory Questions.'],
    ['question-practice','Question Pools and Theory Questions','brain','Choose specific question pools or theory questions.']
  ];
  return '<div class="gb-academy-resource-menu-context">Add a resource to <strong>'+esc(topic?.title||'this topic')+'</strong>.</div>'+
    '<div class="gb-academy-resource-choice-list">'+choices.map(choice=>
      '<button type="button" class="gb-academy-resource-choice" onclick="academyChooseTopicResource(&quot;'+choice[0]+'&quot;)">'+
      '<span class="gb-academy-resource-choice-icon">'+(window.gb62Icon?window.gb62Icon(choice[2],19):'')+'</span>'+
      '<span class="gb-academy-resource-choice-copy"><strong>'+choice[1]+'</strong><small>'+choice[3]+'</small></span>'+
      '<span class="gb-academy-resource-choice-arrow">›</span></button>'
    ).join('')+'</div>';
}
function academyProgrammeResourcePickerHtml(item,data,programme){
  const moduleId=String(item.moduleId||''),subjectId=String(item.subjectCourseId||''),kind=String(item.resourceKind||'');
  const topic=(data.modules||[]).find(row=>String(row.id)===moduleId);
  const links=(data.programmeResources||[]).filter(row=>String(row.programme_id)===String(programme?.id||''));
  const selected=(type,id,poolTopicId='')=>links.some(row=>String(row.subject_course_id||'')===subjectId&&String(row.module_id||'')===moduleId&&row.resource_type===type&&String(row.resource_id)===String(id)&&String(row.pool_topic_id||'')===String(poolTopicId||''));
  const searchHeader=(inputId,placeholder,filterType)=>'<input id="'+inputId+'" type="search" placeholder="'+placeholder+'" aria-label="'+placeholder+'" oninput="academyFilterProgrammeResourcePicker(&quot;'+filterType+'&quot;)">';
  const selectButtons=(type)=>'<div class="gb-academy-resource-picker-actions"><button type="button" class="btn btn-secondary" onclick="academySetVisibleProgrammeResources(&quot;'+type+'&quot;,true)">Select visible</button><button type="button" class="btn btn-secondary" onclick="academySetVisibleProgrammeResources(&quot;'+type+'&quot;,false)">Clear visible</button></div>';
  let section='';
  if(kind==='assessment'){
    const libraryRows=data.libraries||[],libraryItems=data.libraryItems||[];
    const idsByQuiz=new Map();
    libraryItems.forEach(row=>{
      const quizId=String(row.quiz_id||''),libraryId=String(row.library_id||'');
      if(!quizId||!libraryId)return;
      const ids=idsByQuiz.get(quizId)||[];
      if(!ids.includes(libraryId))ids.push(libraryId);
      idsByQuiz.set(quizId,ids);
    });
    const libraryById=new Map(libraryRows.map(row=>[String(row.id),row]));
    const quizzes=(data.quizzes||[]).filter(row=>row.status==='published'&&idsByQuiz.has(String(row.id)));
    section='<div class="field gb-academy-span"><label>Choose CBT tests from a library</label>'+
      '<small class="sub">Select only the individual published CBT test or tests you want to attach to this topic. The complete library will not be added.</small>'+
      '<select id="gbAcResourceLibraryFilter" aria-label="Filter by CBT Library" onchange="academyFilterProgrammeResourcePicker(&quot;assessment&quot;)"><option value="">All CBT Libraries</option>'+
      libraryRows.map(row=>'<option value="'+escAttr(row.id)+'">'+esc(row.name)+'</option>').join('')+'</select>'+
      searchHeader('gbAcAssessmentSearch','Search CBT tests or library names…','assessment')+
      selectButtons('assessment')+'<div class="gb-academy-check-grid">'+
      (quizzes.map(q=>{
        const ids=idsByQuiz.get(String(q.id))||[];
        const names=ids.map(id=>libraryById.get(id)?.name||'').filter(Boolean);
        return '<label data-programme-resource-item="assessment" data-library-ids="'+escAttr(ids.join(','))+'"><input type="checkbox" data-programme-resource="assessment" data-resource-id="'+escAttr(q.id)+'" '+(selected('assessment',q.id)?'checked':'')+'><span>'+esc(q.title)+'<small>'+esc(names.join(' · '))+'</small></span></label>';
      }).join('')||'<small>No published CBT tests are available in the CBT Libraries.</small>')+'</div></div>';
  }else if(kind==='assignment'){
    const assignments=(data.theoryQuestions||[]).filter(row=>row.status==='published');
    section='<div class="field gb-academy-span"><label>Select assignments from Theory Questions</label>'+
      '<small class="sub">Choose the specific published Theory Question or questions to use as assignments for this topic. The whole Question Bank is never attached.</small>'+
      searchHeader('gbAcAssignmentSearch','Search Theory Questions by title, subject or topic…','assignment')+
      selectButtons('assignment')+'<div class="gb-academy-check-grid">'+
      (assignments.map(row=>'<label data-programme-resource-item="assignment"><input type="checkbox" data-programme-resource="assignment" data-resource-id="'+escAttr(row.id)+'" '+(selected('assignment',row.id)?'checked':'')+'><span>'+esc(row.title)+'<small>'+esc([row.subject,row.topic].filter(Boolean).join(' · ')||'Theory Question')+'</small></span></label>').join('')||'<small>No published Theory Questions are available to assign.</small>')+'</div></div>';
  }else if(kind==='question-practice'){
    const pools=data.pools||[],questions=(data.theoryQuestions||[]).filter(row=>row.status==='published');
    const existingPoolLink=links.find(row=>String(row.subject_course_id||'')===subjectId&&String(row.module_id||'')===moduleId&&row.resource_type==='question_pool');
    const selectedPoolId=String(item.selectedPoolId||existingPoolLink?.resource_id||pools[0]?.id||'');
    const poolTopicGroups=pools.map(pool=>{
      const topics=Array.isArray(pool.topics)?pool.topics:[];
      const isSelected=String(pool.id)===selectedPoolId;
      return '<section class="gb-academy-pool-topic-group" data-pool-topic-group data-pool-id="'+escAttr(pool.id)+'" '+(isSelected?'':'hidden')+'><div class="gb-academy-pool-topic-heading"><strong>'+esc(pool.name)+'</strong><small>'+topics.length+' topic(s)</small></div>'+
        (topics.map(topic=>'<label class="gb-academy-pool-topic-choice" data-programme-resource-item="question_pool" data-pool-id="'+escAttr(pool.id)+'"><input type="checkbox" data-programme-resource="question_pool" data-resource-id="'+escAttr(pool.id)+'" data-pool-topic-id="'+escAttr(topic.id)+'" '+(selected('question_pool',pool.id,topic.id)?'checked':'')+'><span><strong>'+esc(topic.name)+'</strong><small>'+esc(pool.name)+' · '+Number(topic.questionCount||0)+' questions</small></span></label>').join('')||'<small class="gb-academy-no-pool-topics">No topics have been added to this Question Pool yet.</small>')+'</section>';
    }).join('');
    section='<div class="field gb-academy-span"><label for="gbAcPoolSelect">Question Pool</label><small class="sub">Choose one Question Pool. Only topics belonging to that pool are displayed below.</small>'+
      '<select id="gbAcPoolSelect" onchange="academyFilterProgrammePoolTopics()"><option value="">Choose a Question Pool</option>'+
      pools.map(pool=>'<option value="'+escAttr(pool.id)+'" '+(String(pool.id)===selectedPoolId?'selected':'')+'>'+esc(pool.name)+'</option>').join('')+'</select>'+
      searchHeader('gbAcPoolSearch','Search topics in the selected pool…','question_pool')+selectButtons('question_pool')+
      '<div class="gb-academy-pool-topic-groups">'+(poolTopicGroups||'<small>No Question Pools are available.</small>')+'</div></div>'+
      '<div class="field gb-academy-span"><label>Theory Questions</label><small class="sub">Select individual theory questions to make available as learning practice.</small>'+
      searchHeader('gbAcTheorySearch','Search Theory Questions…','theory_question')+selectButtons('theory_question')+
      '<div class="gb-academy-check-grid">'+(questions.map(row=>'<label data-programme-resource-item="theory_question"><input type="checkbox" data-programme-resource="theory_question" data-resource-id="'+escAttr(row.id)+'" '+(selected('theory_question',row.id)?'checked':'')+'><span>'+esc(row.title)+'<small>'+esc([row.subject,row.topic].filter(Boolean).join(' · '))+'</small></span></label>').join('')||'<small>No published Theory Questions are available.</small>')+'</div></div>';
  }
  return '<div class="gb-academy-resource-picker-context"><span>TOPIC</span><strong>'+esc(topic?.title||'Selected topic')+'</strong></div>'+section+
    '<p class="gb-academy-modal-help">Only the items you select will be added to this topic. The original CBT Library, Question Pools and Theory Questions remain in their respective libraries.</p>';
}

function academyLocalDateTime(value){if(!value)return '';try{const d=new Date(value);const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d);const get=k=>p.find(x=>x.type===k)?.value||'00';return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;}catch{return '';}}
function academyModalHtml(){
  const m=state.academyModal||{},i=m.item||{},d=academyAdminData(),programme=academySelectedProgramme(),course=academySelectedCourse();
  const close="state.academyModal=null;render()";
  const field=(label,id,value='',type='text',extra='')=>`<div class="field"><label>${label}</label><input id="${id}" type="${type}" value="${escAttr(value??'')}" ${extra}></div>`;
  let title='',body='',saveLabel='Save';
  if(m.type==='programme'){
    const priv=i.access_mode==='private',hasPassword=Boolean(i.access_password_enabled);title=m.id?'Edit programme':'Create Academy programme';saveLabel='Save programme';
    body=`${field('Programme name','gbAcTitle',i.name,'text','maxlength="120" required')}
      <div class="field"><label>Programme visibility</label><select id="gbAcAccessMode"><option value="public" ${!priv?'selected':''}>Public · Listed in Academy catalogue</option><option value="private" ${priv?'selected':''}>Private · Shared by link only</option></select></div>
      <div class="field"><label for="gbAcPrice">Price (NGN, optional)</label><input id="gbAcPrice" type="number" min="0" step="1" value="${Number(i.price_kobo||0)/100}" placeholder="0 for free"><small class="sub">Price is independent of visibility. Leave at 0 for free access. Public programmes can also be paid.</small></div>
      <div class="field"><label for="gbAcDays">Activation period (days)</label><input id="gbAcDays" type="number" min="0" max="3650" step="1" value="${Number(i.subscription_days)||0}" placeholder="e.g. 30"><small class="sub">Applies to new paid enrolments. Set 0 when making the programme free. Existing students keep their recorded expiry dates.</small></div>
      <div class="field gb-academy-span"><label for="gbAcPassword">Private programme password (optional)</label><input id="gbAcPassword" type="password" minlength="8" maxlength="128" autocomplete="new-password" placeholder="${hasPassword?'Leave blank to keep the current password':'Create a password, 8–128 characters'}"><small class="sub">${hasPassword?'A password is already set. Leave this blank to keep it, or tick the option below to remove it.':'A password is optional. Private programmes without one can still be opened through their shared link.'}</small></div>
      ${hasPassword?'<div class="field gb-academy-span"><label class="gb56-check-label"><input id="gbAcClearPassword" type="checkbox"> Remove the existing programme password</label></div>':''}
      ${field('Display duration label','gbAcDurationLabel',i.duration_label||'')}${field('Programme image URL (HTTPS)','gbAcCover',i.image_url||'')}
      <div class="field gb-academy-span"><label>Short description</label><textarea id="gbAcDescription" rows="3" maxlength="2500">${esc(i.description||'')}</textarea></div>
      <div class="field gb-academy-span"><label>Programme details</label><textarea id="gbAcDetails" rows="5" maxlength="12000">${esc(i.details||'')}</textarea></div>
      ${field('Contact button label','gbAcCtaLabel',i.cta_label||'Enrolment information')}${field('Contact / enrolment link (optional)','gbAcCtaUrl',i.cta_url||'')}
      <div class="field"><label>Publication status</label><select id="gbAcStatus"><option value="draft" ${i.status==='draft'?'selected':''}>Draft</option><option value="published" ${i.status==='published'?'selected':''}>Published</option><option value="archived" ${i.status==='archived'?'selected':''}>Archived</option></select></div>
      <p class="gb-academy-modal-help">Public programmes appear in the Academy catalogue. Private programmes are hidden there and use their shareable programme link. Price is optional and does not determine whether a programme is private. Any paid price requires a subscription duration.</p>`;
  }else if(m.type==='topic-resource-menu'){
    title='Add Resource';
    body=academyResourceTypeMenuHtml(i,d);
  }else if(m.type==='programme-resources'){
    const kind=String(i.resourceKind||'question-practice');
    title=kind==='assessment'?'Add CBT assessments':kind==='assignment'?'Add assignments':'Add Question Pools and Theory Questions';
    saveLabel='Add selected resources';
    body=academyProgrammeResourcePickerHtml(i,d,programme);
  }else if(m.type==='programme-enrolment'){
    title='Enrol student in private programme';saveLabel='Create enrolment / payment';
    body=`<div class="field"><label>Programme</label><strong>${esc(programme?.name||'')}</strong><small>₦${(Number(programme?.price_kobo||0)/100).toLocaleString('en-NG')} · ${Number(programme?.subscription_days)||0} days</small></div>
      ${field('Gifted Brainz student code','gbAcStudentCode','','text','required placeholder="GB-XXXXXXX"')}
      <div class="field"><label>Payment method</label><select id="gbAcPaymentMethod"><option value="bank_transfer">Bank transfer · ${(Number(programme?.price_kobo||0)/100).toLocaleString('en-NG')} · Pending verification</option><option value="cash">Cash · Pending verification</option><option value="pos">POS · Pending verification</option><option value="complimentary">Complimentary · Activate immediately</option><option value="scholarship">Scholarship · Activate immediately</option></select></div>
      ${field('Payment reference','gbAcPaymentReference')}<div class="field gb-academy-span"><label>Notes</label><textarea id="gbAcPaymentNotes" rows="3"></textarea></div>
      <p class="gb-academy-modal-help">Bank transfer, cash and POS records use the programme price and remain locked until verified. Complimentary or scholarship grants activate immediately.</p>`;
  }else if(m.type==='course'){
    title=m.id?'Edit subject':'Create subject';saveLabel='Save subject';
    body=`${field('Subject name','gbAcTitle',i.title,'text','maxlength="140" required')}
      <div class="field"><label for="gbAcEmoji">Subject emoji</label><div class="gb-academy-emoji-input-row"><input id="gbAcEmoji" type="text" maxlength="16" value="${escAttr(i.icon_emoji||'📘')}" placeholder="e.g. 📘" autocomplete="off" oninput="document.getElementById('gbAcEmojiPreview').textContent=this.value||'📘'"><span id="gbAcEmojiPreview" aria-label="Emoji preview">${esc(i.icon_emoji||'📘')}</span></div><small class="sub">Choose or paste a colourful emoji. It will appear beside this subject in the student Academy.</small></div>
      <div class="field"><label>Programme</label><select id="gbAcProgramme"><option value="">Choose programme</option>${d.programmes.map(p=>`<option value="${escAttr(p.id)}" ${String(p.id)===String(i.portal_programme_id||programme?.id)?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div>
      <div class="field gb-academy-span"><label>Subject description</label><textarea id="gbAcDescription" rows="4" maxlength="2500">${esc(i.description||'')}</textarea></div>
      ${field('Cover image URL (HTTPS)','gbAcCover',i.cover_image_url)}
      <div class="field"><label>Access policy</label><div class="gb-academy-modal-help">Access to this subject is controlled by its programme. Private programmes require an active programme subscription.</div><input id="gbAcMode" type="hidden" value="assigned_only"></div>
      <div class="field"><label>Publication status</label><select id="gbAcStatus"><option value="draft" ${i.status==='draft'?'selected':''}>Draft</option><option value="published" ${i.status==='published'?'selected':''}>Published</option><option value="archived" ${i.status==='archived'?'selected':''}>Archived</option></select></div>`;
  }else if(m.type==='module'){
    title=m.id?'Edit topic':'Add topic';saveLabel='Save topic';
    body=`<div class="field"><label>Subject</label><select id="gbAcCourse">${academyProgrammeCourses(programme?.id).map(c=>`<option value="${escAttr(c.id)}" ${String(c.id)===String(i.course_id||course?.id)?'selected':''}>${esc(c.title)}</option>`).join('')}</select></div>
      ${field('Topic title','gbAcTitle',i.title)}<div class="field gb-academy-span"><label>Topic description</label><textarea id="gbAcDescription" rows="3">${esc(i.description||'')}</textarea></div>
      ${field('Display order','gbAcOrder',i.sort_order??1,'number','min="0" max="10000')}
      <div class="field"><label>Status</label><select id="gbAcStatus"><option value="published" ${i.status!=='draft'?'selected':''}>Published</option><option value="draft" ${i.status==='draft'?'selected':''}>Draft</option></select></div>`;
  }else if(m.type==='lesson'){
    title=m.id?'Edit learning resource':'Add learning resource';saveLabel='Save resource';
    const currentType=['video','live','resource'].includes(i.lesson_type)?i.lesson_type:'article';
    const platformValues=['WhatsApp','Telegram','Zoom','Google Meet','Other'];
    const selectedPlatform=platformValues.includes(i.live_platform||i.description)?(i.live_platform||i.description):'Zoom';
    const lessonContentFields=i.academyFlashcardMode
      ? `<div class="gb-academy-flashcard-editor-intro"><strong>Interactive flashcard set</strong><p>Create 2–24 cards. Students flip each card and review the full set before it is marked complete. Each side supports up to 450 characters.</p></div><div class="gb-academy-flashcard-draft-list">${academyRenderFlashcardDraftCards()}</div><button type="button" class="btn btn-secondary" onclick="academyAddFlashcardDraftCard()">+ Add flashcard</button>`
      : `<div class="field"><label for="gbAcLessonType">Resource type</label><select id="gbAcLessonType" onchange="academyRefreshLessonFields()">${[['article','Reading / text'],['video','Video lesson'],['live','Live class'],['resource','Document / learning material']].map(([v,l])=>`<option value="${v}" ${currentType===v?'selected':''}>${l}</option>`).join('')}</select></div>
        <div id="gbAcVideoFields" class="gb-academy-span" data-academy-type-fields="video" ${currentType==='video'?'':'hidden'}>
          ${field('Video link (HTTPS)','gbAcMedia',i.media_url,'url','required placeholder="https://"')}
          ${field('Duration (minutes)','gbAcDuration',i.duration_minutes||'','number','min="1" max="10000" required')}
        </div>
        <div id="gbAcLiveFields" class="gb-academy-span" data-academy-type-fields="live" ${currentType==='live'?'':'hidden'}>
          ${field('Live-class link (HTTPS)','gbAcMedia',i.media_url,'url','required placeholder="https://"')}
          <div class="field"><label for="gbAcPlatform">Live class platform</label><select id="gbAcPlatform">${platformValues.map(value=>`<option value="${value}" ${selectedPlatform===value?'selected':''}>${value}</option>`).join('')}</select></div>
        </div>
        <div id="gbAcDocumentFields" class="gb-academy-span" data-academy-type-fields="resource" ${currentType==='resource'?'':'hidden'}>
          ${field('Resource title','gbAcTitle',i.title,'text','required maxlength="160"')}
          ${field('Short description','gbAcDescription',i.description)}
          <div class="field"><label for="gbAcFile">Upload document or learning material</label><input id="gbAcFile" type="file" onchange="academyResetUploadRequestId()" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.webp,.gif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,image/jpeg,image/png,image/webp,image/gif"><small class="sub">PDF, Word, Excel, PowerPoint, TXT, JPG, PNG, WebP or GIF. Maximum 20 MB for documents and 8 MB for images.</small></div>
          ${i.academyMediaAsset?'<div class="gb-academy-uploaded-file"><span>Currently attached</span><strong>'+esc(i.academyMediaAsset.original_filename||'Uploaded learning material')+'</strong><small>'+Math.max(1,Math.round(Number(i.academyMediaAsset.file_size_bytes||0)/1024))+' KB · authenticated Cloudinary asset</small></div>':i.resource_url?'<div class="gb-academy-uploaded-file"><span>Existing external resource</span><strong>HTTPS link retained</strong><small>Choose a file above to replace this link.</small></div>':''}
          ${field('External document link (optional)','gbAcResource',i.academyMediaAsset?'':i.resource_url,'url','placeholder="https://"')}
          <small class="sub">New uploads are stored as authenticated Cloudinary assets. Student links are generated server-side after Academy access is checked.</small>
        </div>
        <div id="gbAcArticleFields" class="gb-academy-span" data-academy-type-fields="article" ${currentType==='article'?'':'hidden'}>
          ${field('Resource title','gbAcTitle',i.title,'text','required maxlength="160"')}
          ${field('Short description','gbAcDescription',i.description)}
          <div class="field"><label for="gbAcContent">Content / notes</label><textarea id="gbAcContent" rows="7" maxlength="30000">${esc(i.content||'')}</textarea></div>
          ${field('Supporting media link (HTTPS, optional)','gbAcMedia',i.media_url,'url','placeholder="https://"')}
          ${field('Supporting resource link (HTTPS, optional)','gbAcResource',i.resource_url,'url','placeholder="https://"')}
          <div class="field"><label for="gbAcQuiz">Optional linked CBT knowledge check</label><select id="gbAcQuiz"><option value="">No linked CBT</option>${d.quizzes.filter(q=>q.status==='published').map(q=>`<option value="${escAttr(q.id)}" ${String(q.id)===String(i.linked_quiz_id)?'selected':''}>${esc(q.title)}</option>`).join('')}</select></div>
        </div>`;
    body=`<div class="gb-academy-resource-picker-context"><span>TOPIC</span><strong>${esc(d.modules.find(x=>String(x.id)===String(i.module_id||i.moduleId))?.title||'Selected topic')}</strong></div>
      ${i.academyFlashcardMode?field('Flashcard set title','gbAcTitle',i.title,'text','required maxlength="160"'):lessonContentFields}
      ${i.academyFlashcardMode?'':`<input type="hidden" id="gbAcOrder" value="${Number(i.sort_order)||1}"><input type="hidden" id="gbAcStatus" value="${escAttr(i.status||'published')}">`}`;
  }else if(m.type==='assignment'){
    title=m.id?'Edit assignment':'Create assignment';saveLabel='Save assignment';
    body=`${field('Assignment title','gbAcTitle',i.title)}
      <div class="field"><label>Topic (optional)</label><select id="gbAcModule"><option value="">Subject-wide assignment</option>${d.modules.filter(x=>String(x.course_id)===String(course?.id||i.course_id)).map(x=>`<option value="${escAttr(x.id)}" ${String(x.id)===String(i.module_id)?'selected':''}>${esc(x.title)}</option>`).join('')}</select></div>
      <div class="field gb-academy-span"><label>Instructions</label><textarea id="gbAcInstructions" rows="5" maxlength="10000">${esc(i.instructions||'')}</textarea></div>
      ${field('Submission deadline (Nigeria time)','gbAcDue',academyLocalDateTime(i.due_at),'datetime-local')}
      ${field('Maximum score','gbAcMaxScore',i.max_score??100,'number','min="1" max="1000000')}
      <div class="field"><label>Status</label><select id="gbAcStatus"><option value="published" ${i.status!=='draft'?'selected':''}>Published</option><option value="draft" ${i.status==='draft'?'selected':''}>Draft</option></select></div>`;
  }else if(m.type==='enrolment'){
    title='Assign students to subject';saveLabel='Assign selected';
    body=`<p class="gb-academy-modal-help">Programme subscription access is managed separately. This maintains legacy individual or group subject assignments.</p>
      <div class="field"><label>Learning groups</label><div class="gb-academy-check-grid">${d.groups.filter(g=>g.status==='active').map(g=>`<label><input type="checkbox" data-academy-group="${escAttr(g.id)}"><span>${esc(g.name)}</span></label>`).join('')||'<small>No active groups.</small>'}</div></div>
      <div class="field"><label>Individual students</label><div class="gb-academy-check-grid gb-academy-student-checks">${d.students.filter(st=>st.status==='active').map(st=>`<label><input type="checkbox" data-academy-student="${escAttr(st.id)}"><span>${esc(st.full_name)} <small>${esc(st.student_code)}</small></span></label>`).join('')||'<small>No active students.</small>'}</div></div>`;
  }else if(m.type==='grade'){
    const assignment=d.assignments.find(a=>String(a.id)===String(i.assignment_id)),student=d.students.find(st=>String(st.id)===String(i.student_id));
    title='Mark assignment submission';saveLabel='Release mark';
    body=`<div class="gb-academy-mark-context"><strong>${esc(student?.full_name||'Student')} · ${esc(assignment?.title||'Assignment')}</strong><p>${esc(i.response_text||'')}</p></div>
      <div class="field"><label>Score (maximum ${Number(assignment?.max_score)||100})</label><input id="gbAcScore" type="number" min="0" max="${Number(assignment?.max_score)||100}" step="0.01" value="${i.score??''}"></div>
      <div class="field"><label>Feedback for student</label><textarea id="gbAcFeedback" rows="5" maxlength="5000">${esc(i.feedback||'')}</textarea></div>`;
  }
  const modalSub=m.type==='topic-resource-menu'?'Choose the kind of learning resource to add to this topic.':'Only selected items are attached to the topic.';
  const footer=m.type==='topic-resource-menu'
    ?'<div class="modal-actions"><button class="btn btn-ghost" onclick="'+close+'">Close</button></div>'
    :'<div class="modal-actions"><button class="btn btn-ghost" onclick="'+close+'">Cancel</button><button class="btn btn-primary" onclick="academySaveModal()">'+saveLabel+'</button></div>';
  return '<div class="modal-backdrop gb-academy-modal-backdrop" onclick="if(event.target===this){state.academyModal=null;render()}"><div class="modal modal-wide gb-academy-modal"><div class="modal-head"><div><h2>'+title+'</h2><div class="sub">'+modalSub+'</div></div><button class="close" onclick="'+close+'" aria-label="Close">×</button></div><div class="gb-academy-modal-body"><div class="gb-academy-form-grid">'+body+'</div></div>'+footer+'</div></div>';
}
async function academySaveModal(){
  const m=state.academyModal||{},i=m.item||{};
  if(state.academySaving)return;
  state.academySaving=true;
  const saveButton=Array.from(document.querySelectorAll('button[onclick]')).find(button=>button.getAttribute('onclick')==='academySaveModal()');
  const saveButtonLabel=saveButton?.textContent||'Save';
  if(saveButton){saveButton.disabled=true;saveButton.textContent='Saving…';}
  try{
    let action='',body={id:m.id||''},result=null;
    if(m.type==='programme'){
      const name=$('#gbAcTitle')?.value||'';
      const id=m.id||((name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,65)||'programme')+'-'+Math.random().toString(36).slice(2,8));
      const accessMode=$('#gbAcAccessMode')?.value||'public';
      action='admin-academy-programme-save';
      const accessPassword=$('#gbAcPassword')?.value||'';
      const clearPassword=Boolean($('#gbAcClearPassword')?.checked);
      body={id,name,description:$('#gbAcDescription')?.value||'',details:$('#gbAcDetails')?.value||'',imageUrl:$('#gbAcCover')?.value||'',status:$('#gbAcStatus')?.value||'draft',accessMode,priceNgn:Number($('#gbAcPrice')?.value||0),subscriptionDays:Number($('#gbAcDays')?.value||0),accessPasswordAction:clearPassword?'clear':accessPassword?'set':'keep',accessPassword,durationLabel:$('#gbAcDurationLabel')?.value||'',ctaLabel:$('#gbAcCtaLabel')?.value||'',ctaUrl:$('#gbAcCtaUrl')?.value||'',outline:Array.isArray(i.outline)?i.outline:[]};
    }
    if(m.type==='programme-resources'){
      const programme=academySelectedProgramme();if(!programme)throw new Error('Choose an Academy programme first.');
      const subjectCourseId=String(i.subjectCourseId||'');
      const moduleId=String(i.moduleId||'');
      if(!subjectCourseId||!moduleId)throw new Error('Select a topic before adding a resource.');
      const existing=(academyAdminData().programmeResources||[]).filter(r=>String(r.programme_id)===String(programme.id)).map(r=>({subjectCourseId:r.subject_course_id||'',moduleId:r.module_id||'',resourceType:r.resource_type,resourceId:String(r.resource_id),poolTopicId:r.pool_topic_id||''}));
      const selected=$$('[data-programme-resource]:checked').map(el=>({subjectCourseId,moduleId,resourceType:el.dataset.programmeResource,resourceId:el.dataset.resourceId,poolTopicId:el.dataset.poolTopicId||''}));
      if(!selected.length)throw new Error('Select at least one item to add to this topic.');
      const resourceKey=r=>[r.subjectCourseId||'',r.moduleId||'',r.resourceType||'',r.resourceId||'',r.poolTopicId||''].join('|');
      const merged=new Map(existing.map(r=>[resourceKey(r),r]));
      selected.forEach(r=>merged.set(resourceKey(r),r));
      action='admin-academy-programme-resources-save';body={programmeId:programme.id,resources:[...merged.values()]};
    }
    if(m.type==='programme-enrolment'){
      const programme=academySelectedProgramme();
      if(!programme||!programme.plan_id||Number(programme.price_kobo||0)<=0)throw new Error('This programme does not have a paid subscription plan.');
      const studentCode=$('#gbAcStudentCode')?.value?.trim()||'';
      if(!studentCode)throw new Error('Enter the student’s Gifted Brainz code.');
      const paymentMethod=$('#gbAcPaymentMethod')?.value||'bank_transfer';
      const noCharge=['complimentary','scholarship'].includes(paymentMethod);
      action='admin-engagement-payment-create';
      body={
        studentCode,planId:programme.plan_id,paymentMethod,
        amountNgn:noCharge?0:Number(programme.price_kobo||0)/100,
        reference:$('#gbAcPaymentReference')?.value||'',
        notes:$('#gbAcPaymentNotes')?.value||('Academy programme: '+programme.name)
      };
    }
    if(m.type==='course'){
      action='admin-academy-course-save';
      const programmeId=$('#gbAcProgramme')?.value||'';if(!programmeId)throw new Error('Choose the programme that will contain this subject.');
      body={id:m.id||'',title:$('#gbAcTitle')?.value||'',iconEmoji:$('#gbAcEmoji')?.value||i.icon_emoji||'📘',portalProgrammeId:programmeId,description:$('#gbAcDescription')?.value||'',duration:'',coverImageUrl:$('#gbAcCover')?.value||'',enrollmentMode:$('#gbAcMode')?.value||'assigned_only',certificateOnCompletion:false,status:$('#gbAcStatus')?.value||'draft'};
    }
    if(m.type==='module'){action='admin-academy-module-save';Object.assign(body,{courseId:$('#gbAcCourse')?.value||'',title:$('#gbAcTitle')?.value||'',description:$('#gbAcDescription')?.value||'',sortOrder:$('#gbAcOrder')?.value||0,status:$('#gbAcStatus')?.value||'published'});}
    if(m.type==='lesson'){
      action='admin-academy-lesson-save';
      const flashcardMode=Boolean(i.academyFlashcardMode);
      const lessonType=flashcardMode?'article':String($('#gbAcLessonType')?.value||i.lesson_type||'article');
      let lessonContent='',mediaUrl='',resourceUrl='',linkedQuizId='',durationMinutes=0;
      let title=String($('#gbAcTitle')?.value||i.title||'').trim();
      let description=String($('#gbAcDescription')?.value||i.description||'').trim();
      let livePlatform=String($('#gbAcPlatform')?.value||i.live_platform||'');
      if(flashcardMode){
        const cards=academyCaptureFlashcardDraft().map(card=>({front:String(card.front||'').trim(),back:String(card.back||'').trim()}));
        if(cards.length<2||cards.length>24)throw new Error('A flashcard set must contain between 2 and 24 cards.');
        if(cards.some(card=>!card.front||!card.back))throw new Error('Complete both sides of every flashcard before saving.');
        if(cards.some(card=>card.front.length>450||card.back.length>450))throw new Error('Each flashcard side must be 450 characters or fewer.');
        lessonContent=GB_ACADEMY_FLASHCARD_PREFIX+JSON.stringify({version:1,cards});
        if(lessonContent.length>30000)throw new Error('This flashcard set is too large. Shorten the card text and try again.');
        title=String($('#gbAcTitle')?.value||i.title||'').trim();description='';linkedQuizId='';
      }else if(lessonType==='video'){
        mediaUrl=$('#gbAcMedia')?.value||'';
        durationMinutes=Number($('#gbAcDuration')?.value||0);
        if(!mediaUrl)throw new Error('Enter the video link.');
        if(!Number.isFinite(durationMinutes)||durationMinutes<=0)throw new Error('Enter the video duration in minutes.');
        let host='recorded lesson';try{host=new URL(mediaUrl).hostname.replace(/^www\./,'')||host;}catch{}
        title='Video lesson · '+host;description='';
      }else if(lessonType==='live'){
        mediaUrl=$('#gbAcMedia')?.value||'';
        livePlatform=$('#gbAcPlatform')?.value||i.live_platform||'Zoom';
        if(!mediaUrl)throw new Error('Enter the live-class link.');
        if(!['WhatsApp','Telegram','Zoom','Google Meet','Other'].includes(livePlatform))throw new Error('Choose a supported live-class platform.');
        title='Live class · '+livePlatform;description=livePlatform;
      }else if(lessonType==='resource'){
        title=String($('#gbAcTitle')?.value||'').trim();
        description=String($('#gbAcDescription')?.value||'').trim();
        resourceUrl=$('#gbAcResource')?.value||'';
        let mediaAsset=i.academyMediaAsset||null;
        const selectedFile=$('#gbAcFile')?.files?.[0]||null;
        if(!title)throw new Error('Enter a resource title.');
        if(selectedFile){
          const uploadForm=new FormData();
          uploadForm.append('file',selectedFile);
          uploadForm.append('moduleId',String(i.module_id||i.moduleId||''));
          const uploadRequestId=i.academyUploadRequestId||crypto.randomUUID();
          i.academyUploadRequestId=uploadRequestId;
          uploadForm.append('uploadRequestId',uploadRequestId);
          if(saveButton){saveButton.textContent='Uploading file…';}
          const uploaded=await apiUpload('admin-academy-media-upload',{form:uploadForm});
          mediaAsset={id:uploaded.assetId,original_filename:uploaded.fileName,mime_type:uploaded.mimeType,file_size_bytes:uploaded.size,status:uploaded.status};
          i.academyMediaAsset=mediaAsset;
          const fileInput=$('#gbAcFile');if(fileInput)fileInput.value='';
          resourceUrl='';
        }else if(resourceUrl.trim()){
          mediaAsset=null;
        }
        if(mediaAsset?.id)body.mediaAssetId=mediaAsset.id;
        else if(!resourceUrl)throw new Error('Upload a document or enter an external HTTPS link.');
      }else{
        title=String($('#gbAcTitle')?.value||'').trim();
        description=String($('#gbAcDescription')?.value||'').trim();
        lessonContent=$('#gbAcContent')?.value||'';
        mediaUrl=$('#gbAcMedia')?.value||'';
        resourceUrl=$('#gbAcResource')?.value||'';
        linkedQuizId=$('#gbAcQuiz')?.value||'';
        if(!title)throw new Error('Enter a resource title.');
      }
      Object.assign(body,{moduleId:$('#gbAcModule')?.value||i.module_id||i.moduleId||'',title,description,lessonType,content:lessonContent,mediaUrl,resourceUrl,durationMinutes,sortOrder:Number(i.sort_order)||1,linkedQuizId,livePlatform:livePlatform||description,uploadRequestId:i.academyUploadRequestId||'',status:i.status||'published'});
    }
    if(m.type==='assignment'){action='admin-academy-assignment-save';const due=$('#gbAcDue')?.value||'';Object.assign(body,{courseId:academySelectedCourse()?.id||'',moduleId:$('#gbAcModule')?.value||'',title:$('#gbAcTitle')?.value||'',instructions:$('#gbAcInstructions')?.value||'',dueAt:due?cbtWatIso(due):'',maxScore:$('#gbAcMaxScore')?.value||100,status:$('#gbAcStatus')?.value||'published'});}
    if(m.type==='enrolment'){action='admin-academy-enrolment-save';Object.assign(body,{courseId:academySelectedCourse()?.id||'',studentIds:$$('[data-academy-student]:checked').map(x=>x.dataset.academyStudent),groupIds:$$('[data-academy-group]:checked').map(x=>x.dataset.academyGroup),status:'active'});}
    if(m.type==='grade'){action='admin-academy-submission-grade';Object.assign(body,{submissionId:m.id,score:$('#gbAcScore')?.value,feedback:$('#gbAcFeedback')?.value||''});}
    result=await api(action,{method:'POST',body});
    if(m.type==='lesson'&&i.academyUploadRequestId)i.academyUploadRequestId='';
    if(m.type==='programme'&&result?.programme){state.academySelectedProgrammeId=result.programme.id;state.academySelectedCourseId='';state.academyAdminView='programme';}
    if(m.type==='course'&&result?.course){state.academySelectedProgrammeId=result.course.portal_programme_id;state.academySelectedCourseId=result.course.id;state.academyAdminView='subject';}
    state.academyModal=null;await loadAcademyAdminData(true);
    toast(m.type==='grade'?'Assignment mark released.':m.type==='programme-enrolment'?'Programme enrolment/payment record created.':m.type==='programme-resources'?'Topic resources saved.':'Academy changes saved.');
  }catch(error){toast(error.message||'The Academy change could not be saved.');}
  finally{state.academySaving=false;if(saveButton?.isConnected){saveButton.disabled=false;saveButton.textContent=saveButtonLabel;}}
}
async function academyDeleteItem(type,id){
  const labels={programme:'programme and its resource assignments and inactive access plan',course:'course and all its modules, lessons, enrolments, progress records and submissions',module:'module and its lessons',lesson:'lesson and its completion records',assignment:'assignment and its submissions'};
  if(!await appConfirm(`Delete this ${type}?`,`This permanently removes the ${labels[type]||type}. This cannot be undone.`,`Delete ${type}`))return;
  const action=`admin-academy-${type}-delete`;
  try{await api(action,{method:'POST',body:{id}});if(type==='course'&&String(state.academySelectedCourseId)===String(id)){state.academySelectedCourseId='';state.academyAdminView='programme';}if(type==='programme'){state.academySelectedProgrammeId='';state.academySelectedCourseId='';state.academyAdminView='programmes';}await loadAcademyAdminData(true);toast(`${type[0].toUpperCase()+type.slice(1)} deleted.`);}catch(error){toast(error.message||'Delete failed.');}
}
async function academyRevokeStudent(studentId){if(!await appConfirm('Revoke this course enrolment?','The student will no longer be able to open course lessons or assignments.','Revoke access'))return;try{await api('admin-academy-enrolment-save',{method:'POST',body:{courseId:academySelectedCourse()?.id||'',studentIds:[studentId],status:'revoked'}});await loadAcademyAdminData(true);toast('Course access revoked.');}catch(error){toast(error.message||'Access could not be revoked.');}}


// ------------------------- Student accounts and dashboard (v53) -------------------------
function openStudentAccount(){
  portalMenuClose();
  state.studentProgrammePreview=false;
  window.__gb63EntryMode='student';
  state.portalBrowseMode=false;
  state.studentPortalNotice='';
  state.studentPortalPage='loading';render();
  if(studentAuth.token)loadStudentAccountDashboard();
  else{state.studentPortalPage='login';render();}
}
function renderStudentAccountPage(){
  if(state.studentPortalPage==='loading'){
    app.innerHTML='<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';return;
  }
  if(state.studentPortalPage==='dashboard'&&state.studentAccountData){app.innerHTML=studentAccountDashboard();renderMath(app);return;}
  if(state.studentPortalPage==='course'&&state.studentAcademyData){app.innerHTML=studentCourseWorkspace();renderMath(app);return;}
  if(state.studentPortalPage==='denied'){app.innerHTML=studentAccountAccessDenied();return;}
  app.innerHTML=studentAccountLogin();gb59PrepareGoogleSignIn();
}
function studentAccountAccessDenied(){return portalShell(`<section class="gb-account-page"><div class="gb-account-login-card"><div class="gb-account-emblem"><img src="assets/icon.png" alt="Gifted Brainz"></div><span class="gb-portal-kicker">ASSESSMENT ACCESS</span><h1>Access not assigned.</h1><p>${esc(state.studentPortalError||'This examination is not currently assigned to your student account. Contact your administrator if you believe this is an error.')}</p><div class="gb-account-access-actions"><button class="gb-btn gb-btn-navy" onclick="openStudentAccount()">My dashboard</button><button class="gb-btn gb-btn-outline" onclick="studentAccountLogout()">Sign out</button></div></div></section>`);}
function studentAccountLogin(){return gb59LoginMarkup();}

async function loadStudentAccountDashboard(){
  try{
    const data=await api('student-dashboard');
    state.studentAccountData=data;state.studentAccount=data.student;
    // These four requests are part of the initial dashboard hydration, not
    // separate user actions. Keep one continuous entry loader while they
    // finish, rather than flashing a new indicator for each background read.
    try{const catalogue=await api('portal-public',{feedback:'none'});state.portalConfig=portalNormalizeConfig(catalogue.config||PORTAL_DEFAULT_CONFIG);state.portalQuizzes=catalogue.quizzes||[];state.portalLoaded=true;state.portalLoadError='';}catch(catalogueError){state.portalConfig=portalClone(PORTAL_DEFAULT_CONFIG);state.portalQuizzes=[];state.portalLoadError=catalogueError.message||'The public catalogue is temporarily unavailable.';}
    try{const academyCatalogue=await api('academy-public',{feedback:'none'});state.academyProgrammes=academyCatalogue.programmes||[];state.academyProgrammesLoaded=true;state.academyProgrammesError='';state.academyPublicCourses=academyCatalogue.courses||[];}catch(academyError){state.academyProgrammes=state.academyProgrammes||[];state.academyProgrammesLoaded=false;state.academyProgrammesError=academyError.message||'The Academy catalogue could not be loaded.';state.academyPublicCourses=[];}
    try{state.studentAcademyData=await api('student-academy',{feedback:'none'});state.studentAcademyError='';}catch(academyError){state.studentAcademyData={courses:[],programmes:[],programmeSubscriptions:[]};state.studentAcademyError=academyError.message||'Academy information is temporarily unavailable.';}
    try{state.studentEngagementData=await api('student-engagement',{feedback:'none'});}catch(engagementError){state.studentEngagementData={announcements:[],certificates:[],subscriptions:[],threads:[]};}
    const params=new URLSearchParams(location.search);
    let pendingProgrammeId=String(state.studentPendingProgrammeId||params.get('programme')||'').trim();
    const pendingProgrammeCode=String(state.studentPendingProgrammeCode||params.get('p')||'').trim();
    if(!pendingProgrammeId&&pendingProgrammeCode){
      const match=academyProgrammeByShortCode(pendingProgrammeCode);
      pendingProgrammeId=String(match?.id||'');
    }
    if(pendingProgrammeId){
      state.studentPendingProgrammeId='';
      state.studentPendingProgrammeCode='';
      state.studentProgrammePreview=false;
      state.portalBrowseMode=false;
      state.academyPreviewMode=false;
      state.studentProgrammeId=pendingProgrammeId;
      if(typeof window.studentAccountOpenProgramme==='function'){
        await window.studentAccountOpenProgramme(pendingProgrammeId);
      }else{
        state.studentPortalPage='programme';
        render();
      }
    }else{
      state.studentProgrammePreview=false;
      state.studentPortalPage='dashboard';render();
      if(state.studentEnrolAfterLogin){const pending=state.studentEnrolAfterLogin;state.studentEnrolAfterLogin='';setTimeout(()=>portalCourseStartEnrol(pending),0);}
    }
  }catch(error){
    studentAuth.token='';storage.remove('gb_student_token');state.studentAccount=null;state.studentAccountData=null;state.studentAcademyData=null;state.studentPortalError=error.message||'Please sign in again.';state.studentPortalPage='login';render();
  }
}
async function studentAccountLogout(){
  state.studentProgrammePreview=false;
  window.__gb63EntryMode='public';
  try{window.google?.accounts?.id?.disableAutoSelect?.();}catch{}
  try{await api('student-logout',{method:'POST',body:{}});}catch{}
  studentAuth.token='';storage.remove('gb_student_token');state.studentAccount=null;state.studentAccountData=null;state.studentAcademyData=null;state.studentEngagementData=null;state.studentCourseId='';state.studentLessonId='';state.studentPortalError='';state.studentPortalPage='';state.portalBrowseMode=false;state.portalPage='home';history.replaceState({},'',location.pathname);render();
}
function studentDashboardDiscoveryBlocks(){return gb59StudentDashboardDiscoveryBlocks();}
function studentAccountDashboard(){
  const data=state.studentAccountData||{},student=data.student||{},assessments=data.assessments||[],results=data.recentResults||[],groups=data.groups||[],courses=state.studentAcademyData?.courses||[];
  const available=assessments.filter(q=>q.status==='published');
  const courseCards=courses.length?`<div class="gb-student-course-grid">${courses.map(c=>`<article class="gb-student-course-card"><div class="gb-student-course-cover">${c.cover_image_url?`<img src="${escAttr(c.cover_image_url)}" alt="">`:''}<span class="gb-subject-emoji gb-subject-emoji-large">${esc(c.icon_emoji||'📘')}</span></div><div class="gb-student-course-copy"><span class="gb-portal-kicker">ACADEMY SUBJECT</span><h3>${esc(c.title)}</h3><p>${esc(c.description||'Continue your guided learning programme.')}</p><div class="gb-student-course-progress"><span style="width:${Math.max(0,Math.min(100,Number(c.progressPercent)||0))}%"></span></div><small>${Number(c.progressPercent)||0}% complete · ${Number(c.completedLessons)||0}/${Number(c.totalLessons)||0} lessons</small><button class="gb-btn gb-btn-navy" onclick="studentAccountOpenCourse('${escAttr(c.id)}')">Open subject </button></div></article>`).join('')}</div>`:`<div class="gb-portal-empty gb-account-academy-empty"><span>🎓</span><strong>You do not have an active Academy programme yet</strong><p>Explore public programmes or review private programme prices and subscription terms. Private programme subjects unlock after payment is verified.</p><button class="gb-btn gb-btn-outline" onclick="state.studentPortalPage='';portalGo('academy')">Explore Academy </button></div>`;
  return portalShell(`<section class="gb-student-dashboard">${state.studentPortalError?`<div class="gb-account-error" role="alert">${esc(state.studentPortalError)}</div>`:''}<div class="gb-student-welcome"><div><span class="gb-portal-kicker">STUDENT DASHBOARD</span><h1>Welcome, ${esc((student.fullName||'Student').split(/\s+/)[0])}.</h1><p>Your learning and assessment workspace is ready.</p></div><button class="gb-btn gb-btn-outline" onclick="studentAccountLogout()">Sign out</button></div><div class="gb-student-profile-strip"><div><small>STUDENT CODE</small><strong>${esc(student.studentCode||'—')}</strong></div><div><small>EMAIL ADDRESS</small><strong>${esc(student.email||'—')}</strong></div><div><small>GROUPS</small><strong>${groups.length?groups.map(g=>esc(g.name)).join(', '):'No group assigned'}</strong></div></div><div class="gb-student-summary-grid"><article><span>ASSIGNED ASSESSMENTS</span><strong>${available.length}</strong><small>Published tests available to you</small></article><article><span>COMPLETED ASSESSMENTS</span><strong>${results.length}</strong><small>Submitted test attempts</small></article><article><span>ACADEMY SUBJECTS</span><strong>${courses.length}</strong><small>Subjects available through your programmes</small></article></div>${studentDashboardDiscoveryBlocks()}<div class="gb-student-section-head"><div><span class="gb-portal-kicker">YOUR LEARNING</span><h2>My Academy subjects</h2><p>Open subjects, follow topics and access your learning resources.</p></div><button class="gb-text-link" onclick="state.studentPortalPage='';portalGo('academy')">Browse Academy </button></div>${courseCards}<div class="gb-student-section-head"><div><span class="gb-portal-kicker">YOUR EXAMINATIONS</span><h2>Available CBT assessments</h2><p>Public CBTs and programme assessments available to your account.</p></div><button class="gb-text-link" onclick="state.studentPortalPage='';portalGo('assessments')">Browse catalogue </button></div>${available.length?`<div class="gb-student-assessment-grid">${available.map(q=>{const access=q.access||{};const phase=access.ends_at&&Date.parse(access.ends_at)<=Date.now()?'Closed':access.starts_at&&Date.parse(access.starts_at)>Date.now()?'Scheduled':'Available';return `<article class="gb-student-assessment-card"><div class="gb-student-assessment-top"><span class="gb-student-assessment-icon">📋</span><span class="gb-student-status ${phase==='Available'?'active':phase==='Closed'?'closed':'scheduled'}">${phase}</span></div><h3>${esc(q.title)}</h3><p>${esc(q.description||'Online examination')}</p><div class="gb-student-assessment-meta"><span>⏰ ${Number(q.duration)||0} minutes</span><span>Pass mark ${Number(q.pass_mark)||0}%</span></div><button class="gb-btn gb-btn-navy" ${phase!=='Available'?'disabled':''} onclick="studentAccountOpenAssessment('${escAttr(q.slug)}')">${phase==='Available'?'Open assessment':'Not available yet'} <b></b></button></article>`;}).join('')}</div>`:`<div class="gb-portal-empty"><span>📋</span><strong>No assessments are currently available</strong><p>Published public CBTs and programme-linked assessments appear here when you are eligible to access them.</p></div>`}<div class="gb-student-section-head gb-student-results-head"><div><span class="gb-portal-kicker">YOUR PERFORMANCE</span><h2>Recent results</h2><p>Your submitted assessments and recorded scores.</p></div></div>${results.length?`<div class="gb-student-results-list">${results.slice(0,12).map(r=>`<article><div><strong>${esc(r.quizTitle)}</strong><small>${esc(formatDateTime(r.submitted_at))}</small></div><span class="gb-student-result-score">${Math.round(Number(r.percent)||0)}%</span><span class="gb-student-result-tag ${(Number(r.percent)||0)>=Number(r.pass_mark||0)?'pass':'retry'}">${(Number(r.percent)||0)>=Number(r.pass_mark||0)?'Passed':'Needs improvement'}</span></article>`).join('')}</div>`:`<div class="gb-student-empty-results">No submitted assessment results yet.</div>`}${studentEngagementDashboard()}</section>`);
}




function studentAccountOpenAssessment(slug){gb59RecordRecentAssessment(slug);location.assign(`${location.pathname}?quiz=${encodeURIComponent(slug)}`);}

// ------------------------- Administrator: students, groups and assessment access -------------------------
async function loadStudentAdminData(silent=false){
  if(state.studentAdminRequestInFlight)return;
  state.studentAdminRequestInFlight=true;
  state.studentAdminLoading=!silent;
  if(!silent)render();
  try{const r=await api('admin-students',{feedback:'none'});state.studentAdminError='';state.students=r.students||[];state.studentGroups=r.groups||[];state.studentMemberships=r.memberships||[];state.studentAccessRules=r.rules||[];state.studentAssignments=r.assignments||[];state.studentAdminQuizzes=r.quizzes||[];state.studentAcademySubjectCourses=r.academyCourses||[];state.studentAcademySubjectProgrammes=r.academyProgrammes||[];state.studentAcademySubjectRestrictions=r.academySubjectRestrictions||[];state.studentAcademySubjectAllowlist=r.academySubjectAllowlist||[];state.studentAdminLoaded=true;}
  catch(e){state.studentAdminError=e.message||'Student management data could not be loaded.';}
  finally{state.studentAdminRequestInFlight=false;state.studentAdminLoading=false;render();}
}
function studentGroupNames(studentId){const ids=(state.studentMemberships||[]).filter(m=>String(m.student_id)===String(studentId)).map(m=>String(m.group_id));return (state.studentGroups||[]).filter(g=>ids.includes(String(g.id))).map(g=>g.name);}
function studentRuleQuiz(rule){return (state.quizzes||[]).find(q=>String(q.id)===String(rule.quiz_id))||(state.studentAdminQuizzes||[]).find(q=>String(q.id)===String(rule.quiz_id));}
function studentsPage(){
  const students=state.students||[],groups=state.studentGroups||[],rules=state.studentAccessRules||[],assignments=state.studentAssignments||[];
  const active=students.filter(x=>x.status==='active').length;
  return shell(`<div class="section-head"><div><h1 class="page-title">Students & Access</h1><div class="page-sub">Create student accounts, organise learning groups and decide exactly who can sit each assessment.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="loadStudentAdminData()">🔄 Refresh</button><button class="btn btn-primary" onclick="openStudentAdminModal('student')">➕ Add student</button></div></div>${state.studentAdminError?`<div class="system-warning"><strong>${esc(state.studentAdminError)}</strong><button class="mini" onclick="loadStudentAdminData()">Retry</button></div>`:''}<div class="grid stats gb-student-admin-stats"><div class="stat"><div class="label">STUDENT ACCOUNTS</div><div class="value">${students.length}</div><div class="delta">${active} active accounts</div></div><div class="stat"><div class="label">LEARNING GROUPS</div><div class="value">${groups.length}</div><div class="delta">Organise students into cohorts</div></div><div class="stat"><div class="label">CONTROLLED ASSESSMENTS</div><div class="value">${rules.length}</div><div class="delta">Custom access rules configured</div></div><div class="stat"><div class="label">ASSIGNMENT LINKS</div><div class="value">${assignments.length}</div><div class="delta">Student and group allocations</div></div></div><div class="gb-student-admin-tabs"><button class="${state.studentAdminTab==='students'?'active':''}" onclick="setStudentAdminTab('students')">👥 Students</button><button class="${state.studentAdminTab==='groups'?'active':''}" onclick="setStudentAdminTab('groups')">🗂️ Learning groups</button><button class="${state.studentAdminTab==='access'?'active':''}" onclick="setStudentAdminTab('access')">🔐 Assessment access</button></div>${state.studentAdminLoading?`<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>`:state.studentAdminTab==='students'?studentAdminStudentsTable():state.studentAdminTab==='groups'?studentAdminGroupsTable():studentAdminAccessTable()}${state.studentAdminModal?studentAdminModalHtml():''}`);
}
function setStudentAdminTab(tab){state.studentAdminTab=tab;render();}
function studentAdminStudentsTable(){const rows=state.students||[];return `<section class="card gb-student-admin-panel"><div class="section-head"><div><h2>Student accounts</h2><div class="sub">Only administrators can create accounts and reset passwords.</div></div><span class="tag green">${rows.length} registered</span></div><div class="gb-student-table-wrap"><table class="gb-student-table"><thead><tr><th>Student</th><th>Student code</th><th>Group / cohort</th><th>Status</th><th>Last sign-in</th><th>Actions</th></tr></thead><tbody>${rows.length?rows.map(st=>`<tr><td><strong>${esc(st.full_name)}</strong><small>${esc(st.email)}${st.phone?' · '+esc(st.phone):''}</small></td><td><span class="gb-student-code">${esc(st.student_code)}</span></td><td>${studentGroupNames(st.id).map(g=>`<span class="gb-group-chip">${esc(g)}</span>`).join(' ')||'—'}</td><td><span class="tag ${st.status==='active'?'green':'red'}">${st.status}</span></td><td>${st.last_login_at?esc(formatDateTime(st.last_login_at)):'Never'}</td><td><div class="gb-table-actions"><button class="mini" onclick="openStudentAdminModal('student','${escAttr(st.id)}')">Edit</button><button class="mini" onclick="openStudentAdminModal('academy-subjects','${escAttr(st.id)}')">Academy subjects</button><button class="mini" onclick="openStudentAdminModal('password','${escAttr(st.id)}')">Reset password</button></div></td></tr>`).join(''):`<tr><td colspan="6"><div class="empty">No student accounts yet. Select “Add student” to create the first account.</div></td></tr>`}</tbody></table></div></section>`;}
function studentAdminGroupsTable(){const groups=state.studentGroups||[];return `<section class="card gb-student-admin-panel"><div class="section-head"><div><h2>Learning groups and cohorts</h2><div class="sub">Use groups to assign the same examination to a class or programme cohort.</div></div><button class="btn btn-primary" onclick="openStudentAdminModal('group')">➕ Create group</button></div><div class="gb-student-group-grid">${groups.length?groups.map(g=>{const count=(state.studentMemberships||[]).filter(m=>String(m.group_id)===String(g.id)).length;return `<article class="gb-student-group-card"><div class="gb-student-group-icon">🗂️</div><div><h3>${esc(g.name)}</h3><p>${esc(g.description||'No description provided.')}</p><small>${count} student${count===1?'':'s'} · ${g.status}</small></div><div class="gb-student-group-actions"><button class="mini" onclick="openStudentAdminModal('group','${escAttr(g.id)}')">Edit</button><button class="mini danger" onclick="deleteStudentGroup('${escAttr(g.id)}')">Delete</button></div></article>`;}).join(''):`<div class="empty">No learning groups created yet. Create groups such as UTME 2027, English Proficiency Candidates or Premium Academic Students.</div>`}</div></section>`;}
function studentAdminAccessTable(){const rules=state.studentAccessRules||[];return `<section class="card gb-student-admin-panel"><div class="section-head"><div><h2>Assessment access rules</h2><div class="sub">Set each CBT to public, registered-students-only or selected-students-only.</div></div><button class="btn btn-primary" onclick="openStudentAdminModal('access')">➕ Configure assessment</button></div><div class="gb-student-access-list">${rules.length?rules.map(rule=>{const q=studentRuleQuiz(rule),links=(state.studentAssignments||[]).filter(a=>String(a.quiz_id)===String(rule.quiz_id));const groupCount=links.filter(a=>a.group_id).length,studentCount=links.filter(a=>a.student_id).length;const mode=rule.access_mode==='assigned_only'?'Assigned students/groups':rule.access_mode==='login_required'?'Student account required':'Public access';return `<article class="gb-student-access-row"><span class="gb-student-access-icon">🔐</span><div class="gb-student-access-copy"><strong>${esc(q?.title||'Assessment')}</strong><small>${mode} · ${groupCount} group(s) · ${studentCount} individual(s)</small><small>${rule.starts_at?'Opens '+esc(formatDateTime(rule.starts_at)):'No opening date'}${rule.ends_at?' · Closes '+esc(formatDateTime(rule.ends_at)):''}${rule.max_attempts?' · '+rule.max_attempts+' account attempt(s)':''}</small></div><button class="mini" onclick="openStudentAdminModal('access','${escAttr(rule.quiz_id)}')">Edit</button><button class="mini danger" onclick="deleteAssessmentAccess('${escAttr(rule.quiz_id)}')">Remove rule</button></article>`;}).join(''):`<div class="empty">No custom access rules have been configured. Assessments remain public unless you create a rule here.</div>`}</div><div class="gb-student-access-note">Private CBT activation codes and CBT-level attempt settings remain in force. These account rules add a separate student-level permission layer.</div></section>`;}
function openStudentAdminModal(type,id=''){
  let item=null;if(type==='student')item=id?state.students.find(x=>String(x.id)===String(id)):null;
  if(type==='group')item=id?state.studentGroups.find(x=>String(x.id)===String(id)):null;
  if(type==='access')item=id?state.studentAccessRules.find(x=>String(x.quiz_id)===String(id)):null;
  if(type==='access'&&!id)item={access_mode:'assigned_only',starts_at:'',ends_at:'',max_attempts:''};
  state.studentAdminModal={type,id,item:item?JSON.parse(JSON.stringify(item)):null};render();
}
function studentDateInput(value){if(!value)return '';const d=new Date(value);if(Number.isNaN(d.getTime()))return '';const local=new Date(d.getTime()-d.getTimezoneOffset()*60000);return local.toISOString().slice(0,16);}
function studentAdminModalHtml(){
  const m=state.studentAdminModal||{},item=m.item||{};
  if(m.type==='password')return `<div class="modal-backdrop gb-student-modal-backdrop" onclick="if(event.target===this)closeStudentAdminModal()"><div class="modal gb-student-modal"><div class="modal-head"><div><h2>Reset student password</h2><div class="sub">${esc(state.students.find(x=>String(x.id)===String(m.id))?.full_name||'Student account')}</div></div><button class="close" onclick="closeStudentAdminModal()">❌</button></div><div class="gb-student-modal-body"><div class="field"><label>New password (minimum 10 characters)</label><input id="gbStudentNewPassword" type="password" autocomplete="new-password"></div><p class="gb-student-hint">All existing student sessions will be signed out after the password is changed.</p></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeStudentAdminModal()">Cancel</button><button class="btn btn-primary" onclick="saveStudentPassword('${escAttr(m.id)}')">Update password</button></div></div></div>`;
  if(m.type==='student'){
    const selected=new Set(m.id?(state.studentMemberships||[]).filter(x=>String(x.student_id)===String(m.id)).map(x=>String(x.group_id)):[]);
    return `<div class="modal-backdrop gb-student-modal-backdrop" onclick="if(event.target===this)closeStudentAdminModal()"><div class="modal gb-student-modal"><div class="modal-head"><div><h2>${m.id?'Edit student account':'Create student account'}</h2><div class="sub">Account sign-in details are private and managed by the administrator.</div></div><button class="close" onclick="closeStudentAdminModal()">❌</button></div><div class="gb-student-modal-body"><div class="gb-student-form-grid"><div class="field"><label>Full name</label><input id="gbStudentFullName" value="${escAttr(item.full_name||'')}" maxlength="160" placeholder="Student's full name"></div><div class="field"><label>Email address</label><input id="gbStudentEmailInput" type="email" value="${escAttr(item.email||'')}" maxlength="254" placeholder="student@example.com"></div><div class="field"><label>Phone number (optional)</label><input id="gbStudentPhone" value="${escAttr(item.phone||'')}" maxlength="50"></div><div class="field"><label>Account status</label><select id="gbStudentStatus"><option value="active" ${item.status!=='inactive'?'selected':''}>Active</option><option value="inactive" ${item.status==='inactive'?'selected':''}>Inactive</option></select></div>${m.id?'':`<div class="field gb-student-full"><label>Initial password (minimum 10 characters)</label><input id="gbStudentInitialPassword" type="password" autocomplete="new-password" placeholder="Create a temporary password"><small>Share the account details privately with the student.</small></div>`}</div><div class="gb-student-modal-subhead"><strong>Assign to learning groups</strong><small>A student can belong to more than one group.</small></div><div class="gb-student-check-grid">${(state.studentGroups||[]).filter(g=>g.status==='active').map(g=>`<label><input type="checkbox" data-student-group="${escAttr(g.id)}" ${selected.has(String(g.id))?'checked':''}><span>${esc(g.name)}</span></label>`).join('')||'<small>No active groups created yet.</small>'}</div></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeStudentAdminModal()">Cancel</button><button class="btn btn-primary" onclick="saveStudentFromForm()">${m.id?'Save changes':'Create account'}</button></div></div></div>`;
  }
  if(m.type==='group')return `<div class="modal-backdrop gb-student-modal-backdrop" onclick="if(event.target===this)closeStudentAdminModal()"><div class="modal gb-student-modal"><div class="modal-head"><div><h2>${m.id?'Edit learning group':'Create learning group'}</h2><div class="sub">Groups make it easier to assign the same examination to a whole cohort.</div></div><button class="close" onclick="closeStudentAdminModal()">❌</button></div><div class="gb-student-modal-body"><div class="field"><label>Group name</label><input id="gbGroupName" value="${escAttr(item.name||'')}" maxlength="100" placeholder="e.g. UTME 2027 Candidates"></div><div class="field"><label>Description (optional)</label><textarea id="gbGroupDescription" rows="3" maxlength="500">${esc(item.description||'')}</textarea></div><div class="field"><label>Status</label><select id="gbGroupStatus"><option value="active" ${item.status!=='inactive'?'selected':''}>Active</option><option value="inactive" ${item.status==='inactive'?'selected':''}>Inactive</option></select></div></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeStudentAdminModal()">Cancel</button><button class="btn btn-primary" onclick="saveStudentGroupFromForm()">Save group</button></div></div></div>`;
  if(m.type==='academy-subjects'){
    const student=(state.students||[]).find(st=>String(st.id)===String(m.id))||{};
    const restriction=(state.studentAcademySubjectRestrictions||[]).find(row=>String(row.student_id)===String(m.id));
    const restricted=Boolean(restriction?.restricted);
    const selected=new Set((state.studentAcademySubjectAllowlist||[]).filter(row=>String(row.student_id)===String(m.id)).map(row=>String(row.course_id)));
    const programmes=state.studentAcademySubjectProgrammes||[],courses=state.studentAcademySubjectCourses||[];
    const groups=programmes.map(programme=>({name:programme.name,items:courses.filter(course=>String(course.portal_programme_id)===String(programme.id))})).filter(group=>group.items.length);
    const ungrouped=courses.filter(course=>!course.portal_programme_id);
    if(ungrouped.length)groups.push({name:'Other Academy subjects',items:ungrouped});
    const choices=groups.map(group=>'<section class="gb-academy-subject-access-group"><h3>'+esc(group.name)+'</h3><div class="gb-student-check-grid">'+group.items.map(course=>'<label><input type="checkbox" data-academy-subject="'+escAttr(course.id)+'" '+(selected.has(String(course.id))?'checked':'')+'><span><b>'+esc(course.icon_emoji||'📘')+' '+esc(course.title)+'</b></span></label>').join('')+'</div></section>').join('');
    return '<div class="modal-backdrop gb-student-modal-backdrop" onclick="if(event.target===this)closeStudentAdminModal()"><div class="modal gb-student-modal gb-student-academy-access-modal"><div class="modal-head"><div><h2>Limit Academy subjects</h2><div class="sub">'+esc(student.full_name||'Student')+' · '+esc(student.student_code||'')+'</div></div><button class="close" onclick="closeStudentAdminModal()">❌</button></div><div class="gb-student-modal-body"><div class="gb-academy-access-toggle"><label><input id="gbStudentAcademyRestricted" type="checkbox" '+(restricted?'checked':'')+' onchange="toggleStudentAcademySubjectChoices()"> <span><strong>Restrict this student to selected subjects</strong><small>When enabled, only the checked subjects will appear in this student’s Academy.</small></span></label></div><fieldset id="gbStudentAcademySubjectChoices" class="gb-academy-subject-choices" '+(restricted?'':'disabled')+'><legend>Allowed Academy subjects</legend>'+(choices||'<div class="empty">No published Academy subjects are available. Publish a subject first.</div>')+'</fieldset><p class="gb-student-hint">This controls Academy subject access only. CBT examination access remains managed separately. Programme subscriptions remain recorded, but cannot unlock subjects outside this selected list.</p></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeStudentAdminModal()">Cancel</button><button class="btn btn-primary" onclick="saveStudentAcademySubjectAccess(&quot;'+escAttr(m.id)+'&quot;)">Save subject access</button></div></div></div>';
  }
  if(m.type==='access'){
    const currentAssignments=(state.studentAssignments||[]).filter(a=>String(a.quiz_id)===String(m.id));
    const selectedGroups=new Set(currentAssignments.filter(a=>a.group_id).map(a=>String(a.group_id))),selectedStudents=new Set(currentAssignments.filter(a=>a.student_id).map(a=>String(a.student_id)));
    const quizOptions=(state.quizzes||[]).map(q=>`<option value="${escAttr(q.id)}" ${String(q.id)===String(m.id)?'selected':''}>${esc(q.title)} (${q.status})</option>`).join('');
    return `<div class="modal-backdrop gb-student-modal-backdrop" onclick="if(event.target===this)closeStudentAdminModal()"><div class="modal gb-student-modal gb-student-access-modal"><div class="modal-head"><div><h2>Configure assessment access</h2><div class="sub">Control who can open this CBT, when it is available and how many account attempts are allowed.</div></div><button class="close" onclick="closeStudentAdminModal()">❌</button></div><div class="gb-student-modal-body"><div class="gb-student-form-grid"><div class="field gb-student-full"><label>CBT assessment</label><select id="gbAccessQuiz" ${m.id?'disabled':''}><option value="">Select a published or draft CBT</option>${quizOptions}</select></div><div class="field gb-student-full"><label>Who can access this assessment?</label><select id="gbAccessMode" onchange="toggleStudentAssignmentTargets()"><option value="public" ${(item.access_mode||'assigned_only')==='public'?'selected':''}>Public — no student account required</option><option value="login_required" ${item.access_mode==='login_required'?'selected':''}>Registered students — account sign-in required</option><option value="assigned_only" ${item.access_mode==='assigned_only'?'selected':''}>Selected students and groups only</option><option value="paid" ${item.access_mode==='paid'?'selected':''}>Paid plan required — active subscription</option></select></div><div class="field"><label>Opens at (optional)</label><input id="gbAccessStarts" type="datetime-local" value="${studentDateInput(item.starts_at)}"></div><div class="field"><label>Closes at (optional)</label><input id="gbAccessEnds" type="datetime-local" value="${studentDateInput(item.ends_at)}"></div><div class="field"><label>Maximum attempts per student account</label><input id="gbAccessMaxAttempts" type="number" min="1" max="100" value="${escAttr(item.max_attempts??'')}" placeholder="Leave blank for no account cap"></div><div class="field"><label>Access scope</label><small>Existing CBT-level attempt limits also apply.</small></div></div><div id="gbStudentAssignmentTargets" class="gb-student-assignment-targets" ${item.access_mode==='assigned_only'?'':'hidden'}><div class="gb-student-modal-subhead"><strong>Assign groups / cohorts</strong><small>Select one or more groups.</small></div><div class="gb-student-check-grid">${(state.studentGroups||[]).filter(g=>g.status==='active').map(g=>`<label><input type="checkbox" data-access-group="${escAttr(g.id)}" ${selectedGroups.has(String(g.id))?'checked':''}><span>${esc(g.name)}</span></label>`).join('')||'<small>No active groups available.</small>'}</div><div class="gb-student-modal-subhead"><strong>Assign individual students</strong><small>Students in selected groups do not need to be selected again.</small></div><div class="gb-student-check-grid gb-student-check-grid-tall">${(state.students||[]).filter(st=>st.status==='active').map(st=>`<label><input type="checkbox" data-access-student="${escAttr(st.id)}" ${selectedStudents.has(String(st.id))?'checked':''}><span>${esc(st.full_name)} <small>${esc(st.email)}</small></span></label>`).join('')||'<small>No active students available.</small>'}</div></div><p class="gb-student-hint">Paid access is granted only when an active student subscription includes this assessment in its plan. Changing the rule replaces existing assignment links.</p></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeStudentAdminModal()">Cancel</button><button class="btn btn-primary" onclick="saveAssessmentAccessFromForm()">Save access rule</button></div></div></div>`;
  }
  return '';
}
function closeStudentAdminModal(){state.studentAdminModal=null;render();}
function toggleStudentAcademySubjectChoices(){
  const toggle=$('#gbStudentAcademyRestricted'),choices=$('#gbStudentAcademySubjectChoices');
  if(choices)choices.disabled=!toggle?.checked;
}
async function saveStudentAcademySubjectAccess(studentId){
  const restricted=Boolean($('#gbStudentAcademyRestricted')?.checked);
  const courseIds=$$('[data-academy-subject]:checked').map(input=>input.dataset.academySubject);
  if(restricted&&!courseIds.length)return toast('Select at least one subject, or switch off the restriction to restore normal Academy access.');
  try{
    await api('admin-student-academy-access-save',{method:'POST',body:{studentId,restricted,courseIds}});
    state.studentAdminModal=null;
    await loadStudentAdminData(true);
    toast(restricted?'Academy access limited to the selected subjects.':'Normal Academy access restored.');
  }catch(error){toast(error.message||'Academy subject access could not be saved.');}
}
async function saveStudentFromForm(){
  const m=state.studentAdminModal||{},fullName=$('#gbStudentFullName')?.value?.trim()||'',email=$('#gbStudentEmailInput')?.value?.trim()||'',password=$('#gbStudentInitialPassword')?.value||'',phone=$('#gbStudentPhone')?.value?.trim()||'',status=$('#gbStudentStatus')?.value||'active';
  const groupIds=$$('[data-student-group]:checked').map(x=>x.dataset.studentGroup);
  try{await api('admin-student-save',{method:'POST',body:{id:m.id||'',fullName,email,password,phone,status,groupIds}});state.studentAdminModal=null;await loadStudentAdminData(true);toast(m.id?'Student account updated':'Student account created');}
  catch(e){toast(e.message);}
}
async function saveStudentPassword(id){const password=$('#gbStudentNewPassword')?.value||'';try{await api('admin-student-password',{method:'POST',body:{id,password}});state.studentAdminModal=null;await loadStudentAdminData(true);toast('Password updated and existing sessions revoked.');}catch(e){toast(e.message);}}
async function saveStudentGroupFromForm(){const m=state.studentAdminModal||{};try{await api('admin-group-save',{method:'POST',body:{id:m.id||'',name:$('#gbGroupName')?.value||'',description:$('#gbGroupDescription')?.value||'',status:$('#gbGroupStatus')?.value||'active'}});state.studentAdminModal=null;await loadStudentAdminData(true);toast('Learning group saved');}catch(e){toast(e.message);}}
async function deleteStudentGroup(id){if(!await appConfirm('Delete this learning group?','The group memberships and assessments assigned through this group will be removed. Student accounts will remain.','Delete group'))return;try{await api('admin-group-delete',{method:'POST',body:{id}});await loadStudentAdminData(true);toast('Group deleted');}catch(e){toast(e.message);}}
function toggleStudentAssignmentTargets(){const mode=$('#gbAccessMode')?.value,wrap=$('#gbStudentAssignmentTargets');if(wrap)wrap.hidden=mode!=='assigned_only';}
async function saveAssessmentAccessFromForm(){
  const quizId=state.studentAdminModal?.id||$('#gbAccessQuiz')?.value||'',accessMode=$('#gbAccessMode')?.value||'public';
  const groupIds=$$('[data-access-group]:checked').map(x=>x.dataset.accessGroup),studentIds=$$('[data-access-student]:checked').map(x=>x.dataset.accessStudent);
  const startsAt=$('#gbAccessStarts')?.value||'',endsAt=$('#gbAccessEnds')?.value||'',maxAttempts=$('#gbAccessMaxAttempts')?.value||'';
  try{const result=await api('admin-assessment-access-save',{method:'POST',body:{quizId,accessMode,groupIds,studentIds,startsAt:startsAt?new Date(startsAt).toISOString():'',endsAt:endsAt?new Date(endsAt).toISOString():'',maxAttempts}});state.studentAdminModal=null;await loadStudentAdminData(true);toast(`Access rule saved · ${result.assignedGroups} group(s) · ${result.assignedStudents} individual(s)`);}catch(e){toast(e.message);}
}
async function deleteAssessmentAccess(quizId){if(!await appConfirm('Remove this access rule?','The assessment will return to its default public access behaviour. Existing CBT private activation-code restrictions still apply.','Remove rule'))return;try{await api('admin-assessment-access-delete',{method:'POST',body:{quizId}});await loadStudentAdminData(true);toast('Access rule removed');}catch(e){toast(e.message);}}
async function loadPortalPublic(){
  if(state.portalLoading||state.portalLoaded)return;
  state.portalLoading=true;
  state.portalLoadError='';
  try{
    // These are two reads for one user-visible section change. Running them
    // together gives one compact loading interval instead of two separate
    // transitions and prevents the Academy catalogue from remaining stale.
    const [result,academy]=await Promise.all([
      api('portal-public',{feedback:'none'}),
      api('academy-public',{feedback:'none'})
    ]);
    state.portalConfig=portalNormalizeConfig(result.config);
    state.portalQuizzes=result.quizzes||[];
    state.academyProgrammes=academy.programmes||[];
    state.academyProgrammesLoaded=true;
    state.academyProgrammesError='';
    state.academyPublicCourses=academy.courses||[];
  }catch(error){
    state.academyProgrammes=state.academyProgrammes||[];
    state.academyProgrammesLoaded=Boolean(state.academyProgrammesLoaded);
    state.academyProgrammesError=error.message||'The Academy catalogue could not be loaded.';
    state.academyPublicCourses=state.academyPublicCourses||[];
    state.portalConfig=state.portalConfig||portalClone(PORTAL_DEFAULT_CONFIG);
    state.portalQuizzes=state.portalQuizzes||[];
    state.portalLoadError=error.message||'The catalogue could not be loaded.';
  }finally{
    state.portalLoading=false;
    state.portalLoaded=true;
    if(!auth.token&&!state.adminRequested&&!state.studentQuiz&&!state.studentPool)render();
  }
}
function portalManager(){const config=state.portalConfig||portalClone(PORTAL_DEFAULT_CONFIG);const publishedExams=config.exams.filter(x=>x.status==='published').length,publishedProgrammes=config.programmes.filter(x=>x.status==='published').length;return shell(`<div class="section-head"><div><h1 class="page-title">Portal Manager</h1><div class="page-sub">Build and manage the public Assessment Centre and Gifted Brainz Academy catalogue.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="window.open(location.pathname+'?portal=1','_blank')"> Preview public portal</button><button class="btn btn-primary" onclick="openPortalEditor('exam')">➕ Add examination</button></div></div><div class="grid stats"><div class="stat"><div class="label">EXAM CATEGORIES</div><div class="value">${config.exams.length}</div><div class="delta">${publishedExams} published</div></div><div class="stat"><div class="label">ACADEMY PROGRAMMES</div><div class="value">${config.programmes.length}</div><div class="delta">${publishedProgrammes} published</div></div><div class="stat"><div class="label">PUBLISHED CBTs</div><div class="value">${state.quizzes.filter(q=>q.status==='published').length}</div><div class="delta">Connect these to subjects</div></div><div class="stat"><div class="label">QUESTION BANK</div><div class="value">${state.questions.length}</div><div class="delta">Reusable assessment content</div></div></div><div class="gb-admin-portal-note"><strong>How this works</strong><span>Create an examination category, add its subjects, then connect each subject to one or more existing CBTs. Only published categories, programmes and CBTs appear to students. Existing private CBT activation-code rules remain active.</span></div><div class="grid two gb-portal-admin-grids"><section class="card"><div class="section-head"><div><h2>Assessment catalogue</h2><div class="sub">JAMB, WAEC, NECO, Post-UTME and other examination categories.</div></div><button class="btn btn-ghost" onclick="openPortalEditor('exam')">➕ Add</button></div>${config.exams.length?config.exams.map(x=>`<article class="gb-admin-portal-item"><span class="gb-admin-portal-icon" style="--card-accent:${escAttr(x.accent)}">${x.logoUrl?`<img src="${escAttr(x.logoUrl)}" alt="">`:'📋'}</span><div class="gb-admin-portal-item-copy"><strong>${esc(x.name)}</strong><small>${x.subjects.length} subjects · ${x.subjects.reduce((n,sub)=>n+(sub.quizIds||[]).length,0)} linked CBTs</small></div><span class="tag ${x.status==='published'?'green':'red'}">${x.status}</span><button class="mini" onclick="openPortalEditor('exam','${escAttr(x.id)}')">Edit</button></article>`).join(''):`<div class="empty">No examination categories yet.</div>`}</section><section class="card"><div class="section-head"><div><h2>Academy programmes</h2><div class="sub">Courses, tutorials and structured learning programmes.</div></div><button class="btn btn-ghost" onclick="openPortalEditor('programme')">➕ Add</button></div>${config.programmes.length?config.programmes.map(x=>`<article class="gb-admin-portal-item"><span class="gb-admin-portal-icon">${x.imageUrl?`<img src="${escAttr(x.imageUrl)}" alt="">`:'🏠'}</span><div class="gb-admin-portal-item-copy"><strong>${esc(x.name)}</strong><small>${esc(x.duration||'Learning programme')}</small></div><span class="tag ${x.status==='published'?'green':'red'}">${x.status}</span><button class="mini" onclick="openPortalEditor('programme','${escAttr(x.id)}')">Edit</button></article>`).join(''):`<div class="empty">No Academy programmes yet.</div>`}</section></div><div class="gb-portal-roadmap"><strong>Implementation note</strong><p>The public catalogue and examination-to-subject-to-CBT navigation work alongside the Academy Learning Manager. Create course modules, add lessons and resources, enrol students or cohorts, publish assignments and mark submissions from the Academy Learning section. Payments and file hosting are not included in this release.</p></div>${state.portalModal?portalEditorModal():''}`);}
function openPortalEditor(type,id=''){const config=state.portalConfig||portalClone(PORTAL_DEFAULT_CONFIG);let item;if(type==='exam'){item=id?config.exams.find(x=>x.id===id):null;state.portalModal={type,id:id||'',item:portalClone(item||{id:portalRandomId('exam'),name:'',description:'',logoUrl:'',accent:'#D7A944',status:'draft',subjects:[]}),subjects:portalClone(item?.subjects||[])};}else{item=id?config.programmes.find(x=>x.id===id):null;state.portalModal={type,id:id||'',item:portalClone(item||{id:portalRandomId('programme'),name:'',description:'',details:'',imageUrl:'',status:'draft',duration:'',ctaLabel:'Enrolment information',ctaUrl:'',outline:[]})};}render();}
function portalEditorModal(){const m=state.portalModal,item=m.item;const isExam=m.type==='exam';return `<div class="modal-backdrop gb-portal-modal-backdrop" onclick="if(event.target===this)closePortalEditor()"><div class="modal modal-wide gb-portal-editor"><div class="modal-head"><div><h2>${m.id?'Edit':'Create'} ${isExam?'examination category':'Academy programme'}</h2><div class="sub">Changes are saved to the central portal catalogue.</div></div><button class="close" onclick="closePortalEditor()" aria-label="Close">❌</button></div><div class="gb-portal-editor-body"><div class="gb-portal-form-grid"><div class="field"><label>${isExam?'Examination name':'Programme name'}</label><input id="portalName" maxlength="100" value="${escAttr(item.name)}" placeholder="${isExam?'e.g. JAMB UTME':'e.g. UTME Premium Academic Programme'}"></div><div class="field"><label>Publication status</label><select id="portalStatus"><option value="draft" ${item.status!=='published'?'selected':''}>Draft — hidden from students</option><option value="published" ${item.status==='published'?'selected':''}>Published — visible to students</option></select></div><div class="field gb-span-2"><label>Short description</label><textarea id="portalDescription" rows="2" maxlength="350">${esc(item.description)}</textarea></div>${isExam?`<div class="field"><label>Card accent colour</label><input id="portalAccent" type="color" value="${escAttr(item.accent||'#D7A944')}"></div><div class="field"><label>Logo / image URL (optional)</label><input id="portalImageUrl" value="${escAttr(String(item.logoUrl||'').startsWith('data:')?'':item.logoUrl||'')}" placeholder="https://..."></div><div class="field gb-span-2"><label>Or upload a logo</label><input type="file" accept="image/png,image/jpeg,image/webp" onchange="portalReadImage(this)"><small>Use a square PNG, JPG or WebP logo. It will be resized before saving.</small><div class="gb-portal-upload-preview">${item.logoUrl?`<img src="${escAttr(item.logoUrl)}" alt="Current logo">`:''}</div></div>`:`<div class="field"><label>Programme duration / schedule</label><input id="portalDuration" maxlength="80" value="${escAttr(item.duration||'')}" placeholder="e.g. 12 weeks"></div><div class="field"><label>Cover image URL (optional)</label><input id="portalImageUrl" value="${escAttr(String(item.imageUrl||'').startsWith('data:')?'':item.imageUrl||'')}" placeholder="https://..."></div><div class="field gb-span-2"><label>Or upload a cover image</label><input type="file" accept="image/png,image/jpeg,image/webp" onchange="portalReadImage(this)"><div class="gb-portal-upload-preview">${item.imageUrl?`<img src="${escAttr(item.imageUrl)}" alt="Current cover">`:''}</div></div><div class="field gb-span-2"><label>Programme overview / details</label><textarea id="portalDetails" rows="4" maxlength="4000">${esc(item.details||'')}</textarea></div><div class="field"><label>Button label</label><input id="portalCtaLabel" maxlength="60" value="${escAttr(item.ctaLabel||'Enrolment information')}"></div><div class="field"><label>Enrolment / information link (HTTPS)</label><input id="portalCtaUrl" value="${escAttr(item.ctaUrl||'')}" placeholder="https://..."></div><div class="field gb-span-2"><label>Programme outline (one item per line)</label><textarea id="portalOutline" rows="5">${esc((item.outline||[]).join('\n'))}</textarea></div>`}</div>${isExam?`<div class="gb-portal-subject-editor"><div class="section-head"><div><h3>Subjects and linked CBTs</h3><div class="sub">Each subject can open one or more existing published CBTs.</div></div><button class="btn btn-ghost" onclick="portalAddSubject()">➕ Add subject</button></div>${(m.subjects||[]).map((sub,i)=>`<div class="gb-portal-subject-edit-row"><div class="field"><label>Subject ${i+1}</label><input id="portalSubjectName_${i}" value="${escAttr(sub.name)}" placeholder="e.g. Use of English"></div><div class="field"><label>Connect CBTs</label><select id="portalSubjectQuizzes_${i}" multiple size="4">${state.quizzes.map(q=>`<option value="${escAttr(q.id)}" ${(sub.quizIds||[]).includes(q.id)?'selected':''}>${esc(q.title)} (${q.status})</option>`).join('')}</select></div><button class="mini danger" onclick="portalRemoveSubject(${i})">Remove</button></div>`).join('')||`<div class="gb-portal-inline-empty">Add subjects, then select the CBTs that should appear under each subject.</div>`}</div>`:''}</div><div class="modal-actions"><button class="btn btn-ghost" onclick="closePortalEditor()">Cancel</button>${m.id?`<button class="btn btn-ghost" onclick="portalDeleteItem()">Delete</button>`:''}<button class="btn btn-primary" onclick="savePortalEditor()">Save ${isExam?'examination':'programme'}</button></div></div></div>`;}
function closePortalEditor(){state.portalModal=null;render();}
function portalAddSubject(){state.portalModal.subjects.push({id:portalRandomId('subject'),name:'',quizIds:[]});render();}
function portalRemoveSubject(index){state.portalModal.subjects.splice(index,1);render();}
async function portalReadImage(input){const file=input?.files?.[0];if(!file)return;if(file.size>5*1024*1024){toast('Choose an image smaller than 5 MB.');input.value='';return;}try{const raw=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('The image could not be read.'));reader.readAsDataURL(file);});const compact=await compressImageDataForUpload(raw,260000);if(!compact||compact.length>400000)throw new Error('The image is too large after compression.');if(state.portalModal.type==='exam')state.portalModal.item.logoUrl=compact;else state.portalModal.item.imageUrl=compact;render();}catch(error){toast(error.message||'Image upload failed.');}}
async function savePortalEditor(){const m=state.portalModal;if(!m)return;const item=portalClone(m.item);item.name=$('#portalName')?.value.trim()||'';item.description=$('#portalDescription')?.value.trim()||'';item.status=$('#portalStatus')?.value==='published'?'published':'draft';if(!item.name)return toast('Enter a name before saving.');if(m.type==='exam'){item.accent=$('#portalAccent')?.value||'#D7A944';const image=$('#portalImageUrl')?.value.trim();if(image)item.logoUrl=portalImage(image);item.subjects=m.subjects.map((sub,i)=>({id:sub.id,name:$('#portalSubjectName_'+i)?.value.trim()||'',quizIds:[...($('#portalSubjectQuizzes_'+i)?.selectedOptions||[])].map(o=>o.value)})).filter(sub=>sub.name); }else{item.duration=$('#portalDuration')?.value.trim()||'';const image=$('#portalImageUrl')?.value.trim();if(image)item.imageUrl=portalImage(image);item.details=$('#portalDetails')?.value.trim()||'';item.ctaLabel=$('#portalCtaLabel')?.value.trim()||'Enrolment information';item.ctaUrl=portalSafeUrl($('#portalCtaUrl')?.value.trim());item.outline=($('#portalOutline')?.value||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if($('#portalCtaUrl')?.value.trim()&&!item.ctaUrl)return toast('The enrolment link must be a valid HTTPS URL.');}if(m.type==='exam'&&$('#portalImageUrl')?.value.trim()&&!item.logoUrl)return toast('Enter a valid HTTPS image URL or upload an image.');if(m.type==='programme'&&$('#portalImageUrl')?.value.trim()&&!item.imageUrl)return toast('Enter a valid HTTPS image URL or upload an image.');const config=portalClone(state.portalConfig||PORTAL_DEFAULT_CONFIG);const list=m.type==='exam'?config.exams:config.programmes;const index=list.findIndex(x=>x.id===item.id);if(index>=0)list[index]=item;else list.push(item);try{const result=await api('portal-config-save',{method:'PUT',body:{config}});state.portalConfig=portalNormalizeConfig(result.config||config);state.portalModal=null;state.portalLoaded=false;await loadPortalPublic();if(auth.token)await loadAdmin(false,'none');toast('Portal catalogue saved.');}catch(error){toast(error.message||'The portal changes could not be saved.');}}
async function portalDeleteItem(){const m=state.portalModal;if(!m)return;if(!await appConfirm('Delete this item?',`This will remove the ${m.type==='exam'?'examination category':'Academy programme'} from the portal catalogue.`,'Delete'))return;const config=portalClone(state.portalConfig||PORTAL_DEFAULT_CONFIG);const list=m.type==='exam'?config.exams:config.programmes;const next=list.filter(x=>x.id!==m.item.id);if(m.type==='exam')config.exams=next;else config.programmes=next;try{const result=await api('portal-config-save',{method:'PUT',body:{config}});state.portalConfig=portalNormalizeConfig(result.config||config);state.portalModal=null;toast('Item deleted.');render();}catch(error){toast(error.message||'Delete failed.');}}

function login(){
  const h=state.health;
  const healthText=state.healthLoading?'Loading...':h?(h.databaseOk?'Database connected':'Database problem detected')+' • '+(h.aiConfigured?'Groq key configured':'Groq key missing'):'Server status not checked yet';
  return '<main class="gb60-admin-login"><header class="gb60-login-nav"><a class="gb60-brand" href="'+esc(location.pathname)+'"><img src="assets/logo-full.png" alt="Gifted Brainz"><span><strong>GIFTED BRAINZ</strong><small>ASSESSMENT HUB · EXAMINATION &amp; ACADEMY</small></span></a>'+'</header>'+
  '<section class="login-wrap"><div class="login-card"><img src="assets/icon.png" alt="Gifted Brainz"><div class="eyebrow">Gifted Brainz Assessment Hub</div><h1>Administrator Login</h1><p>Sign in to manage examinations, question banks, learning resources and student performance.</p>'+
  (state.authError?'<div class="error-banner" role="alert"><strong>Dashboard could not load</strong><span>'+esc(state.authError)+'</span>'+(auth.token?'<button class="mini" onclick="retryAdminLoad()">Retry dashboard</button>':'')+'</div>':'')+
  '<div class="health-banner '+(h&&h.databaseOk&&h.aiConfigured?'ok':'')+'"><strong>Server check</strong><span>'+esc(healthText)+'</span>'+(!state.healthChecked||state.healthLoading?'':'<button class="mini" onclick="checkHealth(true)">Refresh</button>')+'</div>'+
  '<div class="field"><label>Administrator password</label><input id="loginPassword" type="password" autocomplete="current-password" placeholder="Enter administrator password" onkeydown="if(event.key===&quot;Enter&quot;)loginAdmin()"></div>'+
  '<button class="btn btn-primary wide" onclick="loginAdmin()">Sign in securely</button>'+
  (auth.token?'<button class="btn btn-ghost wide" style="margin-top:8px" onclick="retryAdminLoad()">Retry dashboard</button>':'')+
  '<a class="gb60-admin-back" href="'+esc(location.pathname)+'"> Back to homepage</a></div></section></main>';
}

// ------------------------- CBT schedules -------------------------
// Live schedule countdowns; UI hints only. The API independently enforces all CBT opening/closing times.
function hubCountdownLabel(target){
  const time=Date.parse(target||'');if(!Number.isFinite(time))return 'Schedule unavailable';
  const sec=Math.max(0,Math.ceil((time-Date.now())/1000));
  const days=Math.floor(sec/86400),h=Math.floor((sec%86400)/3600),m=Math.floor((sec%3600)/60),ss=sec%60;
  return (days?`${days}d `:'')+`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
}
function hubSchedulePhase(startAt,endAt){const now=Date.now();if(endAt&&Date.parse(endAt)<=now)return 'closed';if(startAt&&Date.parse(startAt)>now)return 'upcoming';return 'open';}
function cbtScheduleInline(startAt,endAt){if(!startAt&&!endAt)return '<span class="hub-cbt-window unscheduled">Open anytime</span>';const phase=hubSchedulePhase(startAt,endAt);return `<div class="hub-cbt-window ${phase}" data-window-phase="${phase}" data-window-start="${escAttr(startAt||'')}" data-window-end="${escAttr(endAt||'')}"><strong>${phase==='upcoming'?'⏳ Opens in':phase==='closed'?'Closed':'Open now'}</strong>${phase==='upcoming'?` <span class="hub-countdown" data-countdown-to="${escAttr(startAt)}">${hubCountdownLabel(startAt)}</span>`:''}<small>${startAt?'Opens '+esc(formatDateTime(startAt)):''}${startAt&&endAt?' · ':''}${endAt?'Closes '+esc(formatDateTime(endAt)):''}</small></div>`;}
function updateHubCountdowns(){document.querySelectorAll('[data-countdown-to]').forEach(el=>{const target=el.dataset.countdownTo;if(!target)return;el.textContent=hubCountdownLabel(target);});}
let gbScheduleClock=null;
function gbStartGlobalScheduleClock(){
  if(gbScheduleClock!==null)return;
  const tick=()=>{
    updateHubCountdowns();
    const active=document.querySelectorAll('.hub-cbt-window[data-window-start]');
    let changed=false;
    active.forEach(node=>{
      const phase=hubSchedulePhase(node.dataset.windowStart,node.dataset.windowEnd);
      if(node.dataset.windowPhase!==phase)changed=true;
    });
    if(changed&&state.page==='quizzes'&&auth.token&&!state.studentQuiz&&!state.modal){
      const query=document.getElementById('gbCbtSearch')?.value||'';
      const status=document.getElementById('gbCbtStatus')?.value||'';
      const focused=document.activeElement?.id==='gbCbtSearch';
      render();const search=document.getElementById('gbCbtSearch');if(search){search.value=query;document.getElementById('gbCbtStatus').value=status;filterAdminCbts();if(focused)search.focus();}
    }
  };
  gbScheduleClock=setInterval(tick,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
  window.addEventListener('focus',tick);
}
function startCbtScheduleClock(){
  clearInterval(state.quizScheduleTimer);state.quizScheduleTimer=null;
  const q=state.studentQuiz;if(!q||state.studentStage!=='intro')return;
  if(hubSchedulePhase(q.settings?.startAt,q.settings?.endAt)!=='upcoming')return;
  state.quizScheduleTimer=setInterval(()=>{
    if(state.studentStage!=='intro'||state.studentQuiz!==q){clearInterval(state.quizScheduleTimer);state.quizScheduleTimer=null;return;}
    updateHubCountdowns();
    if(hubSchedulePhase(q.settings?.startAt,q.settings?.endAt)!=='upcoming'){
      clearInterval(state.quizScheduleTimer);state.quizScheduleTimer=null;
      loadStudent(q.slug,state.studentBiltzSlug||'');
    }
  },1000);
}
// CBT schedules are entered in West Africa Time to avoid browser-timezone ambiguity.
const cbtWatInput = value => {if(!value)return '';try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value));const x=k=>p.find(t=>t.type===k)?.value||'00';return `${x('year')}-${x('month')}-${x('day')}T${x('hour')}:${x('minute')}`}catch{return ''}};
const cbtWatIso=value=>{
 const m=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
 if(!m)return '';
 const ms=Date.UTC(Number(m[1]),Number(m[2])-1,Number(m[3]),Number(m[4]),Number(m[5]))-60*60*1000;
 const d=new Date(ms);return Number.isNaN(d.getTime())?'':d.toISOString();
};

// Engagement numbers are server-reported unique browser visitors and unique submitted-attempt browsers.
// They are estimates of devices, not verified people. Missing migration must not display false zero counts.
function quizEngagementBadges(q,compact=false){
  if(!q?.engagementAvailable)return '';
  const views=Math.max(0,Number(q.viewCount)||0).toLocaleString('en-NG');
  const attempted=Math.max(0,Number(q.attemptedCount)||0).toLocaleString('en-NG');
  return `<div class="gb-quiz-engagement${compact?' compact':''}" aria-label="CBT engagement"><span title="Unique browsers that opened this CBT">👁 <strong>${views}</strong> viewed</span><span title="Unique browsers with a submitted CBT attempt">✓ <strong>${attempted}</strong> attempted</span></div>`;
}
function quizQuestionCount(quiz){
  const value=Number(quiz?.question_count);
  if(Number.isFinite(value)&&value>=0)return Math.trunc(value);
  return Array.isArray(quiz?.questions)?quiz.questions.length:0;
}
function dashboard(){const avg=state.attempts.length?Math.round(state.attempts.reduce((a,b)=>a+Number(b.percent||0),0)/state.attempts.length):0;return shell(`<div class="hero"><div><div class="eyebrow">Gifted Brainz • Assessment Hub</div><h1>Build better tests. Help students understand more.</h1><p>Create professional CBTs, build question banks, use AI responsibly, publish dedicated student links and analyse performance.</p></div><div class="hero-actions"><button class="btn btn-primary" onclick="nav('ai')">✨ Create with AI</button><button class="btn btn-light" onclick="newQuiz()">➕ New CBT</button><button class="btn btn-ghost" onclick="nav('portal')">🌐 Portal Manager</button></div></div><div class="grid stats"><div class="stat"><div class="label">CBTs</div><div class="value">${state.quizzes.length}</div><div class="delta">Assessments created</div></div><div class="stat"><div class="label">ATTEMPTS</div><div class="value">${state.attempts.length}</div><div class="delta">Stored centrally</div></div><div class="stat"><div class="label">AVERAGE SCORE</div><div class="value">${avg}%</div><div class="delta">Across submitted attempts</div></div><div class="stat"><div class="label">QUESTION BANK</div><div class="value">${state.questions.length}</div><div class="delta">Reusable content</div></div></div><div class="grid two"><div class="card"><div class="section-head"><div><h2>Recent CBTs</h2><div class="sub">Each CBT has its own settings and student link.</div></div><button class="btn btn-ghost" onclick="nav('quizzes')">View all</button></div>${state.quizzes.slice(0,6).map(q=>`<div class="quiz-row"><div><div class="quiz-title gb-mock-singleline" title="${escAttr(q.title)}">${esc(q.title)}</div><div class="sub">${quizQuestionCount(q)} questions • ${q.duration} min</div>${quizEngagementBadges(q,true)}</div><span class="tag ${q.status==='published'?'green':'red'}">${q.status}</span><button class="mini" onclick="editQuiz('${q.id}')">✏️ Edit Quiz</button></div>`).join('')||`<div class="empty">No CBTs yet. Create your first assessment.</div>`}</div><div class="card"><div class="section-head"><div><h2>Performance Snapshot</h2><div class="sub">Recent student scores.</div></div></div>${state.attempts.length?`<div class="chart">${state.attempts.slice(0,10).reverse().map(a=>`<div class="bar" style="height:${Math.max(22,Number(a.percent||0)*1.8)}px"><b>${a.percent}%</b><span>${esc((a.student_name||'Student').slice(0,9))}</span></div>`).join('')}</div>`:`<div class="empty">No student attempts yet.</div>`}</div></div>`)}
function filterAdminCbts(){
  const query=String(document.getElementById('gbCbtSearch')?.value||'').toLocaleLowerCase().trim();
  const status=String(document.getElementById('gbCbtStatus')?.value||'');
  let visible=0;
  document.querySelectorAll('.quiz-management-list .quiz-management-card').forEach(el=>{
    const match=(!query||(el.dataset.search||'').includes(query))&&(!status||el.dataset.status===status);
    el.hidden=!match;if(match)visible++;
  });
  const label=document.getElementById('gbCbtSearchCount');if(label)label.textContent=visible+' matching CBT'+(visible===1?'':'s');
}
function filterLibraryPicker(input){
  const query=String(input.value||'').toLocaleLowerCase().trim();
  const picker=input.closest('.subsection')?.querySelector('.library-picker');
  if(!picker)return;
  let visible=0;
  picker.querySelectorAll('.library-pick').forEach(row=>{
    const match=row.textContent.toLocaleLowerCase().includes(query);row.hidden=!match;if(match)visible++;
  });
  const counter=input.closest('.subsection')?.querySelector('.gb-picker-counter');if(counter)counter.textContent=visible+' CBTs shown';
}
function quizzes(){return shell(`<div class="section-head quiz-management-header"><div><h1 class="page-title">Quiz Management</h1><div class="page-sub">Manage each CBT from one clean workspace: content, student access, results and publishing.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="nav('questions')">➕ Manual Question</button><button class="btn btn-primary" onclick="newQuiz()">➕ Create CBT</button></div></div><div class="gb-search-panel"><label for="gbCbtSearch">Search your CBTs</label><input type="search" id="gbCbtSearch" placeholder="Search CBT title, section or description…" oninput="filterAdminCbts()" autocomplete="off"><select id="gbCbtStatus" onchange="filterAdminCbts()" aria-label="Filter CBT status"><option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></select><span id="gbCbtSearchCount">${state.quizzes.length} CBTs</span></div><div class="quiz-management-list">${state.quizzes.map(q=>`<article class="quiz-management-card" data-status="${escAttr(q.status||'')}" data-search="${escAttr([q.title,q.description,...(q.sections||[]).map(s=>s.title)].join(' ').toLocaleLowerCase())}"><div class="quiz-card-main"><div><div class="quiz-title gb-mock-singleline" title="${escAttr(q.title)}">${esc(q.title)}</div><div class="sub quiz-card-meta">${quizQuestionCount(q)} question${quizQuestionCount(q)===1?'':'s'} • ${q.sections?.length||0} section${q.sections?.length===1?'':'s'} • Pass ${q.pass_mark}%</div>${quizEngagementBadges(q,true)}${cbtScheduleInline(q.settings?.startAt,q.settings?.endAt)}</div><div class="quiz-statuses"><span class="tag ${q.access_mode==='private'||q.settings?.paidAccess?'red':'green'}">${q.settings?.paidAccess||q.access_mode==='private'?'Private access':'Public access'}</span><span class="tag">${q.settings?.resultEnabled===false?'Results off':'Results on'}</span><span class="tag gold">${q.settings?.leaderboardEnabled===false?'Leaderboard off':'Leaderboard on'}</span><span class="tag ${q.status==='published'?'green':'red'}">${q.status}</span></div></div><div class="quiz-card-actions"><div class="quiz-action-group"><span class="quiz-action-label">Manage</span><button class="mini" onclick="editQuiz('${q.id}')">✏️ Edit Quiz</button><button class="mini" onclick="duplicateQuiz('${q.id}')">📋 Duplicate</button></div><div class="quiz-action-group"><span class="quiz-action-label">Student access</span><button class="mini" onclick="copyQuizLink('${q.slug}')" ${q.status==='published'?'':'disabled'}>🔗 Test link</button><button class="mini" onclick="releaseResultLink('${q.id}')" ${q.status==='published'?'':'disabled'}>🔗 ${q.result_released?'Copy Result Link':'Release Result Link'}</button></div><div class="quiz-action-group quiz-action-group-end"><span class="quiz-action-label">Publish</span><button class="mini" onclick="publishQuiz('${q.id}')" ${q.status==='published'||!quizQuestionCount(q)?'disabled':''}>Publish</button><button class="mini danger-mini" onclick="deleteQuiz('${q.id}')">Delete</button></div></div></article>`).join('')||`<div class="card empty">No CBTs yet. Create your first assessment.</div>`}</div>`)}
function filterAdminQuestionBank(resetPage=false){
  if(resetPage)state.questionBankPage=0;
  const root=document.getElementById('questionBankList');if(!root)return;
  const query=(document.getElementById('questionBankSearch')?.value||'').toLocaleLowerCase().trim();
  const subject=document.getElementById('questionBankSubject')?.value||'';
  const difficulty=document.getElementById('questionBankDifficulty')?.value||'';
  const cards=Array.from(root.querySelectorAll('.question-card'));
  const matching=cards.filter(card=>(!query||card.dataset.search.includes(query))&&(!subject||card.dataset.subject===subject)&&(!difficulty||card.dataset.difficulty===difficulty));
  const perPage=25,pages=Math.max(1,Math.ceil(matching.length/perPage));state.questionBankPage=Math.max(0,Math.min(state.questionBankPage||0,pages-1));
  const start=state.questionBankPage*perPage;
  cards.forEach(card=>{card.hidden=true;card.style.display='none';});
  matching.slice(start,start+perPage).forEach(card=>{card.hidden=false;card.style.display='';renderMath(card);});
  const counter=document.getElementById('questionBankCount');if(counter)counter.textContent=matching.length?`Showing ${start+1}–${Math.min(matching.length,start+perPage)} of ${matching.length} matching questions`:'No matching questions. Try another search or filter.';
  const pageText=document.getElementById('questionBankPage');if(pageText)pageText.textContent=`Page ${state.questionBankPage+1} of ${pages}`;
  for(const [id,disabled] of [['questionBankPrev',state.questionBankPage===0],['questionBankNext',state.questionBankPage+1>=pages]]){const btn=document.getElementById(id);if(btn)btn.disabled=disabled;}
}
function pageAdminQuestionBank(direction){state.questionBankPage=(state.questionBankPage||0)+direction;filterAdminQuestionBank(false);document.getElementById('questionBankList')?.scrollIntoView({behavior:'smooth',block:'start'});}
function questions(){const allSelected=state.questions.length>0&&state.questions.every(q=>state.selectedQuestionIds.has(String(q.id)));return shell(`<div class="section-head"><div><h1 class="page-title">Question Bank</h1><div class="page-sub">Create questions manually, review AI content, and reuse questions across CBTs.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="newQuestion()">➕ Add Question</button><button class="btn btn-primary" onclick="nav('ai')">✨ AI Studio</button></div></div><div class="card question-bank-list" id="questionBankList"><div class="question-bank-filters"><label class="question-bank-search"><span>Search questions</span><input id="questionBankSearch" type="search" placeholder="Search question text, answers or topics" oninput="filterAdminQuestionBank(true)" autocomplete="off"></label><label><span>Subject</span><select id="questionBankSubject" onchange="filterAdminQuestionBank(true)"><option value="">All subjects</option>${[...new Set(state.questions.map(q=>String(q.subject||'').trim()).filter(Boolean))].sort().map(x=>`<option value="${escAttr(x)}">${esc(x)}</option>`).join('')}</select></label><label><span>Difficulty</span><select id="questionBankDifficulty" onchange="filterAdminQuestionBank(true)"><option value="">All levels</option>${[...new Set(state.questions.map(q=>String(q.difficulty||'').trim()).filter(Boolean))].sort().map(x=>`<option value="${escAttr(x)}">${esc(x)}</option>`).join('')}</select></label></div><div class="question-bank-search-status"><span id="questionBankCount" aria-live="polite"></span><span class="question-bank-page-controls"><button type="button" class="mini" id="questionBankPrev" onclick="pageAdminQuestionBank(-1)"> Previous</button><span id="questionBankPage">Page 1</span><button type="button" class="mini" id="questionBankNext" onclick="pageAdminQuestionBank(1)">Next </button></span></div><div class="bulk-toolbar"><label class="check"><input type="checkbox" data-question-select-all ${allSelected?'checked':''} onchange="toggleAllQuestions(this.checked)"> Select all bank questions</label><span class="sub" data-question-selection-count>${state.selectedQuestionIds.size} selected</span><button class="mini danger-mini" data-question-bulk-delete onclick="bulkDeleteQuestions()" ${state.selectedQuestionIds.size?'':'disabled'}>🗑️ Delete selected</button></div>${state.questions.map((q,i)=>`<div class="question-card" data-search="${escAttr([q.text,q.topic,q.subject,...(q.options||[])].join(' ').toLocaleLowerCase())}" data-subject="${escAttr(String(q.subject||'').trim())}" data-difficulty="${escAttr(String(q.difficulty||'').trim())}"><div class="q-head"><div style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-question-select aria-label="Select question ${i+1}" ${state.selectedQuestionIds.has(String(q.id))?'checked':''} onchange="toggleQuestionSelection('${q.id}')"><div><span class="q-num">${q.type==='passage'?'Passage Question':'Question'} ${i+1}</span><div class="question-title">${questionStemHtml(q.text)}</div></div></div><span class="tag gold">${esc(q.difficulty)}</span></div><div class="sub question-meta">${esc(q.subject)} • ${esc(q.topic)} • ${q.type==='passage'?'Passage-based':'Multiple choice'} • ${Number(q.marks||1)} mark${Number(q.marks||1)==1?'':'s'}</div>${q.passage_content?`<details class="gb-bank-passage"><summary>📖 ${esc(q.passage_title||'Passage')} — view linked text</summary><div>${passageParagraphsHtml(q.passage_content)}</div></details>`:''}${safeImageSrc(state.studentImageCache?.[q.id])?`<img class="question-image" src="${escAttr(safeImageSrc(state.studentImageCache[q.id]))}" alt="Question diagram">`:q.image_available?`<div class="question-image-loading" role="status"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>`:''}<div class="option-list">${(q.options||[]).map((o,j)=>`<div class="option ${j===q.answer?'correct':''}"><b>${String.fromCharCode(65+j)}.</b> ${mathHtml(o)}</div>`).join('')}</div><div class="question-actions"><button class="mini" onclick="editQuestion('${q.id}')">✏️ Edit</button><button class="mini" onclick="addQuestionToQuiz('${q.id}')">➕ Add to CBT</button><button class="mini danger-mini" onclick="deleteBankQuestion('${q.id}')">🗑️ Delete</button></div></div>`).join('')||`<div class="empty">Your question bank is empty.</div>`}</div>`)}
function overallLeaderboardRows(){
  const firstAttempts=new Map();
  (state.attempts||[]).filter(row=>row&&row.status==='submitted'&&row.quiz_id).forEach(row=>{
    const data=row.student_data||row.studentData||{};
    const name=leaderboardName(row);
    const email=String(data.email||data.Email||'').trim().toLowerCase();
    const code=String(data.student_code||data.studentCode||'').trim().toLowerCase();
    const identity=row.student_id?'id:'+String(row.student_id):email?'email:'+email:code?'code:'+code:row.device_id?'device:'+String(row.device_id):'name:'+name.toLowerCase();
    const key=identity+'|'+String(row.quiz_id);
    const current=firstAttempts.get(key);
    const rowNo=Number(row.attempt_no||0),currentNo=Number(current?.attempt_no||0);
    const rowDate=Date.parse(row.submitted_at||'')||0,currentDate=Date.parse(current?.submitted_at||'')||0;
    if(!current||(rowNo>0&&(!currentNo||rowNo<currentNo))||((!rowNo||!currentNo||rowNo===currentNo)&&rowDate>0&&(!currentDate||rowDate<currentDate)))firstAttempts.set(key,row);
  });
  const learners=new Map();
  firstAttempts.forEach(row=>{
    const data=row.student_data||row.studentData||{};
    const name=leaderboardName(row);
    const email=String(data.email||data.Email||'').trim().toLowerCase();
    const code=String(data.student_code||data.studentCode||'').trim().toLowerCase();
    const identity=row.student_id?'id:'+String(row.student_id):email?'email:'+email:code?'code:'+code:row.device_id?'device:'+String(row.device_id):'name:'+name.toLowerCase();
    let learner=learners.get(identity);
    if(!learner){learner={name,tests:0,percentageTotal:0,timeTotal:0,timeCount:0};learners.set(identity,learner);}
    let percentage=Number(row.percent);
    const score=Number(row.score)||0,total=Number(row.total)||0;
    if(!Number.isFinite(percentage))percentage=total>0?score*100/total:0;
    learner.tests+=1;learner.percentageTotal+=Math.max(0,Math.min(100,percentage));
    const seconds=Number(row.time_used??row.timeUsed);
    if(Number.isFinite(seconds)&&seconds>=0){learner.timeTotal+=seconds;learner.timeCount+=1;}
    if(name&&(!learner.name||learner.name==='Student'))learner.name=name;
  });
  return Array.from(learners.values()).map(learner=>({
    name:learner.name,testsCompleted:learner.tests,
    overallScore:learner.tests?learner.percentageTotal/learner.tests:0,
    averageTime:learner.timeCount?learner.timeTotal/learner.timeCount:null
  })).sort((a,b)=>b.overallScore-a.overallScore||b.testsCompleted-a.testsCompleted||(a.averageTime??Infinity)-(b.averageTime??Infinity)||a.name.localeCompare(b.name));
}
function overallLeaderboardHtml(){
  const rows=overallLeaderboardRows();
  if(!rows.length)return '<section class="gb-global-leaderboard"><div class="gb-global-leaderboard-heading"><div><span class="eyebrow">GIFTED BRAINZ RANKINGS</span><h2>Overall student leaderboard</h2><p>Completed assessments will appear here as results are recorded.</p></div></div><div class="gb-global-empty">No completed test attempts are available for ranking yet.</div></section>';
  const podiumOrder=[rows[1],rows[0],rows[2]].filter(Boolean);
  const podium=podiumOrder.map(person=>{
    const rank=rows.indexOf(person)+1,tier=rank===1?'first':rank===2?'second':'third',medal=rank===1?'⭐':rank===2?'Ⅱ':'Ⅲ';
    const time=person.averageTime===null?'—':leaderboardTime({time_used:person.averageTime});
    return '<article class="gb-global-podium-card '+tier+'"><div class="gb-global-podium-top"><span class="gb-global-rank-chip">#'+String(rank).padStart(2,'0')+'</span><span class="gb-global-medal" aria-hidden="true">'+medal+'</span></div>'+gbAvatarHtml(person.name,rank===1?'gold':rank===2?'silver':'bronze')+'<strong>'+esc(person.name)+'</strong><b class="gb-global-podium-score">'+Math.round(person.overallScore)+'%</b><span class="gb-global-podium-caption">Overall score</span><div class="gb-global-podium-meta"><span>'+person.testsCompleted+' test'+(person.testsCompleted===1?'':'s')+'</span><span>Avg. '+esc(time)+'</span></div></article>';
  }).join('');
  const tableRows=rows.map((person,index)=>{
    const time=person.averageTime===null?'—':leaderboardTime({time_used:person.averageTime});
    return '<tr><td><span class="gb-global-table-rank '+(index<3?'top':'')+'">'+(index+1)+'</span></td><td><strong>'+esc(person.name)+'</strong></td><td>'+person.testsCompleted+'</td><td><b class="gb-global-score-cell">'+Math.round(person.overallScore)+'%</b></td><td>'+esc(time)+'</td></tr>';
  }).join('');
  const completedCount=rows.reduce((sum,row)=>sum+row.testsCompleted,0);
  return '<section class="gb-global-leaderboard"><div class="gb-global-leaderboard-heading"><div><span class="eyebrow">GIFTED BRAINZ RANKINGS</span><h2>Overall student leaderboard</h2><p>Ranked by each learner’s first submitted score per distinct CBT, then tests completed and time taken.</p></div><button class="btn btn-ghost" type="button" onclick="loadAdmin(true)">🔄 Refresh rankings</button></div><div class="gb-global-summary"><article><span>STUDENTS RANKED</span><strong>'+rows.length+'</strong></article><article><span>COMPLETED TESTS COUNTED</span><strong>'+completedCount+'</strong></article><article><span>TOP SCORE</span><strong>'+Math.round(rows[0].overallScore)+'%</strong></article></div><div class="gb-global-podium" aria-label="Top three students">'+podium+'</div><div class="gb-global-table-heading"><div><h3>Full rankings</h3><span>Overall score · tests completed · average time taken</span></div><span>'+rows.length+' learner'+(rows.length===1?'':'s')+'</span></div><div class="gb-global-table-wrap"><table class="gb-global-table"><thead><tr><th>Rank</th><th>Student</th><th>Tests</th><th>Overall score</th><th>Avg. time</th></tr></thead><tbody>'+tableRows+'</tbody></table></div><p class="gb-global-method-note">Only the first submitted attempt for each distinct CBT is counted, so repeat attempts do not inflate a learner’s standing.</p></section>';
}
function results(){
  const query=String(state.resultSearch||'').toLowerCase();const filtered=state.quizzes.filter(q=>!query||`${q.title} ${q.description||''}`.toLowerCase().includes(query));
  const perPage=8,pages=Math.max(1,Math.ceil(filtered.length/perPage));state.resultPage=Math.min(pages-1,Math.max(0,Number(state.resultPage)||0));
  const visible=filtered.slice(state.resultPage*perPage,(state.resultPage+1)*perPage);
  return shell(`<div class="section-head"><div><h1 class="page-title">Results & Leaderboards</h1><p class="page-sub">Find a CBT instantly, view its summary and open the full podium leaderboard.</p></div>${overallLeaderboardHtml()}</div><div class="card gb-history-filter"><label>Find an assessment<input type="search" placeholder="Search CBT title…" value="${escAttr(state.resultSearch||'')}" oninput="updateResultSearch(this.value)"></label><div><b>${filtered.length}</b> assessments</div></div>
  <div class="gb-history-grid">${visible.map(q=>{const rows=leaderboardRowsForQuiz(q.id);const avg=rows.length?Math.round(rows.reduce((s,x)=>s+Number(x.percent||0),0)/rows.length):0;const passed=rows.filter(x=>Number(x.percent)>=Number(q.pass_mark||50)).length;return `<article class="card gb-history-card"><div class="gb-history-head"><span class="eyebrow">CBT RESULTS</span><span class="tag ${q.status==='published'?'green':'gold'}">${esc(q.status)}</span></div><h3 class="gb-mock-singleline" title="${escAttr(q.title)}">${esc(q.title)}</h3><div class="gb-history-numbers"><div><strong>${rows.length}</strong><span>Participants</span></div><div><strong>${avg}%</strong><span>Mean score</span></div><div><strong>${rows.length?Math.round(passed*100/rows.length):0}%</strong><span>Pass rate</span></div></div><div class="toolbar gb-history-actions"><button class="btn btn-primary" onclick="showLeaderboard('${q.id}')">🏆 View leaderboard</button><button class="btn btn-ghost" onclick="showQuizAnalytics('${q.id}')">View question analytics</button></div></article>`;}).join('')||'<div class="card empty">No CBT results match this search.</div>'}</div><div class="gb-pagination"><button class="mini" onclick="resultPageChange(-1)" ${state.resultPage===0?'disabled':''}> Previous</button><span>Page ${state.resultPage+1} of ${pages}</span><button class="mini" onclick="resultPageChange(1)" ${state.resultPage>=pages-1?'disabled':''}>Next </button></div>`);
}
function updateResultSearch(value){state.resultSearch=value;state.resultPage=0;render();const input=document.querySelector('.gb-history-filter input');if(input){input.focus();input.setSelectionRange(value.length,value.length);}}
function resultPageChange(delta){state.resultPage=(state.resultPage||0)+delta;render();window.scrollTo({top:0,behavior:'smooth'});}
function libraries(){const libs=state.libraries||[];return shell(`<div class="section-head"><div><h1 class="page-title">CBT Libraries</h1><div class="page-sub">Create shareable collections of published CBTs. A CBT can appear in more than one library.</div></div><button class="btn btn-primary" onclick="newLibrary()">➕ Create Library</button></div>${libs.length?libs.map(lib=>`<div class="card library-card"><div class="section-head"><div><h2>🗂️ ${esc(lib.name)}</h2><div class="sub">${(lib.items||[]).length} CBT${(lib.items||[]).length===1?'':'s'} • ${esc(lib.description||'')} <span class="tag ${lib.access_mode==='private'?'red':'green'}">${lib.access_mode==='private'?'Private library':'Public library'}</span></div></div><div class="toolbar"><button class="mini" onclick="manageLibrary('${lib.id}')">⚙️ Manage</button><button class="mini" onclick="copyLibraryLink('${lib.slug}')">🔗 Copy library link</button><button class="mini danger-mini" onclick="deleteLibrary('${lib.id}')">Delete</button></div></div><div class="hub-library-topic-list" aria-label="CBTs in ${escAttr(lib.name)}">${(lib.items||[]).length>8?`<div class="hub-library-chip-grid">${lib.items.slice(0,8).map(item=>`<span class="hub-library-topic-chip"><span class="hub-topic-name gb-mock-singleline" title="${escAttr(item.title||'CBT')}">${esc(item.title||'CBT')}</span><small>${item.status==='published'?'Published':'Draft'}</small></span>`).join('')}</div><details class="hub-library-more"><summary>View all ${(lib.items||[]).length} CBTs</summary><div class="hub-library-chip-grid">${lib.items.slice(8).map(item=>`<span class="hub-library-topic-chip"><span class="hub-topic-name gb-mock-singleline" title="${escAttr(item.title||'CBT')}">${esc(item.title||'CBT')}</span><small>${item.status==='published'?'Published':'Draft'}</small></span>`).join('')}</div></details>`:`<div class="hub-library-chip-grid">${(lib.items||[]).map(item=>`<span class="hub-library-topic-chip"><span class="hub-topic-name gb-mock-singleline" title="${escAttr(item.title||'CBT')}">${esc(item.title||'CBT')}</span><small>${item.status==='published'?'Published':'Draft'}</small></span>`).join('')||'<span class="sub">No published CBTs added yet.</span>'}</div>`}</div><div class="sub library-link">${esc(libraryPublicLink(lib.slug))}</div></div>`).join(''):`<div class="card empty">No CBT Libraries yet. Create one to group published assessments for students.</div>`}`);}
function libraryModal(lib){
  const selected=currentLibraryQuizIds(lib?.id),published=(state.quizzes||[]).filter(q=>q.status==='published'),accessMode=lib?.access_mode==='private'?'private':'public';
  return `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal modal-wide"><div class="modal-head"><div><h2>${lib?'⚙️ Manage Library':'➕ Create CBT Library'}</h2><div class="sub">Choose what students can access and select the published CBTs included.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="form-grid" style="margin-top:18px"><div class="field full"><label>Library name *</label><input id="libName" value="${escAttr(lib?.name||'')}" placeholder="e.g. UTME 2027 Mathematics"></div><div class="field full"><label>Description</label><textarea id="libDescription" rows="3" placeholder="What students will find in this library.">${esc(lib?.description||'')}</textarea></div><div class="field full"><label>Library access</label><select id="libAccessMode"><option value="public" ${accessMode==='public'?'selected':''}>Public — anyone with the link can access</option><option value="private" ${accessMode==='private'?'selected':''}>Private — activation code required</option></select><small class="sub">Private library access uses a reusable code that works on any device. Direct CBT links inside the library cannot bypass the restriction.</small></div></div>${lib?resourceActivationAdminPanel('library',lib.id,'CBT Library'):`<div class="notice" style="margin-top:16px">Save the library first, then generate activation codes if you set it to Private.</div>`}<div class="subsection"><div class="section-head"><div><h3>Published CBTs</h3><div class="sub">Choose any number. You can add more later.</div></div><label class="check"><input id="libSelectAll" type="checkbox" onchange="toggleAllLibraryQuizzes(this.checked)"> Select all</label></div><div class="gb-picker-search"><label for="gbLibraryPickerSearch">Search published CBTs</label><input id="gbLibraryPickerSearch" type="search" oninput="filterLibraryPicker(this)" placeholder="Find a CBT by name…" autocomplete="off"><span class="gb-picker-counter">${published.length} CBTs shown</span></div><div class="library-picker">${published.map(q=>`<label class="library-pick"><input type="checkbox" data-library-quiz="${q.id}" ${selected.has(String(q.id))?'checked':''}><span><b>${esc(q.title)}</b><small>${quizQuestionCount(q)} questions • ${q.duration} min</small></span></label>`).join('')||'<div class="empty">Publish a CBT first, then add it here.</div>'}</div></div><div class="toolbar end"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveLibrary('${lib?.id||''}')">${lib?'Save changes':'Create Library'}</button></div></div></div>`;
}
function publishModal(id){const q=state.quizzes.find(x=>x.id===id);const selected=(state.libraries||[]).filter(l=>(l.items||[]).some(x=>String(x.quiz_id)===String(id)));return `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-head"><div><h2>Publish CBT</h2><div class="sub">Choose any CBT Libraries where students should find this test.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="notice" style="margin-top:18px"><b>${esc(q?.title||'This CBT')}</b> will be published as its own student test link.</div><div class="library-picker" style="margin-top:16px">${(state.libraries||[]).map(l=>`<label class="library-pick"><input type="checkbox" data-publish-library="${l.id}" ${selected.some(x=>x.id===l.id)?'checked':''}><span><b>${esc(l.name)}</b><small>${(l.items||[]).length} CBT${(l.items||[]).length===1?'':'s'}</small></span></label>`).join('')||'<div class="empty">No libraries yet. The CBT will still publish normally. You can create a library later.</div>'}</div><div class="toolbar end"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="publishQuizNow('${id}')">Publish CBT</button></div></div></div>`}
function newLibrary(){state.modal={type:'library',library:null};renderModal();}
function manageLibrary(id){state.modal={type:'library',library:(state.libraries||[]).find(x=>x.id===id)};state.resourceActivationNewCode=null;renderModal();loadResourceActivationCodes('library',id);}



function toggleAllLibraryQuizzes(checked){$$('[data-library-quiz]').forEach(el=>el.checked=checked);}
async function saveLibrary(id){try{const name=$('#libName').value.trim();if(!name){toast('Library name is required.');return}const quizIds=$$('[data-library-quiz]:checked').map(el=>el.dataset.libraryQuiz);const accessMode=$('#libAccessMode')?.value==='private'?'private':'public';let library;if(id)library=(await api('library-update',{method:'PUT',body:{id,name,description:$('#libDescription').value,accessMode}})).library;else library=(await api('library-create',{method:'POST',body:{name,description:$('#libDescription').value,accessMode}})).library;await api('library-sync',{method:'POST',body:{libraryId:library.id,quizIds}});state.modal=null;state.libraryActivationCode=null;await refreshAdmin(id?'Library updated':'Library created');state.page='libraries';render();}catch(e){toast(e.message)}}

async function copyActivationCode(){const code=state.libraryActivationCode?.code;if(!code)return;try{await navigator.clipboard.writeText(code);toast('Activation code copied.');}catch{toast(`Activation code: ${code}`)}}
async function deleteLibrary(id){const lib=state.libraries.find(x=>x.id===id);if(!lib)return;if(!await appConfirm('Delete CBT Library?',`Delete “${lib.name}”? The CBTs themselves will not be deleted.`,'Delete Library'))return;try{await api('library-delete',{method:'DELETE',query:{id}});await refreshAdmin('Library deleted');}catch(e){toast(e.message)}}
async function copyLibraryLink(slug){const link=libraryPublicLink(slug);try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(link);else{const ta=document.createElement('textarea');ta.value=link;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}toast('CBT Library link copied');}catch{toast(link)}}

// ===== Question Pools =====
function poolPublicLink(slug){return `${location.origin}${location.pathname}?pool=${encodeURIComponent(slug)}`;}
function pools(){const list=state.pools||[];return shell(`<div class="section-head"><div><h1 class="page-title">Question Pools</h1><div class="page-sub">Named collections of topics students can browse and practise on their own — reusable learning resources, not single tests.</div></div><button class="btn btn-primary" onclick="newPool()">➕ Create Question Pool</button></div>${list.length?list.map(pool=>{const topics=pool.topics||[];const totalQs=topics.reduce((s,t)=>s+(t.questionCount||0),0);return `<div class="card library-card pool-collection-card"><div class="section-head"><div><h2>🧠 ${esc(pool.name)}</h2><div class="sub">${topics.length} topic${topics.length===1?'':'s'} • ${totalQs} question${totalQs===1?'':'s'} • ${esc(pool.description||'')} <span class="tag ${pool.access_mode==='private'?'red':'green'}">${pool.access_mode==='private'?'Private pool':'Public pool'}</span></div></div><div class="toolbar"><button class="mini" onclick="managePool('${pool.id}')">⚙️ Manage</button><button class="mini" onclick="copyPoolLink('${pool.slug}')">🔗 Copy pool link</button><button class="mini danger-mini" onclick="deletePool('${pool.id}')">Delete</button></div></div><details class="pool-topics-disclosure" ${topics.length<=8?'open':''}><summary>${topics.length>8?`View all ${topics.length} topics`:`${topics.length} topics`}</summary><div class="library-items pool-chip-grid">${topics.map(t=>`<button type="button" class="pool-topic-chip" onclick="openPoolTopic('${pool.id}','${t.id}')"><span>${esc(t.name)}</span><b>${t.questionCount||0}</b></button>`).join('')||'<span class="sub">No topics yet. Manage this pool to add topics.</span>'}</div></details><div class="sub library-link">${esc(poolPublicLink(pool.slug))}</div></div>`}).join(''):`<div class="card empty">No Question Pools yet. Create one (e.g. “Chemistry”) and add topics such as “Separation Techniques”.</div>`}`);}
function poolModal(pool){
  const accessMode=pool?.access_mode==='private'?'private':'public',topics=pool?.topics||[];
  return `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal modal-wide"><div class="modal-head"><div><h2>${pool?'⚙️ Manage Question Pool':'➕ Create Question Pool'}</h2><div class="sub">A pool groups topics (e.g. Chemistry: Separation Techniques, Atomic Structure…). Students choose topics and Study or Practice Mode.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="form-grid" style="margin-top:18px"><div class="field full"><label>Pool name *</label><input id="poolName" value="${escAttr(pool?.name||'')}" placeholder="e.g. Chemistry"></div><div class="field full"><label>Description</label><textarea id="poolDescription" rows="2" placeholder="What students will find in this pool.">${esc(pool?.description||'')}</textarea></div><div class="field full"><label>Pool access</label><select id="poolAccessMode"><option value="public" ${accessMode==='public'?'selected':''}>Public — anyone with the link can access</option><option value="private" ${accessMode==='private'?'selected':''}>Private — activation code required</option></select><small class="sub">Private Question Pools use reusable activation codes that work on any device. No device ID is collected.</small></div></div><div class="toolbar end" style="margin-top:4px"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="savePool('${pool?.id||''}')">${pool?'Save changes':'Create Pool'}</button></div>${pool?`<section class="library-device-admin" style="margin-top:18px"><div><h3>Topics</h3><p class="sub">Add, rename or remove topics. Open a topic to manage its questions.</p></div><div class="field" style="display:flex;gap:10px;align-items:flex-end"><div style="flex:1"><label for="poolNewTopic">New topic name</label><input id="poolNewTopic" placeholder="e.g. Separation Techniques"></div><button class="btn btn-light" onclick="addPoolTopic('${pool.id}')">➕ Add topic</button></div><div class="pool-topic-list">${topics.map(t=>`<div class="pool-topic-row"><div class="pool-topic-info"><b>${esc(t.name)}</b><small>${t.questionCount||0} question${t.questionCount===1?'':'s'}</small></div><div class="pool-topic-actions"><button class="mini" onclick="closeModal();openPoolTopic('${pool.id}','${t.id}')">Open</button><button class="mini" onclick="renamePoolTopic('${pool.id}','${t.id}','${escAttr(t.name)}')">Rename</button><button class="mini danger-mini" onclick="deletePoolTopic('${pool.id}','${t.id}')">Delete</button></div></div>`).join('')||'<div class="empty">No topics yet. Add one above.</div>'}</div></section>${resourceActivationAdminPanel('pool',pool.id,'Question Pool')}`:`<div class="notice" style="margin-top:16px">Save the pool first to add topics and generate activation codes.</div>`}</div></div>`;
}
function newPool(){state.modal={type:'pool',pool:null};renderModal();}
function managePool(id){state.modal={type:'pool',pool:(state.pools||[]).find(x=>x.id===id)};state.resourceActivationNewCode=null;renderModal();loadResourceActivationCodes('pool',id);}



async function savePool(id){try{
  const name=$('#poolName').value.trim();if(!name)return toast('Pool name is required.');
  const accessMode=$('#poolAccessMode')?.value==='private'?'private':'public';
  const body={name,description:$('#poolDescription').value,accessMode};if(id)body.id=id;
  const r=id?await api('pool-update',{method:'PUT',body}):await api('pool-create',{method:'POST',body});
  state.poolActivationCode=null;
  if(id){
    const existing=state.pools.find(p=>p.id===id);
    if(existing)Object.assign(existing,{name:r.pool.name,description:r.pool.description,access_mode:r.pool.access_mode});
    state.modal=null;state.page='pools';render();toast('Question Pool updated');
  }else{
    state.pools.push({...r.pool,topics:r.pool.topics||[]});
    managePool(r.pool.id);toast('Question Pool created');
  }
}catch(e){toast(e.message)}}
async function deletePool(id){const pool=state.pools.find(x=>x.id===id);if(!pool)return;if(!await appConfirm('Delete Question Pool?',`Delete “${pool.name}”? All its topics and questions will be permanently removed.`,'Delete Pool'))return;try{await api('pool-delete',{method:'DELETE',query:{id}});state.pools=state.pools.filter(p=>p.id!==id);if(state.modal?.type==='pool'&&state.modal.pool?.id===id)state.modal=null;toast('Question Pool deleted');render();}catch(e){toast(e.message)}}
async function copyPoolLink(slug){const link=poolPublicLink(slug);try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(link);else{const ta=document.createElement('textarea');ta.value=link;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}toast('Question Pool link copied');}catch{toast(link)}}


async function addPoolTopic(poolId){const input=$('#poolNewTopic');const name=String(input?.value||'').trim();if(!name)return toast('Enter a topic name.');try{
  const r=await api('pool-topic-save',{method:'POST',body:{poolId,name}});
  const pool=state.pools.find(p=>p.id===poolId);if(pool){pool.topics=pool.topics||[];pool.topics.push(r.topic);}
  toast('Topic added');managePool(poolId);
}catch(e){toast(e.message)}}
async function renamePoolTopic(poolId,topicId,currentName){const name=prompt('Rename topic',currentName);if(!name||!name.trim()||name.trim()===currentName)return;try{
  const r=await api('pool-topic-save',{method:'POST',body:{id:topicId,poolId,name:name.trim()}});
  const pool=state.pools.find(p=>p.id===poolId);const topic=pool?.topics?.find(t=>t.id===topicId);if(topic)topic.name=r.topic.name;
  toast('Topic renamed');managePool(poolId);
}catch(e){toast(e.message)}}
async function deletePoolTopic(poolId,topicId){const pool=state.pools.find(x=>x.id===poolId);const topic=(pool?.topics||[]).find(t=>t.id===topicId);if(!topic)return;const msg=topic.questionCount?`Delete “${topic.name}”? Its ${topic.questionCount} question${topic.questionCount===1?'':'s'} will remain in the pool as unassigned questions and can be moved to another topic.`:`Delete “${topic.name}”?`;if(!await appConfirm('Delete topic?',msg,'Delete topic'))return;try{
  await api('pool-topic-delete',{method:'DELETE',query:{id:topicId}});
  if(pool)pool.topics=(pool.topics||[]).filter(t=>t.id!==topicId);
  delete state.poolTopicQuestions[topicId];state.poolQuestionSelection=new Set();
  toast('Topic deleted');managePool(poolId);
}catch(e){toast(e.message)}}
function openPoolTopic(poolId,topicId){state.poolQuestionSelection=new Set();state.modal={type:'poolTopic',poolId,topicId};renderModal();}
async function loadPoolTopicQuestions(topicId){if(state.poolTopicQuestionsLoading[topicId])return;state.poolTopicQuestionsLoading[topicId]=true;try{const r=await api('pool-topic-questions',{query:{topicId}});state.poolTopicQuestions[topicId]=r.questions||[];}catch(e){toast(e.message)}finally{state.poolTopicQuestionsLoading[topicId]=false;if(state.modal?.type==='poolTopic'&&state.modal.topicId===topicId)renderModal();}}
function otherPoolTopics(poolId,topicId){return ((state.pools.find(p=>p.id===poolId)?.topics)||[]).filter(t=>t.id!==topicId);}
function poolTopicModal(poolId,topicId){const pool=state.pools.find(x=>x.id===poolId);const topic=(pool?.topics||[]).find(t=>t.id===topicId);const qs=state.poolTopicQuestions[topicId];const sel=state.poolQuestionSelection;const selCount=qs?qs.filter(x=>sel.has(x.id)).length:0;const others=otherPoolTopics(poolId,topicId);const allSelected=qs&&qs.length>0&&qs.every(x=>sel.has(x.id));return `<div class="modal-backdrop"><div class="modal modal-wide"><div class="modal-head"><div><h2>🧩 ${esc(topic?.name||'Topic')}</h2><div class="sub">${esc(pool?.name||'Question Pool')} • Add questions manually, with Groq AI, or by importing a document.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="builder-grid"><button class="builder-card" onclick="closeModal();newPoolQuestion('${poolId}','${topicId}')"><b>✍️ Add manually</b><span>Create and edit a question yourself.</span></button><button class="builder-card" onclick="closeModal();openAiForPoolTopic('${poolId}','${topicId}')"><b>🤖 Generate with AI</b><span>Generate questions with Groq and save them directly to this topic.</span></button><button class="builder-card" onclick="closeModal();openAiForPoolTopic('${poolId}','${topicId}');setTimeout(()=>document.getElementById('docFile')?.click(),100)"><b>📄 Import PDF / document</b><span>Extract questions for review; images are preserved.</span></button></div><div class="subsection builder-question-list"><div class="section-head"><div><h3>Questions</h3><div class="sub">${qs?`${qs.length} question${qs.length===1?'':'s'} in this topic.`:'Loading...'}</div></div>${qs&&qs.length?`<label class="check"><input type="checkbox" ${allSelected?'checked':''} onchange="togglePoolQuestionSelectAll('${topicId}',this.checked)"> Select all</label>`:''}</div>${selCount?`<div class="pool-move-bar"><span>${selCount} selected</span>${others.length?`<select id="poolMoveTarget"><option value="">Move to topic…</option>${others.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select><button class="mini" onclick="movePoolSelectedQuestions('${poolId}','${topicId}')">Move</button>`:'<span class="sub">No other topics in this pool to move to.</span>'}<button class="mini danger-mini" onclick="bulkDeletePoolQuestions('${poolId}','${topicId}')">🗑️ Delete selected</button><button class="mini" onclick="state.poolQuestionSelection=new Set();renderModal()">Clear</button></div>`:''}${qs===undefined?'<div class="gb-page-loading" role="status"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>':(qs.map((x,i)=>`<div class="quiz-row"><div style="display:flex;gap:10px;align-items:flex-start"><label class="check pool-q-check"><input type="checkbox" ${sel.has(x.id)?'checked':''} onchange="togglePoolQuestionSelect('${x.id}')"></label><div><b>${i+1}. ${questionStemHtml(x.text)}</b><div class="sub">${esc(x.type||'multiple_choice')} • ${Number(x.marks||1)} mark${Number(x.marks||1)==1?'':'s'}${x.needs_review?' • <span class=\"tag red\">Needs review</span>':''}</div></div></div><div class="quiz-row-actions"><button class="mini" onclick="editPoolQuestion('${x.id}','${poolId}','${topicId}')">✏️ Edit</button><button class="mini danger-mini" onclick="deletePoolQuestionItem('${x.id}','${topicId}')">🗑️ Delete</button></div></div>`).join('')||'<div class="empty">No questions yet. Add one above.</div>')}</div><div class="toolbar end"><button class="btn btn-primary" onclick="closeModal()">Done</button></div></div></div>`}
function togglePoolQuestionSelect(id){if(state.poolQuestionSelection.has(id))state.poolQuestionSelection.delete(id);else state.poolQuestionSelection.add(id);renderModal();}
function togglePoolQuestionSelectAll(topicId,checked){const qs=state.poolTopicQuestions[topicId]||[];state.poolQuestionSelection=checked?new Set(qs.map(q=>q.id)):new Set();renderModal();}
async function movePoolSelectedQuestions(poolId,topicId){
  const targetId=$('#poolMoveTarget')?.value;
  const ids=[...state.poolQuestionSelection];
  if(!ids.length)return toast('Select at least one question first.');
  if(!targetId)return toast('Choose a destination topic.');
  try{
    const r=await api('pool-questions-move',{method:'POST',body:{questionIds:ids,topicId:targetId}});
    state.poolTopicQuestions[topicId]=(state.poolTopicQuestions[topicId]||[]).filter(q=>!ids.includes(q.id));
    delete state.poolTopicQuestions[targetId];
    const pool=state.pools.find(p=>p.id===poolId);
    if(pool){const src=pool.topics.find(t=>t.id===topicId);if(src)src.questionCount=Math.max(0,(src.questionCount||0)-r.moved);const dst=pool.topics.find(t=>t.id===targetId);if(dst)dst.questionCount=(dst.questionCount||0)+r.moved;}
    state.poolQuestionSelection=new Set();
    toast(`${r.moved} question${r.moved===1?'':'s'} moved to “${r.topicName}”.`);
    renderModal();
  }catch(e){toast(e.message)}
}
async function bulkDeletePoolQuestions(poolId,topicId){const ids=[...state.poolQuestionSelection];if(!ids.length)return toast('Select at least one question first.');if(!await appConfirm('Delete selected questions?',`${ids.length} question${ids.length===1?'':'s'} will be permanently removed from this topic.`,'Delete selected'))return;try{
  const r=await api('pool-bulk-delete',{method:'POST',body:{ids,topicId}});
  const removed=Number(r.removed||0);
  const removedIds=new Set((r.ids||ids).map(String));
  const list=state.poolTopicQuestions[topicId];
  if(list)state.poolTopicQuestions[topicId]=list.filter(x=>!removedIds.has(x.id));
  const pool=state.pools.find(p=>p.id===poolId);
  if(pool){const t=pool.topics.find(t=>t.id===topicId);if(t)t.questionCount=Math.max(0,(t.questionCount||0)-removed);}
  state.poolQuestionSelection=new Set();
  toast(`${removed} question${removed===1?'':'s'} deleted successfully.`);
  renderModal();
}catch(e){toast(e.message)}}
function newPoolQuestion(poolId,topicId){state.modal={type:'poolQuestion',poolId,topicId,question:null};renderModal();}
async function editPoolQuestion(id,poolId,topicId){const local=(state.poolTopicQuestions[topicId]||[]).find(q=>q.id===id);try{const r=await api('question-get',{query:{id}});state.modal={type:'poolQuestion',poolId,topicId,question:r.question||local};renderModal();}catch(e){toast(e.message)}}
async function deletePoolQuestionItem(id,topicId){if(!await appConfirm('Delete question?','This question will be permanently removed from the topic.','Delete'))return;try{
  await api('question-delete',{method:'DELETE',query:{id}});
  const list=state.poolTopicQuestions[topicId];
  if(list){const idx=list.findIndex(x=>x.id===id);if(idx>=0){list.splice(idx,1);for(const pool of state.pools){const t=(pool.topics||[]).find(t=>t.id===topicId);if(t){t.questionCount=Math.max(0,(t.questionCount||0)-1);break;}}}}
  state.poolQuestionSelection.delete(id);
  toast('Question deleted');
  if(state.modal?.type==='poolTopic')renderModal();
}catch(e){toast(e.message)}}
function poolQuestionModal(poolId,topicId,q){const type=q?.type||'multiple_choice';return `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-head"><div><h2>${q?'Edit Question':'Add Question'}</h2><div class="sub">Saved directly to this Question Pool topic.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="form-grid" style="margin-top:18px"><div class="field"><label>Question type</label><select id="pmType" onchange="togglePoolPassageFields()"><option value="multiple_choice" ${type==='multiple_choice'?'selected':''}>Multiple choice</option><option value="passage" ${type==='passage'?'selected':''}>Passage-based</option></select></div><div class="field"><label>Difficulty</label><select id="pmDifficulty"><option ${q?.difficulty==='Easy'?'selected':''}>Easy</option><option ${q?.difficulty==='Medium'||!q?'selected':''}>Medium</option><option ${q?.difficulty==='Hard'?'selected':''}>Hard</option></select></div><div class="field full"><label>Question *</label><textarea id="pmText" rows="4" placeholder="Enter the question." oninput="updatePoolManualPreview()">${esc(q?.text||'')}</textarea></div><div id="poolPassageFields" class="field full ${type==='passage'?'':'hidden'}"><label>Passage</label><input id="pmPassageTitle" value="${escAttr(q?.passage_title||'')}" placeholder="Passage title" oninput="updatePoolManualPreview()"><textarea id="pmPassage" rows="7" placeholder="Paste the passage here." oninput="updatePoolManualPreview()">${esc(q?.passage_content||'')}</textarea></div>${[0,1,2,3].map(i=>`<div class="field"><label>Option ${String.fromCharCode(65+i)}</label><input id="pmOpt${i}" value="${escAttr(q?.options?.[i]||'')}" placeholder="Option ${String.fromCharCode(65+i)}" oninput="updatePoolManualPreview()"></div>`).join('')}<div class="field"><label>Correct answer</label><select id="pmAnswer" onchange="updatePoolManualPreview()">${[0,1,2,3].map(i=>`<option value="${i}" ${Number(q?.answer)===i?'selected':''}>${String.fromCharCode(65+i)}</option>`).join('')}</select></div><div class="field"><label>Marks</label><input id="pmMarks" type="number" min="0.01" step="0.01" value="${q?.marks??1}"></div><div class="field full"><label>Question diagram/image</label><input id="pmImage" type="file" accept="image/*" onchange="previewPoolQuestionImage(this)"><input id="pmImageData" type="hidden" data-cleared="false" value="${escAttr(q?.image_data||'')}">${safeImageSrc(q?.image_data)?`<img class="question-image" id="pmImagePreview" src="${escAttr(safeImageSrc(q.image_data))}" alt="Question diagram"><button class="mini danger-mini" id="pmImageRemoveBtn" type="button" onclick="clearPoolQuestionImage()">Remove diagram</button>`:''}</div><div class="field full"><label>Explanation</label><textarea id="pmExplanation" rows="3" placeholder="Explain why the answer is correct." oninput="updatePoolManualPreview()">${esc(q?.explanation||'')}</textarea></div><div id="poolManualQuestionPreview" class="question-live-preview"></div></div><div class="toolbar end"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="savePoolManualQuestion('${q?.id||''}','${poolId}','${topicId}')">Save Question</button></div></div></div>`}
function togglePoolPassageFields(){const type=$('#pmType')?.value;const el=$('#poolPassageFields');if(el)el.classList.toggle('hidden',type!=='passage');updatePoolManualPreview();}
function updatePoolManualPreview(){const el=$('#poolManualQuestionPreview');if(!el)return;const text=$('#pmText')?.value||'';const opts=[0,1,2,3].map(i=>$(`#pmOpt${i}`)?.value||'');const answer=Number($('#pmAnswer')?.value);const explanation=$('#pmExplanation')?.value||'';el.innerHTML=`<div class="question-title">${questionStemHtml(text)||'<i>Question preview</i>'}</div><div class="option-list">${opts.map((o,j)=>`<div class="option ${j===answer?'correct':''}"><b>${String.fromCharCode(65+j)}.</b> ${mathHtml(o)}</div>`).join('')}</div>${explanation?`<div class="sub" style="margin-top:8px">${richHtml(explanation,'smart')}</div>`:''}`;renderMath(el);}
async function previewPoolQuestionImage(input){const file=input.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=async()=>{const compressed=await compressImageDataForUpload(String(reader.result));if(!compressed)return toast('This image could not be processed. Choose a smaller image.');const el=$('#pmImageData');if(el){el.value=compressed;el.dataset.cleared='false';}let p=$('#pmImagePreview');if(!p){input.insertAdjacentHTML('afterend',`<img class="question-image" id="pmImagePreview" alt="Question diagram preview">`);p=$('#pmImagePreview');}p.src=compressed;let removeBtn=$('#pmImageRemoveBtn');if(!removeBtn){p.insertAdjacentHTML('afterend','<button class="mini danger-mini" id="pmImageRemoveBtn" type="button" onclick="clearPoolQuestionImage()">Remove diagram</button>');}updatePoolManualPreview();};reader.readAsDataURL(file);}
function clearPoolQuestionImage(){const el=$('#pmImageData');if(el){el.value='';el.dataset.cleared='true';}const p=$('#pmImagePreview');if(p)p.remove();const removeBtn=$('#pmImageRemoveBtn');if(removeBtn)removeBtn.remove();const f=$('#pmImage');if(f)f.value='';updatePoolManualPreview();}
async function savePoolManualQuestion(id,poolId,topicId){try{const text=$('#pmText').value.trim();if(!text)return toast('Question text is required.');const opts=[0,1,2,3].map(i=>$(`#pmOpt${i}`).value.trim());if(opts.some(o=>!o))return toast('All four options are required.');const imageEl=$('#pmImageData');const imageField=imageEl?.value||'';const imageWasCleared=imageEl?.dataset.cleared==='true';if(imageField.length>1200000)return toast('This diagram is too large after compression. Remove it or choose a smaller image.');const existingQuestion=(state.poolTopicQuestions[topicId]||[]).find(x=>x.id===id)||null;const existingImage=existingQuestion?.image_data||null;const body={id:id||undefined,type:$('#pmType').value,text,subject:state.pools.find(p=>p.id===poolId)?.name||'General',topic:(state.pools.find(p=>p.id===poolId)?.topics||[]).find(t=>t.id===topicId)?.name||'General',difficulty:$('#pmDifficulty').value,options:opts,answer:Number($('#pmAnswer').value),explanation:$('#pmExplanation').value,marks:Number($('#pmMarks')?.value)||1,passageTitle:$('#pmPassageTitle')?.value||'',passageContent:$('#pmPassage')?.value||'',passageId:id?(existingQuestion?.passage_id||null):null,poolId,topicId};if(imageWasCleared)body.image_data=null;else if(imageField)body.image_data=imageField;else body.image_data=existingImage||null;
  const r=await api('question-save',{method:'POST',body});
  const q=r.question;
  const list=state.poolTopicQuestions[topicId]=state.poolTopicQuestions[topicId]||[];
  const idx=list.findIndex(x=>x.id===q.id);
  if(idx>=0)list[idx]=q;else{list.push(q);const pool=state.pools.find(p=>p.id===poolId);const topic=pool?.topics?.find(t=>t.id===topicId);if(topic)topic.questionCount=(topic.questionCount||0)+1;}
  state.modal=null;
  toast(id?'Question updated':'Question added to the topic');
  openPoolTopic(poolId,topicId);
}catch(e){toast(e.message)}}
async function publishQuiz(id){state.modal={type:'publish',quizId:id};renderModal();}
async function publishQuizNow(id){try{const libraryIds=$$('[data-publish-library]:checked').map(el=>el.dataset.publishLibrary);await api('quiz-publish',{method:'POST',body:{id,libraryIds}});state.modal=null;await refreshAdmin('CBT published');}catch(e){toast(e.message)}}
async function loadFeedback(silent=false){
  state.feedbackLoading=true;
  if(state.page==='feedback'&&!silent)render();
  try{
    const r=await api('feedback-list',{query:{limit:200},feedback:silent?'none':'auto'});
    state.feedback=Array.isArray(r.feedback)?r.feedback:[];
  }catch(e){
    if(!silent)toast(e.message||'Could not load student feedback.');
    state.feedback=state.feedback||[];
  }finally{
    state.feedbackLoading=false;
    if(state.page==='feedback')render();
  }
}
async function updateFeedbackStatus(id,status){
  try{
    await api('feedback-status',{method:'PUT',body:{id,status}});
    await loadFeedback(true);
    toast('Feedback status updated.');
  }catch(e){toast(e.message||'Could not update feedback status.');}
}
function feedback(){
  const rows=Array.isArray(state.feedback)?state.feedback:[];
  const counts={new:rows.filter(x=>x.status==='new').length,reviewed:rows.filter(x=>x.status==='reviewed').length,resolved:rows.filter(x=>x.status==='resolved').length};
  return shell(`<div class="section-head"><div><h1 class="page-title">Student Feedback</h1><div class="page-sub">Review complaints, technical issues and suggestions submitted after mock tests.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="loadFeedback()">🔄 Refresh</button></div></div><div class="grid stats feedback-stats"><div class="stat"><div class="label">NEW</div><div class="value">${counts.new}</div><div class="delta">Needs attention</div></div><div class="stat"><div class="label">REVIEWED</div><div class="value">${counts.reviewed}</div><div class="delta">Under consideration</div></div><div class="stat"><div class="label">RESOLVED</div><div class="value">${counts.resolved}</div><div class="delta">Closed items</div></div><div class="stat"><div class="label">TOTAL</div><div class="value">${rows.length}</div><div class="delta">Student submissions</div></div></div><div class="card"><div class="section-head"><div><h2>Recent submissions</h2><div class="sub">Newest feedback appears first. Student contact details are shown only when submitted.</div></div></div>${state.feedbackLoading?`<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>`:rows.length?`<div class="feedback-list">${rows.map(x=>`<article class="feedback-admin-item"><div class="feedback-admin-head"><div><div class="feedback-admin-title">${esc(x.category_label||x.category||'General feedback')}</div><div class="sub"><strong>${esc(x.student_name||'Student')}</strong> • ${esc(x.quiz_title||'Unknown CBT')} • ${esc(formatDateTime(x.created_at))}</div></div><span class="feedback-status status-${escAttr(x.status||'new')}">${esc((x.status||'new').replace(/^./,m=>m.toUpperCase()))}</span></div><div class="feedback-message">${esc(x.message||'')}</div>${x.contact?`<div class="feedback-contact">Contact: ${esc(x.contact)}</div>`:''}<div class="feedback-admin-actions"><span class="sub">Update status</span><select aria-label="Feedback status" onchange="updateFeedbackStatus('${escAttr(String(x.id))}',this.value)"><option value="new" ${(x.status||'new')==='new'?'selected':''}>New</option><option value="reviewed" ${x.status==='reviewed'?'selected':''}>Reviewed</option><option value="resolved" ${x.status==='resolved'?'selected':''}>Resolved</option></select></div></article>`).join('')}</div>`:`<div class="feedback-empty"><div class="feedback-empty-icon">💬</div><h3>No student feedback yet</h3><p>Completed mock tests will surface student complaints and suggestions here.</p></div>`}</div>`);
}
function analytics(){
  const attempts=state.attempts.filter(a=>a.status==='submitted'||!a.status),total=attempts.length,avg=total?Math.round(attempts.reduce((s,a)=>s+Number(a.percent||0),0)/total):0;
  const passCount=attempts.filter(a=>Number(a.percent)>=Number(a.pass_mark||50)).length,pass=total?Math.round(passCount*100/total):0;
  const unique=new Set(attempts.map(a=>a.device_id||a.student_name)).size;
  const bins=[0,20,40,60,80].map(low=>({low,high:low+20,count:attempts.filter(a=>Number(a.percent)>=low&&Number(a.percent)<low+20||(low===80&&Number(a.percent)===100)).length}));
  const quizRows=state.quizzes.map(q=>{const x=attempts.filter(a=>a.quiz_id===q.id),n=x.length,mean=n?Math.round(x.reduce((s,r)=>s+Number(r.percent||0),0)/n):0;return {q,count:n,mean,passRate:n?Math.round(x.filter(a=>Number(a.percent)>=Number(q.pass_mark||50)).length/n*100):0};});
  const ranked=[...quizRows].sort((a,b)=>b.count-a.count),largest=Math.max(1,...bins.map(b=>b.count));
  return shell(`<div class="section-head"><div><h1 class="page-title">Performance Analytics</h1><div class="page-sub">Participation, achievement, score distribution and individual question insights.</div></div></div><div class="grid stats gb-analytics-stats"><div class="stat"><div class="label">SUBMITTED ATTEMPTS</div><div class="value">${total}</div></div><div class="stat"><div class="label">UNIQUE LEARNERS</div><div class="value">${unique}</div></div><div class="stat"><div class="label">AVERAGE SCORE</div><div class="value">${avg}%</div></div><div class="stat"><div class="label">PASS RATE</div><div class="value">${pass}%</div></div></div>
    <div class="grid two gb-analytics-grid"><section class="card"><h2>Score distribution</h2><p class="sub">Share of submitted attempts in each score band.</p><div class="gb-score-histogram">${bins.map(b=>`<div class="gb-histogram-row"><span>${b.low}–${b.high===100?100:b.high-1}%</span><div><i style="width:${Math.max(b.count?5:0,b.count/largest*100)}%"></i></div><strong>${b.count}</strong></div>`).join('')}</div></section><section class="card"><h2>Most attempted CBTs</h2><p class="sub">Number of completed attempts by test.</p>${ranked.slice(0,8).map(x=>`<div class="gb-analytics-quiz"><span>${esc(x.q.title)}</span><strong>${x.count} attempt${x.count===1?'':'s'}</strong></div>`).join('')||'<div class="empty">No CBTs yet.</div>'}</section></div>
    <section class="card gb-analytics-detail"><div class="section-head"><div><h2>CBT performance breakdown</h2><p class="sub">Inspect per-test participation and the questions students find most difficult.</p></div></div><div class="table-wrap"><table class="table"><thead><tr><th>CBT</th><th>Attempts</th><th>Average</th><th>Pass rate</th><th>Question analytics</th></tr></thead><tbody>${quizRows.map(x=>`<tr><td>${esc(x.q.title)}</td><td>${x.count}</td><td>${x.mean}%</td><td>${x.passRate}%</td><td><button class="mini" onclick="showQuizAnalytics('${x.q.id}')">Inspect questions</button></td></tr>`).join('')||'<tr><td colspan="5">No CBTs yet.</td></tr>'}</tbody></table></div>${state.analyticsDetail?quizAnalyticsPanel():''}</section>`);
}
function quizAnalyticsPanel(){const r=state.analyticsDetail;if(r.loading)return '<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';if(r.error)return `<div class="notice">${esc(r.error)}</div>`;return `<section class="gb-question-analysis"><div class="section-head"><h3>${esc(r.title||'CBT')} — Question performance</h3><button class="mini" onclick="state.analyticsDetail=null;render()">Close</button></div><p class="sub">${r.attempts} completed attempts sampled · questions ranked by lowest accuracy first</p><div class="table-wrap"><table class="table"><thead><tr><th>Question</th><th>Topic</th><th>Answered</th><th>Correct</th><th>Accuracy</th></tr></thead><tbody>${(r.questions||[]).map(x=>`<tr><td>${esc(String(x.text||'').slice(0,170))}</td><td>${esc(x.topic||'General')}</td><td>${x.answered}</td><td>${x.correct}</td><td><strong>${x.accuracy}%</strong></td></tr>`).join('')||'<tr><td colspan="5">No submitted answers available.</td></tr>'}</tbody></table></div></section>`;}
async function showQuizAnalytics(id){const q=state.quizzes.find(x=>x.id===id);state.analyticsDetail={loading:true,title:q?.title||'CBT'};state.page='analytics';render();try{const r=await api('analytics-questions',{query:{quizId:id}});state.analyticsDetail={...r,title:q?.title||'CBT'};}catch(e){state.analyticsDetail={error:e.message||'Analytics could not load.'};}render();}
function settings(){return shell(`<div class="section-head"><div><h1 class="page-title">Platform Settings</h1><div class="page-sub">Manage administrator contact details and personalise the workspace.</div></div></div><div class="grid two"><div class="card"><h2>Administrator contact</h2><p class="sub">This number powers the WhatsApp contact button shown on Private quizzes, CBT Libraries and Question Pools. It is stored in the database, not embedded in the student pages.</p><div class="field" style="margin-top:16px"><label for="adminWhatsAppNumber">WhatsApp number (international format)</label><input id="adminWhatsAppNumber" inputmode="tel" autocomplete="tel" value="${escAttr(state.adminWhatsAppNumber||'')}" placeholder="2348156767275"><small class="sub">Use country code and digits only, e.g. 2348156767275. A Nigerian local number beginning with 0 is also accepted.</small></div><div class="toolbar end"><button class="btn btn-primary" onclick="savePlatformSettings()">Save contact number</button></div></div><div class="card settings-theme-card"><div><h2>Workspace appearance</h2><p class="sub">A consistent, accessible light interface is enabled for every student and administrator.</p></div><hr><h2>Gifted Brainz branding</h2><div class="sub">The platform identity uses the Gifted Brainz logo. AI keys and Supabase secrets stay on EdgeOne server environment variables, never in the browser interface.</div></div></div>`)}

async function savePlatformSettings(){const input=$('#adminWhatsAppNumber');if(!input)return;const value=String(input.value||'').trim();if(!value)return toast('Enter the administrator WhatsApp number.');try{const r=await api('platform-settings',{method:'PUT',body:{administratorWhatsAppNumber:value}});state.adminWhatsAppNumber=r.settings?.administratorWhatsAppNumber||'';input.value=state.adminWhatsAppNumber;toast('Administrator contact number saved.');}catch(e){toast(e.message||'Could not save the administrator contact number.')}}
function updateMockTitleCount(){const el=$('#qTitle'),hint=$('#gbMockTitleCount');if(el&&hint)hint.textContent=`${el.value.length}/75 characters · displayed on one line`; }
function newQuiz(){state.resourceActivationNewCode=null;state.modal={type:'quiz',quiz:null};renderModal();}
async function loadQuizQuestionContent(id){
  const quiz=state.quizzes.find(q=>String(q.id)===String(id));
  if(!quiz)throw new Error('CBT not found.');
  if(quiz.questionsLoaded&&Array.isArray(quiz.questions))return quiz.questions;
  if(quiz.questionLoadingPromise)return quiz.questionLoadingPromise;
  quiz.questionsLoading=true;
  quiz.questionsUnavailable=false;
  quiz.questionLoadingPromise=(async()=>{
    try{
      const result=await api('admin-quiz-questions',{query:{quizId:String(id)}});
      quiz.questions=Array.isArray(result.questions)?result.questions:[];
      quiz.question_count=Number.isFinite(Number(result.questionCount))?Math.max(0,Number(result.questionCount)):quiz.questions.length;
      quiz.questionsLoaded=true;
      return quiz.questions;
    }catch(error){
      quiz.questionsUnavailable=true;
      throw error;
    }finally{
      quiz.questionsLoading=false;
      quiz.questionLoadingPromise=null;
    }
  })();
  return quiz.questionLoadingPromise;
}
async function openQuizBuilder(id){
  const quiz=state.quizzes.find(q=>String(q.id)===String(id));
  if(!quiz)return toast('CBT not found.');
  state.builderSelectedIds=new Set();
  state.modal={type:'builder',quizId:String(id)};
  if(quiz.questionsLoaded&&Array.isArray(quiz.questions)){renderModal();return;}
  quiz.questionsUnavailable=false;
  quiz.questionsLoading=true;
  renderModal();
  try{await loadQuizQuestionContent(id);}
  catch(error){quiz.questionsUnavailable=true;toast(error.message||'CBT questions could not be loaded.');}
  finally{
    if(state.modal?.type==='builder'&&String(state.modal.quizId)===String(id))renderModal();
  }
}
async function editQuiz(id){
  state.resourceActivationNewCode=null;
  const quiz=state.quizzes.find(q=>String(q.id)===String(id));
  if(!quiz)return toast('CBT not found.');
  try{await loadQuizQuestionContent(id);}
  catch(error){toast(error.message||'CBT questions could not be loaded.');return;}
  state.modal={type:'quiz',quiz};renderModal();
  if(quiz.access_mode==='private'||quiz.settings?.paidAccess)loadResourceActivationCodes('quiz',id);
}
function newQuestion(){state.modal={type:'question',question:null};renderModal();}
function newQuestionForQuiz(quizId){state.modal={type:'question',question:{quiz_id:quizId,marks:1}};renderModal();setTimeout(()=>loadSectionOptions('mQuiz','mSection'),0);}
function findQuestionForEdit(id){return state.questions.find(q=>q.id===id)||state.quizzes.flatMap(q=>q.questions||[]).find(q=>q.id===id)||null;}
async function editQuestion(id){const local=findQuestionForEdit(id);if(local&&Object.prototype.hasOwnProperty.call(local,'image_data')){state.modal={type:'question',question:local};renderModal();return}try{const r=await api('question-get',{query:{id}});state.modal={type:'question',question:r.question||local};renderModal();}catch(e){toast(e.message)}}
function renderModal(){if(!state.modal){state.resourceActivationNewCode=null;$('#modalRoot').innerHTML='';return}const m=state.modal;if(m.type==='quiz'){$('#modalRoot').innerHTML=quizModal(m.quiz);return}if(m.type==='question'){$('#modalRoot').innerHTML=questionModal(m.question);if($('#mQuiz')?.value)setTimeout(()=>loadSectionOptions('mQuiz','mSection'),0);setTimeout(updateManualPreview,0);return}if(m.type==='add-question'){$('#modalRoot').innerHTML=addQuestionModal(m.questionId);return}if(m.type==='leaderboard'){$('#modalRoot').innerHTML=leaderboardModal(m.quizId);return}if(m.type==='library'){$('#modalRoot').innerHTML=libraryModal(m.library);return}if(m.type==='publish'){$('#modalRoot').innerHTML=publishModal(m.quizId);return}if(m.type==='builder'){$('#modalRoot').innerHTML=builderModal(m.quizId);return}if(m.type==='save-draft'){$('#modalRoot').innerHTML=saveDraftModal();return}if(m.type==='pool'){$('#modalRoot').innerHTML=poolModal(m.pool);return}if(m.type==='poolTopic'){$('#modalRoot').innerHTML=poolTopicModal(m.poolId,m.topicId);if(state.poolTopicQuestions[m.topicId]===undefined)loadPoolTopicQuestions(m.topicId);return}if(m.type==='poolQuestion'){$('#modalRoot').innerHTML=poolQuestionModal(m.poolId,m.topicId,m.question);setTimeout(updatePoolManualPreview,0);return}}
function builderModal(id){
  const q=state.quizzes.find(x=>x.id===id);if(!q)return '';
  const qs=Array.isArray(q.questions)?q.questions:[];
  const sel=state.builderSelectedIds;
  const all=qs.length>0&&qs.every(x=>sel.has(String(x.id)));
  const moveSecs=q.sections||[];
  const questionContent=q.questionsLoading
    ?'<div class="gb-portal-loading"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading questions...</span></div>'
    :q.questionsUnavailable
      ?'<div class="notice">The questions could not be loaded. Your CBT and saved questions are safe. <button type="button" class="mini" onclick="openQuizBuilder(&quot;'+escAttr(id)+'&quot;)">Retry loading questions</button></div>'
      :qs.map((x,i)=>`<div class="quiz-row"><div style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-builder-q-select ${sel.has(String(x.id))?'checked':''} onchange="toggleBuilderSelection('${x.id}')"><div><b>${i+1}. ${questionStemHtml(x.text)}</b><div class="sub">${esc(x.type||'multiple_choice')} • ${Number(x.marks||1)} mark${Number(x.marks||1)==1?'':'s'} • ${esc(moveSecs.find(s=>s.id===x.section_id)?.title||'Section unavailable')}</div></div></div><button class="mini" onclick="editQuestion('${x.id}')">✏️ Edit</button><button class="mini danger-mini" onclick="deleteQuizQuestion('${x.id}')">🗑️ Delete</button></div>`).join('')||'<div class="empty">No questions yet.</div>';
  return `<div class="modal-backdrop"><div class="modal modal-wide"><div class="modal-head"><div><h2>🧩 Build ${esc(q.title)}</h2><div class="sub">Add questions now. You can build this CBT manually, with Groq AI, or import from a document.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="builder-grid"><button class="builder-card" onclick="closeModal();newQuestionForQuiz('${id}')"><b>✍️ Add manually</b><span>Create and edit a question yourself.</span></button><button class="builder-card" onclick="closeModal();openAiForQuiz('${id}')"><b>🤖 Generate with AI</b><span>Generate questions with Groq and save them directly to this CBT.</span></button><button class="builder-card" onclick="closeModal();openAiForQuiz('${id}');setTimeout(()=>document.getElementById('docFile')?.click(),100)"><b>📄 Import PDF / document</b><span>Extract questions for review; images are preserved.</span></button></div><div class="subsection builder-question-list"><div class="section-head"><div><h3>Questions</h3><div class="sub">${quizQuestionCount(q)} question${quizQuestionCount(q)===1?'':'s'} across ${moveSecs.length} section${moveSecs.length===1?'':'s'}.</div></div><button class="mini" onclick="closeModal();state.modal={type:'quiz',quiz:state.quizzes.find(x=>x.id==='${id}')};renderModal()">Manage sections</button></div><div class="bulk-toolbar"><label class="check"><input type="checkbox" data-builder-select-all ${all?'checked':''} onchange="toggleAllBuilder(this.checked)"> Select all</label><span class="sub" data-builder-selection-count>${sel.size} selected</span><button class="mini danger-mini" data-builder-bulk-delete onclick="bulkDeleteBuilderQuestions()" ${sel.size?'':'disabled'}>🗑️ Delete selected</button><select id="builderMoveSection" data-builder-move-section ${sel.size?'':'disabled'}><option value="">Move to section…</option>${moveSecs.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('')}</select><button class="mini" onclick="moveBuilderQuestions()" ${sel.size?'':'disabled'}>Move selected</button></div>${questionContent}</div><div class="toolbar end"><button class="btn btn-primary" onclick="closeModal()">Done</button></div></div></div>`;
}
function quizCoverPreviewHtml(value){const src=safeImageSrc(value);return src?`<img src="${escAttr(src)}" alt="Quiz cover image preview"><span>Student cover page preview</span>`:'<div class="gb-quiz-cover-preview-empty">No custom image selected. The branded Gifted Brainz cover will be used.</div>';}
function updateQuizCoverPreview(){const box=$('#qCoverImagePreview');if(box)box.innerHTML=quizCoverPreviewHtml($('#qCoverImage')?.value||'');}
function clearQuizCoverImage(){const input=$('#qCoverImage');if(input)input.value='';updateQuizCoverPreview();}
function quizModal(q){const s=q?.settings||{};const fields=q?.student_fields||DEFAULT_STUDENT_FIELDS;const sections=q?.sections||[];const rawMaxAttempts=s.maxAttempts;const unlimitedAttempts=rawMaxAttempts===null||rawMaxAttempts===0||String(rawMaxAttempts).toLowerCase()==='unlimited';const maxAttemptsValue=unlimitedAttempts?1:Math.max(1,Number(rawMaxAttempts)||1);const quizAccess=(s.paidAccess===true?'private':(q?.access_mode||'public'));return `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal modal-wide"><div class="modal-head"><div><h2>${q?'✏️ Edit Quiz':'➕ Create CBT'}</h2><div class="sub">The CBT identity is separate from subjects/topics.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="form-grid" style="margin-top:18px"><div class="field full"><label>Quiz title *</label><input id="qTitle" maxlength="75" oninput="updateMockTitleCount()" value="${escAttr(q?.title||'')}" placeholder="e.g. UTME 2027 Full Mock Examination"><small id="gbMockTitleCount" class="sub">Maximum 75 characters. Long titles display on one line.</small></div><div class="field full"><label>Description</label><textarea id="qDescription" rows="3" placeholder="Tell students what this CBT covers.">${esc(q?.description||'')}</textarea></div><div class="field full gb-quiz-cover-field"><label>Quiz cover image (optional)</label><div class="daily-media-upload"><input type="url" id="qCoverImage" oninput="updateQuizCoverPreview()" placeholder="Paste an image HTTPS URL or upload a file" value="${escAttr(s.coverImageUrl||'')}"><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onchange="dailyUploadMedia(this,'qCoverImage')"><span>Max 3 MB · JPEG, PNG, WebP, GIF</span></div><div id="qCoverImagePreview" class="gb-quiz-cover-preview" aria-live="polite">${quizCoverPreviewHtml(s.coverImageUrl||'')}</div><div class="toolbar"><button type="button" class="btn btn-ghost" onclick="clearQuizCoverImage()">Remove cover image</button></div><small class="sub">This image appears on the student-facing quiz cover before they start the assessment. Leave it blank to use the default Gifted Brainz cover.</small></div><div class="field full"><label>Quiz access</label><select id="qAccessMode"><option value="public" ${quizAccess==='public'?'selected':''}>Public — free access with link</option><option value="private" ${quizAccess==='private'?'selected':''}>Private — activation code required</option></select><small class="sub">Private CBTs require a reusable activation code. The same code can be entered on any device; no device ID is required.</small></div><div class="field full"><label>Instructions</label><textarea id="qInstructions" rows="4" placeholder="Instructions shown immediately before the test starts.">${esc(q?.instructions||'')}</textarea></div><div class="field full"><label for="qAssessmentMode">Assessment mode</label><select id="qAssessmentMode"><option value="practice" ${(s.assessmentMode||'practice')!=='study'?'selected':''}>Practice Mode — timed, answers after submission</option><option value="study" ${s.assessmentMode==='study'?'selected':''}>Study Mode — no timer, immediate explanations</option></select><small class="sub">Study Mode has no countdown. Correct answers and explanations appear after each selection.</small></div><div class="field"><label>Duration (minutes — Practice Mode)</label><input id="qDuration" type="number" min="1" value="${q?.duration||60}"></div><div class="field"><label>Pass mark (%)</label><input id="qPass" type="number" min="0" max="100" value="${q?.pass_mark??50}"></div></div><div class="settings-panel hub-cbt-schedule-editor"><h3>🗓️ Assessment availability</h3><p class="sub">Optionally schedule when students may begin the CBT. Before opening, the shared link shows a live countdown. After closing, new attempts are blocked. Leave both fields blank for an assessment that is always open. Times are in West Africa Time (WAT, UTC+1).</p><div class="form-grid"><div class="field"><label for="qStartAt">Opening date &amp; time (WAT)</label><input id="qStartAt" type="datetime-local" value="${cbtWatInput(s.startAt)}"></div><div class="field"><label for="qEndAt">Closing date &amp; time (WAT)</label><input id="qEndAt" type="datetime-local" value="${cbtWatInput(s.endAt)}"></div></div></div><div class="settings-panel"><h3>CBT settings</h3><div class="form-grid" style="margin:0 0 12px"><div class="field"><label>Total marks (optional)</label><input id="qTotalMarks" type="number" min="0.01" step="0.01" value="${s.totalMarks||''}" oninput="updateMarksPreview()" placeholder="Optional"><label class="check" style="margin-top:8px"><input id="setEqualMarks" type="checkbox" ${s.equalMarks?'checked':''} onchange="updateMarksPreview()"> Distribute total marks equally</label></div><div class="field"><label>Maximum attempts</label><input id="qMaxAttempts" type="number" min="1" max="10000" step="1" value="${maxAttemptsValue}" ${unlimitedAttempts?'disabled':''}><label class="check" style="margin-top:8px"><input id="setUnlimitedAttempts" type="checkbox" ${unlimitedAttempts?'checked':''} onchange="toggleUnlimitedAttempts()"> Unlimited attempts</label><div class="sub" style="margin-top:6px">Leave unlimited on to allow as many attempts as the student wants.</div></div></div><div class="settings-grid"><label class="check"><input id="setResult" type="checkbox" ${s.resultEnabled!==false?'checked':''}> Enable student result</label><label class="check"><input id="setLeaderboard" type="checkbox" ${s.leaderboardEnabled!==false?'checked':''}> Enable student leaderboard</label><label class="check"><input id="setShuffleQ" type="checkbox" ${s.shuffleQuestions?'checked':''}> Shuffle questions</label><label class="check"><input id="setShuffleO" type="checkbox" ${s.shuffleOptions?'checked':''}> Shuffle options</label><label class="check"><input id="setReview" type="checkbox" ${s.reviewEnabled!==false?'checked':''}> Enable corrections/review</label></div><div id="marksDistributionPreview" class="sub">Equal distribution is off. Each question uses its own mark value.</div></div><div class="subsection"><div class="section-head"><div><h3>Student information form</h3><div class="sub">Collect extra details without exposing them on the leaderboard.</div></div><button class="mini" onclick="addFieldRow()">➕ Add field</button></div><div id="fieldRows">${fields.map((f,i)=>fieldRow(f,i)).join('')}</div></div><div class="subsection"><div class="section-head"><div><h3>Sections <span class="required">*</span></h3><div class="sub">Add a section for each subject. Optionally let students choose their own combination, with compulsory subjects.</div></div><button class="mini" onclick="addSectionRow()">➕ Add section</button></div><div class="gb-subject-config settings-panel"><label class="check"><input type="checkbox" id="gbSubjectChoiceEnabled" ${s.subjectChoiceEnabled?'checked':''} onchange="gbRefreshChoiceEditor()"> Allow students to choose their subject sections</label><div id="gbSubjectChoiceFields" ${s.subjectChoiceEnabled?'':'hidden'}><label for="gbMaxSubjects">Maximum subjects each student can select (including compulsory subjects)</label><input id="gbMaxSubjects" type="number" min="1" max="30" value="${s.maxSubjects||4}" inputmode="numeric"><small>Select <b>Compulsory</b> beside a section to require it. Students cannot deselect compulsory subjects.</small></div></div><div id="sectionRows">${sections.map((x,i)=>sectionRow({...x,gbRequired:(s.compulsorySectionIds||[]).includes(String(x.id))},i)).join('')||`<div class="notice">You have not completed this. Please add at least one section before continuing.</div>`}</div><div id="sectionMarksTotal" class="sub" style="margin-top:10px;font-weight:800"></div></div>${q?resourceActivationAdminPanel('quiz',q.id,'CBT'):''}${q?`<div class="toolbar"><button class="btn btn-light" onclick="openQuizBuilder('${q.id}')">🧩 Question Builder</button></div>`:''}<div class="toolbar end"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveQuizForm('${q?.id||''}')">${q?'Save changes':'Create CBT'}</button></div></div></div>`}
function fieldRow(f,i){return `<div class="field-row" data-field-row><input data-f-label value="${escAttr(f.label)}" placeholder="Field label"><select data-f-type><option value="text" ${f.type==='text'?'selected':''}>Text</option><option value="tel" ${f.type==='tel'?'selected':''}>Phone</option><option value="email" ${f.type==='email'?'selected':''}>Email</option><option value="number" ${f.type==='number'?'selected':''}>Number</option></select><label class="tiny-check"><input data-f-required type="checkbox" ${f.required?'checked':''}> Required</label><label class="tiny-check"><input data-f-leaderboard type="checkbox" ${f.leaderboard?'checked':''} ${f.key==='full_name'?'checked':''}> Leaderboard</label><button class="mini danger-mini" onclick="this.closest('[data-field-row]').remove()">×</button></div>`}
function sectionRow(x,i){return `<div class="section-row" data-section-row data-id="${x.id||''}"><input data-s-title value="${escAttr(x.title||'')}" placeholder="Section title"><input data-s-desc value="${escAttr(x.description||'')}" placeholder="Description"><input data-s-marks type="number" min="0" step="1" value="${x.marks==null?'':x.marks}" placeholder="Marks (e.g. 100)" oninput="updateSectionMarksTotal()"><label class="tiny-check gb-required-section"><input type="checkbox" data-s-required ${x.gbRequired?'checked':''}> Compulsory</label><button class="mini danger-mini" onclick="this.closest('[data-section-row]').remove()">×</button></div>`}
function gbRefreshChoiceEditor(){const panel=$('#gbSubjectChoiceFields');if(panel)panel.hidden=!$('#gbSubjectChoiceEnabled')?.checked;}
function updateManualPreview(){
  const box=$('#manualQuestionPreview'); if(!box)return;
  const text=$('#mText')?.value?.trim()||'Question preview';
  const type=$('#mType')?.value||'multiple_choice';
  const passage=$('#mPassage')?.value?.trim()||'';
  const title=$('#mPassageTitle')?.value?.trim()||'Passage';
  const opts=[0,1,2,3].map(i=>$(`#mOpt${i}`)?.value?.trim()||`Option ${String.fromCharCode(65+i)}`);
  const answer=Number($('#mAnswer')?.value);
  const explanation=$('#mExplanation')?.value?.trim()||'';
  const image=safeImageSrc($('#mImageData')?.value);
  box.innerHTML=`<div class="preview-label">LIVE STUDENT PREVIEW</div>${type==='passage'&&passage?`<div class="passage-preview"><b>📖 ${mathHtml(title)}</b><div>${passageParagraphsHtml(passage)}</div></div>`:''}<div class="question-title">${questionStemHtml(text)}</div>${image?`<img class="question-image" src="${escAttr(image)}" alt="Question diagram preview">`:''}<div class="option-list">${opts.map((o,j)=>`<div class="option ${j===answer?'correct':''}"><b>${String.fromCharCode(65+j)}.</b> ${mathHtml(o)}</div>`).join('')}</div>${explanation?`<div class="preview-explanation"><b>Explanation:</b> ${richHtml(explanation,'smart')}</div>`:''}`;
  renderMath(box);
}
function updateMarksPreview(){
  const box=$('#marksDistributionPreview'); if(!box)return;
  const total=Number($('#qTotalMarks')?.value); const equal=$('#setEqualMarks')?.checked;
  const quiz=state.modal?.quiz; const count=quiz?.questions?.length||0;
  if(equal&&Number.isFinite(total)&&total>0&&count){
    const each=total/count; box.textContent=`${total} ÷ ${count} questions = ${each.toFixed(2).replace(/\.00$/,'')} mark${Math.abs(each-1)<1e-9?'':'s'} per question.`;
  }else if(equal){box.textContent='Add questions to this CBT to preview the equal mark distribution.';}
  else box.textContent='Equal distribution is off. Each question uses its own mark value.';
}
function questionModal(q){const type=q?.type||'multiple_choice';return `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-head"><div><h2>${q?'Edit Question':'Add Question Manually'}</h2><div class="sub">Build a reusable item for the Gifted Brainz question bank.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="form-grid" style="margin-top:18px"><div class="field"><label>Question type</label><select id="mType" onchange="togglePassageFields()"><option value="multiple_choice" ${type==='multiple_choice'?'selected':''}>Multiple choice</option><option value="passage" ${type==='passage'?'selected':''}>Passage-based</option></select></div><div class="field"><label>Subject</label><input id="mSubject" value="${escAttr(q?.subject||'')}" placeholder="e.g. English Language"></div><div class="field"><label>Topic</label><input id="mTopic" value="${escAttr(q?.topic||'')}" placeholder="e.g. Comprehension"></div><div class="field"><label>Difficulty</label><select id="mDifficulty"><option ${q?.difficulty==='Easy'?'selected':''}>Easy</option><option ${q?.difficulty==='Medium'||!q?'selected':''}>Medium</option><option ${q?.difficulty==='Hard'?'selected':''}>Hard</option></select></div><div class="field"><label>Save directly to CBT (optional)</label><select id="mQuiz" onchange="loadSectionOptions('mQuiz','mSection')"><option value="">Question Bank only</option>${state.quizzes.map(x=>`<option value="${x.id}" ${q?.quiz_id===x.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select></div><div class="field"><label>Section</label><select id="mSection"><option value="${q?.section_id||''}">${esc(q?.section_id?(state.quizzes.find(x=>x.id===q.quiz_id)?.sections?.find(z=>z.id===q.section_id)?.title||'Selected section'):'Select a section')}</option></select></div><div class="field full"><label>Question *</label><textarea id="mText" rows="4" placeholder="Enter the question." oninput="updateManualPreview()">${esc(q?.text||'')}</textarea></div><div id="passageFields" class="field full ${type==='passage'?'':'hidden'}"><label>Passage</label><input id="mPassageTitle" value="${escAttr(q?.passage_title||'')}" placeholder="Passage title" oninput="updateManualPreview()"><textarea id="mPassage" rows="7" placeholder="Paste the passage here." oninput="updateManualPreview()">${esc(q?.passage_content||'')}</textarea></div>${[0,1,2,3].map(i=>`<div class="field"><label>Option ${String.fromCharCode(65+i)}</label><input id="mOpt${i}" value="${escAttr(q?.options?.[i]||'')}" placeholder="Option ${String.fromCharCode(65+i)}" oninput="updateManualPreview()"></div>`).join('')}<div class="field"><label>Correct answer</label><select id="mAnswer" onchange="updateManualPreview()">${[0,1,2,3].map(i=>`<option value="${i}" ${Number(q?.answer)===i?'selected':''}>${String.fromCharCode(65+i)}</option>`).join('')}</select></div><div class="field"><label>Marks</label><input id="mMarks" type="number" min="0.01" step="0.01" value="${q?.marks??1}"></div><div class="field full"><label>Question diagram/image</label><input id="mImage" type="file" accept="image/*" onchange="previewQuestionImage(this)"><input id="mImageData" type="hidden" data-cleared="false" value="${escAttr(q?.image_data||'')}">${safeImageSrc(q?.image_data)?`<img class="question-image" id="mImagePreview" src="${escAttr(safeImageSrc(q.image_data))}" alt="Question diagram"><button class="mini danger-mini" type="button" onclick="clearQuestionImage()">Remove diagram</button>`:''}${q?.image_omitted?`<div class="notice" style="margin-top:10px">An existing diagram is stored but is too large to load into the editor. It will be preserved unless you replace or remove it.</div>`:''}</div><div class="field full"><label>Explanation</label><textarea id="mExplanation" rows="3" placeholder="Explain why the answer is correct." oninput="updateManualPreview()">${esc(q?.explanation||'')}</textarea></div><div id="manualQuestionPreview" class="question-live-preview"></div></div><div class="toolbar end"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveManualQuestion('${q?.id||''}')">Save Question</button></div></div></div>`}
function addQuestionModal(qid){return `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-head"><div><h2>Add to CBT</h2><div class="sub">Choose the destination CBT and section.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="form-grid" style="margin-top:18px"><div class="field full"><label>CBT</label><select id="addQuiz">${state.quizzes.map(q=>`<option value="${q.id}" ${state.builderQuizId===q.id?'selected':''}>${esc(q.title)}</option>`).join('')}</select></div><div class="field full"><label>Section</label><select id="addSection"><option value="">Select a section</option></select></div></div><div class="toolbar end"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveAddQuestion('${qid}')">Add question</button></div></div></div>`}
function quizCurrentTotal(q){
  const settings=q?.settings||{};
  if(settings.equalMarks&&Number(settings.totalMarks)>0)return Number(settings.totalMarks);
  const sections=q?.sections||[];
  if(q?.questionsLoaded!==true){
    if(sections.length&&sections.every(section=>section.marks!==null&&section.marks!==undefined&&section.marks!=='')){
      return sections.reduce((sum,section)=>sum+Math.max(0,Number(section.marks)||0),0);
    }
    return quizQuestionCount(q);
  }
  if(sections.some(section=>section.marks!==null&&section.marks!==undefined&&section.marks!=='')){
    return sections.reduce((sum,section)=>{
      if(section.marks!==null&&section.marks!==undefined&&section.marks!=='')return sum+Math.max(0,Number(section.marks)||0);
      return sum+(q?.questions||[]).filter(question=>String(question.section_id)===String(section.id)).reduce((total,question)=>total+Math.max(0.01,Number(question.marks)||1),0);
    },0);
  }
  return (q?.questions||[]).reduce((sum,question)=>sum+Math.max(0.01,Number(question.marks)||1),0);
}
function quizScoreDisplay(q,row){const storedTotal=Number(row?.total);const storedScore=Number(row?.score);if(Number.isFinite(storedTotal)&&storedTotal>0&&Number.isFinite(storedScore))return {score:Math.max(0,storedScore),total:storedTotal};const fallbackTotal=quizCurrentTotal(q)||0;return {score:0,total:fallbackTotal};}
function currentLibraryQuizIds(id){const lib=state.libraries.find(x=>x.id===id);return new Set((lib?.items||[]).map(x=>String(x.quiz_id)));}
function libraryPublicLink(slug){return `${location.origin}${location.pathname}?library=${encodeURIComponent(slug)}`;}
function studentMetadataHtml(row){const entries=Object.entries(row?.studentData||row?.student_data||{}).filter(([k,v])=>k!=='full_name'&&String(v||'').trim());return entries.length?`<details class="student-metadata"><summary>Additional details (${entries.length})</summary>${entries.map(([k,v])=>`<div><b>${esc(k.replaceAll('_',' '))}:</b> ${esc(String(v))}</div>`).join('')}</details>`:'';}
function leaderboardName(row){return String(row?.name??row?.student_name??row?.studentData?.full_name??row?.student_data?.full_name??'Student').trim()||'Student';}
function leaderboardRowsForQuiz(id){const q=state.quizzes.find(x=>x.id===id);const source=state.leaderboards?.[id]||state.attempts.filter(a=>a.quiz_id===id&&a.status==='submitted');const first=new Map();source.forEach(row=>{const key=String(row.device_id||row.student_key||row.id);const cur=first.get(key);const rowNo=Number(row?.attempt_no||0),curNo=Number(cur?.attempt_no||0);const rowDate=Date.parse(row?.submitted_at||'')||0,curDate=Date.parse(cur?.submitted_at||'')||0;if(!cur||(rowNo>0&&(!curNo||rowNo<curNo))||((!rowNo||!curNo||rowNo===curNo)&&rowDate>0&&(!curDate||rowDate<curDate)))first.set(key,row);});return [...first.values()].map(row=>({...row,name:leaderboardName(row),...quizScoreDisplay(q,row)})).slice().sort((a,b)=>Number(b.percent)-Number(a.percent)||Number(a.time_used??a.timeUsed??1e9)-Number(b.time_used??b.timeUsed??1e9)||String(a.id||'').localeCompare(String(b.id||'')));}
async function refreshLeaderboard(quizId,rerender=true){
  const q=state.quizzes.find(x=>x.id===quizId);
  if(!q)throw new Error('CBT not found.');
  const r=await api('admin-leaderboard',{query:{id:quizId,limit:5000}});
  state.leaderboards=state.leaderboards||{};
  state.leaderboards[quizId]=(Array.isArray(r.leaderboard)?r.leaderboard:[]).map(row=>({...row,name:leaderboardName(row)}));
  if(rerender&&state.modal?.type==='leaderboard'&&state.modal.quizId===quizId)renderModal();
  return state.leaderboards[quizId];
}
// Abstract placeholder avatar built only from a circle + two curved shapes —
// deliberately not the generic grey-circle "unknown person" silhouette icon.
// No photo upload exists in this app, so every entrant gets one of these;
// the colour varies by name so a long list doesn't look identical, while the
// podium's top 3 get the gold/silver/bronze treatment to match their medal.
function gbAvatarHtml(name,size){
  const palettes=['gb-ava-1','gb-ava-2','gb-ava-3','gb-ava-4','gb-ava-5'];
  let seed=0;for(const ch of String(name||''))seed+=ch.charCodeAt(0);
  const cls=size==='gold'?'gb-ava-gold':size==='silver'?'gb-ava-silver':size==='bronze'?'gb-ava-bronze':palettes[seed%palettes.length];
  const big=size==='gold'||size==='silver'||size==='bronze'?' gb-avatar-lg':'';
  return `<span class="gb-avatar ${cls}${big}" aria-hidden="true"></span>`;
}
function leaderboardTime(row){const seconds=Number(row?.timeUsed??row?.time_used);if(!Number.isFinite(seconds)||seconds<0)return '—';const sec=Math.round(seconds);return `${Math.floor(sec/3600)?Math.floor(sec/3600)+'h ':''}${Math.floor(sec%3600/60)}m ${String(sec%60).padStart(2,'0')}s`;}
function leaderboardListHtml(rows,{admin=false,quizId='',emptyText='No submitted results yet.'}={}){
  if(!rows.length)return `<div class="leaderboard-empty-new">${esc(emptyText)}</div>`;
  const top=rows.slice(0,3);
  const podiumOrder=[top[1],top[0],top[2]].filter(Boolean);
  const podium=`<div class="gb-podium" role="list" aria-label="Top three performers">${podiumOrder.map(a=>{
    const rank=rows.indexOf(a)+1,kind=rank===1?'first':rank===2?'second':'third';
    const avaTone=rank===1?'gold':rank===2?'silver':'bronze';
    return `<article class="gb-podium-spot ${kind}" role="listitem"><div class="gb-medal">${rank===1?'👑':rank===2?'🥈':'🥉'}</div><div class="gb-podium-person">${gbAvatarHtml(leaderboardName(a),avaTone)}<strong>${esc(leaderboardName(a))}</strong><span>${scoreOverTotalLabel(a.score,a.total)} · ${percentLabel(a.percent)}</span><small class="gb-rank-time">⏱ ${esc(leaderboardTime(a))}</small>${admin?studentMetadataHtml(a):''}</div><div class="gb-podium-block"><span>${rank}</span><small>${rank===1?'CHAMPION':rank===2?'RUNNER UP':'THIRD'}</small></div></article>`;
  }).join('')}</div>`;
  const remaining=rows.slice(3);
  return `<section class="gb-leaderboard-compact"><div class="gb-podium-heading"><div><span class="eyebrow">HALL OF EXCELLENCE</span><h3>Top performers</h3></div><span class="gb-entrant-counter">${rows.length} participant${rows.length===1?'':'s'}</span></div>${podium}<div class="gb-rank-heading"><h3>Full rankings</h3><small>First attempts only • ranked by score, then time</small></div><div class="gb-rank-columns ${admin?'admin':''}" aria-hidden="true"><span>Rank</span><span></span><span>Learner</span><span>Score</span><span>Accuracy</span><span>Time</span>${admin?'<span>Student details</span><span>Actions</span>':''}</div><div class="gb-rank-list">${remaining.map((x,i)=>{
    const rank=i+4,name=leaderboardName(x),action=admin?`<button class="mini danger-mini leaderboard-remove-btn" onclick="${escAttr(`deleteLeaderboardStudent(${JSON.stringify(String(x.id))},${JSON.stringify(name)},${JSON.stringify(String(quizId))})`)}">Remove</button>`:'';
    return `<article class="gb-rank-row" ${i>=7?'hidden':''} data-more-rank><span class="gb-rank-number">${rank}</span>${gbAvatarHtml(name)}<strong>${esc(name)}</strong><span class="gb-rank-score">${scoreOverTotalLabel(x.score,x.total)}</span><b class="gb-rank-percent">${percentLabel(x.percent)}</b><span class="gb-rank-time">⏱ ${esc(leaderboardTime(x))}</span>${admin?studentMetadataHtml(x):''}${action}</article>`;
  }).join('')||'<div class="gb-rank-empty">Every participant is on the podium!</div>'}</div>${remaining.length>7?`<button class="btn btn-ghost gb-rank-more" onclick="showMoreLeaderboard(this)">View more rankings</button>`:''}</section>`;
}
function showMoreLeaderboard(button){const root=button.closest('.gb-leaderboard-compact');const more=[...root.querySelectorAll('[data-more-rank][hidden]')];more.slice(0,10).forEach(n=>n.hidden=false);if(more.length<=10)button.remove();}
function leaderboardModal(id){
  const q=state.quizzes.find(x=>x.id===id);
  const rows=leaderboardRowsForQuiz(id);
  return `<div class="modal-backdrop leaderboard-page-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal modal-wide leaderboard-modal official-leaderboard">
    <div class="official-leaderboard-header">${officialLogoHtml()}<div class="official-kicker">OFFICIAL RESULTS</div><h2>${esc(q?.title||'Assessment')}</h2><div class="official-heading">LEADERBOARD</div><p class="official-leaderboard-caption">Verified assessment rankings · Highest scores first</p><div class="official-subheading">ALL PARTICIPANTS • ${rows.length}</div></div>
    <div class="leaderboard-admin-toolbar"><div class="leaderboard-admin-copy"><b>Administrator controls</b><span>Refresh, release results, clear the board or export a poster.</span></div><div class="toolbar leaderboard-head-actions"><button class="btn btn-ghost" onclick="refreshLeaderboard('${id}')">🔄 Refresh</button><button class="btn btn-ghost" onclick="releaseResultLink('${id}')">🔗 ${q?.result_released?'Copy Result Link':'Release Result Link'}</button><button class="btn btn-ghost" onclick="clearLeaderboard('${id}')">Clear leaderboard</button><button class="close official-close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div></div>
    <div class="leaderboard-export-bar"><div><b>Export official leaderboard</b><span>Choose how many top performers to include in the exported image.</span></div><div class="leaderboard-export-controls"><label>Top <select id="lbExportCount-${id}">${[5,10,15,20,25,50,100].filter(n=>n<=Math.max(100,rows.length||100)).map(n=>`<option value="${n}" ${n===10?'selected':''}>${n}</option>`).join('')}</select></label><button class="btn btn-primary" onclick="exportLeaderboardImage('${id}')" ${rows.length?'':'disabled'}>🖼 Export as Image</button></div></div>
    ${leaderboardListHtml(rows,{admin:true,quizId:id})}
  </div></div>`;
}
function scrollLeaderboard(id,direction=1){const el=document.getElementById(`lbScroll-${id}`);if(!el)return;const amount=Math.max(220,Math.round(el.clientHeight*0.82));el.scrollBy({top:(direction>0?amount:-amount),behavior:'smooth'});el.focus?.({preventScroll:true});}

async function exportLeaderboardImage(id){
  try{
    const q=state.quizzes.find(x=>x.id===id);
    if(!q){toast('CBT not found.');return}
    const count=Math.max(1,Math.min(100,Number(document.getElementById(`lbExportCount-${id}`)?.value)||10));
    const source=await refreshLeaderboard(id,false);
    const rows=source.slice(0,count).map((row,index)=>({...row,name:leaderboardName(row),rank:index+1}));
    if(!rows.length){toast('There are no submitted results to export.');return}
    if(document.fonts?.ready)try{await document.fonts.ready}catch{}

    const dpr=Math.min(window.devicePixelRatio||1,2);
    const width=1080,pad=72,headerH=300,podiumH=260,columnH=60,rowH=72,footerH=112;
    const height=headerH+podiumH+columnH+(Math.max(0,rows.length-3)*rowH)+footerH+36;
    const canvas=document.createElement('canvas');canvas.width=width*dpr;canvas.height=height*dpr;
    const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Your browser could not create the leaderboard image.');
    ctx.scale(dpr,dpr);ctx.textBaseline='middle';
    const navy='#0B2D5C',gold='#D8A52B',paper='#FFFFFF',pale='#E8EEF5',ink='#172B45',muted='#63758A';
    ctx.fillStyle=paper;ctx.fillRect(0,0,width,height);
    ctx.fillStyle=navy;ctx.fillRect(0,0,width,headerH);
    ctx.fillStyle=gold;ctx.fillRect(0,0,12,headerH);

    const logo=await new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src='assets/icon.png';});
    if(logo){
      const box=118,x=pad,y=48;ctx.fillStyle=paper;roundRect(ctx,x,y,box,box,8);ctx.fill();
      const scale=Math.min((box-16)/logo.naturalWidth,(box-16)/logo.naturalHeight);
      const w=logo.naturalWidth*scale,h=logo.naturalHeight*scale;ctx.drawImage(logo,x+(box-w)/2,y+(box-h)/2,w,h);
    }
    const textX=logo?pad+150:pad;
    ctx.textAlign='left';ctx.fillStyle='#F1D477';ctx.font="700 18px 'Fira Sans', Arial, sans-serif";ctx.fillText('GIFTED BRAINZ ASSESSMENT HUB',textX,72);
    ctx.fillStyle=paper;ctx.font="400 46px 'DM Serif Display', Georgia, serif";
    const rawTitle=String(q.title||'Assessment');drawExportName(ctx,rawTitle,textX,122,width-textX-pad,"400 46px 'DM Serif Display', Georgia, serif",paper);
    ctx.fillStyle='#DCE6F1';ctx.font="500 18px 'Fira Sans', Arial, sans-serif";ctx.fillText('Official leaderboard',textX,163);
    ctx.fillStyle=gold;ctx.fillRect(pad,210,width-pad*2,2);
    ctx.fillStyle=paper;ctx.font="400 30px 'DM Serif Display', Georgia, serif";ctx.fillText(`Top ${rows.length} Results`,pad,252);
    ctx.textAlign='right';ctx.fillStyle='#DCE6F1';ctx.font="600 15px 'Fira Sans', Arial, sans-serif";ctx.fillText(new Date().toLocaleDateString('en-NG',{day:'2-digit',month:'short',year:'numeric'}),width-pad,252);

    // Draw a true three-place podium in the exported poster (not a screenshot).
    ctx.fillStyle='#F3F7FC';ctx.fillRect(0,headerH,width,podiumH);
    const podiums=[{row:rows[1],rank:2,x:138,w:240,h:104,color:'#9AADC3',symbol:'II'},
      {row:rows[0],rank:1,x:420,w:240,h:152,color:'#C7A04C',symbol:'I'},
      {row:rows[2],rank:3,x:702,w:240,h:82,color:'#B78667',symbol:'III'}].filter(p=>p.row);
    for(const p of podiums){
      const baseY=headerH+podiumH-24,topY=baseY-p.h;
      ctx.fillStyle=p.color;roundRect(ctx,p.x,topY,p.w,p.h,14);ctx.fill();
      ctx.fillStyle='#FFFFFF';ctx.font="700 42px 'Fira Sans', Arial";ctx.textAlign='center';ctx.fillText(p.symbol,p.x+p.w/2,topY+47);
      ctx.fillStyle='#173451';ctx.font="700 18px 'Fira Sans', Arial";ctx.textAlign='center';
      drawExportName(ctx,p.row.name,p.x+p.w/2,topY-52,200,"700 18px 'Fira Sans', Arial",'#173451');
      ctx.fillStyle='#5D718C';ctx.font="600 16px 'Fira Sans', Arial";ctx.fillText(`${percentLabel(p.row.percent)} · ${scoreOverTotalLabel(p.row.score,p.row.total)}`,p.x+p.w/2,topY-24);
    }
    const tableX=pad,tableW=width-pad*2,tableY=headerH+podiumH;
    ctx.fillStyle=pale;ctx.fillRect(tableX,tableY,tableW,columnH);
    const xRank=tableX+28,xName=tableX+118,xScore=tableX+660,xPercent=tableX+tableW-28;
    ctx.fillStyle=navy;ctx.font="700 14px 'Fira Sans', Arial, sans-serif";ctx.textAlign='left';ctx.fillText('RANK',xRank,tableY+columnH/2);ctx.fillText('PARTICIPANT',xName,tableY+columnH/2);ctx.fillText('SCORE',xScore,tableY+columnH/2);ctx.textAlign='right';ctx.fillText('PERCENTAGE',xPercent,tableY+columnH/2);
    rows.slice(3).forEach((a,i)=>{
      const y=tableY+columnH+i*rowH;
      if(i%2===1){ctx.fillStyle='#F7F9FC';ctx.fillRect(tableX,y,tableW,rowH)}
      ctx.strokeStyle=pale;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tableX,y+rowH);ctx.lineTo(tableX+tableW,y+rowH);ctx.stroke();
      ctx.textAlign='left';ctx.fillStyle=navy;ctx.font="700 18px 'Fira Sans', Arial, sans-serif";ctx.fillText(leaderboardRankLabel(a.rank),xRank,y+rowH/2);
      drawExportName(ctx,a.name,xName,y+rowH/2,500,"600 19px 'Fira Sans', Arial, sans-serif",ink);
      ctx.fillStyle=ink;ctx.font="600 18px 'Fira Sans', Arial, sans-serif";ctx.fillText(scoreOverTotalLabel(a.score,a.total),xScore,y+rowH/2);
      ctx.textAlign='right';ctx.fillStyle=navy;ctx.font="700 18px 'Fira Sans', Arial, sans-serif";ctx.fillText(percentLabel(a.percent),xPercent,y+rowH/2);
    });

    const footerY=height-footerH;ctx.fillStyle=navy;ctx.fillRect(0,footerY,width,footerH);ctx.fillStyle=gold;ctx.fillRect(0,footerY,width,5);
    ctx.textAlign='left';ctx.fillStyle=paper;ctx.font="400 20px 'DM Serif Display', Georgia, serif";ctx.fillText('Gifted Brainz Assessment Hub',pad,footerY+48);
    ctx.fillStyle='#DCE6F1';ctx.font="500 13px 'Fira Sans', Arial, sans-serif";ctx.fillText('No cramming, just understanding.',pad,footerY+77);
    ctx.textAlign='right';ctx.fillStyle='#DCE6F1';ctx.font="600 13px 'Fira Sans', Arial, sans-serif";ctx.fillText('OFFICIAL RESULTS',width-pad,footerY+62);

    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('The leaderboard image could not be created.');
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${sanitizeFileName(q.title)}-leaderboard-top-${rows.length}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
    toast(`Top ${rows.length} leaderboard image exported.`);
  }catch(e){console.error('Leaderboard export failed',e);toast(e.message||'Could not export leaderboard image.')}
}

function drawExportName(ctx,text,x,y,maxW,font,fill){
  let f=font;ctx.font=f;
  while(ctx.measureText(String(text)).width>maxW&&parseInt(f.match(/\d+/)?.[0]||'17')>12){
    const n=Math.max(12,parseInt(f.match(/\d+/)?.[0]||'17')-1);f=f.replace(/\d+px/,`${n}px`);ctx.font=f;
  }
  ctx.fillStyle=fill;ctx.fillText(String(text),x,y);
}
function roundRect(ctx,x,y,w,h,r){const rr=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath();}

function saveDraftModal(){return `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-head"><div><h2>Save AI questions to CBT</h2><div class="sub">Up to 500 reviewed draft questions can be added in one save. All questions must pass validation before they are stored.</div></div><button class="close" aria-label="Close" title="Close" onclick="closeModal()">❌</button></div><div class="field" style="margin-top:18px"><label>CBT</label><select id="draftQuiz">${state.quizzes.map(q=>`<option value="${q.id}" ${state.builderQuizId===q.id?'selected':''}>${esc(q.title)}</option>`).join('')}</select></div><div class="field" style="margin-top:14px"><label>Section</label><select id="draftSection"><option value="">Select a section</option></select></div><div class="toolbar end" style="margin-top:20px"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveDraftToQuiz()">Save questions</button></div></div></div>`}
function togglePassageFields(){$('#passageFields')?.classList.toggle('hidden',$('#mType').value!=='passage');}
function addFieldRow(){const box=$('#fieldRows');box.insertAdjacentHTML('beforeend',fieldRow({label:'New field',type:'text',required:false,leaderboard:false},Date.now()));}
function addSectionRow(){const box=$('#sectionRows');box.querySelector('.notice')?.remove();box.insertAdjacentHTML('beforeend',sectionRow({title:'New Section',description:''},Date.now()));updateSectionMarksTotal();}
function updateSectionMarksTotal(){const box=$('#sectionMarksTotal');if(!box)return;const vals=$$('[data-s-marks]').map(e=>e.value.trim()).filter(v=>v!=='').map(Number).filter(Number.isFinite);const total=vals.reduce((a,b)=>a+Math.max(0,b),0);box.textContent=vals.length?`Allocated section marks total: ${Math.round(total)}`:'No section marks allocated yet. Enter marks such as English 100, Mathematics 100, Physics 100.';}
function collectFields(){return $$('[data-field-row]').map((r,i)=>({key:($('[data-f-label]',r).value||`field_${i+1}`).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')||`field_${i+1}`,label:$('[data-f-label]',r).value.trim()||`Field ${i+1}`,type:$('[data-f-type]',r).value,required:$('[data-f-required]',r).checked,leaderboard:$('[data-f-leaderboard]',r).checked}));}
function toggleUnlimitedAttempts(){const unlimited=Boolean($('#setUnlimitedAttempts')?.checked);const input=$('#qMaxAttempts');if(input){input.disabled=unlimited;if(unlimited&&!input.value)input.value='1';}const note=input?.parentElement?.querySelector('.sub');if(note)note.textContent=unlimited?'Unlimited: students can retake this CBT as many times as they want.':'Set how many attempts each browser may use for this CBT.';}
async function saveQuizForm(id){
  try{
    const title=$('#qTitle').value.trim();
    if(!title){toast('Quiz title is required.');return;}
    const duration=Number($('#qDuration').value);
    if(!Number.isFinite(duration)||duration<1){toast('Duration must be at least 1 minute.');return;}
    const pass=Number($('#qPass').value);
    if(!Number.isFinite(pass)||pass<0||pass>100){toast('Pass mark must be between 0 and 100.');return;}
    const secRows=$$('[data-section-row]').filter(r=>$('[data-s-title]',r).value.trim());
    if(!secRows.length){toast('You have not completed this. Please add at least one section before continuing.');return;}
    const chooseSubjects=Boolean($('#gbSubjectChoiceEnabled')?.checked);
    const maxSubjects=Math.trunc(Number($('#gbMaxSubjects')?.value)||4);
    const mandatoryCount=secRows.filter(r=>Boolean($('[data-s-required]',r)?.checked)).length;
    if(chooseSubjects&&(maxSubjects<1||maxSubjects>30||maxSubjects>secRows.length||mandatoryCount>maxSubjects)){
      return toast('Maximum subjects must be 1–30, no more than available subjects, and not fewer than compulsory subjects.');
    }
    const totalMarksVal=Number($('#qTotalMarks')?.value);
    const equalMarks=Boolean($('#setEqualMarks')?.checked);
    if(equalMarks&&(!totalMarksVal||totalMarksVal<1)){toast('Enter a total marks value greater than 0 when distributing marks equally.');return;}
    const sectionMarkValues=secRows.map(r=>String($('[data-s-marks]',r)?.value??'').trim());
    const anySectionMarks=sectionMarkValues.some(v=>v!=='');
    const partialSectionMarks=anySectionMarks&&sectionMarkValues.some(v=>v==='');
    if(partialSectionMarks){toast('Allocate marks for every section, or leave all section marks blank.');return;}
    if(anySectionMarks&&equalMarks){toast('Use either section mark allocation or equal distribution, not both.');return;}
    if(anySectionMarks&&sectionMarkValues.reduce((sum,v)=>sum+(Number(v)||0),0)<=0){toast('The total section marks must be greater than 0.');return;}
    const startInput=$('#qStartAt')?.value||'',endInput=$('#qEndAt')?.value||'';
    const startAt=startInput?new Date(cbtWatIso(startInput)):null,endAt=endInput?new Date(cbtWatIso(endInput)):null;
    if((startAt&&!Number.isFinite(startAt.getTime()))||(endAt&&!Number.isFinite(endAt.getTime())))return toast('Enter valid scheduling dates.');
    if(startAt&&endAt&&endAt<=startAt)return toast('The closing time must be later than the opening time.');
    const titleValue=$('#qTitle')?.value.trim()||'';if(!titleValue||titleValue.length>75)return toast('CBT title must contain 1–75 characters.');const paymentMode=$('#qAccessMode')?.value==='private'?'private':'public';
    const unlimitedAttempts=Boolean($('#setUnlimitedAttempts')?.checked);const enteredMaxAttempts=Math.trunc(Number($('#qMaxAttempts')?.value)||1);if(!unlimitedAttempts&&(enteredMaxAttempts<1||enteredMaxAttempts>10000)){toast('Maximum attempts must be between 1 and 10,000, or choose Unlimited attempts.');return;}const body={title:$('#qTitle').value,description:$('#qDescription').value,instructions:$('#qInstructions').value,accessMode:paymentMode,duration:$('#qDuration').value,passMark:$('#qPass').value,studentFields:collectFields(),settings:{paidAccess:false,paidPriceNgn:0,subjectChoiceEnabled:chooseSubjects,maxSubjects,compulsorySectionIds:[],assessmentMode:$('#qAssessmentMode')?.value==='study'?'study':'practice',resultEnabled:$('#setResult').checked,leaderboardEnabled:$('#setLeaderboard').checked,shuffleQuestions:$('#setShuffleQ').checked,shuffleOptions:$('#setShuffleO').checked,reviewEnabled:$('#setReview')?.checked!==false,totalMarks:totalMarksVal||null,equalMarks,maxAttempts:unlimitedAttempts?null:enteredMaxAttempts,startAt:startAt?startAt.toISOString():null,endAt:endAt?endAt.toISOString():null,coverImageUrl:$('#qCoverImage')?.value.trim()||''}};
    let quiz;if(id)quiz=(await api('quiz-update',{method:'PUT',body:{id,...body}})).quiz;else quiz=(await api('quiz-create',{method:'POST',body})).quiz;
    const rows=$$('[data-section-row]');
    const existing=((id?state.quizzes.find(x=>x.id===id)?.sections:quiz.sections)||[]).map(x=>x.id);const kept=[];const requiredSectionIds=[];
    for(let i=0;i<rows.length;i++){const r=rows[i],st=$('[data-s-title]',r).value.trim();if(!st)continue;const sid=r.dataset.id||undefined;if(sid)kept.push(sid);const savedSection=await api('section-save',{method:'POST',body:{id:sid,quizId:quiz.id,title:st,description:$('[data-s-desc]',r).value.trim(),marks:($('[data-s-marks]',r)?.value===''?null:Number($('[data-s-marks]',r).value)||0),position:i}});if(chooseSubjects&&$('[data-s-required]',r)?.checked&&savedSection.section?.id)requiredSectionIds.push(String(savedSection.section.id));}
    for(const sid of existing.filter(x=>!kept.includes(x)))await api('section-delete',{method:'DELETE',query:{id:sid}});if(chooseSubjects){await api('quiz-update',{method:'PUT',body:{id:quiz.id,...body,settings:{...body.settings,compulsorySectionIds:requiredSectionIds}}});}
    state.modal=null;const ok=await refreshAdmin(id?'CBT updated':'CBT created successfully');if(ok){await openQuizBuilder(quiz.id);}
  }catch(e){toast(e.message)}
}
async function saveManualQuestion(id){try{const targetQuizId=$('#mQuiz')?.value||null;const sectionId=$('#mSection')?.value||null;const text=$('#mText').value.trim();if(!text)return toast('Question text is required.');const opts=[0,1,2,3].map(i=>$(`#mOpt${i}`).value.trim());if(opts.some(o=>!o))return toast('All four options are required.');const imageEl=$('#mImageData');const imageField=imageEl?.value||'';const imageWasCleared=imageEl?.dataset.cleared==='true';if(imageField.length>1200000)return toast('This diagram is too large after compression. Remove it or choose a smaller image.');if(targetQuizId&&!sectionId)return toast('A section is required for every CBT question.');const existingQuestion=state.modal?.question||state.questions.find(x=>x.id===id)||null;const existingImage=existingQuestion?.image_data||null;const preserveOversizedImage=Boolean(existingQuestion?.image_omitted)&&!imageField&&!imageWasCleared;const body={id:id||undefined,type:$('#mType').value,text:$('#mText').value,subject:$('#mSubject').value,topic:$('#mTopic').value,difficulty:$('#mDifficulty').value,options:[0,1,2,3].map(i=>$(`#mOpt${i}`).value),answer:Number($('#mAnswer').value),explanation:$('#mExplanation').value,marks:Number($('#mMarks')?.value)||1,passageTitle:$('#mPassageTitle')?.value||'',passageContent:$('#mPassage')?.value||'',passageId:id?(existingQuestion?.passage_id||null):null,quizId:targetQuizId,sectionId};if(imageWasCleared)body.image_data=null;else if(imageField)body.image_data=imageField;else if(!preserveOversizedImage)body.image_data=existingImage||null;const saveResult=await api('question-save',{method:'POST',body});state.modal=null;const regradedCount=saveResult?.regraded?.regraded;const successMessage=id?(Number.isFinite(regradedCount)&&regradedCount>0?`Question updated — ${regradedCount} student score${regradedCount===1?'':'s'} recalculated`:'Question updated'):'Question added to Question Bank';const ok=await refreshAdmin(successMessage);if(ok&&targetQuizId){state.builderQuizId=targetQuizId;await openQuizBuilder(targetQuizId);}}catch(e){toast(e.message)}}
function previewQuestionImage(input){const file=input?.files?.[0];if(!file)return;if(file.size>5*1024*1024)return toast('Please use an image smaller than 5 MB.');const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const scale=Math.min(1,1400/img.width,900/img.height);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);let data=c.toDataURL('image/jpeg',0.72);if(data.length>1100000)data=c.toDataURL('image/jpeg',0.52);if(data.length>1200000)return toast('This diagram is still too large after compression. Please choose a smaller image.');const el=$('#mImageData');if(el){el.value=data;el.dataset.cleared='false';}let p=$('#mImagePreview');if(!p){input.insertAdjacentHTML('afterend',`<img class="question-image" id="mImagePreview" alt="Question diagram preview">`);p=$('#mImagePreview')}p.src=data;updateManualPreview()};img.src=reader.result};reader.readAsDataURL(file)}
function clearQuestionImage(){const d=$('#mImageData');if(d){d.value='';d.dataset.cleared='true';}const p=$('#mImagePreview');if(p)p.remove();const f=$('#mImage');if(f)f.value='';updateManualPreview()}
function addQuestionToQuiz(id){if(!state.quizzes.length){toast('Create a CBT first.');return}state.modal={type:'add-question',questionId:id};renderModal();setTimeout(()=>loadSectionOptions('addQuiz','addSection'),0)}
async function loadSectionOptions(quizSelect,sectionSelect){const q=state.quizzes.find(x=>x.id===$(`#${quizSelect}`)?.value);if(!q)return;const el=$(`#${sectionSelect}`);if(!el)return;const secs=q.sections||[];const prev=el.value;el.innerHTML=secs.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('')||`<option value="">No sections yet</option>`;if(secs.some(s=>s.id===prev))el.value=prev;else if(secs.length)el.value=secs[0].id;}
async function saveAddQuestion(qid){try{const quizId=$('#addQuiz').value;const sectionId=$('#addSection').value||null;if(!sectionId)return toast('Choose a section for this CBT.');await api('question-add',{method:'POST',body:{questionId:qid,quizId,sectionId}});state.modal=null;const ok=await refreshAdmin('Question added to CBT');if(ok)await openQuizBuilder(quizId);}catch(e){toast(e.message)}}
function syncBuilderSelectionUI(){const selected=state.builderSelectedIds.size;$$('[data-builder-selection-count]').forEach(el=>el.textContent=`${selected} selected`);const deleteBtn=$('[data-builder-bulk-delete]');if(deleteBtn)deleteBtn.disabled=!selected;const move=$('[data-builder-move-section]');if(move)move.disabled=!selected;const moveBtn=move?.parentElement?.querySelector('button[onclick*="moveBuilderQuestions"]');if(moveBtn)moveBtn.disabled=!selected;const q=state.quizzes.find(x=>x.id===state.modal?.quizId),qs=q?.questions||[];const all=qs.length>0&&qs.every(x=>state.builderSelectedIds.has(String(x.id)));const allBox=$('[data-builder-select-all]');if(allBox){allBox.checked=all;allBox.indeterminate=!all&&selected>0;}}
function toggleBuilderSelection(id){const key=String(id);state.builderSelectedIds.has(key)?state.builderSelectedIds.delete(key):state.builderSelectedIds.add(key);syncBuilderSelectionUI();}
function toggleAllBuilder(checked){const q=state.quizzes.find(x=>x.id===state.modal?.quizId);const qs=q?.questions||[];state.builderSelectedIds=checked?new Set(qs.map(x=>String(x.id))):new Set();$$('[data-builder-q-select]').forEach(el=>{el.checked=checked});syncBuilderSelectionUI();}
async function bulkDeleteBuilderQuestions(){const quizId=state.modal?.quizId;const ids=[...state.builderSelectedIds].map(String).filter(Boolean);if(!quizId)return toast('CBT context is missing. Close and reopen the Question Builder.');if(!ids.length)return toast('Select at least one question.');if(!await appConfirm('Delete selected questions?',`${ids.length} question${ids.length===1?'':'s'} will be permanently removed from this CBT.`,'Delete selected'))return;try{const r=await api('builder-bulk-delete',{method:'POST',body:{ids,quizId}});state.builderSelectedIds.clear();const ok=await refreshAdmin();if(ok){await openQuizBuilder(quizId);toast(`${Number(r.removed||0)} question${Number(r.removed)===1?'':'s'} deleted successfully.`);}}catch(e){toast(e.message)}}
async function moveBuilderQuestions(){const quizId=state.modal?.quizId;const ids=[...state.builderSelectedIds].map(String).filter(Boolean);const sectionId=$('#builderMoveSection')?.value;if(!quizId)return toast('CBT context is missing. Close and reopen the Question Builder.');if(!ids.length)return toast('Select at least one question.');if(!sectionId)return toast('Choose a destination section.');try{const r=await api('builder-bulk-move',{method:'POST',body:{ids,quizId,sectionId}});state.builderSelectedIds.clear();const ok=await refreshAdmin();if(ok){await openQuizBuilder(quizId);toast(`${Number(r.moved||0)} question${Number(r.moved)===1?'':'s'} moved successfully.`);}}catch(e){toast(e.message)}}
async function deleteQuizQuestion(id){if(!await appConfirm('Delete question?','This question will be removed from the CBT.','Delete'))return;const quizId=state.modal?.quizId;try{await api('question-delete',{method:'DELETE',query:{id}});await refreshAdmin();if(quizId){await openQuizBuilder(quizId);}toast('Question deleted');}catch(e){toast(e.message)}}
async function deleteBankQuestion(id){if(!await appConfirm('Delete question?','This question will be permanently removed from the Question Bank.','Delete'))return;try{await api('question-delete',{method:'DELETE',query:{id}});await refreshAdmin('Question deleted');}catch(e){toast(e.message)}}
async function duplicateQuiz(id){
  const q=state.quizzes.find(x=>x.id===id);
  if(!q)return;
  if(!await appConfirm('Duplicate CBT?',`Create a complete copy of “${q.title}”, including its sections and questions? Student submissions and leaderboard entries will not be copied.`,'Duplicate CBT'))return;
  try{const r=await api('quiz-duplicate',{method:'POST',body:{id}});const ok=await refreshAdmin('CBT duplicated');if(ok&&r.quizId)await editQuiz(r.quizId);}catch(e){toast(e.message)}}
async function deleteLeaderboardStudent(attemptId, studentName, quizId){
  const id=String(attemptId||'').trim();
  if(!id||id==='undefined'||id==='null')return toast('This leaderboard row is missing its attempt identifier. Refresh the leaderboard and try again.');
  if(!await appConfirm('Remove student from leaderboard?',`Remove “${studentName||'Student'}” from this CBT leaderboard? The leaderboard entry will be removed, its answer records will be deleted, and the student may submit a later retake. If they do, their first remaining submitted attempt can appear on the leaderboard.`,'Remove'))return;
  try{await api('attempt-delete',{method:'DELETE',query:{id}});state.leaderboards=state.leaderboards||{};if(quizId)await refreshLeaderboard(quizId,false);else await refreshAdmin();if(state.modal?.type==='leaderboard')renderModal();toast('Student removed from leaderboard.');}catch(e){toast(e.message)}}
async function deleteQuiz(id){if(!await appConfirm('Delete CBT?','This permanently removes the CBT, all its questions, sections, passages, submissions, leaderboard entries and result data.','Delete'))return;try{await api('quiz-delete',{method:'DELETE',query:{id}});await refreshAdmin('CBT deleted');}catch(e){toast(e.message)}}
async function copyQuizLink(slug){const link=`${location.origin}${location.pathname}?quiz=${encodeURIComponent(slug)}`;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(link);else{const ta=document.createElement('textarea');ta.value=link;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}toast('Student link copied');}catch{toast(link)}}
async function showLeaderboard(id){try{await refreshLeaderboard(id,false);}catch(e){toast(e.message);state.leaderboards=state.leaderboards||{};state.leaderboards[id]=leaderboardRowsForQuiz(id);}state.modal={type:'leaderboard',quizId:id};renderModal();}
function closeModal(){state.modal=null;state.resourceActivationNewCode=null;renderModal()}
function draftHasDuplicateOptions(q){const options=Array.isArray(q?.options)?q.options.map(v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' ')):[];return options.length===4&&options.every(Boolean)&&new Set(options).size!==4;}
function romanQuestionMergeDetected(text){
 const source=String(text||'').replace(/\r\n?/g,'\n');
 return /(?:^|\n)\s*I[.)]\s+\S[\s\S]*?\n\s*II[.)]\s+\S/m.test(source) && /(?:\n\s*|[.!?][ \t]+)\d{1,3}[.)]\s+[A-Za-z]/m.test(source);
}
function draftExplanationDisagrees(q){
  const note=String(q?.explanation||'');
  const m=note.match(/(?:^|\n)\s*(?:correct\s+(?:answer|option)|answer\s+is)\s*[:\-]?\s*(?:option\s*)?([A-D])(?=[.)\s]|$)/i);
  const selected=normalizeDraftAnswer(q);
  return !!m&&selected!==null&&(m[1].toUpperCase().charCodeAt(0)-65)!==selected;
}
function extractionReadyStats(){const draft=state.aiDraft||[];const ready=draft.filter(q=>Array.isArray(q.options)&&q.options.length===4&&q.options.every(x=>String(x||'').trim())&&normalizeDraftAnswer(q)!==null&&!draftHasDuplicateOptions(q)&&!draftExplanationDisagrees(q)&&!romanQuestionMergeDetected(q.text)&&!q.needsReview).length;return {total:draft.length,ready,review:draft.length-ready};}
function extractionWorkflowHtml(){const stage=state.extractionStage||'upload';const stages=[['upload','Upload'],['reading','Read'],['extracting','Extract'],['review','Review'],['saved','Save']];const idx=stage==='error'?Math.max(0,stages.findIndex(x=>x[0]===state.extractionLastStage)):Math.max(0,stages.findIndex(x=>x[0]===stage));const stats=extractionReadyStats();return `<div class="extraction-workflow" aria-label="Document extraction stages"><ol class="extraction-stepper">${stages.map(([key,label],i)=>`<li class="${i<idx?'complete':i===idx?'active':''}"><span class="extraction-step-num">${i<idx?'✓':i+1}</span><span>${label}</span></li>`).join('')}</ol><div class="extraction-workflow-status" role="status" aria-live="polite"><span class="extraction-workflow-dot ${stage==='error'?'error':stage==='review'||stage==='saved'?'ready':''}"></span><span id="extractionProgressMessage">${esc(state.extractionMessage||'Select a document to begin. Review every extracted question before saving.')}</span></div>${stage!=='upload'&&stats.total?`<div class="extraction-totals"><span><b>${stats.total}</b> extracted</span><span class="success"><b>${stats.ready}</b> ready</span><span class="attention"><b>${stats.review}</b> need review</span></div>`:''}</div>`;}
function setExtractionProgress(stage,message,lastStage){state.extractionStage=stage;state.extractionMessage=String(message||'');if(stage!=='error')state.extractionLastStage=stage;else if(lastStage)state.extractionLastStage=lastStage;const root=document.querySelector('.extraction-workflow');if(root){const temp=document.createElement('div');temp.innerHTML=extractionWorkflowHtml();root.replaceWith(temp.firstElementChild);}}
function ai(){return shell(`<div class="ai-banner"><div class="ai-copy"><div class="ai-icon">✨</div><div><h3>Gifted Brainz AI Question Studio</h3><p>Groq-powered generation and document extraction. Always review AI content before publishing.</p></div></div><span class="tag gold">Groq • Human review</span></div><div class="grid two"><div class="card"><h2>Generate questions</h2><div class="sub">Describe what you need naturally. The AI can infer multiple-choice or passage-based intent.</div><div class="form-grid three" style="margin-top:18px"><div class="field"><label>Subject</label><input id="aiSubject" placeholder="e.g. Mathematics"></div><div class="field"><label>Topic</label><input id="aiTopic" placeholder="e.g. Quadratic equations"></div><div class="field"><label>Number</label><input id="aiCount" type="number" min="1" value="10" placeholder="Any number"></div><div class="field"><label>Difficulty</label><select id="aiDifficulty"><option>Mixed</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div><div class="field"><label>Question type</label><select id="aiType"><option value="auto">Auto-detect</option><option value="multiple_choice">Multiple choice</option><option value="passage">Passage-based</option></select></div><div class="field"><label>Exam style</label><input id="aiExam" value="UTME"></div><div class="field full"><label>Instruction</label><textarea id="aiInstructions" rows="5" placeholder="Example: Create UTME-standard questions with plausible distractors. If passage-based, create one passage followed by several questions."></textarea></div></div><button class="btn btn-primary" onclick="generateAI()">✨ Generate Questions</button></div><div class="card"><h2>Extract from PDF or document</h2><div class="sub">Extract up to 1,000 questions from a PDF, Word document, TXT or CSV in one upload. Structured files are parsed locally; complex documents are processed in smaller Groq batches. Review the questions before saving.</div>${extractionWorkflowHtml()}<div class="upload-zone" onclick="$('#docFile').click()"><div class="upload-icon">📄</div><strong>Choose a document</strong><span>PDF • DOCX • TXT • CSV</span></div><input id="docFile" type="file" accept=".pdf,.docx,.txt,.csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/csv" hidden onchange="extractDocument(this.files[0])"><div class="field" style="margin-top:14px"><label>Extraction instruction</label><textarea id="extractInstructions" rows="3" placeholder="Extract complete questions, four A-D options, answer keys and explanations/reasons/solutions when present. Flag anything missing for review."></textarea></div></div></div>${state.builderPoolId?`<div class="notice" style="margin-top:14px">Generated questions will be offered to <b>Question Pool: ${esc(state.pools.find(p=>p.id===state.builderPoolId)?.name||'the selected Question Pool')}</b> / <b>${esc((state.pools.find(p=>p.id===state.builderPoolId)?.topics||[]).find(t=>t.id===state.builderTopicId)?.name||'the selected topic')}</b> when you save below.</div>`:state.builderQuizId?`<div class="notice" style="margin-top:14px">Generated questions will be offered to <b>CBT: ${esc(state.quizzes.find(q=>q.id===state.builderQuizId)?.title||'the selected CBT')}</b> when you save below.</div>`:''}${state.aiDraft.length?`<div class="card" style="margin-top:18px"><div class="section-head"><div><h2>Review generated content</h2><div class="sub">${state.aiDraft.length} questions ready for review. Edit or remove anything before saving; review is paginated for speed.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="saveDraftToBank()">Save all to Question Bank</button>${state.builderPoolId?`<button class="btn btn-primary" onclick="saveDraftToPoolTopic()">Save to Question Pool: ${esc((state.pools.find(p=>p.id===state.builderPoolId)?.name||'Pool'))}  ${esc((state.pools.find(p=>p.id===state.builderPoolId)?.topics||[]).find(t=>t.id===state.builderTopicId)?.name||'Topic')}</button>`:state.builderQuizId?`<button class="btn btn-primary" onclick="openSaveDraftModal()">Save to CBT: ${esc(state.quizzes.find(q=>q.id===state.builderQuizId)?.title||'Selected CBT')}</button>`:`<button class="btn btn-primary" onclick="openSaveDraftModal()">Save to CBT</button>`}</div></div><div class="draft-page-toolbar"><span class="sub">Showing ${Math.max(1,(state.aiDraftPage||0)*DRAFT_REVIEW_PAGE_SIZE+1)}–${Math.min(state.aiDraft.length,((state.aiDraftPage||0)+1)*DRAFT_REVIEW_PAGE_SIZE)} of ${state.aiDraft.length} · Page ${(state.aiDraftPage||0)+1} of ${Math.ceil(state.aiDraft.length/DRAFT_REVIEW_PAGE_SIZE)}</span><div class="toolbar"><button type="button" class="btn btn-ghost" onclick="changeDraftPage(-1)" ${(state.aiDraftPage||0)===0?'disabled':''}> Previous</button><button type="button" class="btn btn-ghost" onclick="changeDraftPage(1)" ${((state.aiDraftPage||0)+1)*DRAFT_REVIEW_PAGE_SIZE>=state.aiDraft.length?'disabled':''}>Next </button></div></div>${state.aiDraft.slice((state.aiDraftPage||0)*DRAFT_REVIEW_PAGE_SIZE,((state.aiDraftPage||0)+1)*DRAFT_REVIEW_PAGE_SIZE).map((q,i)=>draftCard(q,i+(state.aiDraftPage||0)*DRAFT_REVIEW_PAGE_SIZE)).join('')}</div>`:''}`)}
function gbDraftPassageEditor(q,i){
  if(!q?.passage?.content)return '';
  // The question still owns a reference to this passage. Only ONE editor is
  // displayed for the whole passage group during extraction review.
  const first=state.aiDraft.findIndex(x=>x?.passage?.title===q.passage.title&&x?.passage?.content===q.passage.content);
  if(first!==i)return `<div class="gb-shared-passage-note">📖 <b>${esc(q.passage.title||'Reading passage')}</b> — shared with question ${first+1}. <span>Use the passage editor on that question to make changes.</span></div>`;
  return `<div class="gb-draft-passage-editor"><div class="field"><label for="draftPassageTitle-${i}">Passage title (shared across this question group)</label><input id="draftPassageTitle-${i}" data-draft-passage-title="${i}" value="${escAttr(q.passage.title||'')}" oninput="updateDraftPassage(${i},'title',this.value)" placeholder="Passage title"></div><div class="field"><label for="draftPassageContent-${i}">Passage text (shared, paragraph breaks preserved)</label><textarea id="draftPassageContent-${i}" rows="7" data-draft-passage-content="${i}" oninput="updateDraftPassage(${i},'content',this.value)">${esc(q.passage.content)}</textarea></div><details class="gb-draft-passage-preview"><summary>Preview the shared reading passage</summary><div class="passage-preview"><b>📖 ${esc(q.passage.title||'Passage')}</b><div class="gb-paragraph-preview">${passageParagraphsHtml(q.passage.content)}</div></div></details></div>`;
}
function draftCard(q,i){const opts=Array.isArray(q.options)?q.options:['','','',''];const missing=opts.length!==4||opts.some(o=>!String(o??'').trim());const answerMissing=q.answer===null||!Number.isInteger(Number(q.answer))||Number(q.answer)<0||Number(q.answer)>3;const repeated=draftHasDuplicateOptions(q),conflict=draftExplanationDisagrees(q);const merged=romanQuestionMergeDetected(q.text);const flagged=missing||answerMissing||repeated||conflict||merged||q.needsReview;return `<div class="draft-card ${flagged?'draft-needs-review':''}"><div class="q-head"><strong>${i+1}. ${q.type==='passage'?'Passage question':'Multiple choice'}</strong><span class="tag ${flagged?'red':'green'}">${flagged?'⚠ Review required':'✓ Ready'}</span><button class="mini danger-mini" onclick="removeDraft(${i})">Remove</button></div>${flagged?`<div class="extract-warning">⚠️ ${missing?'Missing one or more answer options. ':''}${answerMissing?'Correct answer is missing or invalid. ':''}${repeated?'Two or more options are identical. ':''}${conflict?'The explanation identifies a different option as correct. ':''}${merged?'Possible second numbered question after a Roman-numeral list. Split it into a separate question before saving. ':''}</div>`:''}${gbDraftPassageEditor(q,i)}${safeImageSrc(q.image_data)?`<img class="question-image" src="${escAttr(safeImageSrc(q.image_data))}" alt="Question diagram">`:''}<label class="draft-label">Question / stem</label><textarea class="ai-q" data-draft-text="${i}" oninput="updateDraftPreview(${i})">${esc(q.text)}</textarea><div class="draft-live-preview" id="draftPreview-${i}">${questionStemHtml(q.text)}</div><div class="draft-options">${[0,1,2,3].map(j=>`<div><input class="ai-opt" data-draft-opt="${i}:${j}" value="${escAttr(opts[j]||'')}" oninput="updateDraftPreview(${i})" placeholder="Option ${String.fromCharCode(65+j)}"><label><input type="radio" name="answer-${i}" ${q.answer!==null&&q.answer!==undefined&&Number(q.answer)===j?'checked':''} onchange="state.aiDraft[${i}].answer=${j};state.aiDraft[${i}].needsReview=!(Array.isArray(state.aiDraft[${i}].options)&&state.aiDraft[${i}].options.length===4&&state.aiDraft[${i}].options.every(v=>String(v||'').trim()))||draftHasDuplicateOptions(state.aiDraft[${i}])||draftExplanationDisagrees(state.aiDraft[${i}])"> Correct</label></div>`).join('')}</div><div class="draft-answer-verification"><b>Extracted answer:</b> ${normalizeDraftAnswer(q)===null?"Not identified — select the correct option":`${String.fromCharCode(65+normalizeDraftAnswer(q))}. ${mathHtml(opts[normalizeDraftAnswer(q)]||"")}`} <span>Verify this answer against the question and explanation before saving.</span></div><div class="field" style="margin-top:10px"><label>Explanation / reason</label><textarea data-draft-explanation="${i}" rows="3" oninput="state.aiDraft[${i}].explanation=this.value">${esc(q.explanation||'')}</textarea><div class="draft-live-preview explanation-preview" id="draftExplanationPreview-${i}">${mathHtml(q.explanation||'No explanation provided.')}</div></div><div class="field" style="margin-top:10px"><label>Marks</label><input class="ai-marks" data-draft-marks="${i}" type="number" min="0.01" step="0.01" value="${q.marks??1}"></div><div class="sub">${esc(q.subject)} • ${esc(q.topic)} • ${esc(q.difficulty)}${q.source_page?` • Source page ${q.source_page}`:''}</div></div>`}
function updateDraftPassage(i,key,value){
  const q=state.aiDraft[i];if(!q?.passage||!['title','content'].includes(key))return;
  const previous={...q.passage};
  for(const other of state.aiDraft){
    if(other?.passage?.title===previous.title&&other?.passage?.content===previous.content){other.passage={...other.passage,[key]:value};}
  }
  const box=document.querySelector(`[data-draft-passage-${key}="${i}"]`)?.closest('.gb-draft-passage-editor')?.querySelector('.passage-preview');
  if(box){box.innerHTML=`<b>📖 ${esc(q.passage.title||'Passage')}</b><div class="gb-paragraph-preview">${passageParagraphsHtml(q.passage.content)}</div>`;renderMath(box)}
}
function updateDraftPreview(i){const q=state.aiDraft[i];if(!q)return;const t=$(`[data-draft-text="${i}"]`);if(t)q.text=t.value;for(let j=0;j<4;j++){const o=$(`[data-draft-opt="${i}:${j}"]`);if(o)q.options[j]=o.value;}const e=$(`[data-draft-explanation="${i}"]`);if(e)q.explanation=e.value;const p=$(`#draftPreview-${i}`);if(p){p.innerHTML=questionStemHtml(q.text);renderMath(p)}const ep=$(`#draftExplanationPreview-${i}`);if(ep){ep.innerHTML=mathHtml(q.explanation||'No explanation provided.');renderMath(ep)}}
function changeDraftPage(direction){syncDraftEdits();const maxPage=Math.max(0,Math.ceil(state.aiDraft.length/DRAFT_REVIEW_PAGE_SIZE)-1);state.aiDraftPage=Math.max(0,Math.min(maxPage,(state.aiDraftPage||0)+direction));render()}
function removeDraft(i){syncDraftEdits();state.aiDraft.splice(i,1);state.aiDraftPage=Math.min(state.aiDraftPage||0,Math.max(0,Math.ceil(state.aiDraft.length/DRAFT_REVIEW_PAGE_SIZE)-1));render()}
function normalizeDraftAnswer(q){const a=q?.answer;if(a===null||a===undefined||a==='')return null;if(Number.isInteger(a)&&a>=0&&a<=3)return a;const raw=String(a).trim();if(/^[A-D]$/i.test(raw))return raw.toUpperCase().charCodeAt(0)-65;if(/^[1-4]$/.test(raw))return Number(raw)-1;const opts=Array.isArray(q.options)?q.options.map(v=>String(v??'').trim()):[];let idx=opts.findIndex(v=>v.toLowerCase()===raw.toLowerCase());if(idx<0){const cleaned=raw.replace(/^(?:option\s*)?[A-D][.)\-:]\s*/i,'').trim();idx=opts.findIndex(v=>v.toLowerCase()===cleaned.toLowerCase());}return idx>=0?idx:null}
function syncDraftEdits(){state.aiDraft.forEach((q,i)=>{const t=$(`[data-draft-text="${i}"]`);if(t)q.text=t.value;for(let j=0;j<4;j++){const o=$(`[data-draft-opt="${i}:${j}"]`);if(o)q.options[j]=o.value;}const e=$(`[data-draft-explanation="${i}"]`);if(e)q.explanation=e.value;const pt=$(`[data-draft-passage-title="${i}"]`),pc=$(`[data-draft-passage-content="${i}"]`);if(q.passage){if(pt)q.passage.title=pt.value;if(pc)q.passage.content=pc.value;}const m=$(`[data-draft-marks="${i}"]`);if(m)q.marks=Number(m.value)||1;q.answer=normalizeDraftAnswer(q);})}
async function generateAI(){
  try{
    syncDraftEdits();
    const total=Math.max(1,Math.min(200,Number($('#aiCount').value)||10)),subject=$('#aiSubject').value,topic=$('#aiTopic').value,difficulty=$('#aiDifficulty').value,type=$('#aiType').value,exam=$('#aiExam').value,instructions=$('#aiInstructions').value;
    const all=[];
    for(let done=0;done<total;done+=10){
      const batch=Math.min(10,total-done);toast(`Generating questions ${done+1}–${done+batch} of ${total}…`);
      if(done>0)await new Promise(resolve=>setTimeout(resolve,1500));
      try{
        const r=await api('ai-generate',{method:'POST',body:{count:batch,subject,topic,difficulty,type,exam,instructions}});
        const generated=Array.isArray(r.questions)?r.questions:[];
        if(generated.length!==batch)throw new Error(`The AI returned ${generated.length} questions for this batch instead of ${batch}.`);
        all.push(...generated);
      }catch(batchError){
        if(all.length){state.aiDraftPage=0;state.aiDraft=all;render();toast(`${all.length} valid question${all.length===1?'':'s'} were generated before the next batch failed. No invalid questions were added.`);}
        throw batchError;
      }
    }
    state.aiDraftPage=0;state.aiDraft=all;render();toast(`${all.length} question${all.length===1?'':'s'} generated. Review before saving.`);
  }catch(e){toast(e.message)}
}
// A passage label is not necessarily its title. Respect a clearly marked custom
// title, including "Passage C: The Moon" and "Passage Title: The Moon".
function parseImportedPassageSection(section){
  const raw=String(section??'').replace(/\r\n?/g,'\n');
  const header=/(?:^|\n)[ \t]*((?:passage[ \t]+title|passage(?:[ \t]+(?:[IVXLCDM]+|\d+|[A-Z]))?|comprehension(?:[ \t]+passage)?(?:[ \t]+[A-Z0-9]+)?|cloze(?:[ \t]+passage)?(?:[ \t]+[A-Z0-9]+)?))[ \t]*(?::|[—–-])?[ \t]*([^\n]*)(?:\n|$)/gi;
  const found=[...raw.matchAll(header)];if(!found.length)return null;
  const hit=found.at(-1),label=hit[1].trim(),inline=String(hit[2]||'').trim();
  let body=raw.slice(hit.index+hit[0].length).trim();
  let title=inline || label;
  if(!inline){
    const explicit=body.match(/^(?:passage\s+title|title|heading)\s*:\s*([^\n]+)\n?/i);
    if(explicit){title=explicit[1].trim();body=body.slice(explicit[0].length).trim();}
    else{
      const lines=body.split('\n'),candidate=String(lines[0]||'').trim();
      if(lines.length>=3&&candidate.length>=3&&candidate.length<=85&&!/[.!?;:]$/.test(candidate)&&String(lines.slice(1).join(' ')).trim().length>65){title=candidate;body=lines.slice(1).join('\n').trim();}
    }
  }
  body=body.replace(/^\s*(?:From|Source|Adapted\s+from)\s*:\s*[^\n]*\n?/gim,'').trim();
  // Accept "questions 1–5", "QUESTIONS 6-15" in the passage header,
  // introduction or nearby section label, and enforce that end boundary.
  const rangeText=[raw.slice(0,hit.index),inline,body.slice(0,650)].join('\n');
  const range=[...rangeText.matchAll(/(?:questions?|qns?\.?)[ \t:]+(\d{1,4})[ \t]*[-–—][ \t]*(\d{1,4})/gi)].at(-1)||null;
  const firstQuestion=range?Number(range[1]):null;
  const lastQuestion=range?Number(range[2]):null;
  return body?{title,content:body.slice(0,30000),firstQuestion,lastQuestion}:null;
}
// v51.15.3 — Older Gifted Brainz TXT files placed a complete passage INSIDE
// each numbered question. Separate that embedded prose from the actual stem
// before saving. This works with existing imports as well as new files.
function gbLegacyInlinePassage(rawStem){
  const raw=String(rawStem||'').replace(/\r\n?/g,'\n').trim();
  const header=/^Passage\s+Title\s*:\s*([^\n]+)\n/i.exec(raw);
  if(!header)return null;
  let rest=raw.slice(header[0].length).trim();
  const instructions=/^(?:Read\b|For\s+questions?\b|Use\s+the\s+passage\b|Answer\s+questions?\b)([^\n]*)\n/i.exec(rest);
  let lastQuestion=null;
  if(instructions){
    const r=/\bquestions?\s+(\d{1,4})\s*[-–—]\s*(\d{1,4})/i.exec(instructions[0]);
    if(r)lastQuestion=Number(r[2]);
    rest=rest.slice(instructions[0].length).trim();
  }
  const blocks=rest.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  if(blocks.length<2)return null;
  const questionText=blocks.pop().trim();
  const content=blocks.join('\n\n').replace(/^\s*(?:From|Source|Adapted\s+from)\s*:\s*[^\n]*\n?/gim,'').trim();
  if(content.length<65||questionText.length<8||questionText.length>1500)return null;
  return {title:header[1].trim(),content,questionText,lastQuestion};
}
function parseImportedDocumentLocally(text){
  const raw=String(text||'').replace(/\r/g,'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();if(!raw)return [];
  const ah=/(?:^|\n)\s*(?:answer\s*key|answers|correct\s*answers)\s*:?\s*\n?/im,eh=/(?:^|\n)\s*(?:explanations?|reasons?|solutions?|rationales?)\s*:?\s*\n?/im;const answerHeader=ah.exec(raw),explanationHeader=eh.exec(raw);const hs=[answerHeader,explanationHeader].filter(Boolean);const mainEnd=hs.length?Math.min(...hs.map(m=>m.index)):raw.length;const main=raw.slice(0,mainEnd).trim(),tail=raw.slice(mainEnd).trim();
  const starts=[...main.matchAll(/(?:^|\n)\s*(?:Q(?:uestion)?\s*)?(\d{1,4})\s*[.)\-:]\s+(?=\S)/gi)];if(!starts.length)return [];if(starts.length>MAX_DOCUMENT_EXTRACTION_QUESTIONS)throw new Error(`This document contains ${starts.length} numbered questions. Import up to ${MAX_DOCUMENT_EXTRACTION_QUESTIONS} at once; split larger documents.`);
  // Never scan explanation paragraphs as answer-key entries. A line beginning
  // '12. A ...' in the explanations is not evidence that question 12 is A.
  const answerBody=answerHeader?raw.slice(answerHeader.index+answerHeader[0].length,explanationHeader&&explanationHeader.index>answerHeader.index?explanationHeader.index:raw.length):'';
  const answers=new Map();let m;const ar=/(?:^|[\s,;])(?:Q(?:uestion)?\s*)?(\d{1,4})\s*[.)\-:]?\s*([A-D])(?=\s|$|\d{1,4}\s*[.)\-:])/gi;
  while((m=ar.exec(answerBody))){const id=Number(m[1]),index=m[2].toUpperCase().charCodeAt(0)-65;if(answers.has(id)&&answers.get(id)!==index)answers.set(id,null);else if(!answers.has(id))answers.set(id,index);}
  const explanations=new Map();const explanationBody=explanationHeader?raw.slice(explanationHeader.index+explanationHeader[0].length):'';const er=/(?:^|\n)\s*(?:Q(?:uestion)?\s*)?(\d{1,4})\s*[.)\-:]\s*([\s\S]*?)(?=(?:\n\s*(?:Q(?:uestion)?\s*)?\d{1,4}\s*[.)\-:]\s)|$)/gi;while((m=er.exec(explanationBody)))explanations.set(Number(m[1]),m[2].trim());
  const pages=[...main.matchAll(/\[PAGE\s+(\d+)\]/gi)],out=[];let passage=null,passageLastQuestion=null;
  for(let i=0;i<starts.length;i++){const qnum=Number(starts[i][1]),start=starts[i].index+(starts[i][0].length-starts[i][0].trimStart().length),next=i+1<starts.length?starts[i+1].index:main.length,between=main.slice(i?starts[i-1].index:0,start).trim();// Sections close the previous passage, preventing comprehension/cloze text
    // from being attached to independent questions later in the same TXT file.
    if(/(?:^|\n)\s*(?:END OF PASSAGE\b|SECTION\s+[A-Z0-9]+\s*:|END OF COMPREHENSION\b|END OF CLOZE\b)/i.test(between)){passage=null;passageLastQuestion=null;}
    if(passageLastQuestion!==null&&qnum>passageLastQuestion){passage=null;passageLastQuestion=null;}
    const detectedPassage=parseImportedPassageSection(between);
    if(detectedPassage){passage=detectedPassage;passageLastQuestion=detectedPassage.lastQuestion;}
    if(passage?.firstQuestion!==null&&passage?.firstQuestion!==undefined&&qnum<passage.firstQuestion){passage=null;passageLastQuestion=null;}
    // Material inserted between questions (a new section heading and its
    // passage/instructions) belongs to the next question, not to option D.
    let rawChunk=main.slice(start,next);
    const nextSection=/\n\s*(?:END OF PASSAGE\b|SECTION\s+[A-Z0-9]+\s*:|PASSAGE\s+TITLE\s*:)/i.exec(rawChunk);
    if(nextSection)rawChunk=rawChunk.slice(0,nextSection.index);
    const im=/\[\[GBIMG:(\d+)\]\]/i.exec(rawChunk),sourceImageIndex=im?Number(im[1]):null;let chunk=rawChunk.replace(/\[PAGE\s+\d+\]/gi,' ').replace(/\[\[GBIMG:\d+\]\]/gi,' ').replace(/(?:^|\n)\s*(?:Gifted\s*Brainz[^\n]*?)?Page\s+\d+\s*$/gim,'').replace(/^\d{1,4}\s*[.)\-:]\s*/,'').replace(/\n\s*(?:explanation|reason|solution|rationale)\s*:?\s*[\s\S]*$/i,'').trim();
    const optionLabelRe=/^[ \t]*\(?([A-Da-d])\)?[.)\-:][ \t]+/gm;
    const matches=[...chunk.matchAll(optionLabelRe)].filter((x,j)=>x[1].toUpperCase()===(j===0?'A':String.fromCharCode(65+j)));let qtext=chunk,opts=['','','',''];
    if(matches.length>=4){opts=matches.slice(0,4).map((x,j)=>chunk.slice(x.index+x[0].length,j<3?matches[j+1].index:chunk.length).trim().replace(/\s+/g,' '));qtext=chunk.slice(0,matches[0].index).trim().replace(/[ \t]+/g,' ');}
    const embedded=gbLegacyInlinePassage(qtext);
    if(embedded){passage={title:embedded.title,content:embedded.content};passageLastQuestion=embedded.lastQuestion;qtext=embedded.questionText;}
    // Never allow old question-inlined passages or attributions to be saved
    // as ordinary question stems. A malformed legacy file must be corrected.
    if(/^Passage\s+Title\s*:/i.test(qtext))throw new Error(`Question ${qnum} includes a passage inside its question text. Separate the passage and its question before importing.`);
    qtext=qtext.replace(/\$([^\n$]{1,1000})\$/g,'\\($1\\)');
    const answer=answers.has(qnum)?answers.get(qnum):null;out.push({type:passage?'passage':'multiple_choice',text:qtext,options:opts,answer:answer,explanation:explanations.get(qnum)||'',subject:$('#aiSubject')?.value||'General',topic:$('#aiTopic')?.value||'General',difficulty:'Medium',marks:1,source_page:Number([...pages].filter(x=>x.index<=start).at(-1)?.[1])||null,source_image_index:sourceImageIndex,image_data:null,passage:passage?{title:passage.title,content:passage.content}:null,needsReview:opts.some(o=>!o)||new Set(opts.map(o=>o.trim().toLowerCase())).size!==4||answer===null});
  }return out.filter(q=>q.text);
}
// AI extraction is bounded per request to avoid model/output-token truncation.
// Preserve numbered question boundaries and supply answer-key lines relevant to
// each batch; one upload can therefore contain 1,000 questions.
function splitDocumentForExtraction(text){
  const source=String(text||'').replace(/\r/g,'');
  const headings=[...source.matchAll(/(?:^|\n)\s*(?:answer\s*key|answers|correct\s*answers|explanations?|reasons?|solutions?|rationales?)\s*:?\s*\n/gi)];
  const contentEnd=headings.length?Math.min(...headings.map(m=>m.index)):source.length;
  const main=source.slice(0,contentEnd),tail=source.slice(contentEnd);
  const starts=[...main.matchAll(/(?:^|\n)\s*(?:Q(?:uestion)?\s*)?(\d{1,4})\s*[.)\-:]\s+(?=\S)/gi)];
  if(starts.length>MAX_DOCUMENT_EXTRACTION_QUESTIONS)throw new Error(`Found ${starts.length} numbered questions. The maximum per document is ${MAX_DOCUMENT_EXTRACTION_QUESTIONS}; please split the file.`);
  const chunks=[];
  if(starts.length){
    let group=[],size=0,nums=[];
    const flush=()=>{if(!group.length)return;chunks.push({text:group.join('\n'),numbers:nums.slice(),estimated:nums.length});group=[];size=0;nums=[];};
    for(let i=0;i<starts.length;i++){
      const block=(i===0?main.slice(0,starts[0].index):'')+main.slice(starts[i].index,i+1<starts.length?starts[i+1].index:main.length).trim();
      // Long passages stay whole; they are never silently cut in the middle.
      if(group.length&&(group.length>=DOCUMENT_EXTRACT_CHUNK_QUESTIONS||size+block.length>14000))flush();
      group.push(block);size+=block.length;nums.push(Number(starts[i][1]));
    }
    flush();
  }else{
    // Unnumbered source: split along paragraph boundaries, with no text lost.
    let rest=main.trim();
    while(rest){
      if(rest.length<=14000){chunks.push({text:rest,numbers:[],estimated:25});break;}
      let at=rest.lastIndexOf('\n\n',14000);
      if(at<7000)at=rest.lastIndexOf('\n',14000);
      if(at<7000)at=14000;
      chunks.push({text:rest.slice(0,at),numbers:[],estimated:25});rest=rest.slice(at).trimStart();
    }
  }
  // Key references are filtered to the question numbers in each numbered batch.
  // The complete original document is not truncated to 180,000 characters.
  const keyMatches=[...tail.matchAll(/(?:^|[\s,;])(?:Q(?:uestion)?\s*)?(\d{1,4})\s*[.)\-:]?\s*([A-D])(?=\s|$|\d{1,4}\s*[.)\-:])/gi)];
  const key=new Map(keyMatches.map(m=>[Number(m[1]),m[2].toUpperCase()]));
  const explanationHead=/(?:^|\n)\s*(?:explanations?|reasons?|solutions?|rationales?)\s*:?\s*\n/im.exec(tail);
  const explanationText=explanationHead?tail.slice(explanationHead.index+explanationHead[0].length):'';
  const explanationStarts=[...explanationText.matchAll(/(?:^|\n)\s*(?:Q(?:uestion)?\s*)?(\d{1,4})\s*[.)\-:]\s+(?=\S)/gi)];
  const explanations=new Map();
  for(let i=0;i<explanationStarts.length;i++){
    const m=explanationStarts[i],end=i+1<explanationStarts.length?explanationStarts[i+1].index:explanationText.length;
    const explanation=explanationText.slice(m.index+m[0].length,end).trim();
    if(explanation)explanations.set(Number(m[1]),explanation);
  }
  for(const chunk of chunks){
    if(chunk.numbers.length&&key.size){
      const selected=chunk.numbers.filter(num=>key.has(num)).map(num=>`${num}. ${key.get(num)}`);
      if(selected.length)chunk.text+=`\n\nANSWER KEY FOR THIS BATCH:\n${selected.join('\n')}`;
    }
    if(chunk.numbers.length&&explanations.size){
      const selected=chunk.numbers.filter(num=>explanations.has(num)).map(num=>`${num}. ${explanations.get(num)}`);
      if(selected.length)chunk.text+=`\n\nSOURCE EXPLANATIONS FOR THIS BATCH:\n${selected.join('\n')}`;
    }
  }
  return chunks;
}
async function extractDocument(file){
  if(!file)return;
  window._gbDiagramPages={};
  window._gbDocxImages=[];
  try{
    if(file.size>20*1024*1024)throw new Error('Please upload a document smaller than 20 MB.');
    setExtractionProgress('reading',`Reading ${file.name}…`);toast('Reading document…');
    let text=''; const ext=file.name.toLowerCase().split('.').pop();
    if(ext==='pdf'){
      if(window.pdfjsReady)await window.pdfjsReady;
      if(!window.pdfjsLib)throw new Error('PDF reader is not available. Refresh the page and try again.');
      const data=await file.arrayBuffer(),pdf=await pdfjsLib.getDocument({data}).promise,pages=[],diagramPages={};
      const IMG_OPS=new Set([pdfjsLib.OPS.paintImageXObject,pdfjsLib.OPS.paintImageMaskXObject,pdfjsLib.OPS.paintSolidColorImageMask,pdfjsLib.OPS.paintInlineImageXObject,pdfjsLib.OPS.paintImageXObjectRepeat,pdfjsLib.OPS.paintFormXObjectBegin,pdfjsLib.OPS.paintXObject]);
      for(let i=1;i<=pdf.numPages;i++){
        const page=await pdf.getPage(i),c=await page.getTextContent();
        const lines=[];
        for(const item of c.items){
          const y=Number(item.transform?.[5]||0), x=Number(item.transform?.[4]||0), value=String(item.str||'').trim();
          if(!value)continue;
          let line=lines.find(row=>Math.abs(row.y-y)<=3);
          if(!line){line={y,items:[]};lines.push(line)}
          line.items.push({x,value});
        }
        lines.sort((a,b)=>b.y-a.y);
        const pageText=lines.map(row=>row.items.sort((a,b)=>a.x-b.x).map(item=>item.value).join(' ')).join('\n');
        pages.push(`[PAGE ${i}]\n${pageText}`);
        try{
          const ops=await page.getOperatorList(),hasImage=ops.fnArray.some(fn=>IMG_OPS.has(fn));
          if(hasImage){const viewport=page.getViewport({scale:1.35}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);const ctx=canvas.getContext('2d',{alpha:false});await page.render({canvasContext:ctx,viewport}).promise;diagramPages[i]=canvas.toDataURL('image/jpeg',0.62);}
        }catch(err){console.warn('Could not inspect PDF page',i,err)}
      }
      text=pages.join('\n\n');window._gbDiagramPages=diagramPages;
    }else if(ext==='docx'){
      if(!window.mammoth)throw new Error('Word document reader is not loaded. Refresh the page and try again.');
      const result=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()},{convertImage:mammoth.images.dataUri});
      const doc=new DOMParser().parseFromString(result.value,'text/html'),images=[];
      doc.querySelectorAll('img').forEach((img,index)=>{const src=img.getAttribute('src')||'';if(src.startsWith('data:image/')){images[index]=src;img.replaceWith(doc.createTextNode(` [[GBIMG:${index}]] `));}else img.remove();});
      doc.body.querySelectorAll('br').forEach(br=>br.replaceWith(doc.createTextNode('\n')));doc.body.querySelectorAll('p,li,h1,h2,h3,h4,table,tr').forEach(el=>el.appendChild(doc.createTextNode('\n')));
      window._gbDocxImages=images;text=doc.body.textContent||'';
    }else{text=await file.text();}
    if(!text.trim())throw new Error('No readable text was found in that document.');
    setExtractionProgress('extracting','Identifying question boundaries, options and answer keys…');
    const local=parseImportedDocumentLocally(text);
    const localUsable=local.length>0 && (local.every(q=>Array.isArray(q.options)&&q.options.length===4&&q.options.every(o=>String(o||'').trim())) || (local.length>=50 && local.filter(q=>Array.isArray(q.options)&&q.options.length===4&&q.options.every(o=>String(o||'').trim())).length/local.length>=.8));
    if(localUsable){
      const pageImageUsed=new Set();
      state.aiDraftPage=0;state.aiDraft=local.map(q=>{
        const page=Number(q.source_page);let imageData=q.image_data||null;
        if(!imageData&&Number.isInteger(q.source_image_index)&&window._gbDocxImages?.[q.source_image_index])imageData=window._gbDocxImages[q.source_image_index];
        if(!imageData&&page&&window._gbDiagramPages?.[page]&&!pageImageUsed.has(page)){imageData=window._gbDiagramPages[page];pageImageUsed.add(page);}
        return {...q,image_data:imageData};
      });
       setExtractionProgress('review',`${state.aiDraft.length} questions extracted locally · ${state.aiDraft.filter(q=>q.type==='passage').length} passage-linked · ${state.aiDraft.filter(q=>q.type!=='passage').length} standalone. Verify passage groups before saving.`);render();toast(`${state.aiDraft.length} questions extracted locally. Review before saving.`);
      return;
    }
    toast(local.length ? 'The document needs additional structured extraction. Processing it in smaller batches…' : 'Extracting questions in batches without truncating the document…');
    const chunks=splitDocumentForExtraction(text);
    if(!chunks.length)throw new Error('No content was found for question extraction.');
    const extracted=[],seen=new Set(),pageImageUsed=new Set();
    state.aiDraftPage=0;
    for(let ci=0;ci<chunks.length;ci++){
      const chunk=chunks[ci];
      setExtractionProgress('extracting',`Extracting batch ${ci+1} of ${chunks.length}… ${extracted.length} questions recognised so far.`);
      toast(`Extracting batch ${ci+1} of ${chunks.length} (up to ${MAX_DOCUMENT_EXTRACTION_QUESTIONS} questions per upload)…`);
      try{
        const result=await api('ai-extract',{method:'POST',body:{text:chunk.text,instructions:$('#extractInstructions').value,count:Math.min(200,chunk.estimated||25)}});
        const batch=Array.isArray(result.questions)?result.questions:[];
        for(const q of batch){
          const key=`${String(q.text||'').trim().toLowerCase()}||${(q.options||[]).map(o=>String(o).trim().toLowerCase()).join('|')}`;
          if(!q.text||seen.has(key))continue;
          seen.add(key);
          const page=Number(q.source_page);let imageData=q.image_data||null;
          if(!imageData&&page&&window._gbDiagramPages?.[page]&&!pageImageUsed.has(page)){imageData=window._gbDiagramPages[page];pageImageUsed.add(page);}
          extracted.push({...q,image_data:imageData});
          if(extracted.length>MAX_DOCUMENT_EXTRACTION_QUESTIONS)throw new Error(`More than ${MAX_DOCUMENT_EXTRACTION_QUESTIONS} questions were extracted. Split the document into smaller files.`);
        }
      }catch(batchError){
         state.aiDraft=extracted;setExtractionProgress('error',`Extraction paused at batch ${ci+1} of ${chunks.length}. Earlier questions remain available for review.`,'extracting');render();
        throw new Error(`Extraction stopped at batch ${ci+1}/${chunks.length}: ${batchError.message}. ${extracted.length} earlier questions remain in Review and can be saved; retry a smaller file for the remainder.`);
      }
    }
    state.aiDraft=extracted;
    setExtractionProgress('review',`${extracted.length} questions extracted. Review flagged items before saving.`);
    render();toast(`${state.aiDraft.length} questions extracted across ${chunks.length} batch${chunks.length===1?'':'es'}. Review answers before saving.`);
  }catch(e){setExtractionProgress('error',e.message);toast(e.message)}finally{$('#docFile')&&($('#docFile').value='')}}
async function saveDraftQuestions(quizId,sectionId,poolId,topicId){
  syncDraftEdits();
  if(!state.aiDraft.length){toast('No AI questions to save.');return false;}
  if(state.savingDraft)return false;
  if(state.aiDraft.length>MAX_DOCUMENT_EXTRACTION_QUESTIONS){toast(`A maximum of ${MAX_DOCUMENT_EXTRACTION_QUESTIONS} questions can be imported at once.`);return false;}
  for(let i=0;i<state.aiDraft.length;i++){
    const q=state.aiDraft[i], opts=Array.isArray(q.options)?q.options.map(o=>String(o??'').trim()):[];
    if(q.image_data&&String(q.image_data).length>1100000){
      const compressed=await compressImageDataForUpload(q.image_data);
      if(compressed)q.image_data=compressed;
      if(!q.image_data||String(q.image_data).length>MAX_STORED_IMAGE_CHARS){toast(`Question ${i+1} has a diagram that is too large to save. Please replace it with a smaller image.`);return false;}
    }
    if(!q.text||!q.text.trim()){toast(`Question ${i+1} needs text.`);return false;}
    if(/^\s*Passage\s+Title\s*:/i.test(q.text)){toast(`Question ${i+1} still has an entire passage inside its stem. Re-extract the TXT using the updated importer.`);return false;}
    if(opts.length!==4||opts.some(o=>!o)||!Number.isInteger(Number(q.answer))||Number(q.answer)<0||Number(q.answer)>3){toast(`Question ${i+1} is incomplete. Add four options and select the correct answer before saving.`);return false;}
    if(new Set(opts.map(o=>o.toLowerCase().replace(/\s+/g,' '))).size!==4){toast(`Question ${i+1} contains repeated options. Please correct the alternatives before saving.`);return false;}
    if(draftExplanationDisagrees(q)){toast(`Question ${i+1} has an explanation that conflicts with the selected answer. Please correct it before saving.`);return false;}
    if(romanQuestionMergeDetected(q.text)){toast(`Question ${i+1} appears to contain another numbered question after a Roman list. Please split them into separate questions.`);return false;}
    if(q.type==='passage'&&(!q.passage||!String(q.passage.content||'').trim())){toast(`Question ${i+1} needs passage content.`);return false;}
  }
  const total=state.aiDraft.length;let saved=0;
  if(state.extractionStage&&state.extractionStage!=='upload')setExtractionProgress('review',`Saving ${total} reviewed questions in batches…`);
  state.savingDraft=true;
  try{
    while(state.aiDraft.length){
      const batch=state.aiDraft.slice(0,DRAFT_SAVE_BATCH_SIZE);
      toast(`Saving questions ${saved+1}–${saved+batch.length} of ${total}…`);
      const r=await api('ai-save-batch',{method:'POST',body:{quizId:quizId||null,sectionId:sectionId||null,poolId:poolId||null,topicId:topicId||null,questions:batch}});
      if(Number(r.inserted)!==batch.length)throw new Error(`Server did not confirm the batch of ${batch.length}. Check your question bank before retrying to avoid duplicates.`);
      saved+=batch.length;
      state.aiDraft.splice(0,batch.length);
    }
    state.aiDraftPage=0;
    if(state.extractionStage&&state.extractionStage!=='upload')setExtractionProgress('saved',`${saved} questions saved successfully to the selected destination.`);
    return true;
  }catch(e){
    state.aiDraftPage=0;if(typeof setExtractionProgress==='function'&&state.extractionStage&&state.extractionStage!=='upload')setExtractionProgress('error',`${saved} of ${total} confirmed saved; ${state.aiDraft.length} remain available to review.`);render();
    toast(`${saved} of ${total} questions confirmed saved. ${state.aiDraft.length} remain in Review. ${e.message}`);
    return false;
  }finally{state.savingDraft=false;}
}
async function saveDraftToBank(){try{if(!state.aiDraft.length)return toast('No AI questions to save.');if(false===await saveDraftQuestions(null,null))return;state.aiDraft=[];await refreshAdmin('Questions saved to Question Bank');}catch(e){toast(e.message)}}
function openSaveDraftModal(){syncDraftEdits();if(!state.aiDraft.length)return toast('No AI questions to save.');if(!state.quizzes.length)return toast('Create a CBT first.');state.modal={type:'save-draft'};renderModal();setTimeout(()=>loadSectionOptions('draftQuiz','draftSection'),0)}
async function saveDraftToQuiz(){try{const quizId=$('#draftQuiz').value,sectionId=$('#draftSection').value||null;if(!quizId)return toast('Select a CBT.');if(false===await saveDraftQuestions(quizId,sectionId))return;state.aiDraft=[];state.modal=null;const ok=await refreshAdmin('AI questions saved to CBT');if(ok){state.builderQuizId=quizId;await openQuizBuilder(quizId);}}catch(e){toast(e.message)}}
async function saveDraftToPoolTopic(){try{
  const poolId=state.builderPoolId,topicId=state.builderTopicId;
  if(!poolId||!topicId)return toast('Open a Question Pool topic first, then generate with AI.');
  const count=state.aiDraft.length;
  if(false===await saveDraftQuestions(null,null,poolId,topicId))return;
  state.aiDraft=[];
  delete state.poolTopicQuestions[topicId]; // refetch once, so the new questions show
  const pool=state.pools.find(p=>p.id===poolId);const topic=pool?.topics?.find(t=>t.id===topicId);if(topic)topic.questionCount=(topic.questionCount||0)+count;
  toast('AI questions saved to the topic');
  state.modal={type:'poolTopic',poolId,topicId};renderModal();
}catch(e){toast(e.message)}}
function logoutAdmin(){window.__gb63EntryMode='public';storage.remove('gb_admin_token');auth.token='';state.adminRequested=false;state.page='dashboard';state.quizzes=[];state.questions=[];state.attempts=[];state.leaderboards={};state.bootstrapWarnings=[];state.portalLoaded=false;state.portalQuizzes=[];state.portalConfig=null;state.modal=null;render()}
async function checkHealth(force=false){if(state.healthLoading||(!force&&state.healthChecked))return;state.healthLoading=true;state.healthChecked=true;if(!state.studentQuiz)render();try{state.health=await api('health');state.authError=state.health.databaseOk?'':(state.health.databaseError||'The database is not ready. Run the supplied schema.sql in Supabase.');}catch(e){state.health={databaseOk:false,aiConfigured:false,databaseError:e.message};if(!state.studentQuiz)state.authError=e.message;}finally{state.healthLoading=false;if(!state.studentQuiz)render();}}
async function loginAdmin(){try{const password=$('#loginPassword')?.value;if(!password)return toast('Enter your password.');const r=await api('login',{method:'POST',body:{password}});auth.token=r.token;storage.set('gb_admin_token',auth.token);state.authError='';state.authRecovery=false;const loaded=await loadAdmin(true);if(loaded)toast('Welcome to Gifted Brainz');}catch(e){if(e.status===401){state.authError='Invalid admin password.';}else{state.authError=e.message;}render();}}
async function retryAdminLoad(){state.authRecovery=true;state.authError='';render();await loadAdmin(true);}
async function loadAdmin(showRecovery=false,feedback='auto'){
  try{
    const r=await api('bootstrap',{feedback});
    state.quizzes=r.quizzes||[];state.questions=r.questions||[];state.attempts=r.attempts||[];state.libraries=r.libraries||[];state.pools=r.pools||[];state.adminWhatsAppNumber=r.settings?.administratorWhatsAppNumber||'';state.portalConfig=portalNormalizeConfig(r.settings?.portalConfig||PORTAL_DEFAULT_CONFIG);state.portalLoaded=true;state.bootstrapWarnings=Array.isArray(r.warnings)?r.warnings:[];state.authError='';state.authRecovery=false;
    render();return true;
  }catch(e){
    if(e.status===401){
      state.authError='Your administrator session has expired. Please sign in again.';state.authRecovery=false;
    }else{
      let message=e.message||'Dashboard data could not be loaded.';
      if(Number(e.status)>=500){
        try{
          const h=await api('health');
          if(h?.databaseError)message+=`\nDatabase diagnostic: ${h.databaseError}`;
          else if(h?.databaseOk)message+='\nBasic Supabase table checks are healthy; the failure is in the dashboard bootstrap data load.';
        }catch(healthError){
          message+=`\nHealth check also failed: ${healthError.message||'unknown error'}`;
        }
      }
      state.authError=message;state.authRecovery=true;
    }
    render();return false;
  }
}
async function refreshAdmin(message){const ok=await loadAdmin(false,'none');if(ok&&message)toast(message);return ok;}
function nav(p){closeAdminNavigation();if(p==='biltz'||p==='boost')p='dashboard';state.page=p;if(p==='ai'){state.builderQuizId=null;state.builderPoolId=null;state.builderTopicId=null;}render();if(p==='feedback')loadFeedback(false);if(p==='challenges')dailyLoadAdmin();if(p==='students'&&!state.studentAdminLoaded)loadStudentAdminData();if(p==='academy'&&!state.academyAdminLoaded)loadAcademyAdminData();if(p==='operations'&&!state.operationsLoaded)loadOperationsData();if(p==='intelligence'&&!state.intelligenceLoaded)loadIntelligenceData();}
function openAiForQuiz(id){state.page='ai';state.builderQuizId=id;state.builderPoolId=null;state.builderTopicId=null;render();}
function openAiForPoolTopic(poolId,topicId){state.page='ai';state.builderPoolId=poolId;state.builderTopicId=topicId;state.builderQuizId=null;render();}
function render(){
  gbStartGlobalScheduleClock();
  const params=new URLSearchParams(location.search);
  const hasProtectedRoute=typeof gbHasPendingProtectedRoute==='function'&&gbHasPendingProtectedRoute();
  const sharedProgrammeId=String(params.get('programme')||'').trim();
  const sharedProgrammeCode=String(params.get('p')||'').trim();
  const sharedProgrammeKey=sharedProgrammeId||sharedProgrammeCode;
  if(sharedProgrammeKey&&!params.has('admin')&&!params.has('student')&&!hasProtectedRoute&&state.sharedProgrammeRouteKey!==sharedProgrammeKey){
    state.sharedProgrammeRouteKey=sharedProgrammeKey;
    state.portalBrowseMode=false;
    state.academyPreviewMode=false;
    if(studentAuth.token){
      state.studentProgrammePreview=false;
      state.studentPendingProgrammeId=sharedProgrammeId;
      state.studentPendingProgrammeCode=sharedProgrammeCode;
      state.studentPortalPage='loading';
      renderStudentAccountPage();
      loadStudentAccountDashboard();
    }else{
      state.studentProgrammePreview=true;
      state.studentProgrammeId=sharedProgrammeId;
      state.studentProgrammeShortCode=sharedProgrammeCode;
      state.studentPortalPage='loading';
      renderStudentAccountPage();
      loadPortalPublic().then(()=>{
        const programme=sharedProgrammeId
          ?(state.academyProgrammes||[]).find(p=>String(p.id)===sharedProgrammeId)
          :academyProgrammeByShortCode(sharedProgrammeCode);
        if(!programme){
          state.studentPortalError='This programme link is invalid or the programme is no longer published.';
          state.studentProgrammeId='';
        }else{
          state.studentProgrammeId=String(programme.id);
          state.studentPortalError='';
        }
        state.studentPortalPage='programme';
        render();
      });
    }
    return;
  }
  if(params.has('portal')){
    state.portalPreview=false;
    history.replaceState({},'',location.pathname);
  }
  if(params.has('student')&&!studentAuth.token&&!state.studentQuiz&&!state.studentPool)state.studentPortalPage='login';
  if(params.has('student')&&studentAuth.token&&!state.studentPortalPage&&!state.portalBrowseMode&&!state.studentQuiz&&!state.studentPool){
    state.studentPortalPage='loading';
    renderStudentAccountPage();
    loadStudentAccountDashboard();
    return;
  }
  const publicRoot=!params.has('admin')&&!params.has('student')&&!params.has('programme')&&!params.has('p')&&!hasProtectedRoute&&!state.portalBrowseMode;
  if(publicRoot&&!state.studentQuiz&&!state.studentPool){
    state.portalPreview=false;
    if(window.gb60RenderPublicHome){window.gb60RenderPublicHome();return;}
    app.innerHTML='<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';
    return;
  }
  if(state.studentPortalPage){applyStudentTheme();renderStudentAccountPage();return}
  if(state.studentPool){applyStudentTheme();renderStudentPool();return}
  if(state.studentQuiz){applyStudentTheme();renderStudent();return}
  if((state.portalBrowseMode&&!params.has('admin'))||state.academyPreviewMode){
    if(state.portalPage==='home'&&window.gb60RenderPublicHome){window.gb60RenderPublicHome();return;}
    app.innerHTML=portalPage();
    applyStudentTheme();
    renderMath(app);
    if(!state.portalLoaded&&!state.portalLoading)loadPortalPublic();
    return;
  }
  state.portalPreview=false;
  if(!auth.token||state.authRecovery){
    if(state.adminRequested||params.has('admin')){app.innerHTML=login();applyAdminTheme();if(!state.healthChecked)checkHealth();return;}
    app.innerHTML='<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';
    return;
  }
  applyAdminTheme();
  const views={dashboard,portal:portalManager,academy:academyAdminPage,students:studentsPage,operations:operationsPage,intelligence:intelligencePage,quizzes,questions,ai,results,libraries,pools,analytics,feedback,settings,challenges:dailyAdminPage};
  const view=views[state.page]||dashboard;
  try{
    app.innerHTML=view();
  }catch(error){
    if(state.page!=='academy')throw error;
    console.error('Gifted Brainz Academy render failure:',error);
    app.innerHTML='<main class="gb-academy-render-recovery"><section class="card"><h2>Academy could not be displayed</h2><p>There was a problem preparing the Academy workspace. Your courses, topics and learning resources have not been deleted.</p><button class="btn btn-primary" type="button" onclick="loadAcademyAdminData(false)">Reload Academy</button></section></main>';
    applyAdminTheme();
    return;
  }
  applyAdminTheme();
  if(state.page==='questions')filterAdminQuestionBank(false);else renderMath(app);
}
// Student experience: dedicated quiz-only environment. No admin routes are exposed when a quiz is open.
const WHATSAPP_CHANNEL='https://whatsapp.com/channel/0029VbC1jX73QxRtsF3Kms3r';

function returnToCbtLibrary(){
 const library=new URLSearchParams(location.search).get('library');
 if(!library){toast('This assessment was not opened from a CBT Library.');return}
 location.assign(`${location.pathname}?library=${encodeURIComponent(library)}`);
}
function libraryReturnButton(){
 const library=new URLSearchParams(location.search).get('library');
 return library?`<button class="btn btn-light" onclick="returnToCbtLibrary()"> Return to CBT Library</button>`:'';
}
function studentIntro(){const q=state.studentQuiz;const schedulePhase=hubSchedulePhase(q.settings?.startAt,q.settings?.endAt);let saved=null;try{saved=JSON.parse(localStorage.getItem(`gb:last-result:${q.id}`)||'null');}catch{}
 const prior=saved?.result?.resultToken&&saved?.result?.score!==undefined&&saved?.result?.percent!==undefined&&q.result_released?`<div class="saved-result-notice"><div><strong>Your previous result is available</strong><span>${esc(scoreOverTotalLabel(saved.result.score,saved.result.total))} • ${percentLabel(saved.result.percent)}</span></div><a class="btn btn-light" href="${location.pathname}?resultToken=${encodeURIComponent(saved.result.resultToken)}">View Result</a></div>`:'';
 const scheduleBanner=q.settings?.startAt?`<div class="hub-student-schedule ${schedulePhase}" role="status"><strong>${schedulePhase==='upcoming'?'⏳ This CBT has not opened yet':schedulePhase==='closed'?'This CBT has closed':'✅ This CBT is open'}</strong>${schedulePhase==='upcoming'?`<span>Opens in <b data-countdown-to="${escAttr(q.settings.startAt)}">${hubCountdownLabel(q.settings.startAt)}</b></span>`:''}<small>Opening: ${esc(formatDateTime(q.settings.startAt))}${q.settings?.endAt?' · Closing: '+esc(formatDateTime(q.settings.endAt)):''}</small></div>`:q.settings?.endAt?`<div class="hub-student-schedule ${schedulePhase}" role="status"><strong>${schedulePhase==='closed'?'This CBT has closed':'✅ This CBT is open'}</strong><small>Closes ${esc(formatDateTime(q.settings.endAt))}</small></div>`:'';
 // A quiz's own cover image (if an admin set one) is shown static. Otherwise
 // the banner rotates through the branded default backgrounds with a smooth
 // crossfade — add more images to this array to include them in the loop.
 const defaultCovers=['assets/cover-bg-cbt-hall.png','assets/cover-bg-jamb-cbt.jpg','assets/cover-bg-answer-sheet.jpg','assets/cover-bg-books.jpg','assets/cover-bg-student-male.jpg','assets/cover-bg-student-female.jpg'];
 const customCover=q.settings?.coverImageUrl||'';
 const n=defaultCovers.length,slot=6,cycle=n*slot;
 // Each image gets an even 1/n share of one shared loop: visible for 75% of
 // its slot, then fades for the remaining 25% into the next image. The
 // breakpoints are computed from n (not hardcoded) so this still alternates
 // correctly whether there are 2 images or more added later.
 const onEnd=(75/n).toFixed(2),offEnd=(100/n).toFixed(2);
 const bannerLayers=customCover
   ?`<div class="gb-hero-bg-layer" style="background-image:url('${escAttr(customCover)}')"></div>`
   :`<style>@keyframes gb-cover-crossfade{0%{opacity:1;transform:scale(1)}${onEnd}%{opacity:1;transform:scale(1.07)}${offEnd}%{opacity:0;transform:scale(1.07)}100%{opacity:0;transform:scale(1)}}</style>`+defaultCovers.map((src,i)=>`<div class="gb-hero-bg-layer" style="background-image:url('${escAttr(src)}');animation-duration:${cycle}s;animation-delay:-${i*slot}s"></div>`).join('');
 const questionCount=Number(q.question_count||q.questions.length)||0;
 const sectionsCount=q.sections?.length||1;
 // Prefer real engagement numbers (already tracked, no new backend work)
 // when available; otherwise fall back to pass mark / section count so the
 // stat bar always shows four meaningful figures.
 const compactMode=q.settings?.assessmentMode==='study'?'Untimed':`${q.duration}m`;
 const statCells=q.engagementAvailable?[
   {icon:'circle-help',value:questionCount,label:questionCount===1?'Question':'Questions'},
   {icon:'hourglass',value:compactMode,label:'Mode'},
   {icon:'chart',value:Math.max(0,Number(q.viewCount)||0).toLocaleString('en-NG'),label:'Views'},
   {icon:'check',value:Math.max(0,Number(q.attemptedCount)||0).toLocaleString('en-NG'),label:'Attempts'}
 ]:[
   {icon:'circle-help',value:questionCount,label:questionCount===1?'Question':'Questions'},
   {icon:'hourglass',value:compactMode,label:'Mode'},
   {icon:'target',value:`${q.pass_mark}%`,label:'Pass mark'},
   {icon:'book',value:sectionsCount,label:sectionsCount===1?'Section':'Sections'}
 ];
 // A full-bleed banner (the student's cover photo, or a branded pattern when
 // none is set) with the subject as a bold headline, above a white sheet
 // carrying the specific quiz identity, stats and actions — a hero layout
 // rather than a single stacked card.
 return `<div class="student-landing"><div class="gb-hero-card"><div class="gb-hero-banner">${bannerLayers}<div class="gb-hero-scrim"></div><div class="gb-hero-top">${studentThemeToggle()}</div></div><div class="gb-hero-sheet"><h2 class="gb-hero-title" title="${escAttr(q.title)}">${esc(q.title)}</h2>${q.description?`<p class="gb-hero-desc">${esc(q.description)}</p>`:''}<div class="gb-hero-stats">${statCells.map(c=>`<div><span aria-hidden="true">${window.gb62Icon?window.gb62Icon(c.icon,18):''}</span><b>${esc(String(c.value))}</b><small>${esc(c.label)}</small></div>`).join('')}</div>${!studentAuth.token&&candidateSavedEmail()?`<div class="gb-name-identity"><div><span>SIGNED IN AS</span><strong>${esc(emailDisplayName(candidateSavedEmail()))}</strong><small>${esc(candidateSavedEmail())}</small></div><button type="button" class="mini" onclick="changeCandidateName()">Not you? Switch account</button></div>`:''}${prior}${scheduleBanner}${new URLSearchParams(location.search).get('review')==='1'&&!saved?.result?.resultToken?'<div class="notice">No result was saved for this assessment on this browser. Complete the CBT to generate a result.</div>':''}<div class="student-actions">${schedulePhase==='open'?`<button class="btn btn-primary big start-assessment-btn" onclick="advanceStudentIntro()">▶️ Start Assessment</button>`:`<button class="btn btn-primary big start-assessment-btn" disabled>${schedulePhase==='upcoming'?'⏳ Waiting for scheduled opening':'Assessment closed'}</button>`}</div>${studentWorkspaceReturnButton()}<a class="optional-channel-card" href="${WHATSAPP_CHANNEL}" target="_blank" rel="noopener" aria-label="Follow our WhatsApp Channel"><span class="optional-channel-icon" aria-hidden="true"><span>🗂️</span></span><span class="optional-channel-copy"><strong>Follow our WhatsApp Channel</strong><small>Tap here – get announcements, updates &amp; learning alerts instantly ✅</small></span></a><div class="student-note"><span aria-hidden="true">ℹ️</span> Please make sure you have enough time to complete the assessment. Your answers will be saved as you progress.</div></div></div></div>`;
}
function gbAvailableSections(){return (state.studentQuiz?.sections||[]).filter(s=>Number(s.question_count||0)>0);}
function gbSelectedSubjectIds(){const available=gbAvailableSections();const required=state.studentQuiz?.settings?.compulsorySectionIds||[];const selected=Array.isArray(state.studentSelectedSectionIds)?state.studentSelectedSectionIds:[];return [...new Set([...required,...selected])].filter(id=>available.some(s=>String(s.id)===String(id)));}
function gbSubjectChoiceView(){
 const settings=state.studentQuiz?.settings||{}, sections=gbAvailableSections(), max=Math.min(sections.length,Math.max(1,Number(settings.maxSubjects)||4));
 const required=new Set(settings.compulsorySectionIds||[]), selected=new Set(gbSelectedSubjectIds());
 const totalQuestions=sections.filter(s=>selected.has(s.id)).reduce((sum,s)=>sum+(Number(s.question_count)||0),0);
 return `<div class="student-landing"><section class="student-card student-card-themed gb-subject-choice"><div class="gb-choice-kicker">GIFTED BRAINZ · UTME SUBJECTS</div><h1>Choose your subjects</h1><p class="sub">Choose up to ${max} subject${max===1?'':'s'}. Compulsory subjects are already selected and cannot be removed.</p><div class="gb-choice-counter"><strong>${selected.size} / ${max} subjects selected</strong><span>${totalQuestions} questions from your selection</span></div><div class="gb-choice-grid">${sections.map(sec=>{const compulsory=required.has(sec.id),checked=selected.has(sec.id);return `<label class="gb-choice-tile ${checked?'is-selected':''} ${compulsory?'is-required':''}"><input type="checkbox" value="${escAttr(sec.id)}" ${checked?'checked':''} ${compulsory?'disabled':''} onchange="gbToggleSubject('${escAttr(sec.id)}',this.checked)"><span><strong>${esc(sec.title)}</strong><small>${Number(sec.question_count)||0} questions${compulsory?' · Compulsory':''}</small></span><span class="gb-choice-indicator" aria-hidden="true">${checked?'✓':'➕'}</span></label>`}).join('')}</div><div class="toolbar end"><button type="button" class="btn btn-ghost" onclick="state.studentStage='intro';renderStudent()">Back</button><button type="button" class="btn btn-primary" onclick="gbConfirmSubjects()">Continue </button></div></section></div>`;
}
function gbToggleSubject(sectionId,checked){const settings=state.studentQuiz?.settings||{},required=settings.compulsorySectionIds||[];const max=Math.max(1,Number(settings.maxSubjects)||4);const current=new Set(gbSelectedSubjectIds());if(required.includes(sectionId)){renderStudent();return;}if(checked){if(current.size>=max){toast(`Choose no more than ${max} subjects.`);renderStudent();return;}current.add(sectionId);}else current.delete(sectionId);state.studentSelectedSectionIds=[...current];renderStudent();}
function gbConfirmSubjects(){const settings=state.studentQuiz?.settings||{},selected=gbSelectedSubjectIds();if(!selected.length)return toast('Choose at least one subject.');if(selected.length>settings.maxSubjects)return toast(`Select no more than ${settings.maxSubjects} subjects.`);if((settings.compulsorySectionIds||[]).some(id=>!selected.includes(id)))return toast('Compulsory subjects must be included.');state.studentSelectedSectionIds=selected;state.studentStage=state.studentSkippedDetails?'instructions':'details';renderStudent();}
function studentDetails(){
 const fields=state.studentQuiz.student_fields?.length?state.studentQuiz.student_fields:DEFAULT_STUDENT_FIELDS;
 const profile=candidateGoogleStudent(),usingGoogle=Boolean(studentAuth.token&&profile.authenticated);
 const idField=candidateNameField(fields),isEmailField=idField&&candidateEmailField(idField),saved=candidateSavedEmail();
 const visibleFields=fields.filter(field=>!(usingGoogle&&candidateIdentityField(field)));
 const rows=visibleFields.map(f=>{
   if(!usingGoogle&&saved&&isEmailField&&idField?.key===f.key)return `<div class="candidate-remembered-name"><span>✓ Signed in as: <strong>${esc(emailDisplayName(saved))}</strong> <small>(${esc(saved)})</small></span><button type="button" class="btn btn-light" onclick="changeCandidateName()">Switch account</button></div>`;
   return `<div class="field"><label for="sf_${escAttr(f.key)}">${esc(f.label)} ${f.required?'<span class="required">*</span>':''}</label><input id="sf_${escAttr(f.key)}" type="${escAttr(f.type||'text')}" value="${escAttr(state.student?.[f.key]||'')}" placeholder="${f.type==='email'?'you@example.com':'Enter '+escAttr(f.label).toLowerCase()}" ${f.required?'required':''}></div>`;
 }).join('');
 const heading=usingGoogle?'Additional details':isEmailField?'Sign in to continue':'Student details';
 const intro=usingGoogle?'Your name and email are taken from your signed-in Google account. Only the other details required for this CBT are requested here.':isEmailField?'Enter your email address. The name associated with it will be used on results and the leaderboard. Additional fields are requested only when needed by this test.':'Additional fields are requested only when needed by this test.';
 return `<div class="student-landing"><div class="student-card student-card-themed left"><div class="student-card-topbar">${studentThemeToggle()}</div><div class="step">STEP 1 OF 2</div><h1>${heading}</h1><p class="sub">${intro}</p><div class="student-form">${rows||'<p class="sub">Your Google account details are ready to use for this assessment.</p>'}</div>${!usingGoogle&&!saved&&isEmailField?'<label class="candidate-save-choice"><input id="rememberCandidateName" type="checkbox" checked> Keep me signed in for future Gifted Brainz assessments on this browser</label>':''}<div class="toolbar end"><button class="btn btn-ghost" onclick="state.studentStage=state.studentQuiz?.settings?.subjectChoiceEnabled?'subject-choice':'intro';renderStudent()">Back</button><button class="btn btn-primary" onclick="continueStudentDetails()">Continue</button></div></div></div>`;
}
function continueStudentDetails(){
 const fields=state.studentQuiz.student_fields?.length?state.studentQuiz.student_fields:DEFAULT_STUDENT_FIELDS;
 const profile=candidateGoogleStudent(),usingGoogle=Boolean(studentAuth.token&&profile.authenticated);
 const saved=candidateSavedEmail(),idField=candidateNameField(fields),data={};
 if(usingGoogle)Object.assign(data,candidateApplyGoogleIdentity(fields,profile,{}));
 for(const f of fields){if(usingGoogle&&candidateIdentityField(f))continue;const el=$(`#sf_${f.key}`);data[f.key]=el?.value?.trim()||((!usingGoogle&&saved&&f.key===idField?.key)?saved:'');if(f.required&&!data[f.key])return toast(`${f.label} is required.`);}
 if(!usingGoogle&&candidateEmailField(idField||{})&&!isLikelyEmail(data[idField.key]))return toast('Enter a valid email address.');
 if(!usingGoogle&&candidateEmailField(idField||{}))data.full_name=emailDisplayName(data[idField.key]);
 if(!usingGoogle&&candidateEmailField(idField||{})&&data[idField.key]&&(saved||$('#rememberCandidateName')?.checked)){storage.set(CANDIDATE_EMAIL_KEY,data[idField.key]);}
 state.student=data;state.studentSkippedDetails=false;state.studentStage='instructions';renderStudent();
}
function studentInstructions(){const q=state.studentQuiz;return `<div class="student-landing"><div class="student-card student-card-themed left"><div class="student-card-topbar">${studentThemeToggle()}</div><div class="step">STEP 2 OF 2</div><h1>Instructions</h1><div class="instructions-box">${esc(q.instructions||'Read each question carefully and select the best answer. You may move between sections during the CBT. Your answers are saved as you progress.')}</div><div class="rules"><div><b>Mode:</b> ${q.settings?.assessmentMode==='study'?'Study Mode (untimed)':`Practice Mode · ${q.duration} minutes`}</div><div><b>Questions:</b> ${q.settings?.subjectChoiceEnabled?gbAvailableSections().filter(sec=>gbSelectedSubjectIds().includes(sec.id)).reduce((n,s)=>n+(Number(s.question_count)||0),0):(Number(q.question_count||q.questions.length)||0)}</div><div><b>Subjects:</b> ${q.settings?.subjectChoiceEnabled?gbAvailableSections().filter(s=>gbSelectedSubjectIds().includes(s.id)).map(s=>esc(s.title)).join(', '):'All sections'}</div><div><b>Navigation:</b> You can move between sections and return to unanswered questions.</div><div><b>Submission:</b> ${q.settings?.assessmentMode==='study'?'Submit when you finish. Feedback appears after each answer.':'The CBT submits automatically when the timer reaches zero.'}</div>${q.settings?.assessmentMode==='study'?'':`<div><b>Exam security:</b> Switching away from the exam screen ${TAB_SWITCH_LIMIT} times will automatically submit your CBT.</div>`}</div><div class="toolbar end"><button class="btn btn-ghost" onclick="state.studentStage=state.studentSkippedDetails?(q.settings?.subjectChoiceEnabled?'subject-choice':'intro'):'details';renderStudent()">Back</button><button class="btn btn-primary" onclick="beginStudentTest()">Begin CBT</button></div></div></div>`}
function studentQuestions(){
  const qs=state.studentQuiz.questions||[];
  const firstId=(state.studentQuiz.sections||[])[0]?.id||'';
  const filtered=state.studentSection?qs.filter(q=>(q.section_id||firstId)===state.studentSection):qs;
  // Keep shared-passage questions together even if an older cached/public payload
  // was not grouped by the API.
  const blocks=[],by=new Map();
  for(const q of filtered){
    const key=q.passage?.id?`p:${q.passage.id}`:'';
    if(key){if(!by.has(key)){const block=[];by.set(key,block);blocks.push(block);}by.get(key).push(q);}else blocks.push([q]);
  }
  blocks.forEach(b=>b.sort((a,c)=>(Number(a.position)||0)-(Number(c.position)||0)));
  return blocks.flat();
}
function currentStudentQuestion(){return studentQuestions()[state.studentIndex]||null}
async function loadStudentQuestionImage(questionId){
  const q=state.studentQuiz?.questions?.find(x=>x.id===questionId);
  if(!q||!q.image_available||state.studentImageCache[questionId]||state.studentImagePending.has(questionId)||state.studentImageFailed.has(questionId))return;
  state.studentImagePending.add(questionId);
  try{
    const r=await api('question-media',{query:{quizId:state.studentQuiz.id,questionId,biltz:state.studentBiltz?.slug||'',attemptId:state.studentAttemptId||''}});
    const src=safeImageSrc(r.image_data);
    if(src){
      state.studentImageCache[questionId]=src;
      // Persist the resolved source on the public question object as well so every
      // subsequent student re-render (answer, navigation, theme switch, etc.)
      // keeps the diagram visible instead of losing it to a fresh HTML render.
      q.image_data=src;
    }else{
      state.studentImageFailed.add(questionId);
    }
  }catch(error){
    state.studentImageFailed.add(questionId);
    console.warn('Question image unavailable',error);
  }finally{
    state.studentImagePending.delete(questionId);
    if(state.studentQuiz?.questions?.some(x=>x.id===questionId))renderStudent();
  }
}

// v51.11: Render Roman-numeral statements in a fixed aligned column, and
// keep the subsequent instruction/question in its own block (never in IV etc.).
function gbVisibleQuestionStem(text){
  const legacy=gbLegacyInlinePassage(text);
  return legacy?.questionText||String(text??'');
}
function questionStemHtml(text){
  const raw=gbVisibleQuestionStem(text).replace(/\r\n?/g,'\n').trim();
  const numerals=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
  const markerRe=/(^|\s)(I|II|III|IV|V|VI|VII|VIII|IX|X)[.)][ \t]+(?=\S)/gm;
  const matches=[...raw.matchAll(markerRe)].map(m=>({roman:m[2],index:m.index+m[1].length,length:m[0].length-m[1].length}));
  const start=matches.findIndex(m=>m.roman==='I' && matches.some((n,j)=>j>matches.indexOf(m)&&n.roman==='II'));
  if(start<0)return richHtml(raw,'smart');
  const found=[];
  for(let i=start;i<matches.length;i++){
    if(matches[i].roman!==numerals[found.length])break;
    found.push(matches[i]);
  }
  if(found.length<2)return richHtml(raw,'smart');
  const introduction=raw.slice(0,found[0].index).trim();
  let trailing='';
  const parts=found.map((m,i)=>{
    let value=raw.slice(m.index+m.length,i+1<found.length?found[i+1].index:raw.length).trim();
    if(i===found.length-1){
      // An independent question or instruction after the Roman statements is
      // not part of the last listed statement. A blank paragraph also splits.
      const splitRe=/\n[ \t]*(?:\n[ \t]*)?(?=(?:Which|What|How|Why|When|Where|Who|Select|Choose|Identify|Determine|Find|State|Calculate|Evaluate|From|Based on|Considering|The following|\d{1,3}[.)])[ \t])/im;
      let split=splitRe.exec(value);
      // Some imported papers place the follow-up on the same physical line.
      // Only separate it after sentence-ending punctuation, to avoid treating
      // ordinary continuation phrases as a new question.
      if(!split){const inline=/(?<=[.!?])[ \t]+(?=(?:Which|What|How|Why|Select|Choose|Identify|Determine|Find|State|Calculate|Evaluate)\b|\d{1,3}[.)][ \t]+[A-Za-z])/i.exec(value);if(inline)split=inline;}
      if(split){trailing=value.slice(split.index).trim();value=value.slice(0,split.index).trim();}
    }
    return {roman:m.roman,value};
  });
  if(parts.some(x=>!x.value))return richHtml(raw,'smart');
  return `${introduction?`<div class="gb-question-intro">${mathHtml(introduction)}</div>`:''}<div class="gb-roman-list" role="list" aria-label="Numbered statements">${parts.map(item=>`<div class="gb-roman-item" role="listitem"><span class="gb-roman-number">${item.roman}.</span><span class="gb-roman-content">${mathHtml(item.value)}</span></div>`).join('')}</div>${trailing?`<div class="gb-roman-followup">${mathHtml(trailing)}</div>`:''}`;
}
function passageParagraphsHtml(text){
  const paragraphs=String(text??'').replace(/\r\n?/g,'\n').split(/\n+/).map(x=>x.trim()).filter(Boolean);
  return paragraphs.map(par=>`<p>${mathHtml(par)}</p>`).join('');
}
const GB_CALCULATOR_ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="2.4"/><rect x="7" y="5.5" width="10" height="4.5" rx="1"/><path d="M7.5 13.3h1m3.5 0h1m3.5 0h1M7.5 17.2h1m3.5 0h1m3.5 0h1"/></svg>';
function calculatorToolButton(){return `<button class="gb-exam-tool gb-calculator-toggle" type="button" onclick="toggleCalculator()" aria-label="Open calculator" title="Calculator">${GB_CALCULATOR_ICON}<span>Calculator</span></button>`;}
function gbRepairLegacyQuestionForDisplay(q){
  if(!q)return q;
  const legacy=gbLegacyInlinePassage(q.text);
  if(!legacy)return q;
  const hash=[...`${legacy.title}::${legacy.content}`].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261).toString(16);
  return {...q,text:legacy.questionText,type:'passage',passage:q.passage?.content?q.passage:{id:`legacy-${hash}`,title:legacy.title,content:legacy.content}};
}
// Targeted compatibility for the uploaded 60-question English mock when an
// older import has mistakenly saved a passage link on every question. Only
// apply if three distant stems fingerprint the exact supplied exam; otherwise
// leave other CBTs untouched. This never mutates Supabase records.
function gbKnownEnglish60Fingerprint(questions){
  if(!Array.isArray(questions)||questions.length!==60)return false;
  const first=String(questions[0]?.text||'');
  const sixteenth=String(questions[15]?.text||'');
  const last=String(questions[59]?.text||'');
  return /numbed\s+sensitivity/i.test(first)&&/Lekki\s+Headmaster/i.test(sixteenth)&&/(?:THURSDAY|visitors\s+arrived)/i.test(last);
}
function gbRepairKnownEnglish60Passages(questions){
  if(!gbKnownEnglish60Fingerprint(questions))return questions;
  const first=questions[0]?.passage?.content?questions[0].passage:null;
  const second=questions[5]?.passage?.content?questions[5].passage:null;
  return questions.map((question,i)=>{
    if(i>=15)return {...question,type:'multiple_choice',passage:null,passage_id:null,passage_content:null,passage_title:null};
    const expected=i<5?first:second;
    return expected?{...question,type:'passage',passage:expected}:question;
  });
}
function gbRepairLegacyQuizForDisplay(quiz){
  if(!quiz?.questions)return quiz;
  const fixed=gbRepairKnownEnglish60Passages(quiz.questions.map(gbRepairLegacyQuestionForDisplay));
  return {...quiz,questions:fixed};
}
// Every question linked to a passage shows the whole passage immediately.
// Never require an extra click in CBT, Study Mode or timed Practice Mode.
function gbPoolSharedPassage(q,qs,currentIndex){
  return studentQuestionPassage(q);
}
function studentQuestionPassage(q){
  const p=q?.passage?.content?q.passage:(q?.passage_content?{title:q.passage_title||'Comprehension Passage',content:q.passage_content}:null);
  if(p?.content)return `<section class="passage-box reading-passage" role="region" aria-label="Comprehension passage"><h3>📖 ${esc(p.title||'Comprehension Passage')}</h3><div class="reading-passage-content">${passageParagraphsHtml(p.content)}</div></section>`;
  if(q?.type==='passage'||q?.passage_id)return `<div class="extract-warning" role="alert">The reading passage linked to this question is unavailable. Please notify the administrator.</div>`;
  return '';
}
function gbExamBindKeyboardNavigation(){
  if(state.examKeyboardNavigationBound)return;
  state.examKeyboardNavigationBound=true;
  document.addEventListener('keydown',event=>{
    const root=document.querySelector('.gb-exam-workspace');
    if(!root||event.defaultPrevented||event.repeat||event.altKey||event.ctrlKey||event.metaKey)return;
    const target=event.target;
    if(target?.closest?.('input,textarea,select,button,a,[contenteditable="true"],[role="dialog"]'))return;
    if(event.key==='ArrowRight'||event.key==='PageDown'){event.preventDefault();nextStudent();}
    else if(event.key==='ArrowLeft'||event.key==='PageUp'){event.preventDefault();prevStudent();}
    else if(String(event.key||'').toLowerCase()==='f'){const question=currentStudentQuestion();if(question){event.preventDefault();toggleFlag(question.id);}}
  },{capture:true});
}
function toggleExamNavigator(open){
  const shell=document.querySelector('.gb-exam-workspace');
  if(!shell)return;
  const next=typeof open==='boolean'?open:!shell.classList.contains('gb-exam-navigator-open');
  shell.classList.toggle('gb-exam-navigator-open',next);
  const button=document.querySelector('.gb-exam-question-toggle');
  if(button)button.setAttribute('aria-expanded',String(next));
  const aside=document.querySelector('.gb-exam-navigator');
  if(aside)aside.setAttribute('aria-hidden',String(!next&&window.matchMedia('(max-width: 860px)').matches));
}
function isOrdinaryStudyMode(){return !state.studentBiltz && state.studentQuiz?.settings?.assessmentMode==='study';}
function studyCorrectOption(q,feedback,i){return Number(q.optionMap?.[i]??i)===Number(feedback?.correctAnswer)}
function studyCorrectDisplayLetter(q,feedback){const j=(q.optionMap||[0,1,2,3]).indexOf(Number(feedback?.correctAnswer));return String.fromCharCode(65+Math.max(0,j));}
function studentTest(){
  gbExamBindKeyboardNavigation();
  const qz=state.studentQuiz;
  const studyMode=isOrdinaryStudyMode();
  const qs=studentQuestions();
  const q=currentStudentQuestion();
  if(!q)return `<div class="student-empty"><div><h2>This section has no questions.</h2><p class="sub">Choose another section to continue.</p></div></div>`;
  const secList=[...(qz.sections||[])].map(s=>({...s,question_count:qz.questions.filter(x=>x.section_id===s.id).length}));
  const allIndex=qz.questions.findIndex(x=>x.id===q.id);
  const answeredCount=qs.filter(x=>state.studentAnswers[x.id]!==undefined).length;
  const flaggedCount=qs.filter(x=>state.studentFlags.has(x.id)).length;
  const sectionProgress=qs.length?Math.round(answeredCount*100/qs.length):0;
  const imageSrc=safeImageSrc(q.image_data)||safeImageSrc(state.studentImageCache[q.id]);
  const imageMarkup=imageSrc
    ? `<figure class="question-figure"><img class="question-image" src="${escAttr(imageSrc)}" alt="Question diagram or illustration" loading="eager" decoding="async"></figure>`
    : q.image_available
      ? `<div class="question-image-loading" role="status"><span class="gb63-small-loading" aria-hidden="true"></span><span>${state.studentImageFailed.has(q.id)?'Diagram could not be loaded.':'Loading...'}</span></div>`
      : '';
  const tabSwitchOverlay=!studyMode&&state.tabSwitchPending?`<div class="tab-switch-overlay" role="dialog" aria-modal="true" aria-labelledby="tabSwitchTitle"><div class="tab-switch-dialog"><div class="tab-switch-icon" aria-hidden="true">⚠️</div><div class="eyebrow">Exam security notice</div><h2 id="tabSwitchTitle">You left the exam screen</h2><p>You switched away from the CBT. This is violation ${Math.min(TAB_SWITCH_LIMIT,state.violations)} of ${TAB_SWITCH_LIMIT}. A third switch automatically submits the CBT.</p><div class="tab-switch-choice"><div><strong>Return to the exam</strong><span>Continue this attempt and keep your answers and timer.</span></div><button class="btn btn-primary" type="button" onclick="resumeStudentAfterTabSwitch()">Return to Exam</button></div><div class="tab-switch-choice danger"><div><strong>Forfeit the exam</strong><span>End this attempt now and submit it with the answers recorded so far.</span></div><button class="btn btn-danger" type="button" onclick="forfeitStudentAfterTabSwitch()">Forfeit Exam</button></div><p class="tab-switch-footnote">This tab-switch event has been recorded for the attempt.</p></div></div>`:'';
  const pMarkup=studentQuestionPassage(q);
  const readablePassage=Boolean(q?.passage?.content||q?.passage_content);
  const missingPassage=!readablePassage?pMarkup:'';
  // Render the complete shared passage on EVERY linked question. Desktop:
  // adjacent reading panel. Mobile: inline reading passage above the stem.
  const passageDesktop=readablePassage?`<section class="gb-exam-passage-desktop" aria-label="Reading passage">${pMarkup}</section>`:'';
  const passageMobile=readablePassage?`<section class="gb-exam-passage-mobile" aria-label="Reading passage">${pMarkup}</section>`:'';
  const questionNavigator=`<aside class="navigator gb-exam-navigator" id="gbExamNavigator" aria-label="Question navigator"><div class="gb-navigator-heading"><div><div class="navigator-title">Questions</div><small>Jump to any question</small></div><button class="gb-close-navigator" type="button" onclick="toggleExamNavigator(false)" aria-label="Close question navigator">×</button></div><div class="navigator-overview"><strong>${answeredCount}<span> / ${qs.length}</span></strong><small>Answered in this section</small></div><div class="navigator-progress-track"><span style="width:${sectionProgress}%"></span></div><div class="navigator-flags">${flaggedCount?`${flaggedCount} flagged for review`:'No questions flagged'}</div><div class="legend"><span><i class="dot answered"></i> Answered</span><span><i class="dot flag"></i> Flagged</span><span><i class="dot current"></i> Current</span></div><div class="nav-grid">${qs.map((x,i)=>`<button type="button" class="qdot ${i===state.studentIndex?'current':''} ${state.studentAnswers[x.id]!==undefined?'answered':''} ${state.studentFlags.has(x.id)?'flag':''}" aria-label="Question ${i+1}${state.studentAnswers[x.id]!==undefined?' answered':' unanswered'}${state.studentFlags.has(x.id)?' flagged':''}" ${i===state.studentIndex?'aria-current="step"':''} onclick="goStudent(${i})">${i+1}</button>`).join('')}</div><small class="gb-exam-keyboard-help">Keyboard: Previous / Next to move · F flag for review</small><button class="btn btn-primary wide gb-aside-submit" type="button" onclick="confirmSubmit()">Submit Examination</button></aside>`;
  return `<div class="cbt-shell gb-exam-workspace gb-exam-workspace-v86"><header class="cbt-header gb-exam-header"><div class="cbt-brand"><img src="assets/icon.png" alt="Gifted Brainz"><div><b>GIFTED BRAINZ</b><small>ASSESSMENT TEST CENTER</small></div></div><div class="gb-exam-header-progress"><span>Exam progress</span><strong>${answeredCount} / ${qs.length} answered</strong></div><div class="cbt-tools">${studyMode?'<span class="gb-study-no-timer">Study Mode · No timer</span>':`<div class="timer" id="studentTimer" role="timer" aria-label="Time remaining" ${state.timeLeft<=60?'data-urgent="true"':''}>${fmt(state.timeLeft)}</div>`}${calculatorToolButton()}${studentThemeToggle()}<button class="gb-exam-tool gb-exam-question-toggle" type="button" onclick="toggleExamNavigator()" aria-controls="gbExamNavigator" aria-expanded="false">🗂️ <span>Questions</span></button></div></header>${studyMode?'':`<div class="tab-warning-banner gb-exam-security" role="status"><span class="warning-icon">ℹ️</span><span>Remain on the examination screen. Switching tabs ${TAB_SWITCH_LIMIT} times automatically submits your CBT.</span><span class="warning-note">${state.violations}/${TAB_SWITCH_LIMIT} warnings</span></div>`}${secList.length>1?`<nav class="section-tabs gb-exam-sections" aria-label="CBT sections">${secList.map(s=>{const count=Number(s.question_count)||qz.questions.filter(x=>x.section_id===s.id).length;return `<button class="section-tab ${state.studentSection===s.id?'active':''}" ${count?'':'disabled'} onclick="switchStudentSection('${s.id}')">${esc(s.title)}</button>`}).join('')}</nav>`:''}<main class="cbt-body gb-exam-body"><div class="gb-exam-content ${readablePassage?'gb-exam-has-passage':''}">${passageDesktop}<section class="question-main gb-exam-question" aria-label="Examination question"><div class="question-top gb-exam-question-meta"><span>QUESTION ${allIndex+1} OF ${qz.questions.length}</span><span class="question-progress-caption">${answeredCount} of ${qs.length} answered</span></div><div class="question-progress-bar" role="progressbar" aria-label="Questions answered in this section" aria-valuemin="0" aria-valuemax="${qs.length}" aria-valuenow="${answeredCount}"><span style="width:${sectionProgress}%"></span></div>${passageMobile}${missingPassage}${imageMarkup}<div class="question-text">${questionStemHtml(q.text)}</div><div class="gb-exam-answer-list" role="radiogroup" aria-label="Answer options">${q.options.map((o,i)=>`<label class="cbt-option ${isStudentOptionSelected(q,i)?'selected':''} ${studyMode&&state.studentStudyFeedback?.[q.id]?(studyCorrectOption(q,state.studentStudyFeedback[q.id],i)?'study-correct':isStudentOptionSelected(q,i)?'study-wrong':''):''}"><input type="radio" name="studentAnswer" ${isStudentOptionSelected(q,i)?'checked':''} ${studyMode&&(state.studentStudyFeedback?.[q.id]||state.studentStudyPending?.has(q.id))?'disabled':''} onchange="chooseStudentAnswer('${q.id}',${i})"><span class="gb-answer-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span class="gb-answer-text">${mathHtml(o)}</span></label>`).join('')}</div>${studyMode&&state.studentStudyFeedback?.[q.id]?`<div class="gb-study-feedback ${state.studentStudyFeedback[q.id].isCorrect?'gb-study-good':'gb-study-needs-work'}" role="status"><strong>${state.studentStudyFeedback[q.id].isCorrect?'Correct answer!':'Review the correct answer'}</strong><p>The correct answer is ${studyCorrectDisplayLetter(q,state.studentStudyFeedback[q.id])}.</p>${state.studentStudyFeedback[q.id].explanation?`<div>${richHtml(state.studentStudyFeedback[q.id].explanation,'smart')}</div>`:''}</div>`:studyMode?`<p class="gb-study-hint">Choose an option to see the answer and explanation.</p>`:''}${studyMode&&poolStudyAiUnlocked(q)?`<div class="gb-study-ai-entry"><button class="btn gb-study-ai-open" type="button" onclick="poolStudyAiOpen()" aria-haspopup="dialog" aria-label="Ask AI about this CBT Study Mode question">✨ Ask AI </button><span>Understand the answer, explore other methods and ask follow-up questions.</span></div>`:''}<div class="cbt-nav gb-exam-actions"><button type="button" class="btn btn-ghost" onclick="prevStudent()" ${state.studentIndex===0?'disabled':''}> Previous</button><button type="button" class="btn btn-light gb-mark-review" onclick="toggleFlag('${q.id}')">${state.studentFlags.has(q.id)?'⭐ Marked for Review':'⭐ Mark for Review'}</button>${state.studentIndex===qs.length-1?`<button class="btn btn-primary" type="button" onclick="confirmSubmit()">Submit Examination</button>`:`<button class="btn btn-primary" type="button" onclick="nextStudent()">Next </button>`}</div></section></div>${questionNavigator}</main><button class="gb-exam-nav-backdrop" type="button" aria-label="Close question navigator" onclick="toggleExamNavigator(false)"></button><div id="calculatorRoot"></div>${tabSwitchOverlay}${studyMode&&studyAi.open&&studyAi.questionId===q.id&&poolStudyAiUnlocked(q)?poolStudyAiPanel(q):''}</div>`;
}

function toggleCalculator(){
 const root=$('#calculatorRoot');if(!root)return;
 if(root.innerHTML){root.innerHTML='';return;}
 const keys=['C','⌫','(',')','7','8','9','÷','4','5','6','×','1','2','3','−','0','.','=','+'];
 root.innerHTML=`<section class="calculator gb-pro-calculator" role="dialog" aria-label="Exam calculator"><div class="q-head"><b>Calculator</b><button type="button" class="mini" onclick="toggleCalculator()" aria-label="Close calculator">×</button></div><input id="calcDisplay" class="calc-display" value="0" aria-label="Calculator display" readonly><div class="calc-grid">${keys.map(k=>`<button type="button" class="${'÷×−+'.includes(k)?'op':''} ${k==='='?'equals':''}" aria-label="${k==='⌫'?'Backspace':k==='C'?'Clear':k}" onclick="calcPress('${k}')">${k}</button>`).join('')}</div></section>`;
}
function safeCalculate(expression){
 const expr=String(expression).replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-').replace(/\s/g,'');
 if(!/^[0-9+*/().-]+$/.test(expr)||expr.length>150)throw Error('Invalid expression');
 let i=0;const peek=()=>expr[i]||'';
 function primary(){if(peek()==='+'||peek()==='-'){const sign=expr[i++];const v=primary();return sign==='-'?-v:v;}if(peek()==='('){i++;const value=add();if(peek()!==')')throw Error('Unclosed bracket');i++;return value;}const match=expr.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!match)throw Error('Invalid number');i+=match[0].length;return Number(match[0]);}
 function multiply(){let value=primary();while(peek()==='*'||peek()==='/'){const op=expr[i++],other=primary();value=op==='*'?value*other:value/other;}return value;}
 function add(){let value=multiply();while(peek()==='+'||peek()==='-'){const op=expr[i++],other=multiply();value=op==='+'?value+other:value-other;}return value;}
 const value=add();if(i!==expr.length||!Number.isFinite(value))throw Error('Invalid expression');return Number(value.toPrecision(12)).toString();
}
function calcPress(key){
 const field=$('#calcDisplay');if(!field)return;let value=field.value||'0';
 if(key==='C'){field.value='0';return;}
 if(key==='⌫'){field.value=value.length>1?value.slice(0,-1):'0';return;}
 if(key==='='){try{field.value=safeCalculate(value)}catch{field.value='Error'}return;}
 if(value==='Error')value='0';
 if(/^\d$/.test(key)){field.value=value==='0'?key:value+key;return;}
 if(key==='.'){const activeNumber=value.match(/(?:^|[+−×÷(])(-?\d*\.?\d*)$/)?.[1]||'';if(activeNumber.includes('.'))return;field.value=value==='0'?'0.':/[+−×÷(]$/.test(value)?value+'0.':value+'.';return;}
 if(['+','−','×','÷'].includes(key)){if(/[+−×÷]$/.test(value))value=value.slice(0,-1);field.value=value+key;return;}
 if(key==='('){field.value=value==='0'?key:value+key;return;}
 if(key===')'){field.value=value+key;}
}

function isStudentOptionSelected(q,displayIndex){
  const chosen=state.studentAnswers[q.id];
  return chosen!==null&&chosen!==undefined&&Number(chosen)===(Array.isArray(q.optionMap)?q.optionMap[displayIndex]:displayIndex);
}
let gbAutoNextTimer=null;
function gbClearAutoNext(){if(gbAutoNextTimer){clearTimeout(gbAutoNextTimer);gbAutoNextTimer=null;}}
async function chooseStudentAnswer(id,i){
  const q=state.studentQuiz?.questions?.find(x=>x.id===id);
  if(!q||!Number.isInteger(i)||i<0||i>3)return toast('This answer could not be recorded. Please reload the question.');
  const map=q.optionMap;
  if(map&&(!Array.isArray(map)||map.length!==4||new Set(map).size!==4||map.some(v=>!Number.isInteger(v)||v<0||v>3)))return toast('Question options are inconsistent. Please reload the assessment.');
  if(typeof isOrdinaryStudyMode==='function' && isOrdinaryStudyMode()){
    if(state.studentStudyFeedback?.[id]||state.studentStudyPending?.has(id))return;
    state.studentStudyPending=state.studentStudyPending||new Set();state.studentStudyPending.add(id);
    const canonical=map?map[i]:i;
    state.studentAnswers[id]=canonical;
    persistStudentProgress(true);
    renderStudent();
    try{
      const feedback=await api('attempt-study-feedback',{method:'POST',body:{attemptId:state.studentAttemptId,attemptToken:state.studentAttemptToken,quizId:state.studentQuiz.id,deviceId:getDeviceId(),questionId:id,selectedAnswer:canonical}});
      state.studentStudyFeedback=state.studentStudyFeedback||{};state.studentStudyFeedback[id]=feedback;
      persistStudentProgress(true);
    }catch(error){delete state.studentAnswers[id];toast(error.message||'Could not retrieve the explanation. Please retry.');}
    finally{state.studentStudyPending.delete(id);renderStudent();}
    return;
  }
  gbClearAutoNext();
  state.studentAnswers[id]=map?map[i]:i; // Always submit canonical original-option index.
  const originIndex=state.studentIndex,originSection=state.studentSection,quizId=state.studentQuiz.id;
  const previousScroll=typeof window==='undefined'?null:window.scrollY;
  persistStudentProgress(true);renderStudent();
  if(previousScroll!==null&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>window.scrollTo({top:previousScroll,behavior:'instant'}));
  if(state.studentQuiz?.id===quizId&&state.studentStage==='test'&&state.studentIndex===originIndex&&studentQuestions().length>originIndex+1){
    gbAutoNextTimer=setTimeout(()=>{
      gbAutoNextTimer=null;
      if(state.studentStage==='test'&&state.studentQuiz?.id===quizId&&state.studentSection===originSection&&state.studentIndex===originIndex)nextStudent();
    },550);
  }
}
function switchStudentSection(id){state.studentPassageOpen=false;gbClearAutoNext();if(id===state.studentSection)return;state.studentSectionIndexes[state.studentSection||'__all__']=state.studentIndex;state.studentSection=id;state.studentIndex=state.studentSectionIndexes[id||'__all__']||0;persistStudentProgress(true);renderStudent()}
function goStudent(i){state.studentPassageOpen=false;gbClearAutoNext();state.studentIndex=Math.max(0,Math.min(i,Math.max(0,studentQuestions().length-1)));state.studentSectionIndexes[state.studentSection||'__all__']=state.studentIndex;persistStudentProgress(true);renderStudent()}
function nextStudent(){state.studentPassageOpen=false;gbClearAutoNext();const qs=studentQuestions();if(state.studentIndex<qs.length-1){state.studentIndex++;state.studentSectionIndexes[state.studentSection||'__all__']=state.studentIndex;persistStudentProgress(true);renderStudent()}}
function prevStudent(){state.studentPassageOpen=false;gbClearAutoNext();if(state.studentIndex>0){state.studentIndex--;state.studentSectionIndexes[state.studentSection||'__all__']=state.studentIndex;persistStudentProgress(true);renderStudent()}}
function toggleFlag(id){state.studentFlags.has(id)?state.studentFlags.delete(id):state.studentFlags.add(id);persistStudentProgress(true);renderStudent()}
async function confirmSubmit(){if(state.submitting)return;const questions=state.studentQuiz?.questions||[];const answered=questions.filter(q=>state.studentAnswers[q.id]!==undefined).length;const flags=questions.filter(q=>state.studentFlags.has(q.id)).length;const message=`You answered ${answered} of ${questions.length} questions.${questions.length-answered?` ${questions.length-answered} remain unanswered.`:''}${flags?` ${flags} flagged for review.`:''} You cannot change answers after submission.`;if(await appConfirm('Review before submission',message,'Submit CBT'))submitStudent(false,false)}
function onVisibilityChange(){
  if(document.hidden&&state.studentStage==='test'&&state.studentAttemptId&&!state.submitting&&!state.tabSwitchPending&&!state.autoSubmitQueued){
    state.violations=Math.min(TAB_SWITCH_LIMIT,(state.violations||0)+1);
    if(state.violations>=TAB_SWITCH_LIMIT){
      state.tabSwitchPending=false;
      state.autoSubmitQueued=true;
      clearInterval(state.timer);
      submitStudent(true,true);
      return;
    }
    state.tabSwitchPending=true;
  }else if(!document.hidden&&state.studentStage==='test'){
    if(state.autoSubmitQueued&&!state.submitting){
      submitStudent(true,true);
      return;
    }
    if(state.tabSwitchPending)renderStudent();
  }
}
function resumeStudentAfterTabSwitch(){
  if(state.studentStage!=='test')return;
  state.tabSwitchPending=false;
  renderStudent();
}
function forfeitStudentAfterTabSwitch(){
  if(state.studentStage!=='test'||state.submitting)return;
  state.tabSwitchPending=false;
  clearInterval(state.timer);
  state.autoSubmitQueued=true;
  submitStudent(true,true);
}
function attachStudentGuard(){detachStudentGuard();document.addEventListener('visibilitychange',onVisibilityChange);}
function detachStudentGuard(){document.removeEventListener('visibilitychange',onVisibilityChange);}
async function beginStudentTest(){
  const phase=state.studentBiltz?'open':hubSchedulePhase(state.studentQuiz?.settings?.startAt,state.studentQuiz?.settings?.endAt);
  if(phase!=='open'){state.studentStage='intro';renderStudent();return toast(phase==='upcoming'?'This CBT has not opened yet.':'This CBT is closed.');}

  try{
    if(state.studentAttemptId)return;
    const isBiltz=Boolean(state.studentBiltz?.slug);
    let sections=Array.isArray(state.studentQuiz?.sections)?state.studentQuiz.sections:[];
    let questions=Array.isArray(state.studentQuiz?.questions)?state.studentQuiz.questions:[];
    if(!sections.length)return toast('This CBT has no sections and cannot be started.');
    const choiceMode=Boolean(!isBiltz&&state.studentQuiz?.settings?.subjectChoiceEnabled);
    if(!isBiltz&&!choiceMode&&!questions.length)return toast('This CBT has no questions and cannot be started.');
    if(choiceMode&&!gbSelectedSubjectIds().length)return toast('Choose your subject combination first.');
    if(isBiltz&&Number(state.studentBiltz?.question_count||state.studentQuiz?.question_count||0)<1)return toast('This challenge has no available questions. Please contact the administrator.');
    state.studentSection=sections[0]?.id||null;
    if(!isBiltz&&!choiceMode&&!studentQuestions().length){
      const fallback=sections.find(sec=>questions.some(q=>String(q.section_id||'')===String(sec.id)));
      if(fallback)state.studentSection=fallback.id;
    }
    if(!isBiltz&&!choiceMode&&!studentQuestions().length)return toast('This CBT has no questions in its sections and cannot be started.');
    const r=await api('attempt-start',{method:'POST',body:{quizId:state.studentQuiz.id,studentName:leaderboardName({student_name:state.student?.full_name}),studentData:state.student,deviceId:getDeviceId(),challengeSlug:state.studentBiltz?.slug||'',selectedSectionIds:choiceMode?gbSelectedSubjectIds():[]}});
    state.studentAttemptId=r.attempt.id;state.studentAttemptToken=r.attempt.token;state.studentAttemptNumber=Number(r.attempt.attemptNumber)||1;state.studentMaxAttempts=r.attempt.maxAttempts===null?null:(Number(r.attempt.maxAttempts)||1);state.startedAt=r.attempt.startedAt;state.timeLeft=Number(r.attempt.duration)*60;state.studentAnswers={};state.studentFlags=new Set();state.studentIndex=0;state.studentSectionIndexes={};state.violations=0;state.autoSubmitQueued=false;state.tabSwitchPending=false;state.submitting=false;state.studentProgressLastSaved=0;
    if(choiceMode){
      if(!r.quiz?.questions?.length)return toast('Your selected subjects could not be loaded. Please refresh the CBT.');
      state.studentQuiz=gbRepairLegacyQuizForDisplay(r.quiz);sections=state.studentQuiz.sections||[];questions=state.studentQuiz.questions||[];state.studentSection=sections[0]?.id||null;
    }
    if(isBiltz){
      if(!r.quiz||!Array.isArray(r.quiz.questions)||!r.quiz.questions.length){state.studentStage='test';persistStudentProgress(true);state.studentStage='instructions';toast('The challenge attempt was saved. Refreshing to recover the question set.');location.reload();return;}
      state.studentQuiz=gbRepairLegacyQuizForDisplay(r.quiz);sections=Array.isArray(state.studentQuiz.sections)?state.studentQuiz.sections:[];questions=Array.isArray(state.studentQuiz.questions)?state.studentQuiz.questions:[];
      if(!sections.length||!questions.length){state.studentStage='test';persistStudentProgress(true);state.studentStage='instructions';toast('The challenge attempt was saved. Refreshing to recover the question set.');location.reload();return;}
      state.studentSection=sections[0]?.id||null;
      if(!studentQuestions().length){const fallback=sections.find(sec=>questions.some(q=>String(q.section_id||'')===String(sec.id)));if(fallback)state.studentSection=fallback.id;}
      if(!studentQuestions().length){state.studentStage='test';persistStudentProgress(true);state.studentStage='instructions';toast('The challenge attempt was saved. Refreshing to recover the question set.');location.reload();return;}
    }
    state.studentStage='test';state.studentStudyFeedback={};state.studentStudyPending=new Set();state.studentImageCache={};state.studentImagePending=new Set();state.studentImageFailed=new Set();persistStudentProgress(true);if(!isOrdinaryStudyMode()){startTimer();attachStudentGuard();}renderStudent();
  }catch(e){toast(e.message)}
}
function startTimer(){clearInterval(state.timer);state.timer=setInterval(()=>{state.timeLeft--;persistStudentProgress();if(state.timeLeft<=0){clearInterval(state.timer);submitStudent(true);}else{const timer=$('#studentTimer');if(timer){timer.textContent=fmt(state.timeLeft);timer.classList.toggle('urgent',state.timeLeft<=60);timer.classList.toggle('timer-notice',state.timeLeft>60&&state.timeLeft<=300);timer.setAttribute('aria-label',`${fmt(state.timeLeft)} remaining`);}}},1000)}
function pendingSubmitKey(quizId){return `gb:pending-submit:${quizId}`;}
function activeProgressKey(quizId,challengeSlug=''){return `gb:active-progress:${quizId}:${encodeURIComponent(challengeSlug||'standard')}`;}
function clearActiveStudentProgress(quizId,challengeSlug=''){if(!quizId)return;const key=activeProgressKey(quizId,challengeSlug);try{localStorage.removeItem(key);}catch{}window.GBDrafts?.remove('cbt:'+key);}
function persistStudentProgress(force=false){
  if(!state.studentQuiz||!state.studentAttemptId||!state.studentAttemptToken||state.studentStage!=='test')return;
  const now=Date.now();if(!force&&now-Number(state.studentProgressLastSaved||0)<4000)return;
  state.studentProgressLastSaved=now;
  const slug=state.studentBiltz?.slug||state.studentBiltzSlug||'';
  const payload={quizId:state.studentQuiz.id,quizSlug:state.studentQuiz.slug,attemptId:state.studentAttemptId,attemptToken:state.studentAttemptToken,attemptNumber:state.studentAttemptNumber,studentData:state.student,answers:state.studentAnswers||{},studyFeedback:state.studentStudyFeedback||{},flags:[...(state.studentFlags||[])],section:state.studentSection,sectionIndexes:state.studentSectionIndexes||{},index:state.studentIndex||0,violations:state.violations||0,startedAt:state.startedAt,durationSeconds:isOrdinaryStudyMode()?7*24*60*60:Math.max(60,Number(state.studentQuiz.duration)||1)*60,challengeSlug:slug,savedAt:now};
  const key=activeProgressKey(state.studentQuiz.id,slug);try{localStorage.setItem(key,JSON.stringify(payload));}catch{}window.GBDrafts?.save('cbt:'+key,payload);
}
async function submitStudent(auto,antiCheat=false){
  if(state.submitting||!state.studentAttemptId||!state.studentQuiz)return;
  state.lastSubmitAuto=auto;
  state.submitting=true;state.submitError=null;clearInterval(state.timer);
  state.studentStage='submitting';
  // Persist everything needed to finish this submission before the network call, so a
  // closed tab, crash or lost connection does not strand the attempt as unsubmitted: the
  // student (or this page, on reload) can safely retry the exact same attempt later.
  try{localStorage.setItem(pendingSubmitKey(state.studentQuiz.id),JSON.stringify({quizId:state.studentQuiz.id,quizSlug:state.studentQuiz.slug,attemptId:state.studentAttemptId,attemptToken:state.studentAttemptToken,answers:state.studentAnswers,violations:state.violations,auto,studentName:state.student?.full_name||'Student',studentData:state.student,challengeSlug:state.studentBiltz?.slug||state.studentBiltzSlug||'',savedAt:Date.now()}));}catch{}clearActiveStudentProgress(state.studentQuiz.id,state.studentBiltz?.slug||state.studentBiltzSlug||'');
  if(!antiCheat||!document.hidden)renderStudent();
  try{
    const r=await api('attempt',{method:'POST',body:{attemptId:state.studentAttemptId,attemptToken:state.studentAttemptToken,quizId:state.studentQuiz.id,deviceId:getDeviceId(),studentName:leaderboardName({student_name:state.student?.full_name}),studentData:state.student,answers:state.studentAnswers,autoSubmitted:auto,violations:state.violations,challengeSlug:state.studentBiltz?.slug||''}});
    state.autoSubmitQueued=false;state.submitting=false;state.submitError=null;state.submitRetryCount=0;state.studentResult=r.attempt;
    try{localStorage.removeItem(pendingSubmitKey(state.studentQuiz.id));localStorage.setItem(`gb:last-result:${state.studentQuiz.id}`,JSON.stringify({quizSlug:state.studentQuiz.slug,result:r.attempt,savedAt:Date.now()}));}catch{}clearActiveStudentProgress(state.studentQuiz.id,state.studentBiltz?.slug||state.studentBiltzSlug||'');
    state.studentStage='result';detachStudentGuard();renderStudent();
  }catch(e){
    state.submitting=false;
    const msg=e.message||'Submission failed. Please check your internet connection and try again.';
    state.submitError=msg;
    // A dead/expired session cannot be fixed by retrying the same request, so stop looping
    // and let the student start over instead of hammering the server forever.
    const sessionDead=/invalid or has expired|attempt not found|has been removed/i.test(msg);
    state.submitRetryCount=(state.submitRetryCount||0)+1;
    if(antiCheat)state.autoSubmitQueued=true;
    if(!antiCheat||!document.hidden)renderStudent();
    // Retry automatically a few times with a short backoff before asking the student to tap
    // "Try Again" themselves — most failures here are a brief network hiccup, not a dead
    // connection, and the attempt must not sit unsubmitted (and so missing from the
    // leaderboard) just because one request failed.
    if(!sessionDead&&state.submitRetryCount<=4){
      const delay=Math.min(20000,1500*state.submitRetryCount);
      setTimeout(()=>{if(state.studentAttemptId&&state.studentStage==='submitting'&&!state.submitting)submitStudent(auto,antiCheat);},delay);
    }
  }
}
function retrySubmitStudent(){if(state.submitting||!state.studentAttemptId)return;state.submitRetryCount=0;submitStudent(state.lastSubmitAuto,false);}
async function abandonStuckSubmission(){
  if(!await appConfirm('Start over?','This clears the stuck submission on this device and lets you begin a fresh attempt. Only do this if retrying keeps failing.','Start Over'))return;
  try{if(state.studentQuiz)localStorage.removeItem(pendingSubmitKey(state.studentQuiz.id));}catch{}if(state.studentQuiz)clearActiveStudentProgress(state.studentQuiz.id,state.studentBiltz?.slug||state.studentBiltzSlug||'');
  state.studentAttemptId=null;state.studentAttemptToken=null;state.studentAnswers={};state.studentFlags=new Set();state.violations=0;state.submitError=null;state.submitRetryCount=0;state.submitting=false;state.autoSubmitQueued=false;state.studentStage='intro';renderStudent();
}
async function submitStudentFeedback(){
  if(state.studentFeedbackSending||state.studentFeedbackSubmitted)return;
  const category=$('#studentFeedbackCategory')?.value||'general';
  const message=$('#studentFeedbackMessage')?.value.trim()||'';
  const contact=$('#studentFeedbackContact')?.value.trim()||'';
  if(message.length<8)return toast('Please enter a little more detail so we can understand the issue.');
  state.studentFeedbackSending=true;
  try{
    await api('feedback-submit',{method:'POST',body:{quizId:state.studentQuiz?.id||'',attemptId:state.studentAttemptId||null,attemptToken:state.studentAttemptToken||null,challengeSlug:state.studentBiltz?.slug||state.studentBiltzSlug||'',deviceId:getDeviceId(),studentName:state.student?.full_name||state.studentResult?.student_name||'Student',category,message,contact}});
    state.studentFeedbackSubmitted=true;
    toast('Thank you. Your feedback has been submitted.');
    renderStudent();
  }catch(e){toast(e.message||'Could not submit feedback. Please try again.');}
  finally{state.studentFeedbackSending=false;}
}
function studentFeedbackPanel(){
  if(state.studentFeedbackSubmitted)return `<section class="student-feedback-panel submitted" aria-live="polite"><div class="feedback-success-icon">✓</div><div><h3>Thank you for your feedback</h3><p>Your comments have been received by the Gifted Brainz team.</p></div></section>`;
  return `<section class="student-feedback-panel" aria-labelledby="studentFeedbackTitle"><div class="student-feedback-head"><div class="feedback-icon">💬</div><div><div class="eyebrow">HELP US IMPROVE</div><h2 id="studentFeedbackTitle">Complaint or feedback about this mock test?</h2><p>Tell us what went wrong, what needs correction, or what you would like improved.</p></div></div><div class="feedback-form-grid"><div class="field"><label for="studentFeedbackCategory">What would you like to report?</label><select id="studentFeedbackCategory"><option value="general">General feedback</option><option value="question_issue">Question or answer issue</option><option value="technical">Technical problem</option><option value="timing">Timing or submission issue</option><option value="accessibility">Accessibility or readability</option><option value="complaint">Complaint</option><option value="suggestion">Suggestion</option></select></div><div class="field"><label for="studentFeedbackContact">Contact (optional)</label><input id="studentFeedbackContact" type="text" maxlength="160" placeholder="Email or phone number, if you want a response"></div><div class="field full"><label for="studentFeedbackMessage">Your message</label><textarea id="studentFeedbackMessage" rows="5" maxlength="1800" placeholder="Describe the issue or share your feedback…"></textarea><div class="feedback-limit">Please do not include your password or other sensitive information.</div></div></div><div class="toolbar end feedback-submit-row"><button class="btn btn-primary" onclick="submitStudentFeedback()" ${state.studentFeedbackSending?'disabled':''}>${state.studentFeedbackSending?'Sending…':'Send Feedback'}</button></div></section>`;
}
// Missed-topic review is a deterministic summary of the verified attempt result.
function gbMissedTopicsListHtml(items){
  const rows=(Array.isArray(items)?items:[]).filter(item=>Number(item?.wrong)>0).slice(0,12);
  if(!rows.length)return '<div class="gb-weak-empty"><strong>No missed topics were recorded.</strong><p>There are no incorrect or unanswered questions to review for this assessment.</p></div>';
  return '<div class="gb-weak-list">'+rows.map(function(item){
    const count=Math.max(0,Math.floor(Number(item.wrong)||0));
    return '<article class="gb-weak-topic"><div><span class="gb-weak-subject">'+esc(item.subject||'Unclassified')+'</span><h3>'+esc(item.topic||'Unclassified')+'</h3></div><strong>'+count+' question'+(count===1?'':'s')+' missed</strong></article>';
  }).join('')+'</div>';
}
function showStudentAiReview(){
  const result=state.studentResult||{};
  const items=Array.isArray(result.weakAreas)?result.weakAreas:[];
  const html='<div class="modal-backdrop" onclick="if(event.target===this)closeStudentOverlay()"><div class="modal modal-wide gb-ai-review-modal"><div class="modal-head"><div><h2>Review missed topics</h2><div class="sub">Only topics attached to incorrect or unanswered questions in this assessment are shown.</div></div><button class="close" type="button" onclick="closeStudentOverlay()">Close</button></div><div id="gbAiReviewBody">'+gbMissedTopicsListHtml(items)+'</div></div></div>';
  $('#studentOverlay').innerHTML=html;
}
function gbWeakAreasHtml(items){
  if(!Array.isArray(items)||!items.length)return '';
  return '<section class="gb-weak-report" aria-label="Topics missed in this assessment"><div class="gb-weak-heading"><span class="gb-weak-icon" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon('book-open',19):'')+'</span><div><h2>Missed topics</h2><p>Topics linked to questions you missed in this assessment.</p></div></div>'+gbMissedTopicsListHtml(items)+'</section>';
}
function studentResult(){const r=state.studentResult,q=state.studentQuiz,s=Number(r.percent)>=Number(r.passMark),pct=Math.max(0,Math.min(100,Number(r.percent)||0));let tone='blue',remark='Excellent';if(pct<40){tone='red';remark='Needs Work'}else if(pct<60){tone='orange';remark='Room for Improvement'}else if(pct<80){tone='green';remark='Good — You Can Do Better'}const breakdown=subjectScoresHtml(r.subjectScores,r.score,r.total);const resultShown=q.settings?.resultEnabled!==false;
return `<div class="result-wrap student-result"><div class="result-card result-card-themed"><div class="student-card-topbar">${studentThemeToggle()}</div><img src="assets/icon.png" class="result-logo" alt="Gifted Brainz"><div class="eyebrow">🏁 CBT submitted successfully</div><h1>${s?'Well done!':'Test completed'}</h1>${!resultShown?`<p class="sub">Your submission has been recorded. The result is not currently displayed for this CBT.</p>`:`<div class="score-ring score-${tone}" style="--score-pct:0%"><strong>0%</strong></div><h3 class="score-remark score-${tone}">${remark}</h3><p class="result-performance-caption">${pct>=80?'A strong result. Keep practising to maintain your progress.':pct>=60?'Good progress. Review the questions you missed to improve further.':'Use your corrections to identify areas for focused revision.'}</p>${breakdown}${gbWeakAreasHtml(r.weakAreas)}<div class="result-stats"><div class="result-stat"><span>${breakdown?'Aggregate':'Score'}</span><b>${scoreOverTotalLabel(r.score,r.total)}</b></div><div class="result-stat"><span>Time</span><b>${fmt(r.timeUsed)}</b></div><div class="result-stat"><span>Status</span><b>${s?'Passed':'Not passed'}</b></div></div>`}<div class="result-actions">${q.settings?.reviewEnabled!==false&&r.corrections?.length?`<button class="btn btn-light" onclick="showStudentReview()">📖 View Corrections</button>`:''}${Array.isArray(r.weakAreas)&&r.weakAreas.length?`<button class="btn btn-light" onclick="showStudentAiReview()">Review missed topics</button>`:''}${q.settings?.leaderboardEnabled!==false?`<button class="btn btn-light" onclick="showStudentLeaderboard()">🏆 View Leaderboard</button>`:''}${(r.attemptsRemaining===null||Number(r.attemptsRemaining||0)>0?`<button class="btn btn-primary" onclick="retakeStudent()">🔄 Retake Test <span class="sub">${r.attemptsRemaining===null?'(Unlimited attempts)':`(${r.attemptsRemaining} remaining)`}</span></button>`:`<span class="sub" style="display:block;margin:10px 0">🔐 You have used all ${r.maxAttempts||1} allowed attempt${Number(r.maxAttempts||1)===1?'':'s'} for this CBT on this device.</span>`)}${libraryReturnButton()}${studentWorkspaceReturnButton()}</div></div>${studentFeedbackPanel()}</div>`}
async function hydrateReviewImages(container,quizId){
  if(!container||!quizId)return;
  const pending=[...container.querySelectorAll('[data-review-image-id]')];
  for(const node of pending){
    const questionId=node.getAttribute('data-review-image-id');
    if(!questionId)continue;
    try{
      const r=await api('question-media',{query:{quizId,questionId,biltz:state.studentBiltz?.slug||'',attemptId:state.studentAttemptId||''}});
      const src=safeImageSrc(r.image_data);
      if(src){
        state.studentImageCache=state.studentImageCache||{};
        state.studentImageCache[questionId]=src;
        node.outerHTML=`<figure class="question-figure review-question-figure"><img class="question-image" src="${escAttr(src)}" alt="Question diagram or illustration" loading="lazy" decoding="async"></figure>`;
      }else node.textContent='Diagram could not be loaded.';
    }catch{node.textContent='Diagram could not be loaded.';}
  }
}
function correctionDisplay(x){
  const original=Array.isArray(x.options)?x.options:[];
  const q=state.studentQuiz?.questions?.find(item=>String(item.id)===String(x.questionId||x.id));
  const map=q?.optionMap;
  const valid=original.length===4&&Array.isArray(map)&&map.length===4&&new Set(map).size===4&&
    map.every((index,i)=>Number.isInteger(index)&&index>=0&&index<4&&String(q.options?.[i])===String(original[index]));
  const order=valid?map:[0,1,2,3];
  return {options:order.map(index=>original[index]),correct:order.indexOf(Number(x.correctAnswer)),
    selected:x.selectedAnswer===null||x.selectedAnswer===undefined?-1:order.indexOf(Number(x.selectedAnswer))};
}
function correctionOptionsHtml(x){
  const display=correctionDisplay(x);
  return display.options.map((option,i)=>`<div class="review-answer ${i===display.correct?'correct':''} ${i===display.selected&&i!==display.correct?'wrong':''}"><b>${String.fromCharCode(65+i)}.</b> ${mathHtml(option)} ${i===display.correct?'✓ Correct answer':''}${i===display.selected&&i!==display.correct?' — Your answer':''}${i===display.selected&&i===display.correct?' — Your answer':''}</div>`).join('');
}
function gbStudentCorrectionState(row){
  if(row?.selectedAnswer===null||row?.selectedAnswer===undefined)return 'unanswered';
  return row?.isCorrect===true?'correct':'incorrect';
}
function gbStudentCorrectionStateLabel(stateName){
  return stateName==='correct'?'Correct':stateName==='incorrect'?'Incorrect':'Unanswered';
}
function showStudentReview(index=0){
  const rows=Array.isArray(state.studentResult?.corrections)?state.studentResult.corrections:[];
  if(!rows.length){toast('Corrections are not available for this assessment.');return;}
  const requested=Number.isInteger(Number(index))?Number(index):0;
  window.gbStudentReviewIndex=Math.max(0,Math.min(rows.length-1,requested));
  gbRenderStudentCorrectionReview();
}
function gbStudentCorrectionSelect(index){
  const rows=Array.isArray(state.studentResult?.corrections)?state.studentResult.corrections:[];
  const next=Number(index);
  if(!Number.isInteger(next)||next<0||next>=rows.length)return;
  window.gbStudentReviewIndex=next;
  gbRenderStudentCorrectionReview();
}
function gbStudentCorrectionMove(delta){
  const rows=Array.isArray(state.studentResult?.corrections)?state.studentResult.corrections:[];
  if(!rows.length)return;
  const current=Number(window.gbStudentReviewIndex)||0;
  gbStudentCorrectionSelect(Math.max(0,Math.min(rows.length-1,current+Number(delta||0))));
}
function gbRenderStudentCorrectionReview(){
  const rows=Array.isArray(state.studentResult?.corrections)?state.studentResult.corrections:[];
  if(!rows.length){closeStudentOverlay();return;}
  const currentIndex=Math.max(0,Math.min(rows.length-1,Number(window.gbStudentReviewIndex)||0));
  window.gbStudentReviewIndex=currentIndex;
  const row=rows[currentIndex];
  const stateName=gbStudentCorrectionState(row);
  const counts=rows.reduce((acc,item)=>{acc[gbStudentCorrectionState(item)]++;return acc;},{correct:0,incorrect:0,unanswered:0});
  const navigator=rows.map((item,index)=>{
    const itemState=gbStudentCorrectionState(item);
    const current=index===currentIndex;
    return '<button type="button" class="gb-correction-nav-item" data-state="'+itemState+'" '+(current?'aria-current="step"':'')+' aria-label="Question '+(index+1)+', '+gbStudentCorrectionStateLabel(itemState)+(current?', current question':'')+'" onclick="gbStudentCorrectionSelect('+index+')"><span>'+String(index+1)+'</span><small>'+gbStudentCorrectionStateLabel(itemState)+'</small></button>';
  }).join('');
  const image=safeImageSrc(row.image_data)
    ?'<figure class="question-figure review-question-figure"><img class="question-image" src="'+escAttr(safeImageSrc(row.image_data))+'" alt="Question diagram or illustration" loading="lazy" decoding="async"></figure>'
    :row.image_available
      ?'<div class="question-image-loading review-image-loading" role="status" data-review-image-id="'+escAttr(String(row.questionId||''))+'"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading question image…</span></div>'
      :'';
  const passage=row.passage?.content?studentQuestionPassage(row):'';
  const explanation='<div class="gb-result-explanation"><b>💡 Explanation:</b> '+richHtml(row.explanation||'No explanation provided.','smart')+'</div>';
  const previousDisabled=currentIndex===0?'disabled':'';
  const nextDisabled=currentIndex===rows.length-1?'disabled':'';
  const html='<div class="modal-backdrop gb-correction-backdrop" onclick="if(event.target===this)closeStudentOverlay()">'+
    '<section class="modal modal-wide gb-review-modal gb-correction-review" role="dialog" aria-modal="true" aria-labelledby="gbCorrectionTitle">'+
      '<div class="modal-head gb-correction-head"><div><div class="eyebrow">CBT CORRECTIONS</div><h2 id="gbCorrectionTitle">Review your answers</h2><p class="sub">Move between questions and check the correct answer and explanation.</p></div><button class="close" aria-label="Close corrections" title="Close" onclick="closeStudentOverlay()">×</button></div>'+
      '<div class="gb-correction-summary" aria-label="Correction summary"><span class="gb-correction-count" data-state="correct">'+counts.correct+' correct</span><span class="gb-correction-count" data-state="incorrect">'+counts.incorrect+' incorrect</span><span class="gb-correction-count" data-state="unanswered">'+counts.unanswered+' unanswered</span></div>'+
      '<div class="gb-correction-layout"><nav class="gb-correction-navigator" aria-label="Question navigator"><div class="gb-correction-navigator-title"><strong>Questions</strong><span>'+rows.length+' total</span></div><div class="gb-correction-nav-grid">'+navigator+'</div><div class="gb-correction-legend"><span data-state="correct">Correct</span><span data-state="incorrect">Incorrect</span><span data-state="unanswered">Unanswered</span></div></nav>'+
      '<main class="gb-correction-question-pane" aria-live="polite"><div class="gb-correction-question-meta"><span>QUESTION '+(currentIndex+1)+' OF '+rows.length+'</span><span class="gb-correction-status" data-state="'+stateName+'">'+gbStudentCorrectionStateLabel(stateName)+'</span></div>'+
      '<article class="gb-correction-question"><div class="q-head"><b>'+questionStemHtml(row.text)+'</b></div>'+image+passage+correctionOptionsHtml(row)+explanation+'</article></main></div>'+
      '<footer class="gb-correction-footer"><button type="button" class="btn btn-light" onclick="gbStudentCorrectionMove(-1)" '+previousDisabled+'>Previous question</button><span>Question '+(currentIndex+1)+' of '+rows.length+'</span>'+(currentIndex===rows.length-1?'<button type="button" class="btn btn-primary" onclick="closeStudentOverlay()">Finish review</button>':'<button type="button" class="btn btn-primary" onclick="gbStudentCorrectionMove(1)" '+nextDisabled+'>Next question</button>')+'</footer>'+
    '</section></div>';
  $('#studentOverlay').innerHTML=html;
  renderMath($('#studentOverlay'));
  hydrateReviewImages($('#studentOverlay'),state.studentQuiz?.id);
}
async function showStudentLeaderboard(){try{const r=state.studentBiltz?await api('biltz-leaderboard',{query:{id:state.studentBiltz.slug,limit:1000}}):await api('leaderboard',{query:{id:state.studentQuiz.id,limit:1000}});const rows=(r.leaderboard||[]);const wrap=`<div class="modal-backdrop leaderboard-page-backdrop" onclick="if(event.target===this)closeStudentOverlay()"><div class="modal modal-wide leaderboard-modal official-leaderboard"><div class="official-leaderboard-header">${officialLogoHtml()}<div class="official-kicker">OFFICIAL</div><h2>${esc(state.studentQuiz.title||'Assessment')}</h2><div class="official-heading">LEADERBOARD</div><p class="official-leaderboard-caption">Verified assessment rankings · Highest scores first</p><div class="official-subheading">ALL PARTICIPANTS • ${rows.length}</div></div><button class="close official-close" onclick="closeStudentOverlay()" aria-label="Close" title="Close">❌</button>${leaderboardListHtml(rows,{emptyText:'No submitted results yet.'})}</div></div>`;$('#studentOverlay').innerHTML=wrap;}catch(e){toast(e.message)}}
function closeStudentOverlay(){$('#studentOverlay').innerHTML=''}
function retakeStudent(){clearInterval(state.timer);detachStudentGuard();clearInterval(state.whatsappTimer);try{if(state.studentQuiz)localStorage.removeItem(pendingSubmitKey(state.studentQuiz.id));}catch{}if(state.studentQuiz?.settings?.subjectChoiceEnabled){const slug=state.studentQuiz.slug;state.studentQuiz=null;state.studentResult=null;state.studentSelectedSectionIds=[];state.student=null;state.studentAttemptId=null;state.studentAttemptToken=null;state.studentBiltzSlug='';void loadStudent(slug);return;}state.whatsappOpened=false;state.whatsappCountdown=0;state.studentStage='intro';state.studentSelectedSectionIds=[...(state.studentQuiz?.settings?.compulsorySectionIds||[])];state.student=null;state.studentResult=null;state.studentAnswers={};state.studentFlags=new Set();state.studentFeedbackSubmitted=false;state.studentFeedbackSending=false;state.tabSwitchPending=false;state.studentImageCache={};state.studentImagePending=new Set();state.studentImageFailed=new Set();state.studentIndex=0;state.studentSection=null;state.studentSectionIndexes={};state.studentAttemptId=null;state.studentAttemptToken=null;state.studentAttemptNumber=0;const max=state.studentQuiz?.settings?.maxAttempts;state.studentMaxAttempts=(max===null||max===0||String(max).toLowerCase()==='unlimited')?null:Math.max(1,Number(max)||1);state.startedAt=null;state.timeLeft=0;state.submitting=false;state.submitError=null;state.submitRetryCount=0;state.autoSubmitQueued=false;state.studentStage='intro';state.whatsappOpened=false;renderStudent();}
function studentSubmitting(){const failed=Boolean(state.submitError);
return `<div class="student-landing"><div class="student-card student-card-themed submitting-card"><div class="student-card-topbar">${studentThemeToggle()}</div><img src="assets/icon.png" class="student-logo" alt="Gifted Brainz">${failed?`<div class="submit-icon" aria-hidden="true">⚠️</div><div class="eyebrow">Submission problem</div><h1>We couldn't submit your attempt</h1><p class="sub">${esc(state.submitError)}</p><p class="sub">Your answers are saved on this device and have not been lost. Check your internet connection, then try again — do not close this tab.</p><button class="btn btn-primary wide" onclick="retrySubmitStudent()" ${state.submitting?'disabled':''}>${state.submitting?'Retrying…':'Try Again'}</button><button class="btn btn-ghost wide" onclick="abandonStuckSubmission()" ${state.submitting?'disabled':''}>Start over instead</button>`:`<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div><p class="sub">Do not close this tab or refresh the page while we send your answers.</p>`}</div></div>`}
function exitStudent(){clearInterval(state.timer);clearInterval(state.whatsappTimer);detachStudentGuard();state.studentQuiz=null;state.studentResult=null;state.studentAnswers={};state.studentFlags=new Set();try{window.close()}catch{}setTimeout(()=>{if(!window.closed){try{history.replaceState(null,'',location.pathname);document.body.innerHTML='<div class="student-exit"><div><h1>✓ CBT session closed</h1><p>You may now close this tab.</p></div></div>';document.body.style.background='#f4f7fb'}catch{location.replace('about:blank')}}},80)}
function animateScore(root,target){
  const ring=root&&root.querySelector?root.querySelector('.score-ring'):null;
  const strong=root&&root.querySelector?root.querySelector('.score-ring strong'):null;
  if(!ring||!strong)return;
  target=Math.max(0,Math.min(100,Number(target)||0));
  const reduced=(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(reduced){strong.textContent=target+'%';ring.style.setProperty('--score-pct',target+'%');return;}
  const dur=1200,start=performance.now();
  const step=(now)=>{const t=Math.min(1,(now-start)/dur);const eased=1-Math.pow(1-t,3);const val=Math.round(target*eased);strong.textContent=val+'%';ring.style.setProperty('--score-pct',val+'%');if(t<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
function renderResultAccess(result){
  applyStudentTheme();
  const leaderboard=Array.isArray(result.leaderboard)?result.leaderboard:[];
  if(result.noAttempted){
    const leaderboardHtml=`<div id="sharedLeaderboard" class="card shared-result-panel official-leaderboard" data-quiz-id="${escAttr(String(result.quizId||''))}"><div class="official-leaderboard-header">${officialLogoHtml()}<div class="official-kicker">OFFICIAL</div><h2>${esc(result.quizTitle||'Assessment')}</h2><div class="official-heading">LEADERBOARD</div><p class="official-leaderboard-caption">Verified assessment rankings · Highest scores first</p><div class="official-subheading">ALL PARTICIPANTS • ${leaderboard.length}</div></div><div class="no-result-state"><div class="no-result-icon">📝</div><h3>You have not attempted this quiz yet.</h3><p>Tap below to open the assessment and record your first attempt.</p><a class="btn btn-primary big" href="${location.pathname}?quiz=${encodeURIComponent(result.quizSlug||'')}">▶️ Attempt Quiz</a></div>${leaderboardListHtml(leaderboard)}</div>`;
    app.innerHTML=`<div class="result-wrap student-result"><div class="result-card result-card-themed"><div class="student-card-topbar">${studentThemeToggle()}</div><img src="assets/icon.png" class="result-logo" alt="Gifted Brainz"><div class="eyebrow">🎓 ${esc(result.quizTitle||'Your Result')}</div><h1>Result Center</h1><p class="result-intro">You have not attempted this quiz yet. Your result will appear here after you complete the assessment.</p>${studentWorkspaceReturnButton()}</div>${leaderboardHtml}</div>`;
    renderMath(app);return;
  }
  const pct=Math.max(0,Math.min(100,Number(result.percent)||0));
  const pass=Number(result.percent)>=Number(result.pass_mark);
  let tone='blue',remark='Excellent';
  if(pct<40){tone='red';remark='Needs Work';}else if(pct<60){tone='orange';remark='Room for Improvement';}else if(pct<80){tone='green';remark='Good — You Can Do Better';}
  const corrections=(result.corrections||[]);
  const breakdown=subjectScoresHtml(result.subjectScores,result.score,result.total);
  const correctionHtml=corrections.length
    ? `<div id="sharedCorrections" class="card shared-result-panel" data-quiz-id="${escAttr(String(result.quizId||''))}" hidden><div class="section-head"><div><h3>📖 Practice Corrections</h3><div class="sub">Review your answers and explanations.</div></div></div>${corrections.map((x,i)=>`
        <div class="review-item ${x.isCorrect?'correct':''}">
          <div class="q-head"><b>${i+1}. ${questionStemHtml(x.text)}</b></div>
          ${safeImageSrc(x.image_data)?`<figure class="question-figure review-question-figure"><img class="question-image" src="${escAttr(safeImageSrc(x.image_data))}" alt="Question diagram or illustration" loading="lazy" decoding="async"></figure>`:x.image_available?`<div class="question-image-loading review-image-loading" role="status" data-review-image-id="${escAttr(String(x.questionId))}"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>`:''}
          ${x.passage?.content?studentQuestionPassage(x):''}${correctionOptionsHtml(x)}
          <div class="gb-result-explanation"><b>💡 Explanation:</b> ${richHtml(x.explanation||'No explanation provided.','smart')}</div>
        </div>`).join('')}</div>`
    : `<div id="sharedCorrections" class="card shared-result-panel" data-quiz-id="${escAttr(String(result.quizId||''))}" hidden><div class="empty">Corrections are not available for this result.</div></div>`;
  const leaderboardHtml=leaderboard.length
    ? `<div id="sharedLeaderboard" class="card shared-result-panel leaderboard-modal official-leaderboard" data-quiz-id="${escAttr(String(result.quizId||''))}" hidden><div class="official-leaderboard-header">${officialLogoHtml()}<div class="official-kicker">OFFICIAL</div><h3>${esc(result.quizTitle||'Assessment')}</h3><div class="official-heading">LEADERBOARD</div><p class="official-leaderboard-caption">Verified assessment rankings · Highest scores first</p><div class="official-subheading">ALL PARTICIPANTS • ${leaderboard.length}</div></div>${leaderboardListHtml(leaderboard)}</div>`
    : `<div id="sharedLeaderboard" class="card shared-result-panel" hidden><div class="empty">Leaderboard is not available.</div></div>`;
  const retakeAllowed=result.attemptsRemaining===null||Number(result.attemptsRemaining||0)>0;
  const actions=`<div class="result-actions shared-result-actions">${corrections.length&&result.settings?.reviewEnabled!==false?`<button class="btn btn-light" type="button" onclick="toggleSharedPanel('sharedCorrections',this)">📖 View Corrections</button>`:''}${result.settings?.leaderboardEnabled!==false?`<button class="btn btn-light" type="button" onclick="toggleSharedPanel('sharedLeaderboard',this)">🏆 View Leaderboard</button>`:''}${retakeAllowed?(result.challengeTitle?`<span class="sub result-attempts-used">This retired challenge cannot be reattempted.</span>`:`<a class="btn btn-primary" href="${location.pathname}?quiz=${encodeURIComponent(result.quizSlug||'')}">🔄 Reattempt Quiz</a>`):`<span class="sub result-attempts-used">🔐 You have used all ${result.maxAttempts||1} allowed attempt${Number(result.maxAttempts||1)===1?'':'s'} for this CBT on this device.</span>`}</div>`;
  app.innerHTML=`<div class="result-wrap student-result"><div class="result-card result-card-themed"><div class="student-card-topbar">${studentThemeToggle()}</div><img src="assets/icon.png" class="result-logo" alt="Gifted Brainz"><div class="eyebrow">🎓 ${esc(result.quizTitle||'Your Result')}</div><h1>Your Result</h1><div class="score-ring score-${tone}" style="--score-pct:0%"><strong>0%</strong></div><h3 class="score-remark score-${tone}">${remark}</h3><p class="result-performance-caption">${pct>=80?'A strong result. Keep practising to maintain your progress.':pct>=60?'Good progress. Review the questions you missed to improve further.':'Use your corrections to identify areas for focused revision.'}</p>${breakdown}${gbWeakAreasHtml(result.weakAreas)}<div class="result-stats"><div class="result-stat"><span>${breakdown?'Aggregate':'Score'}</span><b>${scoreOverTotalLabel(result.score,result.total)}</b></div><div class="result-stat"><span>Status</span><b>${pass?'Passed':'Not passed'}</b></div>${result.rank?`<div class="result-stat"><span>Leaderboard</span><b>${leaderboardRankLabel(result.rank)}</b></div>`:''}</div>${actions}${studentWorkspaceReturnButton()}</div>${correctionHtml}${leaderboardHtml}${studentFeedbackPanel()}</div>`;
  renderMath(app);setTimeout(()=>animateScore(app,pct),60);
}
function toggleSharedPanel(id,button){const panel=document.getElementById(id);if(!panel)return;const willShow=panel.hidden;panel.hidden=!willShow;if(button)button.textContent=(id==='sharedCorrections'?(willShow?'📕 Hide Corrections':'📖 View Corrections'):(willShow?'🏆 Hide Leaderboard':'🏆 View Leaderboard'));if(willShow){panel.scrollIntoView({behavior:'smooth',block:'start'});if(id==='sharedCorrections')hydrateReviewImages(panel,panel.getAttribute('data-quiz-id')||'');}}
function copyStudentResultLink(){const r=state.studentResult;if(!r?.resultToken||!state.studentQuiz?.slug)return;copyResultsUrl(`${location.origin}${location.pathname}?resultToken=${encodeURIComponent(r.resultToken)}`,'Personal result link copied');}
function showStudentGoogleSignInForProtectedResource(message){
  window.__gb63EntryMode='student';
  state.studentPortalError='';
  state.studentPortalNotice=message||'Sign in with your Google account to continue. You will return to this resource automatically after signing in.';
  state.studentPortalPage='login';
  render();
}
async function loadResultToken(token){try{const r=await api('result-access',{query:{token}});renderResultAccess(r.result);}catch(e){if(e.payload?.studentAccountRequired){showStudentGoogleSignInForProtectedResource('Sign in with your Google account to view this result. You will return to this same result automatically after signing in.');return;}if(e.payload?.paidQuiz||e.payload?.accessKind==='paid'){renderPaidQuizGate({quizSlug:e.payload.quizSlug||'',quizName:e.payload.quizName||'Paid CBT',resultToken:token});return;}if(e.payload?.quizAccessRequired||e.payload?.accessKind==='quiz'){renderPrivateQuizGate({quizSlug:e.payload.quizSlug||'',quizName:e.payload.quizName||'Private quiz',resultToken:token});return;}if(e.payload?.accessRequired){renderPrivateLibraryGate({librarySlug:e.payload.librarySlug||'',libraryName:e.payload.libraryName||'Private CBT Library',resultToken:token});return;}app.innerHTML=`<div class="result-wrap student-result"><div class="result-card result-card-themed result-error-state"><div class="student-card-topbar">${studentThemeToggle()}</div><img src="assets/icon.png" class="result-logo" alt="Gifted Brainz"><div class="eyebrow">RESULT CENTER</div><h1>Result Unavailable</h1><p class="result-error-message">${esc(e.message)}</p><a class="btn btn-primary" href="${location.pathname}?library=${encodeURIComponent(new URLSearchParams(location.search).get('library')||'')}" onclick="if(!new URLSearchParams(location.search).get('library')){event.preventDefault();if(history.length>1)history.back();else toast('Please reopen the CBT Library link shared by your teacher.')}">Return to CBT Library</a>${studentWorkspaceReturnButton()}</div></div>`;}}
async function loadResult(slug){try{const r=await api('result-access',{query:{slug}});renderResultAccess(r.result);}catch(e){if(e.payload?.studentAccountRequired){showStudentGoogleSignInForProtectedResource('Sign in with your Google account to view this result. You will return to this same result automatically after signing in.');return;}if(e.payload?.paidQuiz||e.payload?.accessKind==='paid'){renderPaidQuizGate({quizSlug:e.payload.quizSlug||'',quizName:e.payload.quizName||'Paid CBT',resultSlug:slug});return;}if(e.payload?.quizAccessRequired||e.payload?.accessKind==='quiz'){renderPrivateQuizGate({quizSlug:e.payload.quizSlug||'',quizName:e.payload.quizName||'Private quiz',resultSlug:slug});return;}if(e.payload?.accessRequired){renderPrivateLibraryGate({librarySlug:e.payload.librarySlug||'',libraryName:e.payload.libraryName||'Private CBT Library',resultSlug:slug});return;}app.innerHTML=`<div class="result-wrap student-result"><div class="result-card result-card-themed result-error-state"><div class="student-card-topbar">${studentThemeToggle()}</div><img src="assets/icon.png" class="result-logo" alt="Gifted Brainz"><div class="eyebrow">RESULT CENTER</div><h1>Result Unavailable</h1><p class="result-error-message">${esc(e.message)}</p><a class="btn btn-primary" href="${location.pathname}?library=${encodeURIComponent(new URLSearchParams(location.search).get('library')||'')}" onclick="if(!new URLSearchParams(location.search).get('library')){event.preventDefault();if(history.length>1)history.back();else toast('Please reopen the CBT Library link shared by your teacher.')}">Return to CBT Library</a>${studentWorkspaceReturnButton()}</div></div>`;}}
function copyResultsUrl(url,message='Results link copied'){
 try{
  const field=document.createElement('textarea');field.value=url;field.readOnly=true;field.setAttribute('aria-hidden','true');Object.assign(field.style,{position:'fixed',top:'0',left:'-9999px',opacity:'0'});document.body.appendChild(field);field.select();
  const copied=document.execCommand('copy');field.remove();
  if(copied){toast(message);return;}
 }catch{}
 if(navigator.clipboard?.writeText){navigator.clipboard.writeText(url).then(()=>toast(message),()=>toast('Copy this link: '+url));return;}
 toast('Copy this link: '+url);
}
function copyGeneralResultLink(slug){copyResultsUrl(`${location.origin}${location.pathname}?result=${encodeURIComponent(slug)}`,'Shared results link copied');}

async function releaseResultLink(quizId){
 const existing=state.quizzes.find(q=>q.id===quizId);
 if(existing?.result_released&&existing?.result_slug){copyGeneralResultLink(existing.result_slug);return;}
 try{const r=await api('result-release',{method:'POST',body:{quizId}});if(r.resultSlug)copyGeneralResultLink(r.resultSlug);await refreshAdmin('Shared result link released');if(state.modal?.type==='leaderboard'){state.modal={type:'leaderboard',quizId};renderModal();}}catch(e){toast(e.message)}
}
async function clearLeaderboard(quizId){if(!await appConfirm('Clear Leaderboard?',"This will remove all submitted results from this CBT's leaderboard. Your questions, sections, and CBT settings will not be affected.",'Clear Leaderboard'))return;try{const r=await api('clear-leaderboard',{method:'POST',body:{id:quizId}});state.leaderboards=state.leaderboards||{};state.leaderboards[quizId]=[];await refreshAdmin(`${r.removed||0} result${Number(r.removed)===1?'':'s'} cleared`);if(state.modal?.type==='leaderboard'&&state.modal.quizId===quizId)renderModal();}catch(e){toast(e.message)}}

async function shareLibraryAssessment(quizSlug,librarySlug){
 const url=`${location.origin}${location.pathname}?quiz=${encodeURIComponent(quizSlug)}&library=${encodeURIComponent(librarySlug)}`;
 try{
   if(navigator.share){await navigator.share({title:'Gifted Brainz Assessment',url});return}
   if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);toast('Assessment link copied.');return}
   toast(url);
 }catch(e){if(e?.name!=='AbortError')toast('Unable to share this assessment.');}
}
function filterPublicLibraryCbts(input){
  const query=String(input?.value||'').toLocaleLowerCase().trim();let shown=0;
  document.querySelectorAll('.library-public-list .library-public-item').forEach(card=>{
    card.hidden=!!query&&!(card.dataset.search||'').includes(query);if(!card.hidden)shown++;
  });
  const label=document.getElementById('gbPublicCbtCount');if(label)label.textContent=shown+' matching CBT'+(shown===1?'':'s');
}
function publicLibraryAssessmentCardHtml(q,lib,requestedSlug){
  const librarySlug=lib.slug||requestedSlug;
  const phase=hubSchedulePhase(q.settings?.startAt,q.settings?.endAt);
  const availability=phase==='open'?'Open anytime':phase==='upcoming'?'Opens '+formatDateTime(q.settings?.startAt):'Assessment closed';
  const start=phase==='open'
    ?'<a class="btn btn-primary gb-cbt-start" href="'+location.pathname+'?quiz='+encodeURIComponent(q.slug)+'&library='+encodeURIComponent(librarySlug)+'">Start Assessment 🎯</a>'
    :'<span class="btn btn-ghost gb-cbt-start is-disabled" aria-disabled="true">'+(phase==='upcoming'?'Not open yet':'Assessment closed')+'</span>';
  const results='<a class="btn btn-light gb-cbt-results" href="'+location.pathname+'?result='+encodeURIComponent(q.result_slug||q.id)+'&library='+encodeURIComponent(librarySlug)+'">Results &amp; Review 📊</a>';
  const share='<button type="button" class="btn gb-cbt-share" onclick="shareLibraryAssessment(\''+escAttr(q.slug)+'\',\''+escAttr(librarySlug)+'\')">Share</button>';
  return '<article class="library-public-item gb-cbt-assessment-card" data-search="'+escAttr([q.title,q.description].join(' ').toLocaleLowerCase())+'">'+
    '<h2 class="gb-cbt-assessment-title" title="'+escAttr(q.title)+'">'+esc(q.title)+'</h2>'+
    '<p class="gb-cbt-assessment-subtitle">Online assessment <span aria-hidden="true">•</span> '+(Number(q.duration)||0)+' min</p>'+
    '<div class="gb-cbt-assessment-availability">'+esc(availability)+'</div>'+
    '<div class="gb-cbt-assessment-actions">'+start+results+share+'</div></article>';
}
async function loadLibrary(slug){applyStudentTheme();app.innerHTML='<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';try{const r=await api('public-library',{query:{id:slug}});const lib=r.library||{};app.innerHTML=`<div class="student-landing"><div class="student-card library-public student-card-themed gb-cbt-library-page"><div class="student-card-topbar">${studentThemeToggle()}</div>${studentWorkspaceReturnButton()}<img src="assets/icon.png" class="student-logo" alt="Gifted Brainz"><div class="eyebrow">Gifted Brainz • CBT Library</div><h1>${esc(lib.name||'CBT Library')}</h1><p class="student-description">${esc(lib.description||'Select a published assessment below to begin.')}</p><div class="library-availability-card" role="status"><div><span>Available CBTs</span><b>${(lib.quizzes||[]).length}</b></div></div><div class="gb-public-library-search"><label for="gbPublicCbtSearch">Find an assessment</label><input id="gbPublicCbtSearch" type="search" placeholder="Search CBT titles and descriptions…" oninput="filterPublicLibraryCbts(this)" autocomplete="off"><span id="gbPublicCbtCount">${(lib.quizzes||[]).length} available</span></div><div class="library-public-list gb-cbt-assessment-list">${(lib.quizzes||[]).map(q=>publicLibraryAssessmentCardHtml(q,lib,slug)).join('')||'<div class="empty">No published CBTs have been added to this library yet.</div>'}</div></div></div>`;applyStudentTheme();}catch(e){if(e.payload?.studentAccountRequired){showStudentGoogleSignInForProtectedResource('Sign in with your Google account to continue. You will return to this same resource automatically after signing in.');return;}if(e.payload?.accessRequired){renderPrivateLibraryGate({librarySlug:e.payload.librarySlug||slug,libraryName:e.payload.libraryName||'Private CBT Library',});return;}app.innerHTML=`<div class="student-landing"><div class="student-card student-card-themed"><div class="student-card-topbar">${studentThemeToggle()}</div>${studentWorkspaceReturnButton()}<img src="assets/icon.png" class="student-logo" alt="Gifted Brainz"><h1>Library unavailable</h1><p class="sub">${esc(gbStudentSafeError(e).message)}</p></div></div>`;applyStudentTheme();}}

function resourceActivationStorageKey(kind,slug){return `gb_resource_activation_${String(kind||'').toLowerCase()}_${String(slug||'').trim().toLowerCase()}`;}
function getStoredResourceActivationCodes(){
  const prefix='gb_resource_activation_',codes=[];
  try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key||!key.startsWith(prefix))continue;const value=String(localStorage.getItem(key)||'').toUpperCase().replace(/\s+/g,'');if(/^GB-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(value))codes.push(value);}}catch{}
  return [...new Set(codes)].slice(0,50);
}
function storeResourceActivationCode(kind,slug,code){try{localStorage.setItem(resourceActivationStorageKey(kind,slug),String(code).toUpperCase().replace(/\s+/g,''));}catch{throw new Error('This browser could not save the activation code. Please enable local storage and try again.');}}
function resourceActivationGate({kind,slug,title='Protected resource',quizSlug='',resultToken='',resultSlug=''}){
  applyStudentTheme();const key=resourceActivationStorageKey(kind,slug);let saved='';try{saved=localStorage.getItem(key)||'';}catch{}
  const label=kind==='library'?'CBT Library':kind==='pool'?'Question Pool':'CBT Assessment';
  app.innerHTML=`<div class="student-landing gb-private-landing"><section class="student-card student-card-themed gb-private-card" aria-label="${escAttr(label)} activation"><div class="student-card-topbar">${studentThemeToggle()}</div>${studentWorkspaceReturnButton()}<div class="gb-private-mark"><img src="assets/icon.png" alt="" width="34" height="34"/><span>GIFTED BRAINZ <small>ASSESSMENT HUB</small></span></div><div class="gb-private-lock" aria-hidden="true">🔐</div><div class="eyebrow">ACTIVATION CODE REQUIRED</div><h1>${esc(label)}</h1><p class="gb-private-desc">This resource is protected. Enter the activation code supplied by Gifted Brainz.</p><div class="private-library-summary"><span>${esc(label)}</span><strong>${esc(title)}</strong></div><div class="field private-activation-field"><label for="gbResourceActivationCode">Activation code</label><input id="gbResourceActivationCode" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="18" placeholder="GB-XXXX-XXXX-XXXX" value="${escAttr(saved)}"></div><button class="btn btn-primary wide gb-private-check" type="button" onclick="activateResourceOnThisDevice('${escAttr(kind)}','${escAttr(slug)}','${escAttr(quizSlug)}','${escAttr(resultToken)}','${escAttr(resultSlug)}')">Activate and continue</button><p id="gbResourceActivationStatus" class="sub" role="status" aria-live="polite">Enter your code to unlock this resource.</p><small class="gb-private-footnote">The same activation code can be entered on any phone, tablet or computer. It is not tied to a device ID. Once activated, this browser remembers the code for this resource.</small></section></div>`;
}
async function activateResourceOnThisDevice(kind,slug,quizSlug='',resultToken='',resultSlug=''){
  const input=$('#gbResourceActivationCode'),status=$('#gbResourceActivationStatus');
  const code=String(input?.value||'').toUpperCase().replace(/\s+/g,'');
  if(!/^GB-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)){if(status)status.textContent='Enter the complete code in the format GB-XXXX-XXXX-XXXX.';return;}
  if(status)status.textContent='Checking activation code…';
  try{
    await api('resource-activate',{method:'POST',body:{kind,slug,code}});
    storeResourceActivationCode(kind,slug,code);
    if(status)status.textContent='Activation successful. Opening your resource…';
    toast('Activation successful. This code can be used on your other devices too.');
    if(resultToken)await loadResultToken(resultToken);else if(resultSlug)await loadResult(resultSlug);else if(kind==='quiz')await loadStudent(quizSlug||slug);else if(kind==='pool')await loadPool(slug);else if(quizSlug)await loadStudent(quizSlug);else await loadLibrary(slug);
  }catch(error){if(status)status.textContent=gbStudentSafeError(error).message;}
}
function renderPrivateQuizGate({quizSlug,quizName='Private CBT',resultToken='',resultSlug=''}){resourceActivationGate({kind:'quiz',slug:quizSlug,title:quizName,resultToken,resultSlug});}
function renderPaidQuizGate({quizSlug,quizName='Protected CBT',resultToken='',resultSlug=''}){resourceActivationGate({kind:'quiz',slug:quizSlug,title:quizName,resultToken,resultSlug});}
function renderPrivateLibraryGate({librarySlug,libraryName='Private CBT Library',quizSlug='',resultToken='',resultSlug=''}){resourceActivationGate({kind:'library',slug:librarySlug,title:libraryName,quizSlug,resultToken,resultSlug});}
function renderPrivatePoolGate({poolSlug,poolName='Private Question Pool'}){resourceActivationGate({kind:'pool',slug:poolSlug,title:poolName});}

function resourceActivationAdminPanel(kind,resourceId,label){
  const key=`${kind}:${resourceId}`,records=state.resourceActivationCodes?.[key],newCode=state.resourceActivationNewCode?.key===key?state.resourceActivationNewCode.code:'';
  const isPrivate=kind==='quiz'?(state.modal?.quiz?.access_mode==='private'||state.modal?.quiz?.settings?.paidAccess===true):kind==='library'?state.modal?.library?.access_mode==='private':state.modal?.pool?.access_mode==='private';
  if(!isPrivate)return `<section class="library-device-admin"><h3>${esc(label)} activation codes</h3><p class="sub">Save this resource as Private before creating reusable activation codes. A code is not linked to a device ID.</p></section>`;
  return `<section class="library-device-admin gb-resource-code-admin" id="gbResourceActivationPanel"><div class="section-head"><div><h3>Reusable activation codes</h3><p class="sub">The same code can be entered on any device. It is resource-specific, reusable until expiry or revocation, and does not require a device ID.</p></div></div><div class="toolbar"><label class="sub" for="gbResourceActivationExpiry">Code validity</label><select id="gbResourceActivationExpiry"><option value="0">No expiry</option><option value="7">7 days</option><option value="30" selected>30 days</option><option value="90">90 days</option><option value="365">365 days</option></select><button type="button" class="btn btn-light" onclick="createResourceActivationCode('${escAttr(kind)}','${escAttr(resourceId)}')">➕ Generate code</button></div>${newCode?`<div class="library-activation-code" role="status"><span>New activation code — copy and share it now</span><strong>${esc(newCode)}</strong><small>This code can be used on any number of devices until it expires or you revoke it. The full code will not be shown again after this panel closes.</small><button type="button" class="mini" onclick="copyResourceActivationCode('${escAttr(key)}')">Copy code</button></div>`:''}<div class="pool-topic-list">${records===undefined?'<div class="empty">Loading activation codes…</div>':records.length?records.map(row=>`<div class="pool-topic-row"><div class="pool-topic-info"><b>Code ending ${esc(row.code_hint||'••••')}</b><small>${row.is_active?'Active':'Revoked'} · ${row.expires_at?'Expires '+esc(formatDateTime(row.expires_at)):'No expiry'} · ${row.last_used_at?'Last used '+esc(formatDateTime(row.last_used_at)):'Not used yet'}</small></div>${row.is_active?`<div class="pool-topic-actions"><button type="button" class="mini danger-mini" onclick="revokeResourceActivationCode('${escAttr(row.id)}','${escAttr(kind)}','${escAttr(resourceId)}')">Revoke</button></div>`:''}</div>`).join(''):'<div class="empty">No activation codes have been created for this resource.</div>'}</div>${records?.some(row=>row.is_active)?`<button type="button" class="mini danger-mini" onclick="revokeAllResourceActivationCodes('${escAttr(kind)}','${escAttr(resourceId)}')">Revoke all active codes</button>`:''}</section>`;
}
async function loadResourceActivationCodes(kind,resourceId){
  const key=`${kind}:${resourceId}`;
  try{const result=await api('resource-activation-code-list',{query:{kind,resourceId}});state.resourceActivationCodes=state.resourceActivationCodes||{};state.resourceActivationCodes[key]=result.codes||[];const panel=$('#gbResourceActivationPanel');if(panel)panel.outerHTML=resourceActivationAdminPanel(kind,resourceId,kind==='quiz'?'CBT':kind==='library'?'CBT Library':'Question Pool');}
  catch(error){const panel=$('#gbResourceActivationPanel');if(panel)panel.innerHTML=`<div class="empty">${esc(error.message||'Could not load activation codes.')}</div>`;}
}
async function createResourceActivationCode(kind,resourceId){
  try{const expiresInDays=Number($('#gbResourceActivationExpiry')?.value??30);const result=await api('resource-activation-code-create',{method:'POST',body:{kind,resourceId,expiresInDays}});const key=`${kind}:${resourceId}`;state.resourceActivationNewCode={key,code:result.code};await loadResourceActivationCodes(kind,resourceId);const panel=$('#gbResourceActivationPanel');if(panel)panel.outerHTML=resourceActivationAdminPanel(kind,resourceId,kind==='quiz'?'CBT':kind==='library'?'CBT Library':'Question Pool');toast('Reusable activation code generated. Copy it and share it with the intended students.');}
  catch(error){toast(error.message||'Could not generate an activation code.');}
}
async function copyResourceActivationCode(key){const code=state.resourceActivationNewCode?.key===key?state.resourceActivationNewCode.code:'';if(!code)return;try{await navigator.clipboard.writeText(code);toast('Activation code copied.');}catch{toast(`Activation code: ${code}`);}}
async function revokeResourceActivationCode(id,kind,resourceId){if(!await appConfirm('Revoke this activation code?','Anyone using this code will lose access to this resource.','Revoke code'))return;try{await api('resource-activation-code-revoke',{method:'POST',body:{id}});state.resourceActivationNewCode=null;await loadResourceActivationCodes(kind,resourceId);toast('Activation code revoked.');}catch(error){toast(error.message||'Could not revoke code.');}}
async function revokeAllResourceActivationCodes(kind,resourceId){if(!await appConfirm('Revoke all active codes?','Every active code for this resource will stop working on all devices.','Revoke all'))return;try{await api('resource-activation-code-revoke-all',{method:'POST',body:{kind,resourceId}});state.resourceActivationNewCode=null;await loadResourceActivationCodes(kind,resourceId);toast('All active activation codes revoked.');}catch(error){toast(error.message||'Could not revoke codes.');}}
function studentLoadingMarkup(){
  // This is reserved for entering a CBT workspace. Keep the transition clear
  // and visually restrained: one short message, one progress cue, no narration
  // of the individual preparation steps.
  return '<div class="gb-page-loading" role="status" aria-live="polite" aria-busy="true"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';
}
function renderStudent(){applyStudentTheme();clearInterval(state.quizScheduleTimer);state.quizScheduleTimer=null;if(state.studentStage==='loading'){app.innerHTML=studentLoadingMarkup();}else if(state.studentStage==='whatsapp'){state.studentStage='intro';app.innerHTML=studentIntro();}else if(state.studentStage==='intro'){app.innerHTML=studentIntro();startCbtScheduleClock();}else if(state.studentStage==='subject-choice')app.innerHTML=gbSubjectChoiceView();else if(state.studentStage==='details')app.innerHTML=studentDetails();else if(state.studentStage==='instructions')app.innerHTML=studentInstructions();else if(state.studentStage==='test'){app.innerHTML=studentTest();const current=currentStudentQuestion();if(current?.image_available&&!state.studentImageCache[current.id]&&!state.studentImageFailed.has(current.id))queueMicrotask(()=>loadStudentQuestionImage(current.id));}else if(state.studentStage==='submitting'){app.innerHTML=studentSubmitting();}else if(state.studentStage==='result'){app.innerHTML=studentResult();setTimeout(()=>animateScore(app,Math.max(0,Math.min(100,Number(state.studentResult?.percent)||0))),60);}renderMath(app);}
async function loadStudent(slug,challengeSlug=''){studyAiReset();state.studentPool=null; // prevent previous Question Pool context from capturing CBT Study Mode Ask AI
  if(new URLSearchParams(location.search).get('review')==='1'){
    // Existing result tokens remain bound to server-side result access rules.
    // A missing saved result simply opens the CBT's standard result/introduction view.
    try{const tokens=Object.keys(localStorage).filter(k=>k.startsWith('gb:last-result:'));
    for(const key of tokens){try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved?.quizSlug===slug&&saved?.result?.resultToken){await loadResultToken(saved.result.resultToken);return;}}catch{}}}
    catch{}
  }

  clearInterval(state.quizScheduleTimer);state.quizScheduleTimer=null;clearInterval(state.biltzCountdownTimer);
  state.studentBiltzSlug=challengeSlug||'';
  state.studentBiltzPage=false;state.studentStage='loading';state.studentFeedbackSubmitted=false;state.studentFeedbackSending=false;
  state.studentAttemptId=null;state.studentAttemptToken=null;state.studentAttemptNumber=0;state.studentAnswers={};state.studentStudyFeedback={};state.studentStudyPending=new Set();state.studentFlags=new Set();state.studentIndex=0;state.studentSection=null;state.studentSectionIndexes={};
  renderStudent();
  try{
    const expectedChallenge=state.studentBiltz?.slug||state.studentBiltzSlug||'';
    let pendingSubmit=null, preflightProgress=null;
    if(expectedChallenge && state.studentBiltz?.quiz_id){
      try{const raw=localStorage.getItem(pendingSubmitKey(state.studentBiltz.quiz_id));if(raw)pendingSubmit=JSON.parse(raw);}catch{}
      try{const raw=localStorage.getItem(activeProgressKey(state.studentBiltz.quiz_id,expectedChallenge));if(raw)preflightProgress=JSON.parse(raw);}catch{}
    }
    const recovery=(pendingSubmit?.attemptId&&pendingSubmit?.attemptToken&&(pendingSubmit.challengeSlug||'')===expectedChallenge)?pendingSubmit:(preflightProgress?.attemptId&&preflightProgress?.attemptToken&&(preflightProgress.challengeSlug||'')===expectedChallenge)?preflightProgress:null;
    const publicQuizQuery={id:slug,biltz:state.studentBiltzSlug||''};
    if(recovery){publicQuizQuery.attemptId=recovery.attemptId;publicQuizQuery.attemptToken=recovery.attemptToken;}
    const r=await api('public-quiz',{query:publicQuizQuery});
    state.studentQuiz=gbRepairLegacyQuizForDisplay(r.quiz);state.studentSelectedSectionIds=[...(r.quiz.settings?.compulsorySectionIds||[])];state.studentImageCache={};state.studentImagePending=new Set();state.studentImageFailed=new Set();state.tabSwitchPending=false;state.whatsappOpened=false;state.whatsappCountdown=0;clearInterval(state.whatsappTimer);
    if(!pendingSubmit){try{const raw=localStorage.getItem(pendingSubmitKey(r.quiz.id));if(raw)pendingSubmit=JSON.parse(raw);}catch{}}
    if(pendingSubmit&&pendingSubmit.attemptId&&pendingSubmit.attemptToken&&(pendingSubmit.challengeSlug||'')===expectedChallenge){
      state.student=pendingSubmit.studentData||(pendingSubmit.studentName?{full_name:pendingSubmit.studentName}:state.student);
      state.studentAttemptId=pendingSubmit.attemptId;state.studentAttemptToken=pendingSubmit.attemptToken;
      state.studentAnswers=pendingSubmit.answers||{};state.violations=Number(pendingSubmit.violations)||0;
      state.submitError=null;state.submitRetryCount=0;state.studentStage='submitting';renderStudent();submitStudent(Boolean(pendingSubmit.auto),false);return;
    }
    let activeProgress=null;
    try{const raw=localStorage.getItem(activeProgressKey(r.quiz.id,expectedChallenge));if(raw)activeProgress=JSON.parse(raw);}catch{}
    if(!activeProgress)try{activeProgress=await window.GBDrafts?.get('cbt:'+activeProgressKey(r.quiz.id,expectedChallenge));}catch{}
    if(activeProgress&&activeProgress.attemptId&&activeProgress.attemptToken&&(activeProgress.challengeSlug||'')===expectedChallenge){
      if(expectedChallenge||r.quiz.settings?.subjectChoiceEnabled){
        const recovered=await api('public-quiz',{query:{id:slug,biltz:expectedChallenge,attemptId:activeProgress.attemptId,attemptToken:activeProgress.attemptToken}});
        state.studentQuiz=gbRepairLegacyQuizForDisplay(recovered.quiz);
      }
      const started=Date.parse(activeProgress.startedAt||'');
      const durationSeconds=r.quiz.settings?.assessmentMode==='study'&&!expectedChallenge?7*24*60*60:Math.max(60,Number(activeProgress.durationSeconds)||Number(r.quiz.duration)*60);
      const elapsed=Number.isFinite(started)?Math.max(0,Math.floor((Date.now()-started)/1000)):durationSeconds+301;
      if(elapsed<=durationSeconds+300){
        state.student=activeProgress.studentData||(activeProgress.studentData?.full_name?activeProgress.studentData:{full_name:'Student'});
        state.studentAttemptId=activeProgress.attemptId;state.studentAttemptToken=activeProgress.attemptToken;state.studentAttemptNumber=Number(activeProgress.attemptNumber)||1;
        state.studentAnswers=activeProgress.answers&&typeof activeProgress.answers==='object'?activeProgress.answers:{};state.studentStudyFeedback=activeProgress.studyFeedback||{};state.studentStudyPending=new Set();state.studentFlags=new Set(Array.isArray(activeProgress.flags)?activeProgress.flags:[]);
        state.studentSectionIndexes=activeProgress.sectionIndexes&&typeof activeProgress.sectionIndexes==='object'?activeProgress.sectionIndexes:{};
        const activeSections=state.studentQuiz.sections||[];const sectionExists=activeSections.some(sec=>String(sec.id)===String(activeProgress.section));
        state.studentSection=sectionExists?activeProgress.section:(activeSections[0]?.id||null);
        state.studentIndex=Math.max(0,Math.min(Number(activeProgress.index)||0,Math.max(0,(state.studentQuiz.questions||[]).length-1)));
        state.violations=Math.max(0,Number(activeProgress.violations)||0);state.startedAt=activeProgress.startedAt;state.timeLeft=Math.max(0,durationSeconds-elapsed);state.submitting=false;state.submitError=null;state.submitRetryCount=0;state.autoSubmitQueued=false;state.studentProgressLastSaved=0;
        if(state.timeLeft<=0&&r.quiz.settings?.assessmentMode!=='study'){state.studentStage='test';persistStudentProgress(true);state.studentStage='submitting';renderStudent();submitStudent(true,false);return;}
        state.studentStage='test';if(r.quiz.settings?.assessmentMode!=='study'||expectedChallenge){startTimer();attachStudentGuard();}renderStudent();return;
      }
      clearActiveStudentProgress(r.quiz.id,expectedChallenge);
    }
    state.studentStage='intro';renderStudent();
  }catch(e){
    if(e.payload?.studentAccountRequired){
      state.studentPortalError=(studentAuth.token&&e.status===403)?e.message:'';
      state.studentPortalNotice=(studentAuth.token&&e.status===403)?'':'Sign in with your Google account to continue to this CBT. You will return to this same assessment automatically after signing in.';
      state.studentPendingQuizSlug=slug;
      state.studentPortalPage=(studentAuth.token&&e.status===403)?'denied':'login';
      render();return;
    }
    if(state.studentBiltzSlug){app.innerHTML='<div class="student-landing"><div class="student-card"><h1>Challenge unavailable</h1><p>This feature has been retired. Please use an ordinary CBT link.</p></div></div>';return;}
    if(e.payload?.paidQuiz||e.payload?.accessKind==='paid'){renderPaidQuizGate({quizSlug:e.payload.quizSlug||slug,quizName:e.payload.quizName||'Paid CBT'});return;}
    if(e.payload?.quizAccessRequired||e.payload?.accessKind==='quiz'){renderPrivateQuizGate({quizSlug:e.payload.quizSlug||slug,quizName:e.payload.quizName||'Private quiz',});return;}
    if(e.payload?.accessRequired){renderPrivateLibraryGate({librarySlug:e.payload.librarySlug,libraryName:e.payload.libraryName,quizSlug:slug,});return;}
    app.innerHTML=`<div class="student-landing"><div class="student-card student-card-themed"><img src="assets/icon.png" class="student-logo" alt="Gifted Brainz"><h1>CBT unavailable</h1><p class="sub">${esc(gbStudentSafeError(e).message)}</p></div></div>`;applyStudentTheme();
  }
}

function copyStudentLinkFromModal(){const slug=state.modal.quiz.slug;copyQuizLink(slug)}

window.openStudentAccount=openStudentAccount;window.studentAccountLogout=studentAccountLogout;window.studentAccountOpenAssessment=studentAccountOpenAssessment;window.openStudentAdminModal=openStudentAdminModal;window.closeStudentAdminModal=closeStudentAdminModal;window.saveStudentFromForm=saveStudentFromForm;window.saveStudentPassword=saveStudentPassword;window.saveStudentGroupFromForm=saveStudentGroupFromForm;window.deleteStudentGroup=deleteStudentGroup;window.setStudentAdminTab=setStudentAdminTab;window.toggleStudentAssignmentTargets=toggleStudentAssignmentTargets;window.saveAssessmentAccessFromForm=saveAssessmentAccessFromForm;window.deleteAssessmentAccess=deleteAssessmentAccess;window.loadStudentAdminData=loadStudentAdminData;window.poolStudyAiOpen=poolStudyAiOpen;window.poolStudyAiClose=poolStudyAiClose;window.poolStudyAiNew=poolStudyAiNew;window.poolStudyAiSubmit=poolStudyAiSubmit;window.poolStudyAiAsk=poolStudyAiAsk;window.poolStudyAiMistake=poolStudyAiMistake;
window.studentAccountOpenTheoryQuestion=studentAccountOpenTheoryQuestion;window.submitStudentFeedback=submitStudentFeedback;window.copyStudentResultLink=copyStudentResultLink;window.loadFeedback=loadFeedback;window.updateFeedbackStatus=updateFeedbackStatus;window.updateManualPreview=updateManualPreview;window.updateDraftPreview=updateDraftPreview;window.updateDraftPassage=updateDraftPassage;window.updateMarksPreview=updateMarksPreview;window.logoutAdmin=logoutAdmin;window.nav=nav;window.newQuiz=newQuiz;window.editQuiz=editQuiz;window.newQuestion=newQuestion;window.editQuestion=editQuestion;window.closeModal=closeModal;window.loginAdmin=loginAdmin;window.retryAdminLoad=retryAdminLoad;window.checkHealth=checkHealth;window.generateAI=generateAI;window.extractDocument=extractDocument;window.removeDraft=removeDraft;window.saveDraftToBank=saveDraftToBank;window.openSaveDraftModal=openSaveDraftModal;window.saveDraftToQuiz=saveDraftToQuiz;window.addQuestionToQuiz=addQuestionToQuiz;window.saveAddQuestion=saveAddQuestion;window.deleteBankQuestion=deleteBankQuestion;window.deleteQuiz=deleteQuiz;window.duplicateQuiz=duplicateQuiz;window.deleteLeaderboardStudent=deleteLeaderboardStudent;window.publishQuiz=publishQuiz;window.copyQuizLink=copyQuizLink;window.showLeaderboard=showLeaderboard;window.refreshLeaderboard=refreshLeaderboard;window.scrollLeaderboard=scrollLeaderboard;window.exportLeaderboardImage=exportLeaderboardImage;window.newLibrary=newLibrary;window.manageLibrary=manageLibrary;window.savePlatformSettings=savePlatformSettings;window.updateMockTitleCount=updateMockTitleCount;window.saveLibrary=saveLibrary;window.activateResourceOnThisDevice=activateResourceOnThisDevice;window.createResourceActivationCode=createResourceActivationCode;window.copyResourceActivationCode=copyResourceActivationCode;window.revokeResourceActivationCode=revokeResourceActivationCode;window.revokeAllResourceActivationCodes=revokeAllResourceActivationCodes;window.deleteLibrary=deleteLibrary;window.toggleAllLibraryQuizzes=toggleAllLibraryQuizzes;window.copyLibraryLink=copyLibraryLink;window.publishQuizNow=publishQuizNow;window.toggleUnlimitedAttempts=toggleUnlimitedAttempts;window.saveQuizForm=saveQuizForm;window.updateSectionMarksTotal=updateSectionMarksTotal;window.saveManualQuestion=saveManualQuestion;window.togglePassageFields=togglePassageFields;window.addFieldRow=addFieldRow;window.addSectionRow=addSectionRow;window.chooseStudentAnswer=chooseStudentAnswer;window.switchStudentSection=switchStudentSection;window.goStudent=goStudent;window.nextStudent=nextStudent;window.prevStudent=prevStudent;window.toggleFlag=toggleFlag;window.confirmSubmit=confirmSubmit;window.retakeStudent=retakeStudent;window.exitStudent=exitStudent;window.showStudentLeaderboard=showStudentLeaderboard;window.closeStudentOverlay=closeStudentOverlay;window.newQuestionForQuiz=newQuestionForQuiz;window.previewQuestionImage=previewQuestionImage;window.clearQuestionImage=clearQuestionImage;window.deleteQuizQuestion=deleteQuizQuestion;window.toggleBuilderSelection=toggleBuilderSelection;window.toggleAllBuilder=toggleAllBuilder;window.bulkDeleteBuilderQuestions=bulkDeleteBuilderQuestions;window.moveBuilderQuestions=moveBuilderQuestions;window.showStudentReview=showStudentReview;window.toggleCalculator=toggleCalculator;window.calcPress=calcPress;window.resumeStudentAfterTabSwitch=resumeStudentAfterTabSwitch;window.forfeitStudentAfterTabSwitch=forfeitStudentAfterTabSwitch;
window.newPool=newPool;window.managePool=managePool;window.savePool=savePool;window.deletePool=deletePool;window.copyPoolLink=copyPoolLink;window.addPoolTopic=addPoolTopic;window.renamePoolTopic=renamePoolTopic;window.deletePoolTopic=deletePoolTopic;window.openPoolTopic=openPoolTopic;window.loadPoolTopicQuestions=loadPoolTopicQuestions;window.newPoolQuestion=newPoolQuestion;window.editPoolQuestion=editPoolQuestion;window.deletePoolQuestionItem=deletePoolQuestionItem;window.togglePoolPassageFields=togglePoolPassageFields;window.updatePoolManualPreview=updatePoolManualPreview;window.previewPoolQuestionImage=previewPoolQuestionImage;window.clearPoolQuestionImage=clearPoolQuestionImage;window.savePoolManualQuestion=savePoolManualQuestion;window.saveDraftToPoolTopic=saveDraftToPoolTopic;window.togglePoolQuestionSelect=togglePoolQuestionSelect;window.togglePoolQuestionSelectAll=togglePoolQuestionSelectAll;window.movePoolSelectedQuestions=movePoolSelectedQuestions;window.bulkDeletePoolQuestions=bulkDeletePoolQuestions;
window.openAiForQuiz=openAiForQuiz;window.openAiForPoolTopic=openAiForPoolTopic;window.togglePoolTopicSelect=togglePoolTopicSelect;window.togglePoolSelectAll=togglePoolSelectAll;window.poolBeginStudy=poolBeginStudy;window.poolBeginPractice=poolBeginPractice;window.poolChooseAnswer=poolChooseAnswer;window.poolNextQuestion=poolNextQuestion;window.poolPrevQuestion=poolPrevQuestion;window.poolToggleFlag=poolToggleFlag;window.poolGotoQuestion=poolGotoQuestion;window.poolRestartStudy=poolRestartStudy;window.gbShowPoolReview=gbShowPoolReview;window.gbToggleSubject=gbToggleSubject;window.gbConfirmSubjects=gbConfirmSubjects;window.gbRefreshChoiceEditor=gbRefreshChoiceEditor;window.poolSubmitPractice=poolSubmitPractice;window.poolExit=poolExit;window.poolBackToTopics=poolBackToTopics;window.poolChoosePracticeAnswer=poolChoosePracticeAnswer;window.poolConfirmSubmitPractice=poolConfirmSubmitPractice;window.retrySubmitStudent=retrySubmitStudent;window.abandonStuckSubmission=abandonStuckSubmission;


// ===== Question Pools: student experience =====
async function loadPool(slug){applyStudentTheme();app.innerHTML='<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';try{const r=await api('public-pool',{query:{id:slug}});state.studentPool=r.pool;const requestedTopicId=String(new URLSearchParams(location.search).get('poolTopic')||'');state.studentPoolAssignedTopicId=(r.pool.topics||[]).some(topic=>String(topic.id)===requestedTopicId)?requestedTopicId:'';state.studentPoolStage='topics';state.studentPoolSelectedTopics=state.studentPoolAssignedTopicId?new Set([state.studentPoolAssignedTopicId]):new Set();state.studentPoolAnswers={};state.studentPoolFlags=new Set();state.studentPoolFeedbackMap={};state.studentPoolIndex=0;state.studentPoolQuestions=[];state.studentPoolAttempt=null;state.studentPoolResult=null;render();}catch(e){if(e.payload?.studentAccountRequired){showStudentGoogleSignInForProtectedResource('Sign in with your Google account to continue. You will return to this same resource automatically after signing in.');return;}if(e.payload?.accessRequired){renderPrivatePoolGate({poolSlug:e.payload.poolSlug||slug,poolName:e.payload.poolName||'Private Question Pool',});return;}app.innerHTML=`<div class="student-landing"><div class="student-card student-card-themed"><div class="student-card-topbar">${studentThemeToggle()}</div><img src="assets/icon.png" class="student-logo" alt="Gifted Brainz"><h1>Question Pool unavailable</h1><p class="sub">${esc(gbStudentSafeError(e).message)}</p></div></div>`;applyStudentTheme();}}



function renderStudentPool(){const pool=state.studentPool;if(!pool)return;if(state.studentPoolStage==='study'){app.innerHTML=poolStudyView(pool);}else if(state.studentPoolStage==='practice'){app.innerHTML=poolPracticeView(pool);}else if(state.studentPoolStage==='practice-result'){app.innerHTML=poolResultView(pool);}else{app.innerHTML=poolTopicsView(pool);}renderMath(app);}

function poolProgressBlock(progress){
  if(!progress||!progress.timesSeen)return '';
  const rec=progress.recommendation;
  const tone=rec?rec.tier:'';
  return `<div class="pool-progress-summary pool-tone-${tone}"><div class="pool-progress-summary-head"><b>Your progress</b><span class="sub">Cycle ${progress.cycle} • ${progress.accuracyPercent}% correct overall</span></div>${rec?`<p class="sub">${esc(rec.message)}</p>`:''}</div>`;
}
function poolTopicsView(pool){const allTopics=pool.topics||[];const assignedTopicId=String(state.studentPoolAssignedTopicId||'');const topics=assignedTopicId?allTopics.filter(t=>String(t.id)===assignedTopicId):allTopics;const sel=state.studentPoolSelectedTopics;const allSelected=!assignedTopicId&&topics.length>0&&topics.every(t=>sel.has(t.id));const totalQs=topics.filter(t=>sel.has(t.id)).reduce((s,t)=>s+(t.questionCount||0),0);
return `<div class="student-landing"><div class="student-card library-public student-card-themed"><div class="student-card-topbar">${studentThemeToggle()}</div>${studentWorkspaceReturnButton()}<img src="assets/icon.png" class="student-logo" alt="Gifted Brainz"><div class="eyebrow">Gifted Brainz • Question Pool</div><h1>${esc(pool.name)}</h1><p class="student-description">${esc(pool.description||'Choose the topics you want to study or practise.')}</p>
${poolProgressBlock(pool.progress)}
<div class="section-head"><h3 style="margin:0">${assignedTopicId?'Assigned topic':'Choose your topics'}</h3>${assignedTopicId?'<span class="gb-pool-assigned-topic-tag">Academy assignment</span>':`<label class="check"><input type="checkbox" ${allSelected?'checked':''} onchange="togglePoolSelectAll(this.checked)"> Select all</label>`}</div>
<div class="pool-topic-pick-list">${topics.map(t=>`<label class="pool-topic-pick"><input type="checkbox" ${sel.has(t.id)?'checked':''} onchange="togglePoolTopicSelect('${t.id}')"><div class="pool-topic-pick-info"><span class="pool-topic-name-count"><b>${esc(t.name)}</b><small class="pool-count-badge">${t.questionCount||0} question${t.questionCount===1?'':'s'}</small></span><small class="pool-topic-pick-pct">${t.percentSolved||0}% solved</small></div><div class="pool-topic-progress"><div class="pool-topic-progress-bar" style="width:${t.percentSolved||0}%"></div></div></label>`).join('')||'<div class="empty">No topics are available in this pool yet.</div>'}</div>
<div class="field" style="margin-top:10px"><small class="sub">${sel.size} topic${sel.size===1?'':'s'} selected • ${totalQs} question${totalQs===1?'':'s'} available</small></div>
<div class="pool-mode-grid"><div class="pool-mode-card"><h3>📘 Study Mode</h3><p class="sub">No timer. See the correct answer and explanation right after each question. Your progress is saved.</p><button class="btn btn-light wide" ${sel.size&&!state.studentPoolStarting?'':'disabled'} onclick="poolBeginStudy()">${state.studentPoolStarting?'Starting…':'Start Study Mode'}</button></div><div class="pool-mode-card"><h3>⏱️ Practice Mode</h3><p class="sub">Timed, exam-style, and never repeats a question until you've covered every one in the selected topics. Your score and a full review appear after you submit.</p><div class="form-grid" style="margin-top:8px"><div class="field"><label>Questions (optional)</label><input id="poolPracticeCount" type="number" min="1" placeholder="All ${totalQs||''}"></div><div class="field"><label>Minutes (optional)</label><input id="poolPracticeDuration" type="number" min="1" placeholder="Auto"></div></div><button class="btn btn-primary wide" ${sel.size&&!state.studentPoolStarting?'':'disabled'} onclick="poolBeginPractice()">${state.studentPoolStarting?'Starting…':'Start Practice Mode'}</button>${poolSavedPracticeSummary()?`<button class="btn btn-light wide gb-resume-practice" type="button" onclick="poolResumePractice()">🔄 Resume your unfinished practice</button>`:''}</div></div>
</div></div>`}
function togglePoolTopicSelect(id){if(state.studentPoolSelectedTopics.has(id))state.studentPoolSelectedTopics.delete(id);else state.studentPoolSelectedTopics.add(id);render();}
function togglePoolSelectAll(checked){const topics=state.studentPool?.topics||[];state.studentPoolSelectedTopics=checked?new Set(topics.map(t=>t.id)):new Set();render();}
async function poolBeginStudy(){const topicIds=[...state.studentPoolSelectedTopics];if(!topicIds.length)return toast('Select at least one topic.');state.studentPoolStarting=true;render();try{const r=await api('pool-session-start',{method:'POST',body:{poolSlug:state.studentPool.slug,topicIds,mode:'study'}});state.studentPoolQuestions=(r.questions||[]).map(gbRepairLegacyQuestionForDisplay);state.studentPoolIndex=r.progress?.questionIndex||0;state.studentPoolAnswers=r.progress?.answers||{};state.studentPoolFlags=new Set(r.progress?.flags||[]);state.studentPoolFeedbackMap=r.feedbackMap||{};state.studentPoolMode='study';state.studentPoolStage='study';studyAiReset();}catch(e){if(e.payload?.accessRequired){renderPrivatePoolGate({poolSlug:e.payload.poolSlug||state.studentPool.slug,poolName:e.payload.poolName||state.studentPool.name,});return;}toast(e.message);}finally{state.studentPoolStarting=false;render();}}
async function poolBeginPractice(){const topicIds=[...state.studentPoolSelectedTopics];if(!topicIds.length)return toast('Select at least one topic.');const count=Number($('#poolPracticeCount')?.value)||undefined;const duration=Number($('#poolPracticeDuration')?.value)||undefined;state.studentPoolStarting=true;render();try{const r=await api('pool-session-start',{method:'POST',body:{poolSlug:state.studentPool.slug,topicIds,mode:'practice',count,duration}});state.studentPoolQuestions=(r.questions||[]).map(gbRepairLegacyQuestionForDisplay);state.studentPoolAttempt={id:r.attempt.id,token:r.attempt.token,duration:r.attempt.duration,startedAt:r.attempt.startedAt};state.studentPoolIndex=0;state.studentPoolAnswers={};state.studentPoolFlags=new Set();state.studentPoolTimeLeft=r.attempt.duration*60;state.studentPoolMode='practice';state.studentPoolStage='practice';state.studentPoolPracticeExpiry=Date.parse(r.attempt.startedAt)+r.attempt.duration*60000;studyAiReset();poolSavePracticeDraft();poolStartTimer();}catch(e){if(e.payload?.accessRequired){renderPrivatePoolGate({poolSlug:e.payload.poolSlug||state.studentPool.slug,poolName:e.payload.poolName||state.studentPool.name,});return;}toast(e.message);}finally{state.studentPoolStarting=false;render();}}

function togglePoolNavigator(open){
  const shell=document.querySelector('.gb-pool-exam');
  if(!shell)return;
  const next=typeof open==='boolean'?open:!shell.classList.contains('gb-exam-navigator-open');
  shell.classList.toggle('gb-exam-navigator-open',next);
  const btn=shell.querySelector('.gb-exam-question-toggle');
  if(btn)btn.setAttribute('aria-expanded',String(next));
}
// Study-only AI tutoring. Conversations are scoped to the active question and
// kept in memory, rather than shared between candidates or stored as an auth token.
const studyAi={open:false,questionId:null,chats:{},busy:false,error:'',callId:0};
function studyAiReset(){studyAi.callId++;studyAi.open=false;studyAi.questionId=null;studyAi.busy=false;studyAi.error='';studyAi.chats={};}
function poolStudyAiCurrent(){
 if(state.studentPool&&state.studentPoolStage==='study'&&state.studentPoolMode==='study')return state.studentPoolQuestions[state.studentPoolIndex]||null;
 if(state.studentStage==='test'&&isOrdinaryStudyMode())return currentStudentQuestion();
 return null;
}
function poolStudyAiUnlocked(q){
 if(!q)return false;
 if(!state.studentPool&&state.studentStage==='test'&&isOrdinaryStudyMode())return Boolean(state.studentAttemptId&&state.studentAttemptToken&&state.studentStudyFeedback?.[q.id]?.aiUnlockToken);
 return Boolean(state.studentPool&&Object.prototype.hasOwnProperty.call(state.studentPoolAnswers,q.id)&&state.studentPoolFeedbackMap[q.id]&&Number.isInteger(Number(state.studentPoolFeedbackMap[q.id].correctAnswer)));
}
function poolStudyAiClose(){studyAi.open=false;studyAi.error='';studyAi.callId++;studyAi.busy=false;render();}
function poolStudyAiOpen(){const q=poolStudyAiCurrent();if(!poolStudyAiUnlocked(q))return;studyAi.questionId=q.id;studyAi.open=true;studyAi.error='';if(!studyAi.chats[q.id])studyAi.chats[q.id]=[];render();if(!studyAi.chats[q.id].length)poolStudyAiAsk('explain');else poolStudyAiFocus();}
function poolStudyAiFocus(){setTimeout(()=>$('#gbStudyAiInput')?.focus(),0);}
function poolStudyAiNew(){const q=poolStudyAiCurrent();if(!poolStudyAiUnlocked(q))return;studyAi.chats[q.id]=[];studyAi.error='';studyAi.callId++;studyAi.busy=false;render();poolStudyAiFocus();}
function poolStudyAiAnswerHtml(value){
  // v51.6: Render structured, safe Markdown and typeset multi-line maths.
  // Never inject untrusted model output directly into HTML.
  if(typeof window.GiftedStudyAiFormat==='function'){
    return window.GiftedStudyAiFormat(value,{mathHtml,katex:window.katex});
  }
  // Degraded script-load fallback: escaped text, without raw HTML injection.
  return String(value||'').split(/\r?\n\s*\r?\n/).filter(Boolean).map(part=>`<p>${mathHtml(part.replace(/\*\*/g,'').replace(/\r?\n/g,' '))}</p>`).join('');
}
function poolStudyAiPanel(q){
 if(!poolStudyAiUnlocked(q))return '';
 const messages=studyAi.chats[q.id]||[];
 const chips=[['simple','Explain simply'],['options','Why not the others?'],['hint','Give me a hint'],['alternative','Another method'],['similar','Similar questions']];
 if(q.passage)chips.push(['passage','Explain the passage']);
 return `<div class="gb-study-ai-shade" onclick="poolStudyAiClose()" aria-hidden="true"></div>
 <section class="gb-study-ai-panel" role="dialog" aria-modal="true" aria-label="Ask AI study assistant">
  <header class="gb-study-ai-head"><div><span class="gb-study-ai-eyebrow">GIFTED BRAINZ · STUDY MODE</span><h2>✨ Ask AI <small>Learning assistant</small></h2></div><div class="gb-study-ai-head-actions"><button type="button" class="gb-study-ai-new" onclick="poolStudyAiNew()" aria-label="Start a new AI conversation">New chat</button><button type="button" class="gb-study-ai-dismiss" onclick="poolStudyAiClose()" aria-label="Close AI assistant">×</button></div></header>
  <div class="gb-study-ai-context"><span>QUESTION ${!state.studentPool&&state.studentStage==='test'&&isOrdinaryStudyMode()?state.studentIndex+1:state.studentPoolIndex+1}</span><p>${mathHtml(String(q.text||'').slice(0,230))}${String(q.text||'').length>230?'…':''}</p></div>
  <div id="gbStudyAiMessages" class="gb-study-ai-messages" role="log" aria-live="polite">${messages.length?messages.map(m=>`<article class="gb-study-ai-message ${m.role==='assistant'?'gb-study-ai-bot':'gb-study-ai-user'}"><span>${m.role==='assistant'?'✨ Gifted Brainz AI':'You'}</span><div>${poolStudyAiAnswerHtml(m.content)}</div></article>`).join(''):'<div class="gb-study-ai-welcome">Ask for a complete solution, a hint or a simpler explanation.</div>'}${studyAi.busy?'<div class="gb-study-ai-loading gb-page-loading" role="status"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>':''}${studyAi.error?`<div class="gb-study-ai-error" role="alert">${esc(studyAi.error)}</div>`:''}</div>
  <div class="gb-study-ai-controls"><div class="gb-study-ai-chips">${chips.map(([mode,label])=>`<button type="button" onclick="poolStudyAiAsk('${mode}')" ${studyAi.busy?'disabled':''}>${label}</button>`).join('')}<button type="button" onclick="poolStudyAiMistake()" ${studyAi.busy?'disabled':''}>Check my working</button></div><form class="gb-study-ai-compose" onsubmit="poolStudyAiSubmit(event)"><label class="sr-only" for="gbStudyAiInput">Ask a follow-up question</label><textarea id="gbStudyAiInput" maxlength="900" rows="2" placeholder="Ask a follow-up question…" ${studyAi.busy?'disabled':''}></textarea><button type="submit" aria-label="Send AI message" ${studyAi.busy?'disabled':''}></button></form><small>AI can make mistakes. Check important answers against your lesson notes.</small></div>
 </section>`;
}
function poolStudyAiMistake(){poolStudyAiFocus();const box=$('#gbStudyAiInput');if(box){box.placeholder='Paste your steps and ask where you made a mistake…';}}
function poolStudyAiSubmit(event){event.preventDefault();const box=$('#gbStudyAiInput');const message=String(box?.value||'').trim();if(message)poolStudyAiAsk('followup',message);}
async function poolStudyAiAsk(mode='explain',message=''){
 const q=poolStudyAiCurrent();if(!poolStudyAiUnlocked(q)||!studyAi.open||studyAi.busy||studyAi.questionId!==q.id)return;
 const prompts={explain:'Please solve this question and explain every important step.',simple:'Explain this question in simple language.',options:'Why is the correct option right and why are the others wrong?',hint:'Give me a hint without revealing the answer.',alternative:'Show a different method if one exists.',similar:'Give me three similar practice questions with answers after the questions.',passage:'Explain the passage and how it relates to this question.'};
 const userMessage=mode==='followup'?String(message||'').slice(0,900):prompts[mode];if(!userMessage)return;
 const messages=studyAi.chats[q.id]||(studyAi.chats[q.id]=[]);
 const history=messages.slice(-8).map(x=>({role:x.role,content:x.content.slice(0,2400)}));
 messages.push({role:'user',content:userMessage});studyAi.busy=true;studyAi.error='';const requestId=++studyAi.callId;render();
 try{
  const cbt=!state.studentPool&&state.studentStage==='test'&&isOrdinaryStudyMode();
  const result=cbt
    ? await api('attempt-study-ai',{method:'POST',body:{quizId:state.studentQuiz.id,attemptId:state.studentAttemptId,attemptToken:state.studentAttemptToken,deviceId:getDeviceId(),questionId:q.id,aiUnlockToken:state.studentStudyFeedback?.[q.id]?.aiUnlockToken,selectedAnswer:state.studentAnswers?.[q.id],mode,message:userMessage,history}})
    : await api('pool-study-ai',{method:'POST',body:{poolSlug:state.studentPool.slug,questionId:q.id,mode,message:userMessage,history}});
  if(requestId!==studyAi.callId)return;
  messages.push({role:'assistant',content:String(result.answer||'No explanation was returned.').slice(0,14000)});
 }catch(error){if(requestId===studyAi.callId)studyAi.error=error.status===429?'AI study limit reached. Please try again after the limit resets.':error.message||'The AI assistant is temporarily unavailable.';}
 finally{if(requestId===studyAi.callId){studyAi.busy=false;render();setTimeout(()=>{const log=$('#gbStudyAiMessages');if(log)log.scrollTop=log.scrollHeight;},0);}}
}
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&studyAi.open)poolStudyAiClose();});
function poolStudyView(pool){const qs=state.studentPoolQuestions;const i=state.studentPoolIndex;const q=qs[i];if(!q)return `<div class="student-landing"><div class="student-card student-card-themed"><h1>No questions</h1><button class="btn btn-primary" onclick="poolBackToTopics()">Back</button></div></div>`;const fb=state.studentPoolFeedbackMap[q.id];const answered=state.studentPoolAnswers[q.id]!==undefined;
return `<div class="cbt-shell gb-pool-exam gb-exam-workspace-v86"><header class="cbt-header"><div class="cbt-brand"><img src="assets/icon.png" alt=""><div><b class="gb-mock-singleline">${esc(pool.name)} • Study Mode</b><small>No timer — learn at your own pace</small></div></div><div class="cbt-tools"><button class="btn btn-light" onclick="poolExit()"> Topics</button>${calculatorToolButton()}${studentThemeToggle()}<button type="button" class="gb-exam-tool gb-exam-question-toggle" onclick="togglePoolNavigator()" aria-label="Questions" aria-expanded="false">🗂️</button></div></header><main class="cbt-body"><section class="question-main"><div class="question-top"><span>Question ${i+1} of ${qs.length}</span></div>${gbPoolSharedPassage(q,qs,i)}${safeImageSrc(q.image_data)?`<img class="question-image" src="${escAttr(safeImageSrc(q.image_data))}" alt="Question diagram">`:''}<div class="question-text">${questionStemHtml(q.text)}</div><div>${q.options.map((o,j)=>{const isSelected=state.studentPoolAnswers[q.id]===j;const showResult=Boolean(fb);const isRight=showResult&&j===fb.correctAnswer;const isWrongPick=showResult&&isSelected&&!fb.isCorrect;return `<label class="cbt-option ${isSelected?'selected':''} ${isRight?'study-correct':''} ${isWrongPick?'study-wrong':''}"><input type="radio" name="poolAnswer" ${isSelected?'checked':''} ${answered?'disabled':''} onchange="poolChooseAnswer('${q.id}',${j})"><span><b>${String.fromCharCode(65+j)}.</b> ${mathHtml(o)}</span></label>`}).join('')}</div>${fb?`<div class="study-feedback ${fb.isCorrect?'correct':'incorrect'}"><b>${fb.isCorrect?'✓ Correct!':'❌ Not quite.'}</b> The correct answer is ${String.fromCharCode(65+fb.correctAnswer)}.${fb.explanation?`<div class="gb-result-explanation">${richHtml(fb.explanation,'smart')}</div>`:''}</div>`:answered?'<p class="sub" role="status">Checking your answer…</p>':'<p class="sub">Select an answer to see immediate feedback.</p>'}${poolStudyAiUnlocked(q)?`<div class="gb-study-ai-entry"><button class="btn gb-study-ai-open" type="button" onclick="poolStudyAiOpen()" aria-haspopup="dialog" aria-label="Ask AI to explain this question">✨ Ask AI </button><span>Step-by-step help and follow-up questions</span></div>`:''}<div class="cbt-nav"><button class="btn btn-ghost" onclick="poolPrevQuestion()" ${i===0?'disabled':''}> Previous</button><button class="btn btn-light" onclick="poolToggleFlag('${q.id}')">${state.studentPoolFlags.has(q.id)?'⭐ Marked for Review':'⭐ Mark for Review'}</button>${i===qs.length-1?`<button class="btn btn-primary" onclick="poolBackToTopics()">Finish</button>`:`<button class="btn btn-primary" onclick="poolNextQuestion()">Next </button>`}</div></section><aside class="navigator gb-pool-navigator"><button type="button" class="gb-close-navigator gb-pool-nav-close" onclick="togglePoolNavigator(false)" aria-label="Close question navigator">×</button><div class="navigator-title">Questions</div><div class="legend"><span><i class="dot answered"></i> Answered</span><span><i class="dot flag"></i> Flagged</span><span><i class="dot current"></i> Current</span></div><div class="nav-grid">${qs.map((x,j)=>`<button class="qdot ${j===i?'current':''} ${state.studentPoolAnswers[x.id]!==undefined?'answered':''} ${state.studentPoolFlags.has(x.id)?'flag':''}" onclick="poolGotoQuestion(${j})">${j+1}</button>`).join('')}</div><button class="btn btn-ghost wide" onclick="poolRestartStudy()">Restart topic progress</button></aside></main><button class="gb-exam-nav-backdrop" type="button" aria-label="Close question navigator" onclick="togglePoolNavigator(false)"></button><div id="calculatorRoot"></div>${studyAi.open&&studyAi.questionId===q.id?poolStudyAiPanel(q):''}</div>`}
async function poolChooseAnswer(qid,idx){if(state.studentPoolAnswers[qid]!==undefined)return;state.studentPoolAnswers[qid]=idx;render();try{const r=await api('pool-study-answer',{method:'POST',body:{poolSlug:state.studentPool.slug,questionId:qid,selected:idx}});state.studentPoolFeedbackMap[qid]={isCorrect:r.isCorrect,correctAnswer:r.correctAnswer,explanation:r.explanation};render();}catch(e){delete state.studentPoolAnswers[qid];toast(e.message);render();}}
let poolPositionSyncTimer=null;
function poolSavePosition(immediate=false){
 if(state.studentPoolMode!=='study'||!state.studentPool)return;
 const body={poolSlug:state.studentPool.slug,questionIndex:state.studentPoolIndex,flags:[...state.studentPoolFlags]};
 clearTimeout(poolPositionSyncTimer);
 poolPositionSyncTimer=setTimeout(()=>{poolPositionSyncTimer=null;api('pool-study-position',{method:'POST',body,feedback:'none'}).catch(()=>{});},immediate?0:1400);
}
let gbPoolAutoNextTimer=null;
function gbStopPoolAutoNext(){if(gbPoolAutoNextTimer!==null){clearTimeout(gbPoolAutoNextTimer);gbPoolAutoNextTimer=null;}}
function poolNextQuestion(){gbStopPoolAutoNext();if(state.studentPoolIndex<state.studentPoolQuestions.length-1){state.studentPoolIndex++;poolSavePosition();poolSavePracticeDraft();render();}}
function poolPrevQuestion(){gbStopPoolAutoNext();if(state.studentPoolIndex>0){state.studentPoolIndex--;poolSavePosition();poolSavePracticeDraft();render();}}
function poolGotoQuestion(i){gbStopPoolAutoNext();state.studentPoolIndex=i;poolSavePosition();poolSavePracticeDraft();render();}
function poolToggleFlag(qid){if(state.studentPoolFlags.has(qid))state.studentPoolFlags.delete(qid);else state.studentPoolFlags.add(qid);poolSavePosition();poolSavePracticeDraft();render();}
async function poolRestartStudy(){if(!await appConfirm('Restart progress?','This clears your saved answers and position for these topics.','Restart'))return;try{await api('pool-study-reset',{method:'POST',body:{poolSlug:state.studentPool.slug}});state.studentPoolAnswers={};state.studentPoolFlags=new Set();state.studentPoolFeedbackMap={};state.studentPoolIndex=0;await poolBeginStudy();}catch(e){toast(e.message)}}

function poolPracticeDraftKey(){return state.studentPool?.slug?`pool-practice:${state.studentPool.slug}`:'';}
function poolSavePracticeDraft(){
 if(state.studentPoolMode!=='practice'||state.studentPoolStage!=='practice'||!state.studentPoolAttempt||!state.studentPool)return;
 const key=poolPracticeDraftKey();if(!key)return;
 const snapshot={poolId:state.studentPool.id,attempt:state.studentPoolAttempt,questions:state.studentPoolQuestions,
  answers:state.studentPoolAnswers,flags:[...state.studentPoolFlags],index:state.studentPoolIndex,
  expiresAt:state.studentPoolPracticeExpiry||Date.parse(state.studentPoolAttempt.startedAt)+state.studentPoolAttempt.duration*60000,
  savedAt:Date.now()};
 window.GBDrafts?.save(key,snapshot);
 try{localStorage.setItem('gb:pool-resume:'+state.studentPool.slug,JSON.stringify({expiresAt:snapshot.expiresAt,attemptId:snapshot.attempt.id}));}catch{}
}
function poolSavedPracticeSummary(){
 if(!state.studentPool)return null;
 try{const item=JSON.parse(localStorage.getItem('gb:pool-resume:'+state.studentPool.slug)||'null');
  return item&&item.expiresAt>Date.now()&&item.attemptId?item:null;
 }catch{return null;}
}
function poolClearPracticeDraft(){
 const key=poolPracticeDraftKey();if(key)window.GBDrafts?.remove(key);
 try{if(state.studentPool?.slug)localStorage.removeItem('gb:pool-resume:'+state.studentPool.slug);}catch{}
}
async function poolResumePractice(){
 if(!state.studentPool)return;
 const key=poolPracticeDraftKey();const snapshot=await window.GBDrafts?.get(key);
 if(!snapshot||snapshot.poolId!==state.studentPool.id||!snapshot.attempt?.id||!Array.isArray(snapshot.questions)||snapshot.expiresAt<=Date.now()){
  poolClearPracticeDraft();render();return toast('No current practice draft is available. Start a new practice session.');
 }
 state.studentPoolAttempt=snapshot.attempt;state.studentPoolQuestions=(snapshot.questions||[]).map(gbRepairLegacyQuestionForDisplay);
 state.studentPoolAnswers=snapshot.answers||{};state.studentPoolFlags=new Set(snapshot.flags||[]);
 state.studentPoolIndex=Math.max(0,Math.min(snapshot.questions.length-1,Number(snapshot.index)||0));
 state.studentPoolPracticeExpiry=snapshot.expiresAt;
 state.studentPoolTimeLeft=Math.max(1,Math.ceil((snapshot.expiresAt-Date.now())/1000));
 state.studentPoolMode='practice';state.studentPoolStage='practice';studyAiReset();poolStartTimer();render();
}

function poolPracticeView(pool){const qs=state.studentPoolQuestions;const i=state.studentPoolIndex;const q=qs[i];if(!q)return '';const answeredCount=qs.filter(x=>state.studentPoolAnswers[x.id]!==undefined).length;const flaggedCount=qs.filter(x=>state.studentPoolFlags.has(x.id)).length;const sectionProgress=qs.length?Math.round(answeredCount*100/qs.length):0;
return `<div class="cbt-shell gb-pool-exam gb-exam-workspace-v86"><header class="cbt-header"><div class="cbt-brand"><img src="assets/icon.png" alt=""><div><b class="gb-mock-singleline">${esc(pool.name)} • Practice Mode</b><small>Timed practice session</small></div></div><div class="cbt-tools"><div class="timer" id="poolPracticeTimer">${fmt(state.studentPoolTimeLeft)}</div>${calculatorToolButton()}${studentThemeToggle()}<button type="button" class="gb-exam-tool gb-exam-question-toggle" onclick="togglePoolNavigator()" aria-label="Questions" aria-expanded="false">🗂️</button></div></header><main class="cbt-body"><section class="question-main"><div class="question-top"><span>Question ${i+1} of ${qs.length}</span></div>${gbPoolSharedPassage(q,qs,i)}${safeImageSrc(q.image_data)?`<img class="question-image" src="${escAttr(safeImageSrc(q.image_data))}" alt="Question diagram">`:''}<div class="question-text">${questionStemHtml(q.text)}</div><div>${q.options.map((o,j)=>`<label class="cbt-option ${state.studentPoolAnswers[q.id]===j?'selected':''}"><input type="radio" name="poolPracticeAnswer" ${state.studentPoolAnswers[q.id]===j?'checked':''} onchange="poolChoosePracticeAnswer('${q.id}',${j})"><span><b>${String.fromCharCode(65+j)}.</b> ${mathHtml(o)}</span></label>`).join('')}</div><div class="cbt-nav"><button class="btn btn-ghost" onclick="poolPrevQuestion()" ${i===0?'disabled':''}> Previous</button><button class="btn btn-light" onclick="poolToggleFlag('${q.id}')">${state.studentPoolFlags.has(q.id)?'⭐ Marked for Review':'⭐ Mark for Review'}</button>${i===qs.length-1?`<button class="btn btn-primary" onclick="poolConfirmSubmitPractice()">Submit</button>`:`<button class="btn btn-primary" onclick="poolNextQuestion()">Next </button>`}</div></section><aside class="navigator gb-pool-navigator"><button type="button" class="gb-close-navigator gb-pool-nav-close" onclick="togglePoolNavigator(false)" aria-label="Close question navigator">×</button><div class="navigator-title">Question Navigator</div><div class="navigator-overview"><strong>${answeredCount}<span> / ${qs.length}</span></strong><small>Answered in this section</small></div><div class="navigator-progress-track"><span style="width:${sectionProgress}%"></span></div><div class="navigator-flags">${flaggedCount?`${flaggedCount} flagged for review`:'No questions flagged'}</div><div class="legend"><span><i class="dot answered"></i> Answered</span><span><i class="dot flag"></i> Flagged</span><span><i class="dot current"></i> Current</span></div><div class="nav-grid">${qs.map((x,j)=>`<button class="qdot ${j===i?'current':''} ${state.studentPoolAnswers[x.id]!==undefined?'answered':''} ${state.studentPoolFlags.has(x.id)?'flag':''}" onclick="poolGotoQuestion(${j})">${j+1}</button>`).join('')}</div><button class="btn btn-primary wide" onclick="poolConfirmSubmitPractice()">Submit Practice</button></aside></main><button class="gb-exam-nav-backdrop" type="button" aria-label="Close question navigator" onclick="togglePoolNavigator(false)"></button><div id="calculatorRoot"></div></div>`}
function poolChoosePracticeAnswer(qid,idx){
 gbStopPoolAutoNext();
 if(state.studentPoolStage!=='practice'||state.studentPoolMode!=='practice')return;
 const origin=state.studentPoolIndex,poolId=state.studentPool?.id;
 if(state.studentPoolQuestions?.[origin]?.id!==qid||!Number.isInteger(idx)||idx<0||idx>3)return;
 state.studentPoolAnswers[qid]=idx;poolSavePracticeDraft();render();
 if(origin<state.studentPoolQuestions.length-1){
  gbPoolAutoNextTimer=setTimeout(()=>{
   gbPoolAutoNextTimer=null;
   if(state.studentPoolStage==='practice'&&state.studentPoolMode==='practice'&&state.studentPool?.id===poolId&&state.studentPoolIndex===origin&&!state.studentPoolSubmitting)poolNextQuestion();
  },550);
 }
}
function poolStartTimer(){clearInterval(state.studentPoolTimer);state.studentPoolTimer=setInterval(()=>{state.studentPoolTimeLeft--;if(state.studentPoolTimeLeft<=0){clearInterval(state.studentPoolTimer);poolSubmitPractice(true);}else{const el=$('#poolPracticeTimer');if(el)el.textContent=fmt(state.studentPoolTimeLeft);}},1000)}
async function poolConfirmSubmitPractice(){const unanswered=state.studentPoolQuestions.filter(q=>state.studentPoolAnswers[q.id]===undefined).length;if(!await appConfirm('Submit practice?',unanswered?`You have ${unanswered} unanswered question${unanswered===1?'':'s'}. Submit anyway?`:'Submit your practice session now?','Submit'))return;poolSubmitPractice(false);}
async function refreshPoolProgress(){if(!state.studentPool)return;try{const r=await api('public-pool',{query:{id:state.studentPool.slug},feedback:'none'});state.studentPool={...state.studentPool,topics:r.pool.topics,progress:r.pool.progress};}catch{/* keep showing the last known progress */}}
async function poolSubmitPractice(auto){if(state.studentPoolSubmitting)return;state.studentPoolSubmitting=true;clearInterval(state.studentPoolTimer);const elapsed=Math.max(0,(state.studentPoolAttempt.duration*60)-state.studentPoolTimeLeft);try{const r=await api('pool-practice-submit',{method:'POST',body:{attemptId:state.studentPoolAttempt.id,poolId:state.studentPool.id,attemptToken:state.studentPoolAttempt.token,answers:state.studentPoolAnswers,timeUsed:elapsed,autoSubmitted:Boolean(auto)}});state.studentPoolResult=r;state.studentPoolStage='practice-result';poolClearPracticeDraft();await refreshPoolProgress();}catch(e){toast(e.message);if(state.studentPoolTimeLeft>0)poolStartTimer();}finally{state.studentPoolSubmitting=false;render();}}

function poolResultView(pool){const r=state.studentPoolResult;if(!r)return '';
 const pct=Math.max(0,Math.min(100,Number(r.percent)||0));const topicBreakdown=(r.review||[]).filter(x=>!x.isCorrect).length;
 return `<div class="result-wrap student-result"><div class="result-card result-card-themed gb-pool-result"><img src="assets/icon.png" class="result-logo" alt="Gifted Brainz"><div class="eyebrow">PRACTICE COMPLETED</div><h1>Your Practice Results</h1><p class="sub">${esc(pool.name)}</p><div class="score-ring score-${pct<40?'red':pct<60?'orange':'blue'}" style="--score-pct:${pct}%"><strong>${pct}%</strong></div><p class="result-performance-caption">${topicBreakdown?`${topicBreakdown} question${topicBreakdown===1?'':'s'} to review. Use the corrections to strengthen your understanding.`:'Excellent work. Review your answers to consolidate your understanding.'}</p><div class="result-stats"><div class="result-stat"><span>Score</span><b>${r.score} / ${r.total}</b></div><div class="result-stat"><span>Time used</span><b>${fmt(r.timeUsed)}</b></div><div class="result-stat"><span>Missed</span><b>${topicBreakdown}</b></div></div><div class="result-actions"><button class="btn btn-light" onclick="gbShowPoolReview()">📖 View Corrections</button><button class="btn btn-primary" onclick="poolBackToTopics()"> Back to Topics</button></div>${studentWorkspaceReturnButton()}${poolProgressBlock(pool.progress)}</div></div>`;
}
function gbShowPoolReview(){const r=state.studentPoolResult;if(!r)return;const rows=r.review||[];
 const html=`<div class="modal-backdrop" onclick="if(event.target===this)closeStudentOverlay()"><div class="modal modal-wide gb-review-modal"><div class="modal-head"><div><h2>📖 Practice Corrections</h2><div class="sub">Review your answers and explanations.</div></div><button class="close" aria-label="Close" onclick="closeStudentOverlay()">❌</button></div>${rows.map((q,i)=>`<article class="review-item ${q.isCorrect?'correct':''}"><h3>${i+1}. ${questionStemHtml(q.text)}</h3>${(q.options||[]).map((o,j)=>`<div class="review-answer ${j===q.correctAnswer?'correct':''} ${j===q.selected&&!q.isCorrect?'wrong':''}"><b>${String.fromCharCode(65+j)}.</b> ${mathHtml(o)} ${j===q.correctAnswer?'✓ Correct answer':''}${j===q.selected?' · Your answer':''}</div>`).join('')}<div class="gb-result-explanation"><b>💡 Explanation:</b> ${richHtml(q.explanation||'No explanation provided.','smart')}</div></article>`).join('')}</div></div>`;
 $('#studentOverlay').innerHTML=html;renderMath($('#studentOverlay'));
}
async function poolBackToTopics(){poolSavePosition(true);poolSavePracticeDraft();studyAiReset();clearInterval(state.studentPoolTimer);state.studentPoolStage='topics';state.studentPoolQuestions=[];state.studentPoolIndex=0;state.studentPoolAnswers={};state.studentPoolFlags=new Set();state.studentPoolFeedbackMap={};state.studentPoolAttempt=null;state.studentPoolResult=null;render();await refreshPoolProgress();render();}
// A Question Pool is a reusable resource a student keeps coming back to, not a one-shot
// CBT, so "exit" here must never drop them out to the admin console (which is what used to
// happen once state.studentPool was cleared) — it returns them to this same pool's topic
// list so they can pick another topic or mode.
function poolExit(){poolBackToTopics();}

const _qs2=new URLSearchParams(location.search);
const dailyChallengeSlug=_qs2.get('challenge');
const dailyResultId=_qs2.get('challengeResult');
const dailyResultToken=_qs2.get('token');
const boostSlug=_qs2.get('biltzQuiz')||_qs2.get('boost');
const quizSlug=_qs2.get('quiz');
const resultSlug=_qs2.get('result');
const resultToken=_qs2.get('resultToken');
const librarySlug=_qs2.get('library');
const poolSlug=_qs2.get('pool');
const poolTopicId=_qs2.get('poolTopic')||'';
const launchSlug=_qs2.get('launch');
const biltzSlug=_qs2.get('biltz');
const verifyCode=_qs2.get('verify');
if(verifyCode){
  loadCertificateVerification(verifyCode);
}else if(_qs2.has('admin')){
  render();
  if(auth.token)loadAdmin(true);else checkHealth();
}else if(_qs2.has('student')){
  openStudentAccount();
}else if(dailyResultId){
  dailyLoadResult(dailyResultId,dailyResultToken||'');
}else if(dailyChallengeSlug){
  dailyLoadChallenge(dailyChallengeSlug);
}else if(boostSlug||biltzSlug){
  applyStudentTheme();
  app.innerHTML='<main class="student-landing"><section class="student-card"><img src="assets/icon.png" class="student-logo" alt="Gifted Brainz"><h1>This link is no longer available</h1><p class="sub">Please ask your administrator for a current Assessment Hub CBT or Study Mode link.</p></section></main>';
}else if(launchSlug){
  loadStudent(launchSlug);
}else if(quizSlug){
  loadStudent(quizSlug);
}else if(resultToken){
  loadResultToken(resultToken);
}else if(resultSlug){
  loadResult(resultSlug);
}else if(librarySlug){
  loadLibrary(librarySlug);
}else if(poolSlug){
  loadPool(poolSlug);
}else{
  state.studentPortalPage='';
  state.portalPreview=false;
  render();
}
window.__gbBooted=true;


// v51.15.6 — Full mock/CBT titles stay visible on ONE line on every device.
// A ResizeObserver/MutationObserver recomputes the width after mobile rerenders.
let _gbTitleFitScheduled=false;
function gbFitMockTitles(){
  _gbTitleFitScheduled=false;
  document.querySelectorAll('.gb-mock-singleline, .gb-library-title').forEach(el=>{
    let label=el.querySelector(':scope > .gb-fit-title-text');
    if(!label){
      label=document.createElement('span');
      label.className='gb-fit-title-text';
      // These elements contain a plain text title only; no child controls.
      label.textContent=el.textContent;
      el.replaceChildren(label);
    }
    el.style.fontSize='';
    label.style.transform='';
    const available=el.clientWidth||el.getBoundingClientRect().width;
    if(!available)return;
    const initial=parseFloat(getComputedStyle(el).fontSize)||18;
    let size=initial;
    // Avoid oversized type, but don't elide the ending even at 320px.
    while(label.scrollWidth>available+1&&size>10){
      size=Math.max(10,size-.5);el.style.fontSize=size+'px';
    }
    const natural=label.scrollWidth;
    if(natural>available+1){
      label.style.transform=`scaleX(${Math.max(0.08,(available-1)/natural).toFixed(4)})`;
    }
  });
}
function scheduleGbMockTitleFit(){
  if(_gbTitleFitScheduled)return;
  _gbTitleFitScheduled=true;
  requestAnimationFrame(gbFitMockTitles);
}
if(typeof MutationObserver!=='undefined'&&app){
  new MutationObserver(scheduleGbMockTitleFit).observe(app,{childList:true,subtree:true});
  window.addEventListener('resize',scheduleGbMockTitleFit,{passive:true});
  document.fonts?.ready?.then(scheduleGbMockTitleFit);
  scheduleGbMockTitleFit();
}
// ------------------------- v55 Engagement & Operations -------------------------
async function loadOperationsData(silent=false){
  if(state.operationsRequestInFlight)return;
  state.operationsRequestInFlight=true;
  state.operationsLoading=!silent;
  state.operationsError='';
  if(!silent)render();
  try{state.operationsData=await api('admin-engagement',{feedback:'none'});state.operationsLoaded=true;}
  catch(error){state.operationsError=error.message||'Engagement and operations data could not be loaded.';}
  finally{state.operationsRequestInFlight=false;state.operationsLoading=false;render();}
}
function operationsData(){return state.operationsData||{students:[],groups:[],memberships:[],announcements:[],certificates:[],subscriptions:[],payments:[],threads:[],quizzes:[],accessRules:[],attempts:[],courses:[],enrollments:[]};}
function setOperationsTab(tab){state.operationsTab=tab;render();}
function operationStudentName(id){return (operationsData().students||[]).find(s=>String(s.id)===String(id))?.full_name||'Student';}
function operationsPage(){
  const d=operationsData(),students=d.students||[],announcements=d.announcements||[],certificates=d.certificates||[],payments=d.payments||[],subscriptions=d.subscriptions||[],threads=d.threads||[],attempts=d.attempts||[],rules=d.accessRules||[];
  const activeStudents=students.filter(s=>s.status==='active').length,openThreads=threads.filter(t=>t.status==='open').length,pendingPayments=payments.filter(p=>p.status==='pending').length,validCertificates=certificates.filter(c=>c.status==='valid').length;
  const avg=attempts.length?Math.round(attempts.reduce((sum,a)=>sum+(Number(a.percent)||0),0)/attempts.length):0,passed=attempts.filter(a=>Number(a.percent)>=Number(a.pass_mark||50)).length;
  const tabs=[['overview','grid','Overview'],['announcements','megaphone','Announcements'],['messages','mail','Messages'],['certificates','certificate','Certificates'],['plans','shield','Plans & access'],['payments','naira','Payments'],['reports','chart-bars','Reports & schedule']];
  let content='';
  if(state.operationsLoading&&!state.operationsLoaded)content='<div class="gb-page-loading" role="status"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';
  else if(state.operationsTab==='overview'){
    const upcoming=rules.filter(r=>r.starts_at&&Date.parse(r.starts_at)>Date.now()).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at)).slice(0,6);
    const recent=threads.slice(0,5);
    content=`<div class="gb55-kpi-grid"><article><span>ACTIVE STUDENTS</span><strong>${activeStudents}</strong><small>${students.length} accounts in total</small></article><article><span>OPEN MESSAGES</span><strong>${openThreads}</strong><small>${threads.length} conversations</small></article><article><span>PENDING PAYMENTS</span><strong>${pendingPayments}</strong><small>Require manual verification</small></article><article><span>VALID CERTIFICATES</span><strong>${validCertificates}</strong><small>${certificates.length} issued records</small></article></div><div class="gb55-overview-grid"><section class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">ASSESSMENT CALENDAR</span><h2>Upcoming examination windows</h2></div><button class="gb-text-link" onclick="nav('students');setTimeout(()=>setStudentAdminTab('access'),0)">Manage schedules </button></div>${upcoming.length?upcoming.map(r=>`<div class="gb55-list-row"><div><strong>${esc(r.quizTitle||'Assessment')}</strong><small>Opens ${esc(formatDateTime(r.starts_at))}${r.ends_at?' · Closes '+esc(formatDateTime(r.ends_at)):''}</small></div><span class="gb55-pill scheduled">Scheduled</span></div>`).join(''):'<div class="gb55-empty">No future examination opening dates are configured. Set dates under Students & Access, under Assessment access.</div>'}</section><section class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">INBOX</span><h2>Recent student messages</h2></div><button class="gb-text-link" onclick="setOperationsTab(\'messages\')">Open inbox </button></div>${recent.length?recent.map(t=>`<button class="gb55-inbox-row" onclick="operationsOpenThread('${escAttr(t.id)}')"><span class="gb55-avatar">${esc((t.studentName||'S').slice(0,1).toUpperCase())}</span><span><strong>${esc(t.subject)}</strong><small>${esc(t.studentName)} · ${esc(t.status)} · ${t.messages?.length||0} messages</small></span><b></b></button>`).join(''):'<div class="gb55-empty">No student conversations yet.</div>'}</section></div><section class="gb55-panel gb55-report-preview"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">PERFORMANCE SNAPSHOT</span><h2>Assessment activity</h2></div><button class="gb-text-link" onclick="setOperationsTab('reports')">View reports </button></div><div class="gb55-inline-stats"><div><strong>${attempts.length}</strong><span>Submitted attempts</span></div><div><strong>${avg}%</strong><span>Average score</span></div><div><strong>${attempts.length?Math.round(passed*100/attempts.length):0}%</strong><span>Pass rate</span></div><div><strong>${(d.enrollments||[]).filter(e=>e.status==='active').length}</strong><span>Active course enrolments</span></div></div></section>`;
  }else if(state.operationsTab==='announcements'){
    const editing=(announcements||[]).find(a=>String(a.id)===String(state.operationsEditingAnnouncementId))||null;
    const targetOptions=editing?.audience_type==='students'?students.filter(s=>s.status==='active').map(x=>({id:x.id,label:`${x.full_name} · ${x.student_code}`})): (d.groups||[]).filter(g=>g.status==='active').map(x=>({id:x.id,label:x.name}));
    const groupOptions=(d.groups||[]).filter(g=>g.status==='active').map(g=>`<option value="${escAttr(g.id)}">${esc(g.name)}</option>`).join('');
    const studentOptions=students.filter(s=>s.status==='active').map(s=>`<option value="${escAttr(s.id)}">${esc(s.full_name)} · ${esc(s.student_code)}</option>`).join('');
    content=`<div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">PUBLISH UPDATES</span><h2>${editing?'Edit announcement':'Create an announcement'}</h2><p>Messages appear in the selected students’ dashboards. Draft announcements stay hidden until published.</p></div></div><div class="gb55-form-grid"><label>Announcement title<input id="gb55AnnTitle" maxlength="160" value="${escAttr(editing?.title||'')}" placeholder="e.g. UTME mock examination timetable"></label><label>Who should see it?<select id="gb55AnnAudience" onchange="gb55AnnouncementAudienceChanged()"><option value="all" ${!editing||editing.audience_type==='all'?'selected':''}>All active students</option><option value="groups" ${editing?.audience_type==='groups'?'selected':''}>Selected learning groups</option><option value="students" ${editing?.audience_type==='students'?'selected':''}>Selected students</option></select></label><label id="gb55AnnTargetWrap" class="gb55-full" ${editing&&editing.audience_type!=='all'?'':'hidden'}>Choose recipients<select id="gb55AnnTargets" multiple size="4">${(editing?.audience_type==='students'?students.filter(s=>s.status==='active').map(x=>({id:x.id,label:`${x.full_name} · ${x.student_code}`})): (d.groups||[]).filter(g=>g.status==='active').map(x=>({id:x.id,label:x.name}))).map(x=>`<option value="${escAttr(x.id)}" ${(editing?.audience_ids||[]).map(String).includes(String(x.id))?'selected':''}>${esc(x.label)}</option>`).join('')}</select><small>Use Ctrl (Windows) or Command (Mac) to select more than one.</small></label><label class="gb55-full">Announcement message<textarea id="gb55AnnBody" rows="4" maxlength="12000" placeholder="Write a clear message for students…">${esc(editing?.body||'')}</textarea></label><label>Publish status<select id="gb55AnnStatus"><option value="published" ${!editing||editing.status==='published'?'selected':''}>Publish now</option><option value="draft" ${editing?.status==='draft'?'selected':''}>Save as draft</option><option value="archived" ${editing?.status==='archived'?'selected':''}>Archive</option></select></label><label>Publish at (optional)<input id="gb55AnnPublishAt" type="datetime-local" value="${academyLocalDateTime(editing?.publish_at)}"></label><label>Expires at (optional)<input id="gb55AnnExpiresAt" type="datetime-local" value="${academyLocalDateTime(editing?.expires_at)}"></label></div><div class="gb55-form-actions"><button class="btn btn-primary" onclick="operationsSaveAnnouncement()">${editing?'Update announcement':'Publish announcement'}</button>${editing?'<button class="btn btn-ghost" onclick="operationsCancelAnnouncementEdit()">Cancel edit</button>':''}</div><div class="gb55-note">Scheduled announcements are shown only after their publish time and are hidden after their expiry time.</div></div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">ANNOUNCEMENT LIBRARY</span><h2>Published and saved announcements</h2></div><span class="gb55-count">${announcements.length} records</span></div>${announcements.length?announcements.map(a=>`<article class="gb55-announcement-row"><div><div class="gb55-row-tags"><span class="gb55-pill ${a.status==='published'?'active':a.status==='archived'?'closed':'draft'}">${esc(a.status)}</span><span class="gb55-pill">${a.audience_type==='all'?'All students':a.audience_type==='groups'?'Selected groups':'Selected students'}</span></div><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p><small>${a.publish_at?'Publish '+esc(formatDateTime(a.publish_at)):'Immediate publication'}${a.expires_at?' · Expires '+esc(formatDateTime(a.expires_at)):''}</small></div><div class="gb55-small-actions"><button class="mini" onclick="operationsEditAnnouncement('${escAttr(a.id)}')">Edit</button><button class="mini danger-mini" onclick="operationsDeleteAnnouncement('${escAttr(a.id)}')">Delete</button></div></article>`).join(''):'<div class="gb55-empty">You have not created any announcements yet.</div>'}</div>`;
    // Store student list for audience toggling after markup creation.
    state._gb55StudentOptions=studentOptions;
  }else if(state.operationsTab==='messages'){
    const selected=threads.find(t=>String(t.id)===String(state.operationsSelectedThreadId));
    const threadList=threads.map(t=>`<button class="gb55-thread-item ${selected&&String(selected.id)===String(t.id)?'selected':''}" onclick="operationsOpenThread('${escAttr(t.id)}')"><span class="gb55-avatar">${esc((t.studentName||'S').slice(0,1).toUpperCase())}</span><span><strong>${esc(t.subject)}</strong><small>${esc(t.studentName)} · ${esc(t.studentEmail||'')}</small></span><em class="gb55-pill ${t.status==='open'?'active':'closed'}">${esc(t.status)}</em></button>`).join('');
    const conversation=selected?`<div class="gb55-conversation-head"><div><h3>${esc(selected.subject)}</h3><small>${esc(selected.studentName)} · ${esc(selected.studentEmail||'')}</small></div><button class="mini" onclick="operationsSetThreadStatus('${escAttr(selected.id)}','${selected.status==='open'?'closed':'open'}')">${selected.status==='open'?'Close conversation':'Reopen conversation'}</button></div><div class="gb55-message-list">${(selected.messages||[]).map(m=>`<div class="gb55-message ${m.sender_type==='admin'?'from-admin':'from-student'}"><small>${m.sender_type==='admin'?'Gifted Brainz':'Student'} · ${esc(formatDateTime(m.created_at))}</small><p>${esc(m.body)}</p></div>`).join('')||'<div class="gb55-empty">No messages in this conversation.</div>'}</div>${selected.status==='open'?`<div class="gb55-reply-box"><textarea id="gb55AdminReply" rows="3" maxlength="8000" placeholder="Write a reply to the student…"></textarea><button class="btn btn-primary" onclick="operationsSendReply('${escAttr(selected.id)}')">Send reply</button></div>`:'<div class="gb55-note">This conversation is closed. Reopen it to send a reply.</div>'}`:'<div class="gb55-empty gb55-conversation-empty">Select a student message to read and reply.</div>';
    content=`<div class="gb55-inbox-layout"><aside class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">STUDENT SUPPORT</span><h2>Inbox</h2></div><span class="gb55-count">${threads.filter(t=>t.status==='open').length} open</span></div><div class="gb55-thread-list">${threadList||'<div class="gb55-empty">No messages received yet.</div>'}</div></aside><section class="gb55-panel gb55-conversation">${conversation}</section></div>`;
  }else if(state.operationsTab==='certificates'){
    content=`<div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">RECOGNISE ACHIEVEMENT</span><h2>Issue a certificate</h2><p>Certificates are issued by an administrator after checking that the learner has met the programme requirements.</p></div></div><div class="gb55-form-grid"><label>Student<select id="gb55CertStudent"><option value="">Select a student</option>${students.filter(s=>s.status==='active').map(s=>`<option value="${escAttr(s.id)}">${esc(s.full_name)} · ${esc(s.student_code)}</option>`).join('')}</select></label><label>Certificate title<input id="gb55CertTitle" maxlength="180" placeholder="e.g. Certificate of Completion"></label><label>Programme / course name<input id="gb55CertProgramme" maxlength="180" placeholder="e.g. UTME Premium Academic Programme"></label><label class="gb55-full">Description / achievement statement<textarea id="gb55CertDescription" rows="3" maxlength="2000" placeholder="This certifies successful completion of…"></textarea></label></div><div class="gb55-form-actions"><button class="btn btn-primary" onclick="operationsIssueCertificate()">Issue certificate</button></div></div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">CERTIFICATE REGISTER</span><h2>Issued certificates</h2></div><span class="gb55-count">${certificates.length} records</span></div>${certificates.length?`<div class="gb55-table-wrap"><table class="gb55-table"><thead><tr><th>Recipient</th><th>Certificate</th><th>Code</th><th>Issued</th><th>Status</th><th>Action</th></tr></thead><tbody>${certificates.map(c=>`<tr><td><strong>${esc(c.studentName)}</strong><small>${esc(c.studentCode||'')}</small></td><td>${esc(c.title)}<small>${esc(c.programme_name||'')}</small></td><td><code>${esc(c.certificate_code)}</code></td><td>${esc(formatDateTime(c.issued_at))}</td><td><span class="gb55-pill ${c.status==='valid'?'active':'closed'}">${esc(c.status)}</span></td><td>${c.status==='valid'?`<button class="mini danger-mini" onclick="operationsRevokeCertificate('${escAttr(c.id)}')">Revoke</button>`:'—'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="gb55-empty">No certificates have been issued yet.</div>'}</div>`;
  }else if(state.operationsTab==='plans'){
    const plans=d.plans||[],entitlements=d.planEntitlements||[],editing=plans.find(p=>String(p.id)===String(state.operationsEditingPlanId))||null;
    const selectedAssessment=new Set(entitlements.filter(x=>String(x.plan_id)===String(editing?.id)&&x.resource_type==='assessment').map(x=>String(x.resource_id)));
    const selectedCourse=new Set(entitlements.filter(x=>String(x.plan_id)===String(editing?.id)&&x.resource_type==='course').map(x=>String(x.resource_id)));
    const planLinks=plan=>entitlements.filter(x=>String(x.plan_id)===String(plan.id));
    content=`<div class="gb56-config-status"><div><strong>Offline access management</strong><span>Payments are entered and verified manually by the Gifted Brainz administrator. No online checkout is available.</span></div><div><strong>Email notices</strong><span>${d.paymentConfig?.emailEnabled?'Resend configured':'Optional — add RESEND_API_KEY and RESEND_FROM_EMAIL'}</span></div></div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">PLAN BUILDER</span><h2>${editing?'Edit paid access plan':'Create a paid access plan'}</h2><p>Choose the published CBT assessments and Academy courses that an administrator-verified offline payment will unlock. Every assessment included here requires an active subscription.</p></div></div><div class="gb55-form-grid"><label>Plan name<input id="gb56PlanName" maxlength="120" value="${escAttr(editing?.name||'')}" placeholder="e.g. UTME Complete Access"></label><label>Price (₦)<input id="gb56PlanAmount" type="number" min="1" max="100000000" step="0.01" value="${editing?(Number(editing.amount_kobo||0)/100):''}" placeholder="e.g. 5000"></label><label>Duration (days)<input id="gb56PlanDuration" type="number" min="0" max="3650" value="${editing?.duration_days??30}"><small>Enter 0 for no expiry.</small></label><label>Publication status<select id="gb56PlanStatus"><option value="draft" ${!editing||editing.status==='draft'?'selected':''}>Draft</option><option value="published" ${editing?.status==='published'?'selected':''}>Published — available to students</option><option value="archived" ${editing?.status==='archived'?'selected':''}>Archived</option></select></label><label class="gb55-full">Description<textarea id="gb56PlanDescription" rows="3" maxlength="1200" placeholder="Explain what the plan includes…">${esc(editing?.description||'')}</textarea></label><label class="gb55-full">Included assessments <select id="gb56PlanAssessments" multiple size="6">${(d.quizzes||[]).filter(q=>q.status==='published').map(q=>`<option value="${escAttr(q.id)}" ${selectedAssessment.has(String(q.id))?'selected':''}>${esc(q.title)}</option>`).join('')||'<option disabled>No published assessments yet</option>'}</select><small>Hold Ctrl (Windows) or Command (Mac) to select multiple assessments.</small></label><label class="gb55-full">Included Academy courses <select id="gb56PlanCourses" multiple size="6">${(d.courses||[]).filter(c=>c.status==='published').map(c=>`<option value="${escAttr(c.id)}" ${selectedCourse.has(String(c.id))?'selected':''}>${esc(c.title)}</option>`).join('')||'<option disabled>No published courses yet</option>'}</select><small>Students receive access only to the resources selected above.</small></label></div><div class="gb55-form-actions"><button class="btn btn-primary" onclick="operationsSavePlan()">${editing?'Update plan':'Create plan'}</button>${editing?'<button class="btn btn-ghost" onclick="operationsCancelPlanEdit()">Cancel edit</button>':''}</div><div class="gb55-note">A published plan is visible to signed-in students. Every linked assessment requires an active subscription. Access is granted only after the administrator verifies an offline payment or records complimentary access. Archiving stops new enrolments but does not automatically cancel existing subscriptions. Existing subscribers keep their original price, duration and resource set; create a new plan for changed terms.</div></div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">PLAN CATALOGUE</span><h2>Plans and entitlements</h2></div><span class="gb55-count">${plans.length} plans</span></div>${plans.length?`<div class="gb55-table-wrap"><table class="gb55-table"><thead><tr><th>Plan</th><th>Price</th><th>Duration</th><th>Included resources</th><th>Status</th><th>Actions</th></tr></thead><tbody>${plans.map(plan=>`<tr><td><strong>${esc(plan.name)}</strong><small>${esc(plan.plan_code)}</small></td><td>₦${((Number(plan.amount_kobo)||0)/100).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>${Number(plan.duration_days)>0?`${Number(plan.duration_days)} days`:'No expiry'}</td><td>${planLinks(plan).filter(x=>x.resource_type==='assessment').length} CBT · ${planLinks(plan).filter(x=>x.resource_type==='course').length} courses</td><td><span class="gb55-pill ${plan.status==='published'?'active':plan.status==='archived'?'closed':'scheduled'}">${esc(plan.status)}</span></td><td><div class="gb55-small-actions"><button class="mini" onclick="operationsEditPlan('${escAttr(plan.id)}')">Edit</button>${plan.status!=='archived'?`<button class="mini danger-mini" onclick="operationsArchivePlan('${escAttr(plan.id)}')">Archive</button>`:''}</div></td></tr>`).join('')}</tbody></table></div>`:'<div class="gb55-empty">No plans have been created yet.</div>'}</div>`;
  }else if(state.operationsTab==='payments'){
    content=`<div class="gb55-manual-payment-banner"><strong>Manual payment register</strong><span>Record bank transfers, cash, POS, scholarships or complimentary access here. All payment records are entered and verified by the Gifted Brainz administrator.</span></div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">RECORD PAYMENT / PLAN</span><h2>Add a student payment record</h2><p>Enter offline payments for review. A linked plan remains pending until the payment is verified, except complimentary access.</p></div></div><div class="gb55-form-grid"><label>Student<select id="gb55PayStudent"><option value="">Select a student</option>${students.filter(s=>s.status==='active').map(s=>`<option value="${escAttr(s.id)}">${esc(s.full_name)} · ${esc(s.student_code)}</option>`).join('')}</select></label><label>Programme / subscription plan<input id="gb55PayPlan" maxlength="140" placeholder="e.g. Premium Academic Plan (optional)"></label><label>Link a configured access plan (optional)<select id="gb56OfflinePlan" onchange="gb56OfflinePlanChanged()"><option value="">No entitlement plan</option>${(d.plans||[]).filter(x=>x.status==='published').map(x=>`<option value="${escAttr(x.id)}">${esc(x.name)} · ₦${(Number(x.amount_kobo||0)/100).toLocaleString('en-NG')}</option>`).join('')}</select><small>Choose this to grant the resources configured under Plans & access after payment verification.</small></label><label>Amount (₦)<input id="gb55PayAmount" type="number" min="0" max="1000000000" step="0.01" value="0"></label><label>Payment method<select id="gb55PayMethod" onchange="gb55PaymentMethodChanged()"><option value="bank_transfer">Bank transfer</option><option value="cash">Cash</option><option value="pos">POS</option><option value="scholarship">Scholarship</option><option value="complimentary">Complimentary / free access</option><option value="other">Other / offline</option></select></label><label>Plan duration (days)<input id="gb55PayDuration" type="number" min="0" max="3650" value="30"><small>Leave as 0 for no expiry date.</small></label><label>Payment reference<input id="gb55PayReference" maxlength="160" placeholder="Transfer reference / receipt number"></label><label class="gb55-full">Notes<textarea id="gb55PayNotes" rows="3" maxlength="3000" placeholder="Add verification details or administrative notes…"></textarea></label></div><div class="gb55-form-actions"><button class="btn btn-primary" onclick="operationsCreatePayment()">Save payment record</button></div></div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">PAYMENT REGISTER</span><h2>Payments and verification</h2></div><span class="gb55-count">${payments.length} records</span></div>${payments.length?`<div class="gb55-table-wrap"><table class="gb55-table"><thead><tr><th>Student</th><th>Amount</th><th>Method / reference</th><th>Linked plan</th><th>Status</th><th>Review</th></tr></thead><tbody>${payments.map(p=>{const sub=subscriptions.find(s=>String(s.id)===String(p.subscription_id));return `<tr><td><strong>${esc(p.studentName)}</strong><small>${esc(p.studentCode||'')}</small></td><td>₦${((Number(p.amount_kobo)||0)/100).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>${esc(p.payment_method)}<small>${esc(p.reference||'No reference')}</small></td><td>${esc(sub?.plan_name||'—')}</td><td><span class="gb55-pill ${p.status==='verified'?'active':p.status==='pending'?'scheduled':'closed'}">${esc(p.status)}</span></td><td>${p.status==='pending'?`<div class="gb55-small-actions"><button class="mini" onclick="operationsReviewPayment('${escAttr(p.id)}','verified')">Verify</button><button class="mini danger-mini" onclick="operationsReviewPayment('${escAttr(p.id)}','rejected')">Reject</button></div>`:p.status==='verified'?`<button class="mini danger-mini" onclick="operationsReviewPayment('${escAttr(p.id)}','refunded')">Record refund</button>`:'—'}</td></tr>`;}).join('')}</tbody></table></div>`:'<div class="gb55-empty">No payments have been recorded.</div>'}</div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">SUBSCRIPTION ACCESS</span><h2>Student plans</h2></div></div>${subscriptions.length?`<div class="gb55-table-wrap"><table class="gb55-table"><thead><tr><th>Student</th><th>Plan</th><th>Amount</th><th>Period</th><th>Status</th><th>Action</th></tr></thead><tbody>${subscriptions.map(s=>`<tr><td>${esc(s.studentName)}</td><td>${esc(s.plan_name)}</td><td>₦${((Number(s.amount_kobo)||0)/100).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>${s.starts_at?esc(formatDateTime(s.starts_at)):'—'}<small>${s.ends_at?'to '+esc(formatDateTime(s.ends_at)):'No expiry'}</small></td><td><span class="gb55-pill ${s.status==='active'?'active':s.status==='pending'?'scheduled':'closed'}">${esc(s.status)}</span></td><td>${s.status==='active'?`<button class="mini danger-mini" onclick="operationsSetSubscriptionStatus('${escAttr(s.id)}','cancelled')">Cancel</button>`:s.status==='pending'?'Awaiting payment':`<button class="mini" onclick="operationsSetSubscriptionStatus('${escAttr(s.id)}','active')">Activate</button>`}</td></tr>`).join('')}</tbody></table></div>`:'<div class="gb55-empty">No subscription plans have been recorded.</div>'}</div>`;
  }else{
    const q=attempts,avgScore=q.length?q.reduce((s,a)=>s+(Number(a.percent)||0),0)/q.length:0,passedCount=q.filter(a=>Number(a.percent)>=Number(a.pass_mark||50)).length;
    const nextRules=rules.slice().sort((a,b)=>Date.parse(a.starts_at||a.ends_at||0)-Date.parse(b.starts_at||b.ends_at||0));
    content=`<div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">PERFORMANCE REPORT</span><h2>Assessment outcomes</h2><p>Based on submitted attempts linked to student accounts where available.</p></div><button class="btn btn-ghost" onclick="operationsExportReport()"> Export CSV</button></div><div class="gb55-inline-stats"><div><strong>${q.length}</strong><span>Submitted attempts</span></div><div><strong>${Math.round(avgScore)}%</strong><span>Average score</span></div><div><strong>${q.length?Math.round(passedCount*100/q.length):0}%</strong><span>Pass rate</span></div><div><strong>${new Set(q.map(a=>a.student_id).filter(Boolean)).size}</strong><span>Identified student accounts</span></div></div></div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">CANDIDATE PERFORMANCE</span><h2>Recent assessment results</h2></div><span class="gb55-count">Showing latest ${Math.min(150,q.length)} of ${q.length}</span></div>${q.length?`<div class="gb55-table-wrap"><table class="gb55-table"><thead><tr><th>Candidate</th><th>Assessment</th><th>Score</th><th>Result</th><th>Submitted</th></tr></thead><tbody>${q.slice(0,150).map(a=>`<tr><td>${esc(a.studentName)}</td><td>${esc(a.quizTitle)}</td><td>${Number(a.score)||0} / ${Number(a.total)||0}</td><td><strong>${Math.round(Number(a.percent)||0)}%</strong><small>${Number(a.percent)>=Number(a.pass_mark||50)?'Passed':'Needs improvement'}</small></td><td>${esc(formatDateTime(a.submitted_at))}</td></tr>`).join('')}</tbody></table></div>`:'<div class="gb55-empty">No submitted attempts are available for this report.</div>'}</div><div class="gb55-panel"><div class="gb55-panel-head"><div><span class="gb-portal-kicker">EXAMINATION CALENDAR</span><h2>Configured access windows</h2><p>Schedule dates are managed securely in Students & Access, under Assessment access.</p></div><button class="btn btn-ghost" onclick="nav('students');setTimeout(()=>setStudentAdminTab('access'),0)">Manage access windows </button></div>${nextRules.length?`<div class="gb55-table-wrap"><table class="gb55-table"><thead><tr><th>Assessment</th><th>Opens</th><th>Closes</th><th>Access</th><th>Attempts</th></tr></thead><tbody>${nextRules.map(r=>`<tr><td>${esc(r.quizTitle)}</td><td>${r.starts_at?esc(formatDateTime(r.starts_at)):'Immediately'}</td><td>${r.ends_at?esc(formatDateTime(r.ends_at)):'No closing time'}</td><td>${esc(r.access_mode)}</td><td>${r.max_attempts||'—'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="gb55-empty">No custom examination access windows have been set.</div>'}</div>`;
  }
  return shell(`<div class="section-head gb55-page-head"><div><div class="eyebrow">GIFTED BRAINZ OPERATIONS</div><h1 class="page-title">Engagement & Operations</h1><div class="page-sub">Communicate with learners, recognise achievement, manage manual payment records and monitor academic activity.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="loadOperationsData()">🔄 Refresh</button></div></div>${state.operationsError?`<div class="system-warning"><strong>${esc(state.operationsError)}</strong><button class="mini" onclick="loadOperationsData()">Retry</button></div>`:''}<div class="gb55-tabs">${tabs.map(([id,icon,label])=>`<button class="${state.operationsTab===id?'active':''}" onclick="setOperationsTab('${id}')"><span class="gb63-admin-tab-icon">${window.gb62Icon?window.gb62Icon(icon,16):''}</span>${label}</button>`).join('')}</div>${content}`);
}
async function operationsSavePlan(){
  const assessmentIds=[...($('#gb56PlanAssessments')?.selectedOptions||[])].map(x=>x.value),courseIds=[...($('#gb56PlanCourses')?.selectedOptions||[])].map(x=>x.value);
  try{await api('admin-engagement-plan-save',{method:'POST',body:{id:state.operationsEditingPlanId||'',name:$('#gb56PlanName')?.value||'',description:$('#gb56PlanDescription')?.value||'',amountNgn:$('#gb56PlanAmount')?.value||0,durationDays:$('#gb56PlanDuration')?.value||0,status:$('#gb56PlanStatus')?.value||'draft',assessmentIds,courseIds}});state.operationsEditingPlanId='';await loadOperationsData(true);state.operationsTab='plans';render();toast('Plan and access entitlements saved.');}
  catch(error){toast(error.message||'Plan could not be saved.');}
}
function operationsEditPlan(id){state.operationsEditingPlanId=id;state.operationsTab='plans';render();}
function operationsCancelPlanEdit(){state.operationsEditingPlanId='';render();}
async function operationsArchivePlan(id){if(!await appConfirm('Archive this plan?','Students will no longer be able to enrol in this plan. Existing subscriptions are not automatically cancelled.','Archive plan'))return;try{await api('admin-engagement-plan-archive',{method:'POST',body:{id}});state.operationsEditingPlanId='';await loadOperationsData(true);state.operationsTab='plans';render();toast('Plan archived.');}catch(error){toast(error.message||'Plan could not be archived.');}}
function gb55AnnouncementAudienceChanged(){
  const type=$('#gb55AnnAudience')?.value||'all',wrap=$('#gb55AnnTargetWrap'),select=$('#gb55AnnTargets');
  if(!wrap||!select)return;
  wrap.hidden=type==='all';
  const d=operationsData();
  select.innerHTML=type==='groups'?(d.groups||[]).filter(g=>g.status==='active').map(g=>`<option value="${escAttr(g.id)}">${esc(g.name)}</option>`).join(''):(d.students||[]).filter(s=>s.status==='active').map(s=>`<option value="${escAttr(s.id)}">${esc(s.full_name)} · ${esc(s.student_code)}</option>`).join('');
}
function gb55PaymentMethodChanged(){const method=$('#gb55PayMethod')?.value;if(method==='complimentary'&&$('#gb55PayAmount'))$('#gb55PayAmount').value='0';}
function gb56OfflinePlanChanged(){const planId=$('#gb56OfflinePlan')?.value;if(!planId)return;const plan=(operationsData().plans||[]).find(x=>String(x.id)===String(planId));if(!plan)return;if($('#gb55PayPlan'))$('#gb55PayPlan').value=plan.name;if($('#gb55PayAmount'))$('#gb55PayAmount').value=(Number(plan.amount_kobo||0)/100).toFixed(2);if($('#gb55PayDuration'))$('#gb55PayDuration').value=Number(plan.duration_days)||0;}
function gb55NigeriaDateTimeIso(value){if(!value)return '';const raw=String(value).trim();const date=new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(raw)?raw:`${raw.length===16?raw+':00':raw}+01:00`);return Number.isNaN(date.getTime())?'':date.toISOString();}
function operationsLocalDate(value){if(!value)return '';try{const d=new Date(value);return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d).replace(',','');}catch{return '';}}
async function operationsSaveAnnouncement(){
  const audienceType=$('#gb55AnnAudience')?.value||'all',targets=$('#gb55AnnTargets');
  try{await api('admin-engagement-announcement-save',{method:'POST',body:{id:state.operationsEditingAnnouncementId||'',title:$('#gb55AnnTitle')?.value||'',body:$('#gb55AnnBody')?.value||'',audienceType,audienceIds:audienceType==='all'?[]:[...(targets?.selectedOptions||[])].map(o=>o.value),status:$('#gb55AnnStatus')?.value||'draft',publishAt:gb55NigeriaDateTimeIso($('#gb55AnnPublishAt')?.value||''),expiresAt:gb55NigeriaDateTimeIso($('#gb55AnnExpiresAt')?.value||'')}});state.operationsEditingAnnouncementId='';await loadOperationsData(true);state.operationsTab='announcements';render();toast('Announcement saved.');}catch(e){toast(e.message||'Announcement could not be saved.');}
}
function operationsEditAnnouncement(id){state.operationsEditingAnnouncementId=id;state.operationsTab='announcements';render();}
function operationsCancelAnnouncementEdit(){state.operationsEditingAnnouncementId='';render();}
async function operationsDeleteAnnouncement(id){if(!await appConfirm('Delete this announcement?','The announcement will be permanently removed from student dashboards.','Delete announcement'))return;try{await api('admin-engagement-announcement-delete',{method:'POST',body:{id}});if(String(state.operationsEditingAnnouncementId)===String(id))state.operationsEditingAnnouncementId='';await loadOperationsData(true);state.operationsTab='announcements';render();toast('Announcement deleted.');}catch(e){toast(e.message);}}
async function operationsIssueCertificate(){try{await api('admin-engagement-certificate-issue',{method:'POST',body:{studentId:$('#gb55CertStudent')?.value||'',title:$('#gb55CertTitle')?.value||'',programmeName:$('#gb55CertProgramme')?.value||'',description:$('#gb55CertDescription')?.value||''}});await loadOperationsData(true);state.operationsTab='certificates';render();toast('Certificate issued successfully.');}catch(e){toast(e.message||'Certificate could not be issued.');}}
async function operationsRevokeCertificate(id){if(!await appConfirm('Revoke this certificate?','Its verification code will no longer return a valid certificate.','Revoke certificate'))return;try{await api('admin-engagement-certificate-revoke',{method:'POST',body:{id}});await loadOperationsData(true);state.operationsTab='certificates';render();toast('Certificate revoked.');}catch(e){toast(e.message);}}
async function operationsCreatePayment(){try{const method=$('#gb55PayMethod')?.value||'bank_transfer';await api('admin-engagement-payment-create',{method:'POST',body:{studentId:$('#gb55PayStudent')?.value||'',planName:$('#gb55PayPlan')?.value||'',planId:$('#gb56OfflinePlan')?.value||'',amountNgn:$('#gb55PayAmount')?.value||0,paymentMethod:method,durationDays:$('#gb55PayDuration')?.value||0,reference:$('#gb55PayReference')?.value||'',notes:$('#gb55PayNotes')?.value||''}});await loadOperationsData(true);state.operationsTab='payments';render();toast(method==='complimentary'?'Complimentary access recorded.':'Payment saved as pending verification.');}catch(e){toast(e.message||'Payment could not be saved.');}}
async function operationsReviewPayment(id,status){const label=status==='verified'?'verify':status==='refunded'?'record refund':'reject';const detail=status==='verified'?'Verification activates any linked pending subscription.':status==='refunded'?'This records a refund in the Gifted Brainz offline payment register and cancels linked access. It does not send money or initiate a bank refund.':'The payment will be marked rejected and any linked subscription cancelled.';if(!await appConfirm(`${label[0].toUpperCase()+label.slice(1)} payment?`,detail,label[0].toUpperCase()+label.slice(1)))return;try{await api('admin-engagement-payment-review',{method:'POST',body:{id,status}});await loadOperationsData(true);state.operationsTab='payments';render();toast(status==='refunded'?'Refund record updated.':`Payment ${status}.`);}catch(e){toast(e.message);}}
async function operationsSetSubscriptionStatus(id,status){if(!await appConfirm('Update subscription?','This changes the student’s current plan access status.','Update status'))return;try{await api('admin-engagement-subscription-status',{method:'POST',body:{id,status}});await loadOperationsData(true);state.operationsTab='payments';render();toast(`Subscription ${status}.`);}catch(e){toast(e.message);}}
function operationsOpenThread(id){state.operationsSelectedThreadId=id;state.operationsTab='messages';render();}
async function operationsSendReply(id){const message=$('#gb55AdminReply')?.value||'';if(!message.trim())return toast('Enter a reply first.');try{await api('admin-engagement-thread-reply',{method:'POST',body:{threadId:id,message}});await loadOperationsData(true);state.operationsTab='messages';state.operationsSelectedThreadId=id;render();toast('Reply sent to the student.');}catch(e){toast(e.message||'Reply could not be sent.');}}
async function operationsSetThreadStatus(id,status){try{await api('admin-engagement-thread-status',{method:'POST',body:{threadId:id,status}});await loadOperationsData(true);state.operationsTab='messages';state.operationsSelectedThreadId=id;render();toast(`Conversation ${status}.`);}catch(e){toast(e.message);}}
function operationsExportReport(){const rows=operationsData().attempts||[];if(!rows.length)return toast('There are no results to export.');const cols=['studentName','quizTitle','score','total','percent','submitted_at'];const csv=[cols.join(','),...rows.map(r=>cols.map(k=>`"${String(r[k]??'').replaceAll('"','""')}"`).join(','))].join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`gifted-brainz-assessment-report-${new Date().toISOString().slice(0,10)}.csv`;a.click();URL.revokeObjectURL(url);}
// ------------------------- v57 Intelligence Centre and academic reporting -------------------------
function gbReportDate(daysAgo=0){const d=new Date();d.setDate(d.getDate()-daysAgo);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
let intelligenceLoadSequence=0;
async function loadIntelligenceData(force=true){
  if(!state.intelligenceFrom)state.intelligenceFrom=gbReportDate(364);
  if(!state.intelligenceTo)state.intelligenceTo=gbReportDate(0);
  // A newer filter/refresh request supersedes any request still in flight.
  // Older responses must not replace newer report data or clear its loading state.
  const requestId=++intelligenceLoadSequence;
  const requestedFrom=state.intelligenceFrom,requestedTo=state.intelligenceTo;
  state.intelligenceLoading=true;state.intelligenceError='';render();
  try{
    const data=await api('admin-intelligence',{query:{from:requestedFrom,to:requestedTo,tzOffset:new Date().getTimezoneOffset()},feedback:'none'});
    if(requestId!==intelligenceLoadSequence)return;
    state.intelligenceData=data;state.intelligenceLoaded=true;state.intelligenceTopicData=null;state.intelligenceTopicError='';
  }catch(error){if(requestId===intelligenceLoadSequence)state.intelligenceError=error.message||'Reporting information could not be loaded.';}
  finally{if(requestId===intelligenceLoadSequence){state.intelligenceLoading=false;render();}}
}
function intelligenceData(){return state.intelligenceData||{};}
function intelligenceStudent(id){return (intelligenceData().students||[]).find(x=>String(x.id)===String(id));}
function intelligenceStudentGroupNames(id){const d=intelligenceData();const groupIds=(d.memberships||[]).filter(m=>String(m.student_id)===String(id)).map(m=>String(m.group_id));return (d.groups||[]).filter(g=>groupIds.includes(String(g.id))).map(g=>g.name);}
function intelligenceStudentInGroup(id){return !state.intelligenceGroupId||(intelligenceData().memberships||[]).some(m=>String(m.student_id)===String(id)&&String(m.group_id)===String(state.intelligenceGroupId));}
function intelligenceRangeMatch(value){if(!value)return true;const t=Date.parse(value);if(!Number.isFinite(t))return true;const from=Date.parse(`${state.intelligenceFrom||gbReportDate(364)}T00:00:00`),to=Date.parse(`${state.intelligenceTo||gbReportDate(0)}T23:59:59.999`);return t>=from&&t<=to;}
function intelligenceFilteredAttempts(){return (intelligenceData().attempts||[]).filter(a=>intelligenceRangeMatch(a.submitted_at)&&(!state.intelligenceQuizId||String(a.quiz_id)===String(state.intelligenceQuizId))&&(!state.intelligenceGroupId||intelligenceStudentInGroup(a.student_id)));}
function intelligenceFilteredPayments(){return (intelligenceData().payments||[]).filter(x=>intelligenceRangeMatch(x.paid_at||x.created_at)&&(!state.intelligenceGroupId||intelligenceStudentInGroup(x.student_id)));}
function intelligenceFilteredEnrollments(){return (intelligenceData().enrollments||[]).filter(x=>intelligenceRangeMatch(x.enrolled_at)&&(!state.intelligenceGroupId||intelligenceStudentInGroup(x.student_id)));}
function intelligenceFilteredStudents(){return (intelligenceData().students||[]).filter(s=>(!state.intelligenceGroupId||intelligenceStudentInGroup(s.id)));}
function intelligencePercent(value){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(100,n)):0;}
function intelligenceMoney(kobo){return `₦${(Number(kobo||0)/100).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2})}`;}
function intelligencePass(a){return Number(a.percent||0)>=Number(a.pass_mark||0);}
function intelligenceAggregateAttempts(rows){const count=rows.length,avg=count?rows.reduce((s,x)=>s+Number(x.percent||0),0)/count:0,passed=rows.filter(intelligencePass).length;return {count,avg,passed,passRate:count?passed*100/count:0};}
function intelligenceCourseStats(courseId){
  const d=intelligenceData(),mods=(d.modules||[]).filter(m=>String(m.course_id)===String(courseId)&&m.status==='published'),modIds=new Set(mods.map(m=>String(m.id))),lessons=(d.lessons||[]).filter(l=>modIds.has(String(l.module_id))&&l.status==='published'),lessonIds=new Set(lessons.map(l=>String(l.id))),enrolments=(d.enrollments||[]).filter(e=>String(e.course_id)===String(courseId)&&e.status!=='revoked'&&intelligenceRangeMatch(e.enrolled_at)&&(!state.intelligenceGroupId||intelligenceStudentInGroup(e.student_id)));
  const enrolled=enrolments.length,completed=enrolments.filter(e=>e.status==='completed').length,progressRecords=d.progress||[],eligibleStudents=new Set(enrolments.map(e=>String(e.student_id)));
  const completedLessonCount=progressRecords.filter(p=>lessonIds.has(String(p.lesson_id))&&eligibleStudents.has(String(p.student_id))&&p.status==='completed').length;
  const possible=Math.max(1,enrolled*lessons.length),lessonCompletion=lessons.length&&enrolled?Math.min(100,Math.round(completedLessonCount/possible*100)):0;
  return {modules:mods.length,lessons:lessons.length,enrolled,completed,completionRate:enrolled?Math.round(completed/enrolled*100):0,lessonCompletion};
}
function intelligenceStudentStats(studentId){
  const d=intelligenceData(),attempts=(d.attempts||[]).filter(a=>String(a.student_id)===String(studentId)&&intelligenceRangeMatch(a.submitted_at)&&(!state.intelligenceQuizId||String(a.quiz_id)===String(state.intelligenceQuizId))),agg=intelligenceAggregateAttempts(attempts),enrolments=(d.enrollments||[]).filter(e=>String(e.student_id)===String(studentId)),payments=(d.payments||[]).filter(p=>String(p.student_id)===String(studentId)),submissions=(d.submissions||[]).filter(x=>String(x.student_id)===String(studentId)),certificates=(d.certificates||[]).filter(x=>String(x.student_id)===String(studentId)&&x.status==='valid');
  const graded=submissions.filter(x=>x.status==='graded'&&x.score!==null&&x.score!==undefined);
  return {...agg,enrolments,completedCourses:enrolments.filter(e=>e.status==='completed').length,payments,verifiedPayments:payments.filter(p=>p.status==='verified'),submissions,graded,certificates};
}
function intelligenceKpi(label,value,detail,icon='✨'){return `<article class="gb57-kpi"><span class="gb57-kpi-icon">${icon}</span><div><small>${esc(label)}</small><strong>${value}</strong><em>${esc(detail)}</em></div></article>`;}
function intelligenceBar(label,value,max,meta=''){
  const pct=max>0?Math.max(2,Math.min(100,Number(value)/max*100)):0;
  return `<div class="gb57-bar-row"><div class="gb57-bar-label"><span>${esc(label)}</span><strong>${esc(meta||String(value))}</strong></div><div class="gb57-bar-track"><i style="width:${pct.toFixed(1)}%"></i></div></div>`;
}
function intelligenceTabs(){
  const tabs=[['overview','monitor','Overview'],['learners','users','Learners'],['assessments','clipboard','Assessments'],['academy','graduation','Academy'],['finance','naira','Finance'],['transcripts','file','Transcripts']];
  return `<div class="gb57-tabs">${tabs.map(([id,icon,name])=>`<button class="${state.intelligenceTab===id?'active':''}" onclick="setIntelligenceTab('${id}')"><span class="gb63-admin-tab-icon">${window.gb62Icon?window.gb62Icon(icon,16):''}</span>${name}</button>`).join('')}</div>`;
}
function setIntelligenceTab(tab){state.intelligenceTab=tab;render();if(tab==='assessments'&&state.intelligenceQuizId&&!state.intelligenceTopicData)loadIntelligenceTopics();}
function intelligencePage(){
  const d=intelligenceData(),attempts=intelligenceFilteredAttempts(),payments=intelligenceFilteredPayments(),enrolments=intelligenceFilteredEnrollments(),students=intelligenceFilteredStudents(),groups=d.groups||[],quizzes=d.quizzes||[];
  const totals=intelligenceAggregateAttempts(attempts),revenue=payments.filter(p=>p.status==='verified').reduce((sum,p)=>sum+Number(p.amount_kobo||0),0),activeSubs=(d.subscriptions||[]).filter(s=>s.status==='active'&&(!s.starts_at||Date.parse(s.starts_at)<=Date.now())&&(!s.ends_at||Date.parse(s.ends_at)>Date.now())&&(!state.intelligenceGroupId||intelligenceStudentInGroup(s.student_id))).length;
  const activeLearners=students.filter(s=>s.status==='active').length,academyComplete=enrolments.filter(e=>e.status==='completed').length;
  const tabContent=state.intelligenceTab==='learners'?intelligenceLearnersView(students,attempts):state.intelligenceTab==='assessments'?intelligenceAssessmentsView(attempts):state.intelligenceTab==='academy'?intelligenceAcademyView(enrolments):state.intelligenceTab==='finance'?intelligenceFinanceView(payments):state.intelligenceTab==='transcripts'?intelligenceTranscriptsView(students):intelligenceOverviewView({students,attempts,payments,enrolments,totals,revenue,activeSubs,activeLearners,academyComplete});
  return shell(`<div class="section-head gb57-head"><div><div class="eyebrow">GIFTED BRAINZ • DATA & PERFORMANCE</div><h1 class="page-title">Intelligence Centre</h1><div class="page-sub">Turn examination, learning and payment activity into clear reports and actionable insights.</div></div><div class="toolbar"><button class="btn btn-ghost" onclick="loadIntelligenceData(true)">🔄 Refresh data</button><button class="btn btn-primary" onclick="intelligenceExportCurrent()"> Export report</button></div></div>${state.intelligenceError?`<div class="system-warning"><strong>${esc(state.intelligenceError)}</strong><button class="mini" onclick="loadIntelligenceData(true)">Retry</button></div>`:''}<section class="gb57-filter-panel"><div class="gb57-filter-title"><div><strong>Report filters</strong><small>Apply a date range and optional cohort or examination filter.</small></div><span class="gb57-live-chip">${state.intelligenceLoading?'Updating…':d.generatedAt?'Updated '+esc(formatDateTime(d.generatedAt)):'Awaiting data'}</span></div><div class="gb57-filter-grid"><label><span>From date</span><input type="date" id="gb57From" value="${escAttr(state.intelligenceFrom||gbReportDate(364))}"></label><label><span>To date</span><input type="date" id="gb57To" value="${escAttr(state.intelligenceTo||gbReportDate(0))}"></label><label><span>Learning group</span><select id="gb57Group"><option value="">All learners</option>${groups.map(g=>`<option value="${escAttr(g.id)}" ${state.intelligenceGroupId===String(g.id)?'selected':''}>${esc(g.name)}</option>`).join('')}</select></label><label><span>Assessment</span><select id="gb57Quiz"><option value="">All assessments</option>${quizzes.map(q=>`<option value="${escAttr(q.id)}" ${state.intelligenceQuizId===String(q.id)?'selected':''}>${esc(q.title)}</option>`).join('')}</select></label><div class="gb57-filter-actions"><button class="btn btn-primary" onclick="applyIntelligenceFilters()">Apply filters</button><button class="btn btn-ghost" onclick="resetIntelligenceFilters()">Reset</button></div></div><div class="gb57-filter-note">Assessment results cover submitted attempts linked to student accounts where available. Guest attempts may appear in assessment reports but cannot be included in individual learner transcripts.</div></section>${intelligenceTabs()}${state.intelligenceLoading&&!state.intelligenceLoaded?`<div class="gb-page-loading" role="status"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>`:tabContent}`);
}
function applyIntelligenceFilters(){
  const from=$('#gb57From')?.value||'',to=$('#gb57To')?.value||'';
  if(!from||!to||from>to)return toast('Choose a valid reporting date range.');
  const diff=(Date.parse(`${to}T00:00:00Z`)-Date.parse(`${from}T00:00:00Z`))/86400000;
  if(diff>730)return toast('Choose a date range of 730 days or less.');
  state.intelligenceFrom=from;state.intelligenceTo=to;state.intelligenceGroupId=$('#gb57Group')?.value||'';state.intelligenceQuizId=$('#gb57Quiz')?.value||'';state.intelligenceTopicData=null;loadIntelligenceData(true);
}
function resetIntelligenceFilters(){state.intelligenceFrom=gbReportDate(364);state.intelligenceTo=gbReportDate(0);state.intelligenceGroupId='';state.intelligenceQuizId='';state.intelligenceTopicData=null;loadIntelligenceData(true);}
function intelligenceOverviewView(x){
  const byQuiz=new Map();for(const a of x.attempts){const key=String(a.quiz_id);if(!byQuiz.has(key))byQuiz.set(key,{title:a.quizTitle,count:0,total:0,pass:0});const row=byQuiz.get(key);row.count++;row.total+=Number(a.percent||0);if(intelligencePass(a))row.pass++;}
  const quizRows=[...byQuiz.values()].sort((a,b)=>b.count-a.count).slice(0,7),maxQuiz=Math.max(1,...quizRows.map(q=>q.count));
  const months=new Map();for(const p of x.payments.filter(p=>p.status==='verified')){const t=Date.parse(p.paid_at||p.created_at);if(!Number.isFinite(t))continue;const d=new Date(t),key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;months.set(key,(months.get(key)||0)+Number(p.amount_kobo||0));}
  const monthRows=[...months.entries()].sort((a,b)=>a[0].localeCompare(b[0])).slice(-6),maxRevenue=Math.max(1,...monthRows.map(([,v])=>v));
  return `<div class="gb57-kpi-grid">${intelligenceKpi('Active learners',x.activeLearners,`${x.students.length} learner accounts in scope`,'👤')}${intelligenceKpi('Submitted assessments',x.totals.count,`${x.totals.passed} passed · ${Math.round(x.totals.passRate)}% pass rate`,'📋')}${intelligenceKpi('Average assessment score',`${Math.round(x.totals.avg)}%`,'Across submitted assessments in this period','')}${intelligenceKpi('Verified revenue',intelligenceMoney(x.revenue),`${x.payments.filter(p=>p.status==='verified').length} verified payment records`,'₦')}${intelligenceKpi('Active subscriptions',x.activeSubs,'Current access plans','◈')}${intelligenceKpi('Academy completions',x.academyComplete,`${x.enrolments.length} enrolments in date range`,'🎓')}</div><div class="gb57-overview-grid"><section class="card gb57-panel"><div class="gb57-panel-head"><div><span class="eyebrow">ASSESSMENT ACTIVITY</span><h2>Most attempted assessments</h2><p>Submission volume in the selected reporting period.</p></div><button class="gb57-inline-link" onclick="setIntelligenceTab('assessments')">View details </button></div>${quizRows.length?quizRows.map(q=>intelligenceBar(q.title,q.count,maxQuiz,`${q.count} attempts · ${Math.round(q.total/q.count)}% avg`)).join(''):'<div class="gb57-empty">No submitted assessments match these filters.</div>'}</section><section class="card gb57-panel"><div class="gb57-panel-head"><div><span class="eyebrow">PAYMENT ACTIVITY</span><h2>Verified revenue trend</h2><p>Based on recorded verified payments.</p></div><button class="gb57-inline-link" onclick="setIntelligenceTab('finance')">View finance </button></div>${monthRows.length?monthRows.map(([month,value])=>intelligenceBar(new Date(`${month}-01T00:00:00`).toLocaleDateString('en-GB',{month:'short',year:'numeric'}),value,maxRevenue,intelligenceMoney(value))).join(''):'<div class="gb57-empty">No verified payments in this period.</div>'}</section></div><div class="gb57-overview-grid"><section class="card gb57-panel"><div class="gb57-panel-head"><div><span class="eyebrow">LEARNER ACTIVITY</span><h2>Recently active learners</h2><p>Latest student account sign-ins.</p></div><button class="gb57-inline-link" onclick="setIntelligenceTab('learners')">Open learners </button></div>${[...x.students].sort((a,b)=>(Date.parse(b.last_login_at||0)||0)-(Date.parse(a.last_login_at||0)||0)).slice(0,6).map(s=>`<div class="gb57-mini-row"><span class="gb57-avatar">${esc((s.full_name||'S').trim().slice(0,1).toUpperCase())}</span><div><strong>${esc(s.full_name)}</strong><small>${esc(s.student_code)} · ${esc(intelligenceStudentGroupNames(s.id).join(', ')||'No group')}</small></div><time>${s.last_login_at?esc(formatDateTime(s.last_login_at)):'Never signed in'}</time></div>`).join('')||'<div class="gb57-empty">No learner accounts found.</div>'}</section><section class="card gb57-panel"><div class="gb57-panel-head"><div><span class="eyebrow">ACADEMY</span><h2>Course completion snapshot</h2><p>Enrolment and completed course totals.</p></div><button class="gb57-inline-link" onclick="setIntelligenceTab('academy')">View courses </button></div>${(intelligenceData().courses||[]).slice(0,6).map(c=>{const r=intelligenceCourseStats(c.id);return intelligenceBar(c.title,r.completed,r.enrolled,`${r.completed}/${r.enrolled} completed`)}).join('')||'<div class="gb57-empty">No Academy courses have been created.</div>'}</section></div><div class="gb57-report-foot">Report generated ${esc(formatDateTime(intelligenceData().generatedAt))}. Figures are calculated from the records currently available in Gifted Brainz.</div>`;
}
function intelligenceLearnersView(students,attempts){
  const sorted=[...students].map(s=>({student:s,stats:intelligenceStudentStats(s.id)})).sort((a,b)=>b.stats.count-a.stats.count||a.student.full_name.localeCompare(b.student.full_name));
  return `<section class="card gb57-table-panel"><div class="gb57-panel-head"><div><span class="eyebrow">LEARNER DIRECTORY & PERFORMANCE</span><h2>Student performance profiles</h2><p>Compare assessment outcomes, Academy participation and learner status.</p></div><span class="gb57-count">${sorted.length} learners</span></div><div class="gb57-table-wrap"><table class="gb57-table"><thead><tr><th>Student</th><th>Group</th><th>Assessment attempts</th><th>Average</th><th>Pass rate</th><th>Courses completed</th><th>Account</th><th></th></tr></thead><tbody>${sorted.length?sorted.map(({student,stats})=>`<tr><td><strong>${esc(student.full_name)}</strong><small>${esc(student.student_code)} · ${esc(student.email)}</small></td><td>${esc(intelligenceStudentGroupNames(student.id).join(', ')||'—')}</td><td>${stats.count}</td><td><span class="gb57-score">${Math.round(stats.avg)}%</span></td><td>${Math.round(stats.passRate)}%</td><td>${stats.completedCourses}/${stats.enrolments.length}</td><td><span class="gb57-status ${student.status==='active'?'good':'muted'}">${esc(student.status)}</span></td><td><button class="mini" onclick="openIntelligenceTranscript('${escAttr(student.id)}')">View profile</button></td></tr>`).join(''):`<tr><td colspan="8"><div class="gb57-empty">No learner records match the current cohort filter.</div></td></tr>`}</tbody></table></div><div class="gb57-table-footer"><span>Assessment metrics reflect the selected date range. Course and payment history is shown from the available account records.</span><button class="btn btn-ghost" onclick="intelligenceExportLearners()">Export learners CSV</button></div></section>`;
}
function intelligenceAssessmentsView(attempts){
  const byQuiz=new Map();for(const a of attempts){const key=String(a.quiz_id);if(!byQuiz.has(key))byQuiz.set(key,{id:a.quiz_id,title:a.quizTitle,rows:[]});byQuiz.get(key).rows.push(a);}
  const rows=[...byQuiz.values()].map(q=>({...q,stats:intelligenceAggregateAttempts(q.rows)})).sort((a,b)=>b.stats.count-a.stats.count);
  const selected=(intelligenceData().quizzes||[]).find(q=>String(q.id)===String(state.intelligenceQuizId));
  return `<section class="card gb57-table-panel"><div class="gb57-panel-head"><div><span class="eyebrow">EXAMINATION INTELLIGENCE</span><h2>Assessment performance</h2><p>Submission totals, average achievement and pass rates by assessment.</p></div><span class="gb57-count">${attempts.length} submissions</span></div><div class="gb57-table-wrap"><table class="gb57-table"><thead><tr><th>Assessment</th><th>Attempts</th><th>Average score</th><th>Passed</th><th>Pass rate</th><th>Latest attempt</th></tr></thead><tbody>${rows.length?rows.map(r=>`<tr><td><strong>${esc(r.title)}</strong></td><td>${r.stats.count}</td><td><span class="gb57-score">${Math.round(r.stats.avg)}%</span></td><td>${r.stats.passed}</td><td>${Math.round(r.stats.passRate)}%</td><td>${esc(formatDateTime(r.rows[0]?.submitted_at))}</td></tr>`).join(''):'<tr><td colspan="6"><div class="gb57-empty">No assessment submissions match this reporting period.</div></td></tr>'}</tbody></table></div></section><section class="card gb57-panel gb57-topic-panel"><div class="gb57-panel-head"><div><span class="eyebrow">TOPIC-LEVEL DIAGNOSTICS</span><h2>Topic strengths and learning gaps</h2><p>Question-level accuracy for one assessment, calculated from recorded student responses. The selected learning-group filter is applied to this analysis.</p></div><div class="gb57-topic-select"><select id="gb57TopicQuiz"><option value="">Choose assessment</option>${(intelligenceData().quizzes||[]).map(q=>`<option value="${escAttr(q.id)}" ${state.intelligenceQuizId===String(q.id)?'selected':''}>${esc(q.title)}</option>`).join('')}</select><button class="btn btn-primary" onclick="loadIntelligenceTopics($('#gb57TopicQuiz')?.value)">Analyse topics</button></div></div>${state.intelligenceTopicLoading?'<div class="gb-page-loading" role="status"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>':state.intelligenceTopicError?`<div class="system-warning">${esc(state.intelligenceTopicError)}</div>`:state.intelligenceTopicData?`<div class="gb57-topic-meta"><strong>${esc(state.intelligenceTopicData.quiz?.title||'Assessment')}</strong><span>${Number(state.intelligenceTopicData.attemptsAnalysed)||0} submitted attempts analysed · Maximum 1,000 most recent attempts</span></div>${(state.intelligenceTopicData.topics||[]).length?state.intelligenceTopicData.topics.map(t=>`<div class="gb57-topic-row"><div><strong>${esc(t.topic)}</strong><small>${Number(t.questions)} questions · ${Number(t.answered)} responses</small></div><div class="gb57-topic-bar"><span style="width:${t.accuracy===null?0:intelligencePercent(t.accuracy)}%"></span></div><b class="${t.accuracy!==null&&t.accuracy<50?'weak':t.accuracy!==null&&t.accuracy>=75?'strong':''}">${t.accuracy===null?'No data':`${t.accuracy}%`}</b></div>`).join(''):'<div class="gb57-empty">No topics or answer records were found for this assessment.</div>'}`:'<div class="gb57-empty">Choose an assessment to reveal topics where candidates are performing well and topics that may need additional teaching.</div>'}</section>`;
}
async function loadIntelligenceTopics(quizId=''){
  const id=quizId||state.intelligenceQuizId;if(!id)return toast('Choose an assessment first.');state.intelligenceTopicLoading=true;state.intelligenceTopicError='';state.intelligenceTopicData=null;state.intelligenceQuizId=id;render();
  try{state.intelligenceTopicData=await api('admin-intelligence-topics',{query:{quizId:id,groupId:state.intelligenceGroupId||'',from:state.intelligenceFrom||'',to:state.intelligenceTo||'',tzOffset:new Date().getTimezoneOffset()}});}
  catch(error){state.intelligenceTopicError=error.message||'Topic analysis could not be completed.';}
  finally{state.intelligenceTopicLoading=false;render();}
}
function intelligenceAcademyView(enrolments){
  const d=intelligenceData(),courses=d.courses||[],subs=(d.submissions||[]).filter(s=>intelligenceRangeMatch(s.submitted_at)&&(!state.intelligenceGroupId||intelligenceStudentInGroup(s.student_id))),assignments=d.assignments||[],rows=courses.map(c=>({course:c,stats:intelligenceCourseStats(c.id),submissions:subs.filter(s=>assignments.some(a=>String(a.id)===String(s.assignment_id)&&String(a.course_id)===String(c.id)))}));
  return `<div class="gb57-kpi-grid gb57-kpi-grid-compact">${intelligenceKpi('Enrolments',enrolments.length,'In the selected date range','📋')}${intelligenceKpi('Completed courses',enrolments.filter(e=>e.status==='completed').length,'Marked completed','✓')}${intelligenceKpi('Assignment submissions',subs.filter(s=>intelligenceRangeMatch(s.submitted_at)).length,'Across Academy courses','✏️')}${intelligenceKpi('Graded assignments',subs.filter(s=>s.status==='graded'&&intelligenceRangeMatch(s.graded_at||s.submitted_at)).length,'With recorded marks','⭐')}</div><section class="card gb57-table-panel"><div class="gb57-panel-head"><div><span class="eyebrow">ACADEMY PERFORMANCE</span><h2>Course engagement and completion</h2><p>Enrolment totals, lesson activity and assignment assessment.</p></div><span class="gb57-count">${courses.length} courses</span></div><div class="gb57-table-wrap"><table class="gb57-table"><thead><tr><th>Course</th><th>Modules</th><th>Lessons</th><th>Enrolled</th><th>Completed</th><th>Completion rate</th><th>Assignment submissions</th></tr></thead><tbody>${rows.length?rows.map(r=>`<tr><td><strong>${esc(r.course.title)}</strong><small>${esc(r.course.status)}</small></td><td>${r.stats.modules}</td><td>${r.stats.lessons}</td><td>${r.stats.enrolled}</td><td>${r.stats.completed}</td><td><span class="gb57-score">${r.stats.completionRate}%</span><small>${r.stats.lessonCompletion}% lesson completion</small></td><td>${r.submissions.length}</td></tr>`).join(''):'<tr><td colspan="7"><div class="gb57-empty">No Academy courses found.</div></td></tr>'}</tbody></table></div></section><section class="card gb57-panel"><div class="gb57-panel-head"><div><span class="eyebrow">ASSESSMENT COURSEWORK</span><h2>Assignment marking overview</h2><p>Summary of student submissions and grading status.</p></div></div><div class="gb57-table-wrap"><table class="gb57-table"><thead><tr><th>Assignment</th><th>Course</th><th>Submissions</th><th>Graded</th><th>Average mark</th><th>Maximum mark</th></tr></thead><tbody>${assignments.map(a=>{const rr=subs.filter(s=>String(s.assignment_id)===String(a.id)),graded=rr.filter(s=>s.status==='graded'&&s.score!==null),avg=graded.length?graded.reduce((sum,s)=>sum+Number(s.score),0)/graded.length:null;return `<tr><td><strong>${esc(a.title)}</strong></td><td>${esc(courses.find(c=>String(c.id)===String(a.course_id))?.title||'Course')}</td><td>${rr.length}</td><td>${graded.length}</td><td>${avg===null?'—':avg.toFixed(1)}</td><td>${Number(a.max_score)||0}</td></tr>`;}).join('')||'<tr><td colspan="6"><div class="gb57-empty">No Academy assignments found.</div></td></tr>'}</tbody></table></div></section>`;
}
function intelligenceFinanceView(payments){
  const verified=payments.filter(p=>p.status==='verified'),pending=payments.filter(p=>p.status==='pending'),refunded=payments.filter(p=>p.status==='refunded'),revenue=verified.reduce((sum,p)=>sum+Number(p.amount_kobo||0),0),methods=new Map();for(const p of verified)methods.set(p.payment_method||'other',(methods.get(p.payment_method||'other')||0)+Number(p.amount_kobo||0));
  return `<div class="gb57-kpi-grid gb57-kpi-grid-compact">${intelligenceKpi('Verified revenue',intelligenceMoney(revenue),`${verified.length} confirmed payments`,'₦')}${intelligenceKpi('Pending payments',intelligenceMoney(pending.reduce((sum,p)=>sum+Number(p.amount_kobo||0),0)),`${pending.length} awaiting verification`,'⏰')}${intelligenceKpi('Refunded amount',intelligenceMoney(refunded.reduce((sum,p)=>sum+Number(p.amount_kobo||0),0)),`${refunded.length} refunded records`,'')}${intelligenceKpi('Payment records',payments.length,'All recorded payment methods','📋')}</div><section class="card gb57-panel"><div class="gb57-panel-head"><div><span class="eyebrow">REVENUE MIX</span><h2>Verified payment methods</h2><p>Only verified payment records are included as revenue.</p></div></div>${[...methods.entries()].sort((a,b)=>b[1]-a[1]).map(([method,value])=>intelligenceBar(method.replaceAll('_',' '),value,revenue,intelligenceMoney(value))).join('')||'<div class="gb57-empty">No verified revenue is recorded for the selected filters.</div>'}</section><section class="card gb57-table-panel"><div class="gb57-panel-head"><div><span class="eyebrow">PAYMENT REGISTER</span><h2>Transactions and payment records</h2><p>Payment status, method, reference and student record.</p></div><button class="btn btn-ghost" onclick="intelligenceExportFinance()">Export finance CSV</button></div><div class="gb57-table-wrap"><table class="gb57-table"><thead><tr><th>Student</th><th>Amount</th><th>Method</th><th>Status</th><th>Reference</th><th>Paid / recorded</th></tr></thead><tbody>${payments.length?payments.map(p=>`<tr><td><strong>${esc(p.studentName)}</strong><small>${esc(p.studentCode)}</small></td><td>${intelligenceMoney(p.amount_kobo)}</td><td>${esc(String(p.payment_method||'other').replaceAll('_',' '))}</td><td><span class="gb57-status ${p.status==='verified'?'good':p.status==='pending'?'pending':'muted'}">${esc(p.status)}</span></td><td>${esc(p.reference||'—')}</td><td>${esc(formatDateTime(p.paid_at||p.created_at))}</td></tr>`).join(''):'<tr><td colspan="6"><div class="gb57-empty">No payments found for the selected filters.</div></td></tr>'}</tbody></table></div></section>`;
}
function intelligenceTranscriptsView(students){
  const selectedId=state.intelligenceStudentId,student=students.find(s=>String(s.id)===String(selectedId))||null,stats=student?intelligenceStudentStats(student.id):null;
  return `<section class="card gb57-panel gb57-transcript-picker"><div><span class="eyebrow">OFFICIAL LEARNER RECORD</span><h2>Student transcripts and profiles</h2><p>Select a learner to compile their assessment history, Academy progress, graded assignments and certificates into a printable transcript.</p></div><div class="gb57-transcript-select"><select id="gb57StudentSelect"><option value="">Select a student</option>${[...students].sort((a,b)=>a.full_name.localeCompare(b.full_name)).map(s=>`<option value="${escAttr(s.id)}" ${String(s.id)===String(selectedId)?'selected':''}>${esc(s.full_name)} · ${esc(s.student_code)}</option>`).join('')}</select><button class="btn btn-primary" onclick="openIntelligenceTranscript($('#gb57StudentSelect')?.value)">Open transcript</button></div></section>${student&&stats?intelligenceTranscriptCard(student,stats):'<div class="gb57-empty gb57-transcript-empty">Choose a student above. The transcript will include available academic records associated with that student account.</div>'}`;
}
function intelligenceTranscriptCard(student,stats){
  const d=intelligenceData(),attempts=(d.attempts||[]).filter(a=>String(a.student_id)===String(student.id)&&intelligenceRangeMatch(a.submitted_at)&&(!state.intelligenceQuizId||String(a.quiz_id)===String(state.intelligenceQuizId))).sort((a,b)=>(Date.parse(a.submitted_at)||0)-(Date.parse(b.submitted_at)||0)),courses=(d.enrollments||[]).filter(e=>String(e.student_id)===String(student.id)),subs=stats.graded,certs=stats.certificates;
  const assignmentRows=subs.map(s=>{const a=(d.assignments||[]).find(x=>String(x.id)===String(s.assignment_id));return a?{...s,assignmentTitle:a.title,maxScore:a.max_score,courseTitle:(d.courses||[]).find(c=>String(c.id)===String(a.course_id))?.title||'Course'}:null;}).filter(Boolean);
  return `<section class="card gb57-transcript-card"><div class="gb57-transcript-header"><div><span class="eyebrow">GIFTED BRAINZ • ACADEMIC RECORD</span><h2>${esc(student.full_name)}</h2><p>${esc(student.student_code)} · ${esc(student.email)}</p><small>${esc(intelligenceStudentGroupNames(student.id).join(' · ')||'No learning group assigned')}</small></div><div class="gb57-transcript-actions"><button class="btn btn-ghost" onclick="intelligenceExportStudentTranscript('${escAttr(student.id)}')"> Download CSV</button><button class="btn btn-primary" onclick="intelligencePrintTranscript('${escAttr(student.id)}')">Print transcript</button></div></div><div class="gb57-transcript-summary"><div><small>PERIOD ASSESSMENT AVERAGE</small><strong>${Math.round(stats.avg)}%</strong></div><div><small>ASSESSMENTS PASSED</small><strong>${stats.passed}/${stats.count}</strong></div><div><small>COURSES COMPLETED</small><strong>${stats.completedCourses}/${courses.length}</strong></div><div><small>VALID CERTIFICATES</small><strong>${certs.length}</strong></div></div><div class="gb57-transcript-section"><h3>Assessment history (${esc(state.intelligenceFrom||'start')} – ${esc(state.intelligenceTo||'today')})</h3><div class="gb57-table-wrap"><table class="gb57-table"><thead><tr><th>Date</th><th>Assessment</th><th>Score</th><th>Percentage</th><th>Outcome</th></tr></thead><tbody>${attempts.length?attempts.map(a=>`<tr><td>${esc(formatDateTime(a.submitted_at))}</td><td>${esc(a.quizTitle)}</td><td>${Number(a.score)||0}/${Number(a.total)||0}</td><td>${Math.round(Number(a.percent)||0)}%</td><td><span class="gb57-status ${intelligencePass(a)?'good':'muted'}">${intelligencePass(a)?'Passed':'Not passed'}</span></td></tr>`).join(''):'<tr><td colspan="5">No submitted assessment results are linked to this learner.</td></tr>'}</tbody></table></div></div><div class="gb57-transcript-section"><h3>Academy enrolment and progress</h3><div class="gb57-table-wrap"><table class="gb57-table"><thead><tr><th>Course</th><th>Enrolled</th><th>Status</th><th>Completed lessons</th><th>Total lessons</th></tr></thead><tbody>${courses.length?courses.map(e=>{const course=(d.courses||[]).find(c=>String(c.id)===String(e.course_id)),modIds=(d.modules||[]).filter(m=>String(m.course_id)===String(e.course_id)&&m.status==='published').map(m=>String(m.id)),lessons=(d.lessons||[]).filter(l=>modIds.includes(String(l.module_id))&&l.status==='published'),done=(d.progress||[]).filter(p=>lessons.some(l=>String(l.id)===String(p.lesson_id))&&String(p.student_id)===String(student.id)&&p.status==='completed').length;return `<tr><td>${esc(course?.title||e.courseTitle||'Course')}</td><td>${esc(formatDateTime(e.enrolled_at))}</td><td>${esc(e.status)}</td><td>${done}</td><td>${lessons.length}</td></tr>`;}).join(''):'<tr><td colspan="5">No Academy enrolments recorded.</td></tr>'}</tbody></table></div></div><div class="gb57-transcript-section"><h3>Graded assignments</h3><div class="gb57-table-wrap"><table class="gb57-table"><thead><tr><th>Assignment</th><th>Course</th><th>Score</th><th>Maximum</th><th>Graded</th></tr></thead><tbody>${assignmentRows.length?assignmentRows.map(x=>`<tr><td>${esc(x.assignmentTitle)}</td><td>${esc(x.courseTitle)}</td><td>${x.score===null?'Pending':Number(x.score)}</td><td>${Number(x.maxScore)||0}</td><td>${x.graded_at?esc(formatDateTime(x.graded_at)):'—'}</td></tr>`).join(''):'<tr><td colspan="5">No graded assignments recorded.</td></tr>'}</tbody></table></div></div><div class="gb57-transcript-section"><h3>Certificates</h3>${certs.length?certs.map(c=>`<div class="gb57-cert-line"><div><strong>${esc(c.title)}</strong><small>${esc(c.programme_name||'Gifted Brainz')} · ${esc(c.certificate_code)}</small></div><span class="gb57-status good">Valid</span></div>`).join(''):'<p class="gb57-muted-copy">No valid certificates are recorded.</p>'}</div><div class="gb57-transcript-note">This transcript is compiled from Gifted Brainz records available at the time of generation. Assessment history and its average are limited to the selected reporting period (and selected assessment, if any); Academy enrolments, assignments and certificates show the available account history. Guest attempts and unlinked external achievements are not included.</div></section>`;
}
function openIntelligenceTranscript(studentId){if(!studentId)return toast('Select a student to open their transcript.');state.intelligenceStudentId=studentId;state.intelligenceTab='transcripts';render();}
function intelligenceCsvCell(value){let s=String(value??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return `"${s.replaceAll('"','""')}"`;}
function intelligenceDownloadCsv(filename,headers,rows){if(!rows.length)return toast('There are no records to export.');const csv='\uFEFF'+[headers.map(intelligenceCsvCell).join(','),...rows.map(row=>headers.map(h=>intelligenceCsvCell(row[h])).join(','))].join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Report downloaded.');}
function intelligenceExportLearners(){const rows=intelligenceFilteredStudents().map(s=>{const x=intelligenceStudentStats(s.id);return {student_code:s.student_code,full_name:s.full_name,email:s.email,groups:intelligenceStudentGroupNames(s.id).join('; '),status:s.status,attempts:x.count,average_percent:Math.round(x.avg),pass_rate_percent:Math.round(x.passRate),courses_completed:x.completedCourses,course_enrolments:x.enrolments.length,last_login_at:s.last_login_at||''};});intelligenceDownloadCsv(`gifted-brainz-learners-${gbReportDate()}.csv`,['student_code','full_name','email','groups','status','attempts','average_percent','pass_rate_percent','courses_completed','course_enrolments','last_login_at'],rows);}
function intelligenceExportFinance(){const rows=intelligenceFilteredPayments().map(p=>({student_code:p.studentCode,student_name:p.studentName,amount_ngn:(Number(p.amount_kobo||0)/100).toFixed(2),currency:p.currency,payment_method:p.payment_method,status:p.status,reference:p.reference,paid_at:p.paid_at||'',recorded_at:p.created_at||''}));intelligenceDownloadCsv(`gifted-brainz-finance-${gbReportDate()}.csv`,['student_code','student_name','amount_ngn','currency','payment_method','status','reference','paid_at','recorded_at'],rows);}
function intelligenceExportAssessments(){const rows=intelligenceFilteredAttempts().map(a=>({student_code:a.studentCode,student_name:a.studentName,groups:(a.groupNames||[]).join('; '),assessment:a.quizTitle,score:a.score,total:a.total,percent:a.percent,pass_mark:a.pass_mark,outcome:intelligencePass(a)?'Passed':'Not passed',submitted_at:a.submitted_at}));intelligenceDownloadCsv(`gifted-brainz-assessment-results-${gbReportDate()}.csv`,['student_code','student_name','groups','assessment','score','total','percent','pass_mark','outcome','submitted_at'],rows);}
function intelligenceExportAcademy(){const rows=intelligenceFilteredEnrollments().map(e=>({student_code:e.studentCode,student_name:e.studentName,course:e.courseTitle,status:e.status,enrolled_at:e.enrolled_at,completed_at:e.completed_at||''}));intelligenceDownloadCsv(`gifted-brainz-academy-enrolments-${gbReportDate()}.csv`,['student_code','student_name','course','status','enrolled_at','completed_at'],rows);}
function intelligenceExportStudentTranscript(studentId){const student=intelligenceStudent(studentId),stats=student?intelligenceStudentStats(studentId):null;if(!student||!stats)return toast('Student transcript is unavailable.');const d=intelligenceData(),attemptRows=(d.attempts||[]).filter(a=>String(a.student_id)===String(studentId)&&intelligenceRangeMatch(a.submitted_at)&&(!state.intelligenceQuizId||String(a.quiz_id)===String(state.intelligenceQuizId))).map(a=>({record_type:'assessment',title:a.quizTitle,score:a.score,total:a.total,percentage:a.percent,status:intelligencePass(a)?'Passed':'Not passed',date:a.submitted_at}));const courseRows=stats.enrolments.map(e=>({record_type:'Academy course',title:e.courseTitle,score:'',total:'',percentage:'',status:e.status,date:e.enrolled_at}));const assignmentRows=stats.submissions.map(x=>{const a=(d.assignments||[]).find(y=>String(y.id)===String(x.assignment_id));return {record_type:'Assignment',title:a?.title||'Assignment',score:x.score??'',total:a?.max_score??'',percentage:'',status:x.status,date:x.submitted_at};});const certRows=stats.certificates.map(c=>({record_type:'Certificate',title:c.title,score:'',total:'',percentage:'',status:c.status,date:c.issued_at}));const rows=[...attemptRows,...courseRows,...assignmentRows,...certRows];intelligenceDownloadCsv(`gifted-brainz-transcript-${student.student_code||'student'}.csv`,['record_type','title','score','total','percentage','status','date'],rows);}
function intelligencePrintTranscript(studentId){
  const student=intelligenceStudent(studentId);if(!student)return toast('Student record not found.');const d=intelligenceData(),stats=intelligenceStudentStats(studentId),attempts=(d.attempts||[]).filter(a=>String(a.student_id)===String(studentId)&&intelligenceRangeMatch(a.submitted_at)&&(!state.intelligenceQuizId||String(a.quiz_id)===String(state.intelligenceQuizId))),courses=stats.enrolments,subs=stats.graded,certs=stats.certificates;
  const h=esc;const win=window.open('','_blank');if(!win)return toast('Allow pop-ups to print the transcript.');try{win.opener=null;}catch{}
  const attemptRows=attempts.map(a=>`<tr><td>${h(formatDateTime(a.submitted_at))}</td><td>${h(a.quizTitle)}</td><td>${Number(a.score)||0}/${Number(a.total)||0}</td><td>${Math.round(Number(a.percent)||0)}%</td><td>${intelligencePass(a)?'Passed':'Not passed'}</td></tr>`).join('');
  const courseRows=courses.map(e=>`<tr><td>${h(e.courseTitle)}</td><td>${h(e.status)}</td><td>${h(formatDateTime(e.enrolled_at))}</td></tr>`).join('');
  const assignmentRows=subs.map(x=>{const a=(d.assignments||[]).find(y=>String(y.id)===String(x.assignment_id));return `<tr><td>${h(a?.title||'Assignment')}</td><td>${h((d.courses||[]).find(c=>String(c.id)===String(a?.course_id))?.title||'Course')}</td><td>${Number(x.score)||0}/${Number(a?.max_score)||0}</td><td>${h(formatDateTime(x.graded_at))}</td></tr>`;}).join('');
  const certRows=certs.map(c=>`<tr><td>${h(c.title)}</td><td>${h(c.programme_name||'Gifted Brainz')}</td><td>${h(c.certificate_code)}</td><td>${h(formatDateTime(c.issued_at))}</td></tr>`).join('');
  win.document.write(`<!doctype html><html><head><title>Academic Transcript - ${h(student.full_name)}</title><meta charset="utf-8"><style>body{font:14px Arial,sans-serif;color:#172b46;margin:35px;line-height:1.45}header{border-bottom:3px solid #d6a63b;padding-bottom:16px;margin-bottom:20px}h1{margin:0;color:#0b2d5c}h2{font-size:17px;margin:28px 0 8px;color:#0b2d5c}p{margin:4px 0}small{color:#63738b}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:20px 0}.stats div{padding:12px;border:1px solid #dce3ec;border-radius:8px}.stats b{display:block;font-size:21px;color:#0b2d5c}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{padding:8px;border:1px solid #dce3ec;text-align:left;font-size:12px}th{background:#f0f4f9}footer{margin-top:28px;padding-top:12px;border-top:1px solid #dce3ec;color:#63738b;font-size:11px}@media print{body{margin:16mm}.no-print{display:none}}</style></head><body><header><small>GIFTED BRAINZ · ASSESSMENT, EXAMINATION & ACADEMY</small><h1>Academic Transcript</h1><p>${h(student.full_name)} · ${h(student.student_code)}</p><p>${h(student.email)} · ${h(intelligenceStudentGroupNames(studentId).join(', ')||'No learning group')}</p></header><div class="stats"><div><small>PERIOD ASSESSMENT AVERAGE</small><b>${Math.round(stats.avg)}%</b></div><div><small>ASSESSMENTS PASSED</small><b>${stats.passed}/${stats.count}</b></div><div><small>COURSES COMPLETED</small><b>${stats.completedCourses}/${courses.length}</b></div><div><small>VALID CERTIFICATES</small><b>${certs.length}</b></div></div><h2>Assessment history (${h(state.intelligenceFrom||'start')} to ${h(state.intelligenceTo||'today')})</h2><table><thead><tr><th>Date</th><th>Assessment</th><th>Score</th><th>Percentage</th><th>Outcome</th></tr></thead><tbody>${attemptRows||'<tr><td colspan="5">No student-linked assessment history.</td></tr>'}</tbody></table><h2>Academy enrolment</h2><table><thead><tr><th>Course</th><th>Status</th><th>Enrolled</th></tr></thead><tbody>${courseRows||'<tr><td colspan="3">No Academy enrolments.</td></tr>'}</tbody></table><h2>Graded assignments</h2><table><thead><tr><th>Assignment</th><th>Course</th><th>Score</th><th>Graded</th></tr></thead><tbody>${assignmentRows||'<tr><td colspan="4">No graded assignments.</td></tr>'}</tbody></table><h2>Certificates</h2><table><thead><tr><th>Certificate</th><th>Programme</th><th>Verification code</th><th>Issued</th></tr></thead><tbody>${certRows||'<tr><td colspan="4">No valid certificates.</td></tr>'}</tbody></table><footer>Reporting period: ${h(state.intelligenceFrom||'start')} to ${h(state.intelligenceTo||'today')}. Generated ${h(formatDateTime(new Date().toISOString()))}. Assessment history and its average are limited to the selected reporting period and assessment filter; Academy enrolments, assignments and certificates show the available account history. This transcript includes student-linked assessment attempts only; verify certificates separately using their verification codes.</footer><button class="no-print" onclick="window.print()">Print transcript</button><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>`);win.document.close();
}
function intelligenceExportCurrent(){if(state.intelligenceTab==='finance')return intelligenceExportFinance();if(state.intelligenceTab==='learners')return intelligenceExportLearners();if(state.intelligenceTab==='academy')return intelligenceExportAcademy();if(state.intelligenceTab==='transcripts')return state.intelligenceStudentId?intelligenceExportStudentTranscript(state.intelligenceStudentId):toast('Select a student to export their transcript.');return intelligenceExportAssessments();}

function studentEngagementDashboard(){
  const d=state.studentEngagementData||{},announcements=d.announcements||[],certificates=d.certificates||[],subscriptions=d.subscriptions||[],threads=d.threads||[],plans=d.plans||[];
  return `<section class="gb55-student-area"><div class="gb-student-section-head"><div><span class="gb-portal-kicker">STUDENT SERVICES</span><h2>Updates, certificates & support</h2><p>Important notices, your achievement records and messages from Gifted Brainz.</p></div><button class="gb-btn gb-btn-outline" onclick="openStudentMessageComposer()">✉ Contact administrator</button></div><div class="gb56-plans-wrap"><div class="gb55-card-title"><h3>💳 Available learning plans</h3><span>${plans.length} plans</span></div><p class="gb56-plan-intro">Ask Gifted Brainz to enrol you in a plan for the examinations and Academy courses included in it.</p><div class="gb56-plan-grid">${plans.length?plans.map(plan=>`<article class="gb56-plan-card"><div class="gb56-plan-kicker">GIFTED BRAINZ PLAN</div><h3>${esc(plan.name)}</h3><p>${esc(plan.description||'Access selected examinations and Academy courses.')}</p><strong>₦${(Number(plan.amount_kobo||0)/100).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong><small>${Number(plan.duration_days)>0?`${Number(plan.duration_days)} days of access`:'No expiry date'}</small><div class="gb56-plan-admin-note">Contact Gifted Brainz to arrange access. Payment and activation are recorded by the administrator.</div></article>`).join(''):'<div class="gb56-empty-plan">No plans are available at the moment. Please check again later.</div>'}</div></div><div class="gb55-student-grid"><article class="gb55-student-card"><div class="gb55-card-title"><h3>📣 Announcements</h3><span>${announcements.length}</span></div>${announcements.length?announcements.slice(0,4).map(a=>`<div class="gb55-student-announcement"><strong>${esc(a.title)}</strong><p>${esc(a.body)}</p><small>${esc(formatDateTime(a.created_at))}</small></div>`).join(''):'<p class="gb55-empty">No new announcements.</p>'}</article><article class="gb55-student-card"><div class="gb55-card-title"><h3>🏅 My certificates</h3><span>${certificates.filter(c=>c.status==='valid').length}</span></div>${certificates.length?certificates.slice(0,5).map(c=>`<div class="gb55-student-cert-row"><div><strong>${esc(c.title)}</strong><small>${esc(c.programme_name||'Gifted Brainz')} · ${esc(c.certificate_code)}</small><span class="gb55-pill ${c.status==='valid'?'active':'closed'}">${esc(c.status)}</span></div>${c.status==='valid'?`<button class="mini" onclick="studentPrintCertificate('${escAttr(c.id)}')">View / print</button>`:''}</div>`).join(''):'<p class="gb55-empty">Certificates issued to you will appear here.</p>'}</article><article class="gb55-student-card"><div class="gb55-card-title"><h3>₦ My subscriptions</h3><span>${subscriptions.filter(s=>s.status==='active').length} active</span></div>${subscriptions.length?subscriptions.slice(0,4).map(s=>`<div class="gb55-student-sub-row"><strong>${esc(s.plan_name)}</strong><small>${esc(s.status)} · ${s.ends_at?'Ends '+esc(formatDateTime(s.ends_at)):'No expiry date'}</small></div>`).join(''):'<p class="gb55-empty">No subscription plans are linked to your account.</p>'}</article><article class="gb55-student-card"><div class="gb55-card-title"><h3>✉ Support messages</h3><span>${threads.filter(t=>t.status==='open').length} open</span></div>${threads.length?threads.slice(0,5).map(t=>`<button class="gb55-student-thread" onclick="openStudentThread('${escAttr(t.id)}')"><strong>${esc(t.subject)}</strong><small>${esc(t.status)} · ${(t.messages||[]).length} messages</small><b></b></button>`).join(''):'<p class="gb55-empty">You have not contacted the administrator yet.</p>'}</article></div><div class="gb55-student-footnote">Access plans are managed by Gifted Brainz. The administrator records and verifies offline payments before activating eligible course and assessment access.</div></section>`;
}

function openStudentMessageComposer(){
  const root=$('#studentOverlay');if(!root)return;
  root.innerHTML=`<div class="modal-backdrop" onclick="if(event.target===this)closeStudentOverlay()"><div class="modal gb55-student-modal"><div class="modal-head"><div><h2>Contact Gifted Brainz</h2><div class="sub">Send a message to the programme administrator.</div></div><button class="close" onclick="closeStudentOverlay()">❌</button></div><div class="field"><label>Subject</label><input id="gb55StudentSubject" maxlength="140" placeholder="What do you need help with?"></div><div class="field"><label>Message</label><textarea id="gb55StudentMessage" rows="5" maxlength="8000" placeholder="Write your message…"></textarea></div><div class="toolbar end"><button class="btn btn-ghost" onclick="closeStudentOverlay()">Cancel</button><button class="btn btn-primary" onclick="studentSendNewMessage()">Send message</button></div></div></div>`;
}
async function studentSendNewMessage(){try{await api('student-message-create',{method:'POST',body:{subject:$('#gb55StudentSubject')?.value||'',message:$('#gb55StudentMessage')?.value||''}});closeStudentOverlay();state.studentEngagementData=await api('student-engagement',{feedback:'none'});render();toast('Your message has been sent.');}catch(e){toast(e.message||'Message could not be sent.');}}
function openStudentThread(id){
  const thread=(state.studentEngagementData?.threads||[]).find(t=>String(t.id)===String(id));if(!thread)return;
  state.studentOperationsThreadId=id;
  const root=$('#studentOverlay');if(!root)return;
  root.innerHTML=`<div class="modal-backdrop" onclick="if(event.target===this)closeStudentOverlay()"><div class="modal modal-wide gb55-student-modal"><div class="modal-head"><div><h2>${esc(thread.subject)}</h2><div class="sub">Gifted Brainz support conversation · ${esc(thread.status)}</div></div><button class="close" onclick="closeStudentOverlay()">❌</button></div><div class="gb55-message-list">${(thread.messages||[]).map(m=>`<div class="gb55-message ${m.sender_type==='admin'?'from-admin':'from-student'}"><small>${m.sender_type==='admin'?'Gifted Brainz':'You'} · ${esc(formatDateTime(m.created_at))}</small><p>${esc(m.body)}</p></div>`).join('')}</div>${thread.status==='open'?`<div class="gb55-reply-box"><textarea id="gb55StudentReply" rows="3" maxlength="8000" placeholder="Write a reply…"></textarea><button class="btn btn-primary" onclick="studentReplyThread('${escAttr(id)}')">Send reply</button></div>`:'<div class="gb55-note">This conversation is closed. Contact the administrator again to open a new one.</div>'}</div></div>`;
}
async function studentReplyThread(id){try{await api('student-message-reply',{method:'POST',body:{threadId:id,message:$('#gb55StudentReply')?.value||''}});state.studentEngagementData=await api('student-engagement',{feedback:'none'});openStudentThread(id);toast('Reply sent.');}catch(e){toast(e.message||'Reply could not be sent.');}}
function studentPrintCertificate(id){
  const cert=(state.studentEngagementData?.certificates||[]).find(c=>String(c.id)===String(id));if(!cert||cert.status!=='valid')return toast('This certificate is no longer valid.');
  const student=state.studentAccountData?.student||{},verifyUrl=`${location.origin}${location.pathname}?verify=${encodeURIComponent(cert.certificate_code)}`;
  const w=window.open('','_blank','width=1000,height=760');if(!w)return toast('Allow pop-ups to view and print your certificate.');
  w.document.write(`<!doctype html><html><head><title>${esc(cert.title)}</title><meta charset="utf-8"><style>body{margin:0;background:#f3f4f6;font-family:Georgia,serif;color:#14243b}.sheet{box-sizing:border-box;width:100%;max-width:1100px;min-height:760px;margin:24px auto;padding:64px;border:16px double #c79a3b;background:#fff;text-align:center}.brand{font:700 15px Arial;letter-spacing:4px;color:#0b2d5c}.rule{height:2px;background:#c79a3b;margin:30px auto;width:70%}h1{font-size:48px;color:#0b2d5c;margin:40px 0 18px}.name{font-size:38px;font-weight:bold;color:#182b46;margin:28px 0}.body{font-size:20px;line-height:1.7;max-width:760px;margin:auto}.programme{font-size:24px;font-weight:bold;margin:24px}.footer{display:flex;justify-content:space-between;align-items:end;margin-top:75px;font:13px Arial}.footcol{width:40%;border-top:1px solid #333;padding-top:10px}.code{font:12px Arial;color:#64748b;margin-top:35px}.print{font:14px Arial;margin:20px auto;display:block}@media print{body{background:#fff}.sheet{margin:0;max-width:none;min-height:100vh;page-break-after:avoid}.print{display:none}}</style></head><body><button class="print" onclick="window.print()">Print / Save as PDF</button><main class="sheet"><div class="brand">GIFTED BRAINZ</div><div class="rule"></div><div style="font:italic 18px Arial;letter-spacing:2px">CERTIFICATE OF ACHIEVEMENT</div><h1>${esc(cert.title)}</h1><div class="body">This certificate is proudly presented to</div><div class="name">${esc(student.fullName||'Learner')}</div><div class="body">${esc(cert.description||'In recognition of successful participation and achievement.')}</div><div class="programme">${esc(cert.programme_name||'Gifted Brainz Academy')}</div><div class="footer"><div class="footcol">Gifted Brainz Tutorial<br>Authorised Signatory</div><div class="footcol">${esc(new Date(cert.issued_at).toLocaleDateString('en-GB'))}<br>Date of issue</div></div><div class="code">Verification code: ${esc(cert.certificate_code)} · ${esc(verifyUrl)}</div></main></body></html>`);w.document.close();
}
async function loadCertificateVerification(code){applyStudentTheme();app.innerHTML='<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';try{const r=await api('certificate-verify',{query:{code}});const c=r.certificate||{};app.innerHTML=portalShell(`<section class="gb55-verify-page"><span class="gb-portal-kicker">GIFTED BRAINZ CERTIFICATE REGISTER</span><div class="gb55-verify-icon ${r.valid?'valid':'invalid'}">${r.valid?'✓':'!'}</div><h1>${r.valid?'Certificate verified':'Certificate not verified'}</h1><p>${esc(r.message||(r.valid?'This certificate is currently recorded as valid.':'The certificate could not be verified.'))}</p>${r.valid?`<div class="gb55-verify-details"><strong>${esc(c.title)}</strong><span>${esc(c.programme_name||'Gifted Brainz')}</span><small>Certificate code: ${esc(c.certificate_code)}</small><small>Issued: ${esc(formatDateTime(c.issued_at))}</small></div>`:''}<button class="gb-btn gb-btn-navy" onclick="portalGo('home')">Return to Gifted Brainz</button></section>`);}catch(e){app.innerHTML=portalShell(`<section class="gb55-verify-page"><h1>Verification unavailable</h1><p>${esc(e.message)}</p><button class="gb-btn gb-btn-navy" onclick="portalGo('home')">Return home</button></section>`);}}

/* Gifted Brainz student workspace v59.9.0
 * A dedicated student navigation and page structure, kept separate from the
 * administrator workspace and public marketing catalogue.
 */
(function(){
  Object.assign(state,{
    studentPendingPage:state.studentPendingPage||'',
    studentLearningCatalogue:state.studentLearningCatalogue||null,
    studentLearningCatalogueLoading:false,
    studentLearningCatalogueError:'',
    studentEngagementError:state.studentEngagementError||'',
    studentAcademyError:state.studentAcademyError||'',
    studentResultsRows:state.studentResultsRows||[],
    studentResultsPage:Number(state.studentResultsPage)||0,
    studentResultsHasMore:Boolean(state.studentResultsHasMore),
    studentResultsLoading:false,
    studentResultsError:'',
    studentResultsLoaded:false,
    studentResultsRequestId:Number(state.studentResultsRequestId)||0,
    studentDashboardError:''
  });

  function workspaceHeader(){
    var workspacePages=['dashboard','dashboard-error','assessments','pools','my-academy','results','services','profile','course'];
    var active=Boolean(studentAuth.token&&workspacePages.indexOf(state.studentPortalPage)>=0);
    if(!active){
      var brand=portalBrand();
      return '<header class="gb-portal-header"><button type="button" class="gb-portal-brand" onclick="portalGo(\'home\')"><img src="assets/icon.png" alt="Gifted Brainz logo"><span><strong>'+esc(brand.name)+'</strong><small>'+esc(brand.subtitle)+'</small></span></button><nav class="gb-portal-nav" aria-label="Main navigation"><button type="button" class="'+(state.portalPage==='home'?'active':'')+'" onclick="portalGo(\'home\')">Home</button><button type="button" class="'+(['assessments','exam','subject'].indexOf(state.portalPage)>=0?'active':'')+'" onclick="portalGo(\'assessments\')">Assessment Centre</button><button type="button" class="'+(['academy','programme','course'].indexOf(state.portalPage)>=0?'active':'')+'" onclick="portalGo(\'academy\')">Academy</button><button type="button" onclick="studentOpenLearningCatalogue(\'pools\')">Question Pools</button></nav><div class="gb-portal-actions"><button type="button" class="gb-portal-student" onclick="openStudentAccount()">'+(studentAuth.token?'My dashboard':'Student sign in')+'</button><button type="button" class="gb-portal-admin" onclick="openAdminLogin()">Administrator ↗</button></div></header>';
    }
    var student=state.studentAccountData&&state.studentAccountData.student||state.studentAccount||{};
    var name=String(student.fullName||'Student').trim()||'Student';
    var initials=name.split(/\s+/).filter(Boolean).slice(0,2).map(function(part){return part.charAt(0).toUpperCase();}).join('')||'S';
    var groups=[
      {label:'OVERVIEW',items:[['dashboard','grid','Dashboard']]},
      {label:'LEARNING',items:[['assessments','clipboard','Assessments'],['pools','puzzle','Question Pools'],['my-academy','book-open','My Academy']]},
      {label:'MY PROGRESS',items:[['results','chart','Results']]},
      {label:'ACCOUNT',items:[['services','message','Support'],['profile','user','My Profile']]}
    ];
    var nav=groups.map(function(group){
      var items=group.items.map(function(item){
        var selected=state.studentPortalPage===item[0]||(state.studentPortalPage==='dashboard-error'&&item[0]==='dashboard')||(state.studentPortalPage==='course'&&item[0]==='my-academy');
        return '<button type="button" class="gb61-nav-item'+(selected?' active':'')+'" '+(selected?'aria-current="page"':'')+' onclick="studentAccountNavigate(\''+item[0]+'\')"><span class="gb61-nav-icon" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon(item[1],16):'')+'</span><span>'+item[2]+'</span>'+(selected?'<i aria-hidden="true"></i>':'')+'</button>';
      }).join('');
      return '<div class="gb61-nav-group"><span class="gb61-nav-label">'+group.label+'</span>'+items+'</div>';
    }).join('');
    return '<aside class="gb61-sidebar" aria-label="Student workspace sidebar">'+
      '<a class="gb61-sidebar-brand" href="'+location.pathname+'"><img src="assets/icon.png" alt="Gifted Brainz"><span><strong>GIFTED BRAINZ</strong><small>STUDENT WORKSPACE</small></span></a>'+
      '<div class="gb61-sidebar-profile"><div class="gb61-avatar">'+esc(initials)+'</div><div><strong>'+esc(name)+'</strong><small>Student account</small></div><span class="gb61-profile-dot" aria-hidden="true"></span></div>'+
      '<nav class="gb61-sidebar-nav" aria-label="Student workspace navigation">'+nav+'</nav>'+
      '<div class="gb61-sidebar-bottom"><div class="gb61-sidebar-motto"><span>'+(window.gb62Icon?window.gb62Icon('sparkles',16):'')+'</span><div><strong>Keep learning.</strong><small>Every step moves you forward.</small></div></div></div>'+
    '</aside>';
  }

  function studentWorkspaceDiscoveryBlocks(){
    var published=(state.portalQuizzes||[]).filter(function(item){return item.status==='published';});
    var records=[];
    try{records=JSON.parse(storage.get(gb59RecentAssessmentsKey())||'[]');}catch(error){records=[];}
    var bySlug=new Map(published.map(function(item){return [String(item.slug),item];}));
    var recent=(Array.isArray(records)?records:[]).map(function(item){return bySlug.get(String(item&&item.slug||''));}).filter(Boolean).slice(0,4);
    function card(quiz,label){
      return '<article class="gb59-discovery-card"><div class="gb59-discovery-card-top"><span>▤</span><em>'+esc(label)+'</em></div>'+
        '<strong>'+esc(quiz.title)+'</strong><p>'+esc(quiz.description||'Published assessment')+'</p>'+
        '<small>'+(Number(quiz.duration)||0)+' minutes · Pass mark '+(Number(quiz.pass_mark)||0)+'%</small>'+
        '<button type="button" class="gb-btn gb-btn-navy" onclick="studentAccountOpenAssessment(&quot;'+escAttr(quiz.slug)+'&quot;)">Open assessment →</button></article>';
    }
    return '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">PICK UP WHERE YOU LEFT OFF</span><h2>Recently accessed assessments</h2></div></div>'+
      (recent.length?'<div class="gb59-discovery-grid">'+recent.map(function(quiz){return card(quiz,'RECENTLY OPENED');}).join('')+'</div>':'<div class="gb59-discovery-empty">Assessments you open will appear here for quick access.</div>')+
      '</section>'+
      '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">FRESH FROM GIFTED BRAINZ</span><h2>Recently published assessments</h2></div><button type="button" class="gb-text-link" onclick="state.studentPortalPage=\'\';portalGo(\'assessments\')">Browse all examinations →</button></div>'+
      (published.length?'<div class="gb59-discovery-grid">'+published.slice(0,4).map(function(quiz){return card(quiz,'PUBLISHED');}).join('')+'</div>':'<div class="gb59-discovery-empty">New assessments will appear here when they are published.</div>')+
      '</section>';
  }

  function workspaceHeading(kicker,title,description){
    return '<div class="gb-student-workspace-heading"><span class="gb-portal-kicker">'+esc(kicker)+'</span><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>';
  }
  function dataWarning(title,message,retry){
    return '<div class="gb-student-data-warning" role="alert"><strong>'+esc(title)+'</strong><p>'+esc(message)+'</p><button type="button" class="gb-btn gb-btn-outline" onclick="'+retry+'">Try again</button></div>';
  }
  function resetStudentWorkspaceCache(){
    state.studentResultsRequestId=(Number(state.studentResultsRequestId)||0)+1;
    state.studentResultsRows=[];
    state.studentResultsPage=0;
    state.studentResultsHasMore=false;
    state.studentResultsLoading=false;
    state.studentResultsError='';
    state.studentResultsLoaded=false;
    state.studentLearningCatalogue=null;
    state.studentLearningCatalogueLoading=false;
    state.studentLearningCatalogueError='';
    state.studentAcademyData=null;
    state.studentAcademyLoading=false;
    state.studentAcademyError='';
    state.studentEngagementData=null;
    state.studentEngagementLoading=false;
    state.studentEngagementError='';
    state.studentAccountData=null;
    state.studentAccount=null;
    state.studentPendingPage='';
    state.studentDashboardError='';
  }
  function handleStudentSessionError(error){
    if(Number(error&&error.status)!==401&&studentAuth.token)return false;
    resetStudentWorkspaceCache();
    studentAuth.token='';
    storage.remove('gb_student_token');
    state.studentPortalError='Your student session has expired. Please sign in again.';
    state.studentPortalPage='login';
    render();
    return true;
  }

  function openAssessmentPhase(q){
    var access=q&&q.access||{};
    var start=access.starts_at?Date.parse(access.starts_at):NaN;
    var end=access.ends_at?Date.parse(access.ends_at):NaN;
    if(Number.isFinite(start)&&start>Date.now())return 'Scheduled';
    if(Number.isFinite(end)&&end<=Date.now())return 'Closed';
    return 'Available';
  }

  function studentAccountNavigate(page){
    var allowed=['dashboard','assessments','pools','my-academy','results','services','profile'];
    if(allowed.indexOf(page)<0)return;
    if(!studentAuth.token){
      state.studentPendingPage=page;
      state.studentPortalPage='login';
      render();
      return;
    }
    if(page==='dashboard'&&(!state.studentAccountData||state.studentDashboardError)){
      state.studentPortalPage='loading';
      render();
      loadStudentAccountDashboard();
      return;
    }
    state.portalBrowseMode=false;
    state.studentPortalPage=page;
    render();
    if(page==='pools'&&!state.studentLearningCatalogue&&!state.studentLearningCatalogueLoading)loadStudentLearningCatalogue(true);
    if(page==='my-academy'&&!state.studentAcademyData&&!state.studentAcademyLoading)loadStudentAcademyData(true);
    if(page==='services'&&!state.studentEngagementData&&!state.studentEngagementLoading)loadStudentEngagementData(true);
    if(page==='results')loadStudentResultsPage(0,true);
  }

  function studentOpenLearningCatalogue(page){
    if(!studentAuth.token){
      state.studentPendingPage=page;
      state.studentPortalPage='login';
      render();
      return;
    }
    studentAccountNavigate(page);
  }

  async function loadStudentLearningCatalogue(showLoading){
    if(state.studentLearningCatalogueLoading)return;
    state.studentLearningCatalogueLoading=true;
    state.studentLearningCatalogueError='';
    if(showLoading)render();
    try{
      state.studentLearningCatalogue=await api('student-learning-catalogue',{feedback:showLoading?'compact':'none'});
      state.studentLearningCatalogueError='';
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentLearningCatalogue=null;
      state.studentLearningCatalogueError=error.message||'The learning catalogue could not be loaded.';
    }finally{
      state.studentLearningCatalogueLoading=false;
      if(state.studentPortalPage==='pools')render();
    }
  }

  async function loadStudentEngagementData(showLoading){
    if(state.studentEngagementLoading)return;
    state.studentEngagementLoading=true;
    state.studentEngagementError='';
    if(showLoading)render();
    try{
      state.studentEngagementData=await api('student-engagement',{feedback:showLoading?'compact':'none'});
      state.studentEngagementError='';
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentEngagementData=null;
      state.studentEngagementError=error.message||'Student services could not be loaded.';
    }finally{
      state.studentEngagementLoading=false;
      if(state.studentPortalPage==='services'||state.studentPortalPage==='dashboard')render();
    }
  }

  async function loadStudentAcademyData(showLoading){
    if(state.studentAcademyLoading)return;
    state.studentAcademyLoading=true;
    state.studentAcademyError='';
    if(showLoading)render();
    try{
      state.studentAcademyData=await api('student-academy',{feedback:showLoading?'compact':'none'});
      state.studentAcademyError='';
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentAcademyData=null;
      state.studentAcademyError=error.message||'Academy information could not be loaded.';
    }finally{
      state.studentAcademyLoading=false;
      if(['course','my-academy','dashboard'].indexOf(state.studentPortalPage)>=0)render();
    }
  }

  async function loadStudentAccountDashboard(){
    state.studentDashboardError='';
    try{
      var data=await api('student-dashboard');
      state.studentAccountData=data;
      state.studentAccount=data.student;

      // These are independent reads. Run them together so the learner does not
      // wait through four separate network round trips after the main account
      // record is ready.
      var optionalReads=await Promise.allSettled([
        api('portal-public',{feedback:'none'}),
        api('academy-public',{feedback:'none'}),
        api('student-academy',{feedback:'none'}),
        api('student-engagement',{feedback:'none'})
      ]);
      var catalogueResult=optionalReads[0];
      var academyCatalogueResult=optionalReads[1];
      var studentAcademyResult=optionalReads[2];
      var engagementResult=optionalReads[3];

      if(studentAcademyResult.status==='rejected'&&handleStudentSessionError(studentAcademyResult.reason))return;
      if(engagementResult.status==='rejected'&&handleStudentSessionError(engagementResult.reason))return;

      if(catalogueResult.status==='fulfilled'){
        var catalogue=catalogueResult.value;
        state.portalConfig=portalNormalizeConfig(catalogue.config||PORTAL_DEFAULT_CONFIG);
        state.portalQuizzes=catalogue.quizzes||[];
        state.portalLoaded=true;
      }else{
        state.portalConfig=portalClone(PORTAL_DEFAULT_CONFIG);
        state.portalQuizzes=[];
      }
      state.academyProgrammes=academyCatalogueResult.status==='fulfilled'
        ?(academyCatalogueResult.value.programmes||[]):(state.academyProgrammes||[]);
      state.academyProgrammesLoaded=academyCatalogueResult.status==='fulfilled'||Boolean(state.academyProgrammesLoaded);
      state.academyPublicCourses=academyCatalogueResult.status==='fulfilled'
        ?(academyCatalogueResult.value.courses||[]):[];

      if(studentAcademyResult.status==='fulfilled'){
        state.studentAcademyData=studentAcademyResult.value;
        state.studentAcademyError='';
      }else{
        state.studentAcademyData=null;
        state.studentAcademyError=studentAcademyResult.reason?.message||'Academy information could not be loaded.';
      }
      if(engagementResult.status==='fulfilled'){
        state.studentEngagementData=engagementResult.value;
        state.studentEngagementError='';
      }else{
        state.studentEngagementData=null;
        state.studentEngagementError=engagementResult.reason?.message||'Student services could not be loaded.';
      }

      var pending=state.studentPendingPage||'';
      state.studentPendingPage='';
      state.studentPortalPage=pending||'dashboard';
      render();
      if(state.studentPendingProgrammeId){
        var programmeId=state.studentPendingProgrammeId;
        state.studentPendingProgrammeId='';
        portalGo('programme',{programmeId:programmeId});
        return;
      }
      if(pending==='pools')await loadStudentLearningCatalogue(true);
      if(pending==='results')await loadStudentResultsPage(0,true);
      if(state.studentEnrolAfterLogin){
        var courseId=state.studentEnrolAfterLogin;
        state.studentEnrolAfterLogin='';
        setTimeout(function(){portalCourseStartEnrol(courseId);},0);
      }
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentDashboardError=error.message||'Your student dashboard could not be refreshed.';
      state.studentPortalPage=state.studentAccountData?'dashboard':'dashboard-error';
      render();
    }
  }
  function studentWorkspacePerformanceChart(results){
    var rows=(results||[]).slice(0,7).reverse();
    if(!rows.length)return '<div class="gb61-chart-empty"><span>'+(window.gb62Icon?window.gb62Icon('chart',20):'')+'</span><strong>No performance data yet</strong><small>Your score trends will appear after you submit assessments.</small></div>';
    var bars=rows.map(function(row,index){
      var score=Math.max(0,Math.min(100,Number(row.percent)||0));
      var label=String(row.quizTitle||'Assessment').replace(/\s+/g,' ').trim();
      if(label.length>14)label=label.slice(0,13)+'…';
      return '<div class="gb61-chart-bar-wrap"><strong>'+Math.round(score)+'%</strong><div class="gb61-chart-track"><span style="height:'+Math.max(3,score)+'%"></span></div><small title="'+escAttr(row.quizTitle||'Assessment')+'">'+esc(label)+'</small></div>';
    }).join('');
    return '<div class="gb61-performance-chart" role="img" aria-label="Recent assessment scores: '+rows.map(function(row){return Math.round(Number(row.percent)||0)+' percent';}).join(', ')+'"><div class="gb61-chart-grid"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div class="gb61-chart-bars">'+bars+'</div></div><div class="gb61-chart-caption"><span><i></i> Assessment scores</span><small>Latest '+rows.length+' recorded attempts</small></div>';
  }
  function studentAccountDashboard(){
    var data=state.studentAccountData||{};
    var student=data.student||{};
    var assessments=data.assessments||[];
    var available=assessments.filter(function(q){return q.status==='published'&&openAssessmentPhase(q)==='Available';});
    var results=data.recentResults||[];
    var courses=state.studentAcademyData&&state.studentAcademyData.courses||[];
    var courseCount=state.studentAcademyData?String(courses.length):'—';
    var average=results.length?Math.round(results.reduce(function(total,row){return total+(Number(row.percent)||0);},0)/results.length):0;
    var coursePanel='';
    if(state.studentAcademyError){
      coursePanel=dataWarning('Academy information is temporarily unavailable.',state.studentAcademyError,'loadStudentAcademyData(true)');
    }else if(courses.length){
      coursePanel='<div class="gb-student-course-grid gb-student-course-grid-preview">'+courses.slice(0,2).map(function(course){
        var progress=Math.max(0,Math.min(100,Number(course.progressPercent)||0));
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover">'+(course.cover_image_url?'<img src="'+escAttr(course.cover_image_url)+'" alt="">':'<span class="gb61-course-placeholder">'+(window.gb62Icon?window.gb62Icon('sparkles',22):'')+'</span>')+'</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">ACADEMY COURSE</span><h3>'+esc(course.title)+'</h3><p>'+esc(course.description||'Continue your guided learning programme.')+'</p><div class="gb-student-course-progress"><span style="width:'+progress+'%"></span></div><small>'+progress+'% complete · '+(Number(course.completedLessons)||0)+'/'+(Number(course.totalLessons)||0)+' lessons</small><button type="button" class="gb-btn gb-btn-navy" onclick="studentAccountOpenCourse(\''+escAttr(course.id)+'\')">Continue learning <b>→</b></button></div></article>';
      }).join('')+'</div>';
    }else{
      coursePanel='<div class="gb-portal-empty gb-account-academy-empty"><span>🎓</span><strong>You are not enrolled in an Academy course yet</strong><p>Explore available courses or check with the administrator about assigned enrolments.</p><button type="button" class="gb-btn gb-btn-outline" onclick="studentAccountNavigate(\'my-academy\')">Explore My Academy →</button></div>';
    }
    var latestResults=results.slice(0,5);
    var resultPanel=latestResults.length
      ?'<div class="gb-student-results-list">'+latestResults.map(function(row){
        var score=Math.round(Number(row.percent)||0);
        return '<article><div><strong>'+esc(row.quizTitle)+'</strong><small>'+esc(formatDateTime(row.submitted_at))+' · '+esc(scoreOverTotalLabel(row.score,row.total))+'</small></div><span class="gb-student-result-score">'+score+'%</span>'+(row.resultAvailable?'<a class="gb-student-result-tag pass" href="'+location.pathname+'?resultToken='+encodeURIComponent(row.resultToken)+'">View result</a>':'<span class="gb-student-result-tag retry">Awaiting release</span>')+'</article>';
      }).join('')+'</div>'
      :'<div class="gb-student-empty-results">Your submitted assessment results will appear here.</div>';
    var firstName=String(student.fullName||'Student').trim().split(/\s+/)[0]||'Student';
    return portalShell(
      '<section class="gb-student-dashboard gb61-dashboard">'+
        '<div class="gb61-dashboard-welcome"><div><span class="gb61-kicker">YOUR LEARNING OVERVIEW</span><h2>Welcome back, '+esc(firstName)+'.</h2><p>Here is what is happening in your learning space today.</p><div class="gb61-welcome-meta"><span><i></i> Your student workspace</span><span>Student code: <strong>'+esc(student.studentCode||'—')+'</strong></span></div></div><button type="button" class="gb61-profile-link" onclick="studentAccountNavigate(\'profile\')">View profile <b>→</b></button><div class="gb61-welcome-decoration" aria-hidden="true"><span>✦</span><i></i><b></b></div></div>'+
        '<div class="gb61-stat-grid">'+
          '<article class="gb61-stat-card"><span class="gb61-stat-icon blue">'+(window.gb62Icon?window.gb62Icon('clipboard',19):'')+'</span><div><small>AVAILABLE ASSESSMENTS</small><strong>'+available.length+'</strong><span>Ready for you to take</span></div></article>'+
          '<article class="gb61-stat-card"><span class="gb61-stat-icon green">'+(window.gb62Icon?window.gb62Icon('check',19):'')+'</span><div><small>SUBMITTED ASSESSMENTS</small><strong>'+results.length+'</strong><span>Recorded attempts</span></div></article>'+
          '<article class="gb61-stat-card"><span class="gb61-stat-icon gold">'+(window.gb62Icon?window.gb62Icon('book-open',19):'')+'</span><div><small>ACADEMY COURSES</small><strong>'+courseCount+'</strong><span>Active enrolments</span></div></article>'+
          '<article class="gb61-stat-card"><span class="gb61-stat-icon violet">'+(window.gb62Icon?window.gb62Icon('chart',19):'')+'</span><div><small>AVERAGE RECENT SCORE</small><strong>'+(results.length?average+'%':'—')+'</strong><span>'+(results.length?'Across recent attempts':'Complete an assessment to begin')+'</span></div></article>'+
        '</div>'+
        '<div class="gb61-section-heading"><div><span class="gb61-kicker">QUICK ACCESS</span><h2>Your learning spaces</h2><p>Choose where you would like to continue.</p></div></div>'+
        '<div class="gb61-quick-grid">'+
          '<button type="button" class="gb61-quick-card" onclick="studentAccountNavigate(\'assessments\')"><span class="gb61-quick-icon blue">'+(window.gb62Icon?window.gb62Icon('clipboard',18):'')+'</span><strong>Assessments</strong><small>Open tests assigned to you</small><b>Explore <i>→</i></b></button>'+
          ''+
          '<button type="button" class="gb61-quick-card" onclick="studentAccountNavigate(\'pools\')"><span class="gb61-quick-icon amber">'+(window.gb62Icon?window.gb62Icon('puzzle',18):'')+'</span><strong>Question Pools</strong><small>Practise by topic</small><b>Practise <i>→</i></b></button>'+
          '<button type="button" class="gb61-quick-card" onclick="studentAccountNavigate(\'my-academy\')"><span class="gb61-quick-icon violet">'+(window.gb62Icon?window.gb62Icon('book-open',18):'')+'</span><strong>My Academy</strong><small>Continue your courses</small><b>Learn <i>→</i></b></button>'+
        '</div>'+
        '<div class="gb61-dashboard-two-col">'+
          '<section class="gb61-panel gb61-courses-panel"><div class="gb61-panel-heading"><div><span class="gb61-kicker">YOUR LEARNING</span><h2>Continue your courses</h2><p>Pick up where you left off.</p></div><button type="button" class="gb61-text-link" onclick="studentAccountNavigate(\'my-academy\')">View all →</button></div>'+coursePanel+'</section>'+
          '<section class="gb61-panel gb61-performance-panel"><div class="gb61-panel-heading"><div><span class="gb61-kicker">YOUR PERFORMANCE</span><h2>Performance snapshot</h2><p>Your latest assessment scores.</p></div><button type="button" class="gb61-text-link" onclick="studentAccountNavigate(\'results\')">Details →</button></div>'+studentWorkspacePerformanceChart(results)+'</section>'+
        '</div>'+
        '<section class="gb61-panel gb61-discovery-panel">'+studentWorkspaceDiscoveryBlocks()+'</section>'+
        '<section class="gb61-panel gb61-recent-panel"><div class="gb61-panel-heading"><div><span class="gb61-kicker">RECENT ACTIVITY</span><h2>Latest results</h2><p>Your submitted assessments and released scores.</p></div><button type="button" class="gb61-text-link" onclick="studentAccountNavigate(\'results\')">View results →</button></div>'+resultPanel+'</section>'+
        (state.studentDashboardError?dataWarning('Your dashboard could not be refreshed.',state.studentDashboardError,'studentAccountNavigate(\'dashboard\')'):'')+
      '</section>'
    );
  }

  function studentAccountDashboardError(){
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('STUDENT WORKSPACE','Your dashboard could not be loaded','Your account is still signed in. Check your connection and try loading your dashboard again.')+
      dataWarning('Dashboard unavailable',state.studentDashboardError||'Your student information could not be loaded.','studentAccountNavigate(\'dashboard\')')+
      '<button type="button" class="gb-btn gb-btn-outline" onclick="studentAccountLogout()">Sign out</button></section>');
  }

  function studentAccountAssessmentsPage(){
    var assessments=(state.studentAccountData&&state.studentAccountData.assessments||[]).filter(function(q){return q.status==='published';});
    var availableCount=assessments.filter(function(q){return openAssessmentPhase(q)==='Available';}).length;
    var scheduledCount=assessments.filter(function(q){return openAssessmentPhase(q)==='Scheduled';}).length;
    var closedCount=assessments.filter(function(q){return openAssessmentPhase(q)==='Closed';}).length;
    var cards=assessments.map(function(q){
      var phase=openAssessmentPhase(q);
      return '<article class="gb-student-assessment-card"><div class="gb-student-assessment-top"><span class="gb-student-assessment-icon">▤</span><span class="gb-student-status '+(phase==='Available'?'active':phase==='Closed'?'closed':'scheduled')+'">'+phase+'</span></div><h3>'+esc(q.title)+'</h3><p>'+esc(q.description||'Online assessment')+'</p><div class="gb-student-assessment-meta"><span>◷ '+(Number(q.duration)||0)+' minutes</span><span>Pass mark '+(Number(q.pass_mark)||0)+'%</span></div>'+(q.access&&q.access.starts_at?'<small class="gb-student-assessment-window">Opens: '+esc(formatDateTime(q.access.starts_at))+'</small>':'')+(q.access&&q.access.ends_at?'<small class="gb-student-assessment-window">Closes: '+esc(formatDateTime(q.access.ends_at))+'</small>':'')+'<button type="button" class="gb-btn gb-btn-navy" '+(phase!=='Available'?'disabled':'')+' onclick="studentAccountOpenAssessment(\''+escAttr(q.slug)+'\')">'+(phase==='Available'?'Open assessment →':phase==='Scheduled'?'Not open yet':'Assessment closed')+'</button></article>';
    }).join('');
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('ASSESSMENT CENTRE','Assigned assessments','These examinations have been made available to your learner account. Open an available test when you are ready.')+
      '<div class="gb-student-page-summary"><span>'+assessments.length+' assigned assessments · '+availableCount+' open · '+scheduledCount+' scheduled · '+closedCount+' closed</span><small>Each assessment is shown according to your access window.</small></div>'+
      (cards?'<div class="gb-student-assessment-grid">'+cards+'</div>':'<div class="gb-portal-empty"><span>▤</span><strong>No assessments are currently available to your account</strong><p>Assessments assigned to you or made available to signed-in learners will appear here when published.</p></div>')+
      '</section>');
  }

  function studentAccountCataloguePage(kind){
    var isLibrary=kind==='libraries';
    var title=isLibrary?'CBT Library':'Question Pools';
    var rows=state.studentLearningCatalogue&&state.studentLearningCatalogue[kind]||[];
    var content='';
    if(state.studentLearningCatalogueLoading&&!state.studentLearningCatalogue){
      content='<div class="gb-portal-loading"><span class="gb63-small-loading" aria-label="Loading"></span><span>Loading...</span></div>';
    }else if(state.studentLearningCatalogueError){
      content=dataWarning('We could not load '+title.toLowerCase()+'.',state.studentLearningCatalogueError,'loadStudentLearningCatalogue(true)');
    }else if(rows.length){
      content='<div class="gb-student-resource-grid">'+rows.map(function(item){
        var count=isLibrary?Number(item.assessmentCount)||0:Number(item.topicCount)||0;
        var needsCode=item.accessMode==='private';
        return '<article class="gb-student-resource-card"><div class="gb-student-resource-icon">'+(isLibrary?'▦':'🧩')+'</div><span class="gb-portal-kicker">'+(isLibrary?'CBT COLLECTION':'TOPIC PRACTICE')+'</span><span class="gb-student-resource-access '+(needsCode?'private':'public')+'">'+(needsCode?'🔒 ACCESS CODE REQUIRED':'OPEN ACCESS')+'</span><h2>'+esc(item.name)+'</h2><p>'+esc(item.description||(isLibrary?'A collection of published assessments.':'Study questions and timed practice organised by topic.'))+'</p><div class="gb-student-resource-meta"><strong>'+count+'</strong><small>'+(isLibrary?'available assessments':'topics')+'</small></div><button type="button" class="gb-btn gb-btn-navy" onclick="'+(isLibrary?'studentAccountOpenLibrary':'studentAccountOpenPool')+'(\''+escAttr(item.slug)+'\')">'+(needsCode?'Enter access code':isLibrary?'Open library':'Explore topics')+' →</button></article>';
      }).join('')+'</div>';
    }else{
      content='<div class="gb-portal-empty"><span>'+(isLibrary?'▦':'🧩')+'</span><strong>No '+esc(title.toLowerCase())+' are available yet</strong><p>Published resources will appear here when they are made available for student access.</p></div>';
    }
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading(isLibrary?'ASSESSMENT COLLECTIONS':'TOPIC PRACTICE',title,isLibrary?'Browse CBT collections and open an assessment from a library.':'Choose a question pool to study by topic or practise under timed conditions.')+content+'</section>');
  }

  function openStudentAcademyCatalogue(){
    state.studentPortalPage='';
    portalGo('academy');
  }
  function openStudentAcademyProgramme(programmeId){
    state.studentPortalPage='';
    portalGo('programme',{programmeId:programmeId});
  }
  function studentOpenCourseFromAcademy(courseId){
    studentAccountOpenCourse(courseId);
  }
  function studentAccountAcademyPage(){
    var courses=state.studentAcademyData&&state.studentAcademyData.courses||[];
    var programmes=state.studentAcademyData&&state.studentAcademyData.programmes||[];
    var subscriptions=state.studentAcademyData&&state.studentAcademyData.programmeSubscriptions||[];
    var content='';
    if(state.studentAcademyLoading){
      content='<div class="gb-portal-loading"><span class="gb63-small-loading" aria-label="Loading"></span><span>Loading...</span></div>';
    }else if(state.studentAcademyError){
      content=dataWarning('Your Academy enrolments could not be loaded.',state.studentAcademyError,'loadStudentAcademyData(true)');
    }else if(programmes.length||courses.some(function(course){return !course.portal_programme_id;})){
      var programmeCards=programmes.map(function(programme){
        var programmeCourses=courses.filter(function(course){return String(course.portal_programme_id)===String(programme.id);});
        var privateProgramme=programme.access_mode==='private';
        var programmeSubscriptionRows=subscriptions.filter(function(item){return String(item.programmeId||'')===String(programme.id);});
        var subscription=programmeSubscriptionRows.find(function(item){return item.status==='active';})||
          programmeSubscriptionRows.find(function(item){return item.status==='scheduled';})||
          programmeSubscriptionRows.find(function(item){return item.status==='pending';})||
          programmeSubscriptionRows[0]||null;
        var pendingRenewal=programmeSubscriptionRows.some(function(item){return item.status==='pending';});
        var status=privateProgramme?(subscription?.status||'active'):'public';
        var daysToExpiry=subscription&&subscription.endsAt&&status==='active'
          ?Math.ceil((Date.parse(subscription.endsAt)-Date.now())/86400000):null;
        var expiresSoon=Number.isFinite(daysToExpiry)&&daysToExpiry>=0&&daysToExpiry<=7;
        var expiryNotice=privateProgramme&&status==='active'&&subscription?.endsAt
          ?(expiresSoon?'<div class="gb-student-subscription-expiry soon" role="status"><strong>Subscription expires in '+daysToExpiry+' day'+(daysToExpiry===1?'':'s')+'.</strong> Renew now to avoid losing access.</div>':'<small class="gb-student-subscription-expiry">Access ends '+esc(formatDateTime(subscription.endsAt))+'</small>')
          :'';
        var renewalNotice=pendingRenewal&&status==='active'
          ?'<small class="gb-student-subscription-pending">A renewal payment is awaiting verification. Your current access remains active.</small>':'';
        var statusLabel=status==='pending'?'Payment pending':status==='expired'?'Subscription expired':status==='scheduled'?'Renewal scheduled':status==='active'?'Access active':'Public programme';
        var active=status==='active'||!privateProgramme;
        var topics=programmeCourses.reduce(function(total,course){return total+(Number(course.totalTopics)||0);},0);
        var complete=programmeCourses.reduce(function(total,course){return total+(Number(course.completedTopics)||0);},0);
        var percent=topics?Math.round(complete/topics*100):0;
        var terms=privateProgramme?'₦'+(Number(programme.price_kobo||0)/100).toLocaleString('en-NG')+' · '+(Number(programme.subscription_days)||0)+' days':'Free public access';
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover">🎓</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">ACADEMY PROGRAMME</span><h3>'+esc(programme.name)+'</h3><p>'+esc(programme.description||'Your programme learning space.')+'</p><div class="gb-student-course-progress"><span style="width:'+percent+'%"></span></div><small>'+programmeCourses.length+' subject(s) · '+complete+'/'+topics+' topics completed</small><small>'+esc(terms)+' · '+esc(statusLabel)+'</small>'+expiryNotice+renewalNotice+'<button type="button" class="gb-btn gb-btn-navy" onclick="openStudentAcademyProgramme(&quot;'+escAttr(programme.id)+'&quot;)">'+(expiresSoon?'Renew programme →':active?'Open programme →':status==='pending'?'View payment status →':'Renew programme →')+'</button></div></article>';
      }).join('');
      var visibleProgrammeIds=new Set(programmes.map(function(programme){return String(programme.id);}));
      var subscriptionCards=subscriptions.filter(function(item){return item.programmeId&&!visibleProgrammeIds.has(String(item.programmeId));}).map(function(item){
        var status=item.status||'pending';
        var statusLabel=status==='pending'?'Awaiting payment verification':status==='expired'?'Subscription expired':status==='scheduled'?'Renewal scheduled':'Subscription status: '+status;
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover">🎓</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">PROGRAMME SUBSCRIPTION</span><h3>'+esc(item.programmeName||item.planName||'Academy programme')+'</h3><p>'+esc(statusLabel)+'</p><small>'+(item.endsAt?'Ends '+esc(formatDateTime(item.endsAt)):'Access period pending')+'</small><button type="button" class="gb-btn gb-btn-outline" onclick="openStudentAcademyProgramme(&quot;'+escAttr(item.programmeId)+'&quot;)">'+(status==='expired'?'Renew programme →':status==='pending'?'View payment status →':'Open programme →')+'</button></div></article>';
      }).join('');
      var legacyCourses=courses.filter(function(course){return !course.portal_programme_id;}).map(function(course){
        var completed=Number(course.completedTopics)||0,total=Number(course.totalTopics)||0;
        var percent=total?Math.round(completed/total*100):0;
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover">'+(course.cover_image_url?'<img src="'+escAttr(course.cover_image_url)+'" alt="">':'🎓')+'</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">ACADEMY COURSE</span><h3>'+esc(course.title)+'</h3><p>'+esc(course.description||'Continue your guided learning.')+'</p><div class="gb-student-course-progress"><span style="width:'+percent+'%"></span></div><small>'+completed+'/'+total+' topics completed</small><button type="button" class="gb-btn gb-btn-navy" onclick="studentOpenCourseFromAcademy(&quot;'+escAttr(course.id)+'&quot;)">Continue learning →</button></div></article>';
      }).join('');
      content='<div class="gb-student-course-grid">'+programmeCards+subscriptionCards+legacyCourses+'</div>';
    }else if(subscriptions.length){
      content='<div class="gb-student-course-grid">'+subscriptions.map(function(item){
        var status=item.status||'pending';
        var statusLabel=status==='pending'?'Awaiting payment verification':status==='expired'?'Subscription expired':status==='scheduled'?'Renewal scheduled':'Subscription status: '+status;
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover">🎓</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">PROGRAMME SUBSCRIPTION</span><h3>'+esc(item.programmeName||item.planName||'Academy programme')+'</h3><p>'+esc(statusLabel)+'</p><small>'+(item.endsAt?'Ends '+esc(formatDateTime(item.endsAt)):'Access period pending')+'</small><button type="button" class="gb-btn gb-btn-outline" onclick="openStudentAcademyCatalogue()">View programme →</button></div></article>';
      }).join('')+'</div>';
    }else{
      content='<div class="gb-portal-empty"><span>🎓</span><strong>You do not have an active Academy programme yet</strong><p>Browse public programmes or view private programme prices and subscription terms. A private programme unlocks its subjects, topics, learning materials and assigned assessments after payment is verified.</p><button type="button" class="gb-btn gb-btn-outline" onclick="openStudentAcademyCatalogue()">Browse Academy programmes →</button></div>';
    }
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('GIFTED BRAINZ ACADEMY','My Academy','Your programmes, subjects, administrator-confirmed topic completion and learning resources.')+content+'</section>');
  }


    async function loadStudentResultsPage(page,showLoading){
    if(state.studentResultsLoading)return;
    var targetPage=Math.max(0,Number(page)||0);
    var pageSize=20;
    var requestId=(Number(state.studentResultsRequestId)||0)+1;
    state.studentResultsRequestId=requestId;
    state.studentResultsPage=targetPage;
    state.studentResultsLoading=true;
    state.studentResultsError='';
    state.studentResultsLoaded=false;
    if(showLoading)render();
    try{
      var response=await api('student-results',{query:{offset:targetPage*pageSize,limit:pageSize},feedback:showLoading?'compact':'none'});
      if(requestId!==state.studentResultsRequestId||!studentAuth.token)return;
      state.studentResultsRows=Array.isArray(response.results)?response.results:[];
      state.studentResultsHasMore=Boolean(response.hasMore);
      state.studentResultsLoaded=true;
    }catch(error){
      if(requestId!==state.studentResultsRequestId)return;
      if(handleStudentSessionError(error))return;
      state.studentResultsRows=[];
      state.studentResultsHasMore=false;
      state.studentResultsError=error.message||'Your results could not be loaded.';
    }finally{
      if(requestId===state.studentResultsRequestId){
        state.studentResultsLoading=false;
        if(state.studentPortalPage==='results')render();
      }
    }
  }


  function studentAccountResultsPage(){
    var rows=state.studentResultsRows||[];
    var page=Number(state.studentResultsPage)||0;
    var pageSize=20;
    var content='';
    if(state.studentResultsLoading&&!state.studentResultsLoaded){
      content='<div class="gb-portal-loading"><img src="assets/icon.png" alt=""><span>Loading your results…</span></div>';
    }else if(state.studentResultsError){
      content=dataWarning('Your results could not be loaded.',state.studentResultsError,'loadStudentResultsPage('+page+',true)')+(page>0?'<button type="button" class="gb-btn gb-btn-outline" onclick="loadStudentResultsPage('+(page-1)+',true)">← Return to previous page</button>':'');
    }else if(rows.length){
      var list=rows.map(function(row){
        return '<article><div><strong>'+esc(row.quizTitle)+'</strong><small>'+esc(formatDateTime(row.submitted_at))+' · '+esc(scoreOverTotalLabel(row.score,row.total))+' · Attempt '+(Number(row.attempt_no)||1)+'</small></div><span class="gb-student-result-score">'+Math.round(Number(row.percent)||0)+'%</span>'+(row.resultAvailable?'<a class="gb-student-result-tag pass" href="'+location.pathname+'?resultToken='+encodeURIComponent(row.resultToken)+'">View result & review →</a>':'<span class="gb-student-result-tag retry">Awaiting release</span>');
      }).join('');
      var rangeStart=page*pageSize+1;
      var rangeEnd=page*pageSize+rows.length;
      content='<div class="gb-student-results-list gb-student-results-full">'+list+'</div>'+
        '<div class="gb-student-results-pagination"><span>Showing attempts '+rangeStart+'–'+rangeEnd+'</span><div><button type="button" class="gb-btn gb-btn-outline" '+(page===0?'disabled':'')+' onclick="loadStudentResultsPage('+(page-1)+',true)">← Previous</button><span>Page '+(page+1)+'</span><button type="button" class="gb-btn gb-btn-outline" '+(!state.studentResultsHasMore?'disabled':'')+' onclick="loadStudentResultsPage('+(page+1)+',true)">Next →</button></div></div>';
    }else{
      content='<div class="gb-student-empty-results">'+(page>0?'No more results are available on this page.':'No submitted assessment results are recorded for this account yet.')+'</div>'+(page>0?'<button type="button" class="gb-btn gb-btn-outline" onclick="loadStudentResultsPage('+(page-1)+',true)">← Return to previous page</button>':'');
    }
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('YOUR PERFORMANCE','Results centre','Your full assessment history. Open a released result to see your score, corrections and available feedback.')+
      '<div class="gb-student-page-summary"><span>Assessment history</span><small>Results appear here only after they have been released by Gifted Brainz.</small></div>'+content+'</section>');
  }
  function studentAccountServicesPage(){
    var content=state.studentEngagementError?dataWarning('Student services could not be loaded.',state.studentEngagementError,'loadStudentEngagementData(true)'):studentEngagementDashboard();
    return portalShell('<section class="gb-student-workspace-page">'+content+'</section>');
  }

  function studentAccountProfilePage(){
    var student=state.studentAccountData&&state.studentAccountData.student||{};
    var groups=state.studentAccountData&&state.studentAccountData.groups||[];
    var groupNames=groups.length?groups.map(function(g){return esc(g.name);}).join(', '):'No learning group assigned';
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('YOUR ACCOUNT','Student profile','Your registered learner details and group memberships. Contact the administrator if any information needs to be corrected.')+
      '<div class="gb-student-profile-card"><div class="gb-student-profile-avatar">'+esc((student.fullName||'S').trim().slice(0,1).toUpperCase())+'</div><div><h2>'+esc(student.fullName||'Student')+'</h2><p>'+esc(student.email||'')+'</p><span class="gb-student-code-pill">'+esc(student.studentCode||'Student account')+'</span></div></div>'+
      '<div class="gb-student-profile-details"><article><small>FULL NAME</small><strong>'+esc(student.fullName||'—')+'</strong></article><article><small>EMAIL ADDRESS</small><strong>'+esc(student.email||'—')+'</strong></article><article><small>PHONE NUMBER</small><strong>'+esc(student.phone||'Not provided')+'</strong></article><article><small>STUDENT CODE</small><strong>'+esc(student.studentCode||'—')+'</strong></article><article class="gb-student-profile-wide"><small>LEARNING GROUPS</small><strong>'+groupNames+'</strong></article></div>'+
      '<div class="gb-student-data-warning"><strong>Need to update your details or reset your password?</strong><p>Contact the Gifted Brainz administrator so your account changes can be verified and recorded securely.</p><button type="button" class="gb-btn gb-btn-navy" onclick="studentAccountNavigate(\'services\')">Contact support →</button></div>'+
      '</section>');
  }

  function studentReturnToWorkspace(){
    state.studentQuiz=null;
    state.studentPool=null;
    state.studentPoolStage='topics';
    state.studentPortalPage='loading';
    render();
    loadStudentAccountDashboard();
  }
  function studentWorkspaceReturnButton(){
    return studentAuth.token?'<button type="button" class="gb-back-link gb-student-return-link" onclick="studentReturnToWorkspace()">← Back to student workspace</button>':'';
  }

  function studentWorkspaceLoadingMarkup(){
    return '<main class="gb63-loader-screen"><section class="gb63-loader-card"><div class="gb63-loader-emblem"><img src="assets/icon.png" alt="Gifted Brainz"></div><span class="gb63-loader-brand">GIFTED BRAINZ</span><h1 class="gb63-loader-title">Opening your student portal…</h1><div class="gb63-loader-progress"><i></i></div></section></main>';
  }
  function renderStudentAccountPage(){
    if(state.studentPortalPage==='loading'){
      app.innerHTML=studentWorkspaceLoadingMarkup();
      return;
    }
    if(state.studentPortalPage==='dashboard-error'){app.innerHTML=studentAccountDashboardError();renderMath(app);return;}
    if(state.studentPortalPage==='dashboard'&&state.studentAccountData){app.innerHTML=studentAccountDashboard();renderMath(app);return;}
    if(state.studentPortalPage==='assessments'){app.innerHTML=studentAccountAssessmentsPage();renderMath(app);return;}
    if(state.studentPortalPage==='pools'){app.innerHTML=studentAccountCataloguePage('pools');renderMath(app);return;}
    if(state.studentPortalPage==='my-academy'){app.innerHTML=studentAccountAcademyPage();renderMath(app);return;}
    if(state.studentPortalPage==='results'){app.innerHTML=studentAccountResultsPage();renderMath(app);return;}
    if(state.studentPortalPage==='services'){app.innerHTML=studentAccountServicesPage();renderMath(app);return;}
    if(state.studentPortalPage==='profile'){app.innerHTML=studentAccountProfilePage();renderMath(app);return;}
    if(state.studentPortalPage==='course'&&state.studentAcademyData){app.innerHTML=studentCourseWorkspace();renderMath(app);return;}
    if(state.studentPortalPage==='denied'){app.innerHTML=studentAccountAccessDenied();return;}
    app.innerHTML=studentAccountLogin();
    if((window.gb59AuthMode||'signin')==='signin')gb59PrepareGoogleSignIn();
  }

  function studentAccountOpenLibrary(slug){
    if(!slug)return;
    location.assign(location.pathname+'?library='+encodeURIComponent(slug));
  }
  function studentAccountOpenPool(slug){
    if(!slug)return;
    location.assign(location.pathname+'?pool='+encodeURIComponent(slug));
  }

  var originalStudentAccountLogout=studentAccountLogout;
  async function studentWorkspaceLogout(){
    resetStudentWorkspaceCache();
    state.portalBrowseMode=false;
    state.studentPortalError='';
    return originalStudentAccountLogout();
  }

  // Publish as browser functions for existing inline actions and the main app.
  window.portalHeader=workspaceHeader;
  window.studentAccountLogout=studentWorkspaceLogout;
  window.renderStudentAccountPage=renderStudentAccountPage;
  window.studentAccountDashboard=studentAccountDashboard;
  window.studentAccountDashboardError=studentAccountDashboardError;
  window.studentAccountNavigate=studentAccountNavigate;
  window.studentOpenLearningCatalogue=studentOpenLearningCatalogue;
  window.loadStudentLearningCatalogue=loadStudentLearningCatalogue;
  window.loadStudentResultsPage=loadStudentResultsPage;
  window.loadStudentEngagementData=loadStudentEngagementData;
  window.loadStudentAcademyData=loadStudentAcademyData;
  window.loadStudentAccountDashboard=loadStudentAccountDashboard;
  window.studentReturnToWorkspace=studentReturnToWorkspace;
  window.studentWorkspaceReturnButton=studentWorkspaceReturnButton;
  window.studentAccountOpenLibrary=studentAccountOpenLibrary;
  window.studentAccountOpenPool=studentAccountOpenPool;
  window.openStudentAcademyCatalogue=openStudentAcademyCatalogue;
  window.openStudentAcademyProgramme=openStudentAcademyProgramme;
  window.studentOpenCourseFromAcademy=studentOpenCourseFromAcademy;

  // Keep the account view usable when the overlay is opened after a previous
  // script has already rendered the public landing page.
  if(state.studentPortalPage&&state.studentPortalPage!=='login')renderStudentAccountPage();
})();
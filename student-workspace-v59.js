/* Gifted Brainz student workspace v59.9.0
 * A dedicated student navigation and page structure, kept separate from the
 * administrator workspace and public marketing catalogue.
 */
(function(){
  Object.assign(state,{
    studentPendingPage:state.studentPendingPage||'',
    studentProgrammeId:state.studentProgrammeId||'',
    studentSubjectCourseId:state.studentSubjectCourseId||'',
    studentTopicId:state.studentTopicId||'',
    studentResourceType:state.studentResourceType||'',
    studentResourceId:state.studentResourceId||'',
    studentFlashcardSessions:state.studentFlashcardSessions||{},
    studentLearningCatalogue:state.studentLearningCatalogue||null,
    studentLearningCatalogueLoading:false,
    studentLearningCatalogueError:'',
    studentEngagementError:state.studentEngagementError||'',
    studentAcademyError:state.studentAcademyError||'',
    studentProgrammeAccessLoading:false,
    studentProgrammeAccessError:'',
    studentProgrammePasswordSubmitting:false,
    studentProgrammeAccessGrant:state.studentProgrammeAccessGrant||null,
    studentResultsRows:state.studentResultsRows||[],
    studentResultsPage:Number(state.studentResultsPage)||0,
    studentResultsHasMore:Boolean(state.studentResultsHasMore),
    studentResultsLoading:false,
    studentResultsError:'',
    studentResultsLoaded:false,
    studentResultsRequestId:Number(state.studentResultsRequestId)||0,
    studentMistakeBook:state.studentMistakeBook||null,
    studentMistakeBookLoading:false,
    studentMistakeBookError:'',
    studentTutorMessages:Array.isArray(state.studentTutorMessages)?state.studentTutorMessages:[],
    studentTutorSubject:state.studentTutorSubject||'General',
    studentTutorTopic:state.studentTutorTopic||'',
    studentTutorBusy:false,
    studentTutorError:'',
    studentPersonalFlashcards:Array.isArray(state.studentPersonalFlashcards)?state.studentPersonalFlashcards:[],
    studentPersonalFlashcardsLoaded:Boolean(state.studentPersonalFlashcardsLoaded),
    studentPersonalFlashcardsLoading:false,
    studentPersonalFlashcardsError:'',
    studentPersonalFlashcardsSaving:false,
    studentPersonalFlashcardReviewId:'',
    studentPersonalFlashcardArchiveId:'',
    studentPersonalFlashcardFaces:state.studentPersonalFlashcardFaces||{},
    studentPersonalFlashcardDraft:state.studentPersonalFlashcardDraft||{id:'',subject:'General',topic:'',front:'',back:''},
    studentDashboardError:''
  });

  function workspaceHeader(){
    var workspacePages=['dashboard','dashboard-error','assessments','libraries','pools','my-academy','programme','subject','topic','resource','results','preparation','services','profile','course'];
    var preview=Boolean(!studentAuth.token&&state.studentProgrammePreview&&state.studentPortalPage==='programme');
    var active=Boolean((studentAuth.token||preview)&&workspacePages.indexOf(state.studentPortalPage)>=0);
    if(!active){
      var brand=portalBrand();
      return '<header class="gb-portal-header"><button type="button" class="gb-portal-brand" onclick="portalGo(\'home\')"><img src="assets/icon.png" alt="Gifted Brainz logo"><span><strong>'+esc(brand.name)+'</strong><small>'+esc(brand.subtitle)+'</small></span></button><nav class="gb-portal-nav" aria-label="Main navigation"><button type="button" class="'+(state.portalPage==='home'?'active':'')+'" onclick="portalGo(\'home\')">Home</button><button type="button" class="'+(['assessments','exam','subject'].indexOf(state.portalPage)>=0?'active':'')+'" onclick="portalGo(\'assessments\')">Assessment Centre</button><button type="button" class="'+(['academy','programme','course'].indexOf(state.portalPage)>=0?'active':'')+'" onclick="portalGo(\'academy\')">Academy</button><button type="button" onclick="studentOpenLearningCatalogue(\'pools\')">Question Pools</button></nav><div class="gb-portal-actions"><button type="button" class="gb-portal-student" onclick="openStudentAccount()">'+(studentAuth.token?'My dashboard':'Student sign in')+'</button><button type="button" class="gb-portal-admin" onclick="openAdminLogin()">Administrator </button></div></header>';
    }
    if(preview){
      return '<aside class="gb61-sidebar gb61-preview-sidebar" aria-label="Student workspace programme preview">'+
        '<div class="gb61-sidebar-header"><a class="gb61-sidebar-brand" href="'+location.pathname+'"><img src="assets/icon.png" alt="Gifted Brainz"><span><strong>GIFTED BRAINZ</strong><small>STUDENT WORKSPACE</small></span></a><button type="button" class="gb61-mobile-nav-toggle" aria-label="Open student navigation" aria-expanded="false" aria-controls="gb61StudentNav" onclick="studentWorkspaceMenuToggle(this)"><span class="gb61-menu-glyph" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon('menu',18):'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>')+'</span><span class="gb61-menu-toggle-label">Menu</span></button></div>'+
        '<div class="gb61-sidebar-profile"><div class="gb61-avatar">G</div><div><strong>Guest learner</strong><small>Programme preview</small></div><span class="gb61-profile-dot" aria-hidden="true"></span></div>'+
        '<nav class="gb61-sidebar-nav" id="gb61StudentNav" aria-label="Programme navigation"><div class="gb61-nav-group"><span class="gb61-nav-label">LEARNING</span><button type="button" class="gb61-nav-item active" aria-current="page"><span class="gb61-nav-icon" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon('book-open',16):'')+'</span><span>Programme details</span><i aria-hidden="true"></i></button></div></nav>'+
      '</aside>';
    }
    var student=state.studentAccountData&&state.studentAccountData.student||state.studentAccount||{};
    var name=String(student.fullName||'Student').trim()||'Student';
    var initials=name.split(/\s+/).filter(Boolean).slice(0,2).map(function(part){return part.charAt(0).toUpperCase();}).join('')||'S';
    var groups=[
      {label:'OVERVIEW',items:[['dashboard','grid','Dashboard']]},
      {label:'LEARNING',items:[['assessments','clipboard','Assessments'],['libraries','book-open','CBT Library'],['pools','puzzle','Question Pools'],['my-academy','book-open','My Academy']]},
      {label:'MY PROGRESS',items:[['results','chart','Results'],['preparation','book-open','Preparation Centre']]},
      {label:'ACCOUNT',items:[['services','message','Support'],['profile','user','My Profile']]}
    ];
    var nav=groups.map(function(group){
      var items=group.items.map(function(item){
        var selected=state.studentPortalPage===item[0]||(state.studentPortalPage==='dashboard-error'&&item[0]==='dashboard')||(['course','programme','subject','topic','resource'].indexOf(state.studentPortalPage)>=0&&item[0]==='my-academy');
        return '<button type="button" class="gb61-nav-item'+(selected?' active':'')+'" '+(selected?'aria-current="page"':'')+' onclick="studentAccountNavigate(\''+item[0]+'\')"><span class="gb61-nav-icon" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon(item[1],16):'')+'</span><span>'+item[2]+'</span>'+(selected?'<i aria-hidden="true"></i>':'')+'</button>';
      }).join('');
      return '<div class="gb61-nav-group"><span class="gb61-nav-label">'+group.label+'</span>'+items+'</div>';
    }).join('');
    return '<aside class="gb61-sidebar" aria-label="Student workspace sidebar">'+
      '<div class="gb61-sidebar-header"><a class="gb61-sidebar-brand" href="'+location.pathname+'"><img src="assets/icon.png" alt="Gifted Brainz"><span><strong>GIFTED BRAINZ</strong><small>STUDENT WORKSPACE</small></span></a><button type="button" class="gb61-mobile-nav-toggle" aria-label="Open student navigation" aria-expanded="false" aria-controls="gb61StudentNav" onclick="studentWorkspaceMenuToggle(this)"><span class="gb61-menu-glyph" aria-hidden="true">'+(window.gb62Icon?window.gb62Icon('menu',18):'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>')+'</span><span class="gb61-menu-toggle-label">Menu</span></button></div>'+
      '<div class="gb61-sidebar-profile"><div class="gb61-avatar">'+esc(initials)+'</div><div><strong>'+esc(name)+'</strong><small>Student account</small></div><span class="gb61-profile-dot" aria-hidden="true"></span></div>'+
      '<nav class="gb61-sidebar-nav" id="gb61StudentNav" aria-label="Student workspace navigation">'+nav+'</nav>'+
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
      return '<article class="gb59-discovery-card"><div class="gb59-discovery-card-top"><span class="gb59-discovery-icon">📋</span><em>'+esc(label)+'</em></div>'+
        '<strong>'+esc(quiz.title)+'</strong><p>'+esc(quiz.description||'Published assessment')+'</p>'+
        '<small>'+(Number(quiz.duration)||0)+' minutes · Pass mark '+(Number(quiz.pass_mark)||0)+'%</small>'+
        '<button type="button" class="gb-btn gb-btn-navy" onclick="studentAccountOpenAssessment(&quot;'+escAttr(quiz.slug)+'&quot;)">Open assessment </button></article>';
    }
    return '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">PICK UP WHERE YOU LEFT OFF</span><h2>Recently accessed assessments</h2></div></div>'+
      (recent.length?'<div class="gb59-discovery-grid">'+recent.map(function(quiz){return card(quiz,'RECENTLY OPENED');}).join('')+'</div>':'<div class="gb59-discovery-empty">Assessments you open will appear here for quick access.</div>')+
      '</section>'+
      '<section class="gb59-discovery-section"><div class="gb59-discovery-heading"><div><span class="gb-portal-kicker">FRESH FROM GIFTED BRAINZ</span><h2>Recently published assessments</h2></div><button type="button" class="gb-text-link" onclick="state.studentPortalPage=\'\';portalGo(\'assessments\')">Browse all examinations </button></div>'+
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
    state.studentProgrammeId='';
    state.studentProgrammeAccessGrant=null;
    state.studentSubjectCourseId='';
    state.studentTopicId='';
    state.studentResourceType='';
    state.studentResourceId='';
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

  function studentAccountMenuClose(sidebar){
    sidebar=sidebar||document.querySelector('.gb61-sidebar');
    if(sidebar)sidebar.classList.remove('gb61-menu-open');
    var button=sidebar&&sidebar.querySelector('.gb61-mobile-nav-toggle');
    if(button){button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Open student navigation');}
  }
  function studentWorkspaceMenuToggle(button){
    var sidebar=button&&button.closest('.gb61-sidebar');
    if(!sidebar)return;
    var isOpen=sidebar.classList.toggle('gb61-menu-open');
    button.setAttribute('aria-expanded',String(isOpen));
    button.setAttribute('aria-label',isOpen?'Close student navigation':'Open student navigation');
  }
  function studentAccountNavigate(page){
    studentAccountMenuClose();
    var allowed=['dashboard','assessments','libraries','pools','my-academy','results','preparation','services','profile'];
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
    if((page==='pools'||page==='libraries')&&!state.studentLearningCatalogue&&!state.studentLearningCatalogueLoading)loadStudentLearningCatalogue(true);
    if(page==='my-academy'&&!state.studentAcademyData&&!state.studentAcademyLoading)loadStudentAcademyData(true);
    if(page==='services'&&!state.studentEngagementData&&!state.studentEngagementLoading)loadStudentEngagementData(true);
    if(page==='results')loadStudentResultsPage(0,true);
    if(page==='preparation'&&!state.studentMistakeBook&&!state.studentMistakeBookLoading)loadStudentMistakeBook(true);
    if(page==='preparation'&&!state.studentStudyPlanLoaded&&!state.studentStudyPlanLoading)loadStudentStudyPlan(false);
    if(page==='preparation'&&!state.studentPersonalFlashcardsLoaded&&!state.studentPersonalFlashcardsLoading)loadStudentPersonalFlashcards(true);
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
      state.studentLearningCatalogue=await api('student-learning-catalogue',{feedback:'none'});
      state.studentLearningCatalogueError='';
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentLearningCatalogue=null;
      state.studentLearningCatalogueError=error.message||'The learning catalogue could not be loaded.';
    }finally{
      state.studentLearningCatalogueLoading=false;
      if(state.studentPortalPage==='pools'||state.studentPortalPage==='libraries')render();
    }
  }

  async function loadStudentEngagementData(showLoading){
    if(state.studentEngagementLoading)return;
    state.studentEngagementLoading=true;
    state.studentEngagementError='';
    if(showLoading)render();
    try{
      state.studentEngagementData=await api('student-engagement',{feedback:'none'});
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
      state.studentAcademyData=await api('student-academy',{feedback:'none'});
      state.studentAcademyError='';
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentAcademyData=null;
      state.studentAcademyError=error.message||'Academy information could not be loaded.';
    }finally{
      state.studentAcademyLoading=false;
      if(['course','programme','subject','topic','resource','my-academy','dashboard'].indexOf(state.studentPortalPage)>=0)render();
    }
  }

  async function loadStudentAccountDashboard(){
    state.studentDashboardError='';
    try{
      var data=await api('student-dashboard',{feedback:'none'});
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
        openStudentAcademyProgramme(programmeId);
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
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover">'+(course.cover_image_url?'<img src="'+escAttr(course.cover_image_url)+'" alt="">':'<span class="gb61-course-placeholder">'+(window.gb62Icon?window.gb62Icon('sparkles',22):'')+'</span>')+'</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">ACADEMY COURSE</span><h3>'+esc(course.title)+'</h3><p>'+esc(course.description||'Continue your guided learning programme.')+'</p><div class="gb-student-course-progress"><span style="width:'+progress+'%"></span></div><small>'+progress+'% complete · '+(Number(course.completedLessons)||0)+'/'+(Number(course.totalLessons)||0)+' lessons</small><button type="button" class="gb-btn gb-btn-navy" onclick="studentAccountOpenCourse(\''+escAttr(course.id)+'\')">Continue learning <b></b></button></div></article>';
      }).join('')+'</div>';
    }else{
      coursePanel='<div class="gb-portal-empty gb-account-academy-empty"><span>🎓</span><strong>You are not enrolled in an Academy course yet</strong><p>Explore available courses or check with the administrator about assigned enrolments.</p><button type="button" class="gb-btn gb-btn-outline" onclick="studentAccountNavigate(\'my-academy\')">Explore My Academy </button></div>';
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
        '<div class="gb61-dashboard-welcome"><div><span class="gb61-kicker">YOUR LEARNING OVERVIEW</span><h2>Welcome back, '+esc(firstName)+'.</h2><p>Here is what is happening in your learning space today.</p><div class="gb61-welcome-meta"><span><i></i> Your student workspace</span><span>Student code: <strong>'+esc(student.studentCode||'—')+'</strong></span></div></div><button type="button" class="gb61-profile-link" onclick="studentAccountNavigate(\'profile\')">View profile <b></b></button><div class="gb61-welcome-decoration" aria-hidden="true"><span>✨</span><i></i><b></b></div></div>'+
        '<div class="gb61-stat-grid">'+
          '<article class="gb61-stat-card"><span class="gb61-stat-icon blue">'+(window.gb62Icon?window.gb62Icon('clipboard',19):'')+'</span><div><small>AVAILABLE ASSESSMENTS</small><strong>'+available.length+'</strong><span>Ready for you to take</span></div></article>'+
          '<article class="gb61-stat-card"><span class="gb61-stat-icon green">'+(window.gb62Icon?window.gb62Icon('check',19):'')+'</span><div><small>SUBMITTED ASSESSMENTS</small><strong>'+results.length+'</strong><span>Recorded attempts</span></div></article>'+
          '<article class="gb61-stat-card"><span class="gb61-stat-icon gold">'+(window.gb62Icon?window.gb62Icon('book-open',19):'')+'</span><div><small>ACADEMY COURSES</small><strong>'+courseCount+'</strong><span>Active enrolments</span></div></article>'+
          '<article class="gb61-stat-card"><span class="gb61-stat-icon violet">'+(window.gb62Icon?window.gb62Icon('chart',19):'')+'</span><div><small>AVERAGE RECENT SCORE</small><strong>'+(results.length?average+'%':'—')+'</strong><span>'+(results.length?'Across recent attempts':'Complete an assessment to begin')+'</span></div></article>'+
        '</div>'+
        '<div class="gb61-section-heading"><div><span class="gb61-kicker">QUICK ACCESS</span><h2>Your learning spaces</h2><p>Choose where you would like to continue.</p></div></div>'+
        '<div class="gb61-quick-grid">'+
          '<button type="button" class="gb61-quick-card" onclick="studentAccountNavigate(\'assessments\')"><span class="gb61-quick-icon blue">'+(window.gb62Icon?window.gb62Icon('clipboard',18):'')+'</span><strong>Assessments</strong><small>Open tests assigned to you</small><b>Explore <i></i></b></button>'+
          ''+
          '<button type="button" class="gb61-quick-card" onclick="studentAccountNavigate(\'pools\')"><span class="gb61-quick-icon amber">'+(window.gb62Icon?window.gb62Icon('puzzle',18):'')+'</span><strong>Question Pools</strong><small>Practise by topic</small><b>Practise <i></i></b></button>'+
          '<button type="button" class="gb61-quick-card" onclick="studentAccountNavigate(\'my-academy\')"><span class="gb61-quick-icon violet">'+(window.gb62Icon?window.gb62Icon('book-open',18):'')+'</span><strong>My Academy</strong><small>Continue your courses</small><b>Learn <i></i></b></button>'+
        '</div>'+
        '<div class="gb61-dashboard-two-col">'+
          '<section class="gb61-panel gb61-courses-panel"><div class="gb61-panel-heading"><div><span class="gb61-kicker">YOUR LEARNING</span><h2>Continue your courses</h2><p>Pick up where you left off.</p></div><button type="button" class="gb61-text-link" onclick="studentAccountNavigate(\'my-academy\')">View all </button></div>'+coursePanel+'</section>'+
          '<section class="gb61-panel gb61-performance-panel"><div class="gb61-panel-heading"><div><span class="gb61-kicker">YOUR PERFORMANCE</span><h2>Performance snapshot</h2><p>Your latest assessment scores.</p></div><button type="button" class="gb61-text-link" onclick="studentAccountNavigate(\'results\')">Details </button></div>'+studentWorkspacePerformanceChart(results)+'</section>'+
        '</div>'+
        '<section class="gb61-panel gb61-discovery-panel">'+studentWorkspaceDiscoveryBlocks()+'</section>'+
        '<section class="gb61-panel gb61-recent-panel"><div class="gb61-panel-heading"><div><span class="gb61-kicker">RECENT ACTIVITY</span><h2>Latest results</h2><p>Your submitted assessments and released scores.</p></div><button type="button" class="gb61-text-link" onclick="studentAccountNavigate(\'results\')">View results </button></div>'+resultPanel+'</section>'+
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
      return '<article class="gb-student-assessment-card"><div class="gb-student-assessment-top"><span class="gb-student-assessment-icon">📋</span><span class="gb-student-status '+(phase==='Available'?'active':phase==='Closed'?'closed':'scheduled')+'">'+phase+'</span></div><h3>'+esc(q.title)+'</h3><p>'+esc(q.description||'Online assessment')+'</p><div class="gb-student-assessment-meta"><span>'+(window.gb62Icon?window.gb62Icon('clock',14):'')+' '+(Number(q.duration)||0)+' minutes</span><span>Pass mark '+(Number(q.pass_mark)||0)+'%</span></div>'+(q.access&&q.access.starts_at?'<small class="gb-student-assessment-window">Opens: '+esc(formatDateTime(q.access.starts_at))+'</small>':'')+(q.access&&q.access.ends_at?'<small class="gb-student-assessment-window">Closes: '+esc(formatDateTime(q.access.ends_at))+'</small>':'')+'<button type="button" class="gb-btn gb-btn-navy" '+(phase!=='Available'?'disabled':'')+' onclick="studentAccountOpenAssessment(\''+escAttr(q.slug)+'\')">'+(phase==='Available'?'Open assessment ':phase==='Scheduled'?'Not open yet':'Assessment closed')+'</button></article>';
    }).join('');
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('ASSESSMENT CENTRE','Assigned assessments','These examinations have been made available to your learner account. Open an available test when you are ready.')+
      '<div class="gb-student-page-summary"><span>'+assessments.length+' assigned assessments · '+availableCount+' open · '+scheduledCount+' scheduled · '+closedCount+' closed</span><small>Each assessment is shown according to your access window.</small></div>'+
      (cards?'<div class="gb-student-assessment-grid">'+cards+'</div>':'<div class="gb-portal-empty"><span>📋</span><strong>No assessments are currently available to your account</strong><p>Assessments assigned to you or made available to signed-in learners will appear here when published.</p></div>')+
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
        return '<article class="gb-student-resource-card"><div class="gb-student-resource-icon">'+(isLibrary?'🗂️':'🧩')+'</div><span class="gb-portal-kicker">'+(isLibrary?'CBT COLLECTION':'TOPIC PRACTICE')+'</span><span class="gb-student-resource-access '+(needsCode?'private':'public')+'">'+(needsCode?'🔒 ACCESS CODE REQUIRED':'OPEN ACCESS')+'</span><h2>'+esc(item.name)+'</h2><p>'+esc(item.description||(isLibrary?'A collection of published assessments.':'Study questions and timed practice organised by topic.'))+'</p><div class="gb-student-resource-meta"><strong>'+count+'</strong><small>'+(isLibrary?'available assessments':'topics')+'</small></div><button type="button" class="gb-btn gb-btn-navy" onclick="'+(isLibrary?'studentAccountOpenLibrary':'studentAccountOpenPool')+'(\''+escAttr(item.slug)+'\')">'+(needsCode?'Enter access code':isLibrary?'Open library':'Explore topics')+' </button></article>';
      }).join('')+'</div>';
    }else{
      content='<div class="gb-portal-empty"><span>'+(isLibrary?'🗂️':'🧩')+'</span><strong>No '+esc(title.toLowerCase())+' are available yet</strong><p>Published resources will appear here when they are made available for student access.</p></div>';
    }
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading(isLibrary?'ASSESSMENT COLLECTIONS':'TOPIC PRACTICE',title,isLibrary?'Browse CBT collections and open an assessment from a library.':'Choose a question pool to study by topic or practise under timed conditions.')+content+'</section>');
  }

  function academyOutlineIcon(name,size){
    var fontSize=Math.max(12,Math.min(28,Number(size)||18));
    if(name==='arrow-right')return '<span class="gb-academy-inline-arrow" aria-hidden="true" style="font-size:'+fontSize+'px">→</span>';
    if(name==='arrow-up-right')return '<span class="gb-academy-inline-arrow" aria-hidden="true" style="font-size:'+fontSize+'px">↗</span>';
    return window.gb62Icon?window.gb62Icon(name,fontSize):'';
  }
    function academyStudentBack(label,handler){
    return '<button type="button" class="gb-academy-learning-back" onclick="'+handler+'"><span>'+esc(label)+'</span></button>';
  }
  function studentAcademyProgrammeById(id){
    return (state.studentAcademyData&&state.studentAcademyData.programmes||[]).find(function(item){return String(item.id)===String(id);})||null;
  }
  function studentAcademyCourseById(id){
    return (state.studentAcademyData&&state.studentAcademyData.courses||[]).find(function(item){return String(item.id)===String(id);})||null;
  }
  function studentAcademyProgrammeCatalogueById(id){
    return (state.academyProgrammes||[]).find(function(item){return String(item.id)===String(id);})||null;
  }
  function studentOpenProgrammePaymentOptions(programmeId){
    state.studentPortalPage='';
    state.portalBrowseMode=true;
    state.academyPreviewMode=false;
    state.portalPage='programme';
    state.portalSelection={programmeId:String(programmeId||'')};
    render();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  async function studentSubmitProgrammePassword(programmeId,passwordValue){
    programmeId=String(programmeId||'').trim();
    if(!programmeId)return;
    var password=typeof passwordValue==='string'?passwordValue:String(document.getElementById('gbStudentProgrammePassword')?.value||'');
    state.studentProgrammeAccessLoading=true;
    state.studentProgrammePasswordSubmitting=true;
    state.studentProgrammeAccessError='';
    state.studentPortalPage='programme';
    render();
    try{
      await api('student-programme-access',{method:'POST',body:{programmeId:programmeId,password:password},feedback:'none'});
    }catch(error){
      state.studentProgrammeAccessLoading=false;
      state.studentProgrammePasswordSubmitting=false;
      state.studentProgrammeAccessError=error.message||'Programme access could not be confirmed.';
      render();
      return;
    }

    // The server has verified the password and saved the access grant.
    // Keep that success separate from the optional Academy data refresh.
    var signedInStudentId=String((state.studentAccountData&&state.studentAccountData.student&&state.studentAccountData.student.id)||(state.studentAccount&&state.studentAccount.id)||'');
    state.studentProgrammeAccessGrant={programmeId:programmeId,studentId:signedInStudentId};
    state.studentProgrammeAccessLoading=false;
    state.studentProgrammePasswordSubmitting=false;
    state.studentProgrammeAccessError='';
    state.studentProgrammeId=programmeId;
    state.studentPortalPage='programme';
    render();

    try{
      await loadStudentAcademyData(true);
    }catch(refreshError){
      state.studentAcademyLoading=false;
      state.studentAcademyData=null;
      state.studentAcademyError=refreshError.message||'Your programme access is confirmed, but its learning content could not be refreshed.';
    }
    state.studentPortalPage='programme';
    render();
    toast('Programme access confirmed.');
  }
  async function studentAccountOpenProgramme(programmeId){
    programmeId=String(programmeId||'').trim();
    if(!programmeId)return;
    if(!studentAuth.token){
      state.studentPendingProgrammeId=programmeId;
      openStudentAccount();
      return;
    }
    state.studentProgrammeId=programmeId;
    state.studentSubjectCourseId='';
    state.studentTopicId='';
    state.studentResourceType='';
    state.studentResourceId='';
    state.portalBrowseMode=false;
    state.academyPreviewMode=false;
    state.studentPortalPage='programme';
    state.studentProgrammeAccessError='';
    if(!state.studentAcademyData&&!state.studentAcademyLoading){
      await loadStudentAcademyData(true);
    }
    var enrolledProgramme=studentAcademyProgrammeById(programmeId);
    var catalogueProgramme=studentAcademyProgrammeCatalogueById(programmeId);
    var programme=enrolledProgramme||catalogueProgramme;
    if(programme&&programme.access_mode==='private'&&!enrolledProgramme){
      if(programme.access_password_enabled){
        state.studentProgrammeAccessLoading=false;
        render();
        return;
      }
      await studentSubmitProgrammePassword(programmeId,'');
      return;
    }
    render();
  }
  function studentAccountOpenSubject(courseId){
    courseId=String(courseId||'');
    var course=studentAcademyCourseById(courseId);
    if(!course)return toast('This subject is not available in your programme.');
    state.studentProgrammeId=String(course.portal_programme_id||state.studentProgrammeId||'');
    state.studentSubjectCourseId=courseId;
    state.studentTopicId='';
    state.studentResourceType='';
    state.studentResourceId='';
    state.studentPortalPage='subject';
    render();
  }
  function studentAccountOpenTopic(topicId){
    topicId=String(topicId||'');
    if(!topicId)return;
    state.studentTopicId=topicId;
    state.studentResourceType='';
    state.studentResourceId='';
    state.studentPortalPage='topic';
    render();
  }
  async function studentAccountContinueLearning(programmeId,courseId,topicId){
    await studentAccountOpenProgramme(programmeId);
    var course=studentAcademyCourseById(courseId);
    if(!course||!topicId||!(course.modules||[]).some(function(module){return String(module.id)===String(topicId);})){
      toast('Your current learning topic is not available in this programme.');
      return;
    }
    studentAccountOpenSubject(courseId);
    studentAccountOpenTopic(topicId);
  }
  var GB_STUDENT_FLASHCARD_PREFIX='GB_FLASHCARDS_V1:';
  function studentAcademyFlashcardsFromContent(content){
    var value=String(content||'');
    if(value.indexOf(GB_STUDENT_FLASHCARD_PREFIX)!==0)return null;
    try{
      var data=JSON.parse(value.slice(GB_STUDENT_FLASHCARD_PREFIX.length));
      if(data?.version!==1||!Array.isArray(data.cards)||data.cards.length<2||data.cards.length>24)return null;
      var cards=data.cards.map(function(card){return {front:String(card?.front||''),back:String(card?.back||'')};});
      if(cards.some(function(card){return !card.front.trim()||!card.back.trim()||card.front.length>450||card.back.length>450;}))return null;
      return cards;
    }catch(error){return null;}
  }
  function studentAcademyFlashcardViewer(lesson,cards){
    var id=String(lesson.id),sessions=state.studentFlashcardSessions||(state.studentFlashcardSessions={});
    var session=sessions[id];
    if(!session||Number(session.cardCount)!==cards.length){session={cardCount:cards.length,index:0,face:'front',seen:{}};sessions[id]=session;}
    session.index=Math.max(0,Math.min(cards.length-1,Number(session.index)||0));
    var current=cards[session.index],seenCount=Object.keys(session.seen||{}).filter(function(key){return session.seen[key];}).length;
    var allReviewed=seenCount===cards.length,side=session.face==='back'?'back':'front',label=side==='back'?'BACK':'FRONT',text=side==='back'?current.back:current.front;
    return '<section class="gb-academy-flashcard-viewer" aria-label="Interactive flashcards">'+
      '<div class="gb-academy-flashcard-viewer-head"><span>Card '+(session.index+1)+' of '+cards.length+'</span><span>Flip each card to reveal its back</span></div>'+
      '<button type="button" class="gb-academy-flashcard-face '+side+'" onclick="studentAcademyFlashcardFlip(&quot;'+escAttr(id)+'&quot;)" aria-label="Flip flashcard '+(session.index+1)+'">'+
        '<span class="gb-academy-flashcard-face-label">'+label+'</span><strong>'+esc(text).replace(/\n/g,'<br>')+'</strong><small>Tap to flip</small></button>'+
      '<div class="gb-academy-flashcard-controls"><button type="button" class="gb-btn gb-btn-outline" onclick="studentAcademyFlashcardMove(&quot;'+escAttr(id)+'&quot;,-1)" '+(session.index===0?'disabled':'')+'>Previous</button>'+
        '<button type="button" class="gb-btn gb-btn-outline" onclick="studentAcademyFlashcardFlip(&quot;'+escAttr(id)+'&quot;)">Flip card</button>'+
        '<button type="button" class="gb-btn gb-btn-outline" onclick="studentAcademyFlashcardMove(&quot;'+escAttr(id)+'&quot;,1)" '+(session.index===cards.length-1?'disabled':'')+'>Next</button></div>'+
      '<div class="gb-academy-flashcard-review-status"><span>'+seenCount+' of '+cards.length+' cards reviewed</span><span class="gb-academy-flashcard-review-track"><i style="width:'+Math.round(seenCount/cards.length*100)+'%"></i></span></div>'+
      '<button type="button" class="gb-btn gb-btn-gold gb-academy-flashcard-complete" onclick="studentAcademyFlashcardCompleteReview(&quot;'+escAttr(id)+'&quot;,'+cards.length+')" '+(allReviewed?'':'disabled')+'>'+(allReviewed?'Mark flashcard set as reviewed':'Flip through every card to finish')+'</button>'+
      '<p class="gb-academy-flashcard-honesty-note">Reviewing the set records that you have viewed every card. It does not measure mastery.</p></section>';
  }
  function studentAcademyFlashcardFlip(lessonId){
    var id=String(lessonId||''),session=state.studentFlashcardSessions&&state.studentFlashcardSessions[id];
    if(!session)return;
    session.face=session.face==='back'?'front':'back';
    if(session.face==='back')session.seen[String(session.index)]=true;
    renderStudentAccountPage();
  }
  function studentAcademyFlashcardMove(lessonId,delta){
    var id=String(lessonId||''),session=state.studentFlashcardSessions&&state.studentFlashcardSessions[id];
    if(!session)return;
    session.index=Math.max(0,Math.min(session.cardCount-1,Number(session.index||0)+Number(delta||0)));
    session.face='front';renderStudentAccountPage();
  }
  async function studentAcademyFlashcardCompleteReview(lessonId,cardCount){
    var id=String(lessonId||''),session=state.studentFlashcardSessions&&state.studentFlashcardSessions[id];
    if(!session||Number(cardCount)!==Number(session.cardCount)||Object.keys(session.seen||{}).filter(function(key){return session.seen[key];}).length!==session.cardCount){
      toast('Flip through the back of every card before completing this review.');return;
    }
    if(typeof window.studentTrackAcademyLessonAccess!=='function'){toast('The progress service is not available. Refresh and try again.');return;}
    await window.studentTrackAcademyLessonAccess(id,'flashcards_reviewed',{reviewedCardCount:session.cardCount});
  }
  function studentAccountOpenAcademyResource(type,resourceId){
    type=String(type||'');
    resourceId=String(resourceId||'');
    if(!type||!resourceId)return;
    state.studentResourceType=type;
    state.studentResourceId=resourceId;
    state.studentPortalPage='resource';
    render();
    if(type==='question_bank'&&typeof studentOpenProgrammeQuestionBank==='function'){
      studentOpenProgrammeQuestionBank(state.studentSubjectCourseId,state.studentTopicId==='__supplementary__'?'':state.studentTopicId);
    }
    if(type==='lesson'){
      var course=studentAcademyCourseById(state.studentSubjectCourseId);
      var lesson=null;
      (course&&course.modules||[]).some(function(module){
        var match=(module.lessons||[]).find(function(item){return String(item.id)===resourceId;});
        if(match){lesson=match;return true;}return false;
      });
      if(lesson&&lesson.lesson_type==='article'&&String(lesson.content||'').trim()&&!studentAcademyFlashcardsFromContent(lesson.content)&&lesson.progress?.status!=='completed'&&typeof studentTrackAcademyLessonAccess==='function'){
        setTimeout(function(){studentTrackAcademyLessonAccess(resourceId,'article_opened');},0);
      }
    }
  }
  function studentAccountBackToAcademy(){
    state.studentProgrammeId='';
    state.studentSubjectCourseId='';
    state.studentTopicId='';
    state.studentResourceType='';
    state.studentResourceId='';
    studentAccountNavigate('my-academy');
  }
  function studentAccountProgrammePage(){
    var programmeId=String(state.studentProgrammeId||'');
    var currentStudentId=String((state.studentAccountData&&state.studentAccountData.student&&state.studentAccountData.student.id)||(state.studentAccount&&state.studentAccount.id)||'');
    var grant=state.studentProgrammeAccessGrant||null;
    var localAccessConfirmed=Boolean(grant&&String(grant.programmeId||'')===programmeId&&String(grant.studentId||'')===currentStudentId&&currentStudentId);
    if(state.studentAcademyLoading&&(!state.studentAcademyData||localAccessConfirmed)){
      return portalShell('<section class="gb-academy-learning-page"><div class="gb-page-loading"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading programme content...</span></div></section>');
    }
    if(state.studentAcademyError&&!state.studentAcademyData&&!localAccessConfirmed){
      return portalShell('<section class="gb-academy-learning-page">'+dataWarning('Programme information could not be loaded.',state.studentAcademyError,'loadStudentAcademyData(true)')+'</section>');
    }
    var enrolledProgramme=studentAcademyProgrammeById(programmeId);
    var programme=enrolledProgramme||studentAcademyProgrammeCatalogueById(programmeId);
    if(!programme){
      var subscription=(state.studentAcademyData&&state.studentAcademyData.programmeSubscriptions||[]).find(function(row){return String(row.programmeId||'')===programmeId;})||null;
      var status=subscription&&subscription.status||'not-active';
      var statusText=status==='pending'?'Your payment is awaiting administrator verification.':status==='expired'?'Your programme subscription has expired. Contact the administrator to renew access.':'This programme is not currently available to your account.';
      return portalShell('<section class="gb-academy-learning-page">'+academyStudentBack('My Academy','studentAccountBackToAcademy()')+
        '<div class="gb-academy-learning-intro"><span class="gb-portal-kicker">GIFTED BRAINZ ACADEMY</span><h1>Programme access</h1><p>'+esc(statusText)+'</p></div>'+
        '<div class="gb-academy-learning-empty">'+academyOutlineIcon('lock-keyhole',24)+'<strong>Programme information is not available</strong><p>Open the programme from its shared link or contact the administrator.</p></div></section>');
    }
    var privateProgramme=programme.access_mode==='private';
    if(!studentAuth.token){
      var previewPrice=Number(programme.price_kobo||0);
      var previewPriceText=previewPrice>0?'₦'+(previewPrice/100).toLocaleString('en-NG'):'Free access';
      var previewImage=programme.image_url
        ?'<img src="'+escAttr(programme.image_url)+'" alt="'+escAttr(programme.name)+'">'
        :'<span class="gb-academy-programme-preview-fallback">'+academyOutlineIcon('book-open',34)+'</span>';
      var previewOutline=Array.isArray(programme.outline)?programme.outline.filter(Boolean):[];
      var publicSubjects=Number(programme.price_kobo||0)>0?[]:(state.academyPublicCourses||[]).filter(function(course){return String(course.portal_programme_id||'')===String(programme.id);});
      var subjectPreview=publicSubjects.length
        ?'<section class="gb-academy-learning-section"><div class="gb-academy-learning-section-head"><div><span class="gb-portal-kicker">LEARNING CONTENT</span><h2>Available subjects</h2></div><small>'+publicSubjects.length+' subject(s)</small></div><div class="gb-academy-learning-list">'+publicSubjects.map(function(course){return '<article class="gb-academy-learning-card"><span class="gb-academy-learning-card-icon">'+academyOutlineIcon('book-open',20)+'</span><span class="gb-academy-learning-card-copy"><strong>'+esc(course.title)+'</strong><small>'+esc(course.description||'Programme subject')+'</small></span></article>';}).join('')+'</div></section>'
        :'<section class="gb-academy-learning-empty"><strong>Programme subjects</strong><p>Sign in with Google to confirm your programme access and view the subjects available to you.</p></section>';
      return portalShell('<section class="gb-academy-learning-page">'+
        '<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">PROGRAMME DETAILS</span><h1>'+esc(programme.name)+'</h1><p>'+esc(programme.description||'Review this programme before entering the learning workspace.')+'</p></header>'+
        '<article class="gb-academy-programme-preview"><div class="gb-academy-programme-preview-image">'+previewImage+'</div><div class="gb-academy-programme-preview-copy"><span class="gb-portal-kicker">PROGRAMME ACCESS</span><h2>'+esc(previewPriceText)+'</h2><p>'+(privateProgramme?'This programme is private and shared with selected students.':'This is a public Gifted Brainz Academy programme.')+'</p>'+
        (Number(programme.subscription_days||0)>0?'<small>'+Number(programme.subscription_days)+' days of access</small>':'')+
        (programme.duration_label?'<small>'+esc(programme.duration_label)+'</small>':'')+
        '<button type="button" class="gb-btn gb-btn-gold" onclick="openAcademyProgrammeSignIn(&quot;'+escAttr(programme.id)+'&quot;)">Continue with Google</button>'+
        '<p class="gb-academy-programme-preview-note">New students are added automatically after Google sign-in. Existing students return to their current account.</p></div></article>'+
        (programme.details?'<section class="gb-academy-programme-preview-details"><span class="gb-portal-kicker">PROGRAMME OVERVIEW</span><p>'+esc(programme.details)+'</p></section>':'')+
        (previewOutline.length?'<section class="gb-academy-programme-preview-details"><span class="gb-portal-kicker">PROGRAMME OUTLINE</span><ul>'+previewOutline.map(function(item){return '<li>'+esc(item)+'</li>';}).join('')+'</ul></section>':'')+
        subjectPreview+'</section>');
    }
    var accessGranted=Boolean(enrolledProgramme||localAccessConfirmed);
    if(privateProgramme&&!accessGranted){
      if(state.studentProgrammeAccessLoading){
        return portalShell('<section class="gb-academy-learning-page">'+academyStudentBack('My Academy','studentAccountBackToAcademy()')+'<div class="gb-page-loading"><span class="gb63-small-loading"></span><span>Checking programme access...</span></div></section>');
      }
      if(programme.access_password_enabled){
        return portalShell('<section class="gb-academy-learning-page">'+
          academyStudentBack('My Academy','studentAccountBackToAcademy()')+
          '<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">PRIVATE PROGRAMME</span><h1>'+esc(programme.name)+'</h1><p>'+esc(programme.description||'Enter the password shared with you to open this programme.')+'</p></header>'+
          '<section class="gb-academy-private-access-card"><div class="gb-academy-private-access-icon">'+academyOutlineIcon('lock-keyhole',24)+'</div><h2>Programme password required</h2><p>This is a private programme. Enter its password to confirm your access.</p>'+
          (state.studentProgrammeAccessError?'<div class="gb-student-data-warning" role="alert">'+esc(state.studentProgrammeAccessError)+'</div>':'')+
          '<form class="gb-academy-password-form" onsubmit="event.preventDefault();studentSubmitProgrammePassword(&quot;'+escAttr(programme.id)+'&quot;)"><label for="gbStudentProgrammePassword">Programme password</label><input id="gbStudentProgrammePassword" type="password" minlength="8" maxlength="128" autocomplete="off" required placeholder="Enter programme password"><button type="submit" class="gb-btn gb-btn-gold" '+(state.studentProgrammePasswordSubmitting?'disabled':'')+'>'+(state.studentProgrammePasswordSubmitting?'Checking...':'Open programme')+'</button></form></section></section>');
      }
      return portalShell('<section class="gb-academy-learning-page">'+academyStudentBack('My Academy','studentAccountBackToAcademy()')+
        '<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">PRIVATE PROGRAMME</span><h1>'+esc(programme.name)+'</h1><p>'+esc(programme.description||'A private programme shared with selected students.')+'</p></header>'+
        '<div class="gb-academy-learning-empty"><strong>Confirm programme access</strong><p>Open the shared programme link while signed in to add it to your Academy workspace.</p><button type="button" class="gb-btn gb-btn-gold" onclick="studentSubmitProgrammePassword(&quot;'+escAttr(programme.id)+'&quot;, &quot;&quot;)">Continue to programme</button></div></section>');
    }
    var subjects=(state.studentAcademyData&&state.studentAcademyData.courses||[]).filter(function(course){return String(course.portal_programme_id||'')===String(programme.id);});
    var subscriptions=(state.studentAcademyData&&state.studentAcademyData.programmeSubscriptions||[]).filter(function(row){return String(row.programmeId||'')===String(programme.id);});
    var subscription=subscriptions.find(function(row){return row.status==='active';})||subscriptions.find(function(row){return row.status==='scheduled';})||subscriptions[0]||null;
    var priceKobo=Number(programme.price_kobo||0);
    var hasPrice=priceKobo>0;
    var paidActive=Boolean(subscription&&subscription.status==='active');
    var paymentRequired=hasPrice&&!paidActive;
    var priceText='₦'+(priceKobo/100).toLocaleString('en-NG');
    var accessNote=privateProgramme
      ?'<span class="gb-academy-learning-access">'+academyOutlineIcon('lock-keyhole',14)+' Private programme</span>'
      :'<span class="gb-academy-learning-access">'+academyOutlineIcon('globe',14)+' Public programme</span>';
    if(hasPrice&&paidActive&&subscription.endsAt){
      accessNote='<span class="gb-academy-learning-access">'+academyOutlineIcon('shield',14)+' Access ends '+esc(formatDateTime(subscription.endsAt))+'</span>';
    }
    var programmeTopicTotal=subjects.reduce(function(total,course){return total+(Number(course.totalTopics)||0);},0);
    var programmeTopicComplete=subjects.reduce(function(total,course){return total+(Number(course.completedTopics)||0);},0);
    var programmeResourceTotal=subjects.reduce(function(total,course){return total+(Number(course.totalLessons)||0)+(course.programmeResources||[]).length;},0);
    var programmeAssessmentMap=new Map();
    subjects.forEach(function(course){
      (course.programmeResources||[]).forEach(function(resource){
        if(resource.resource_type==='assessment'&&resource.assessment)programmeAssessmentMap.set(String(resource.assessment.id),resource.assessment);
      });
      (course.modules||[]).forEach(function(module){
        (module.lessons||[]).forEach(function(lesson){
          if(lesson.linkedQuiz)programmeAssessmentMap.set(String(lesson.linkedQuiz.id),lesson.linkedQuiz);
        });
      });
    });
    var programmeAssessments=Array.from(programmeAssessmentMap.values());
    var programmeAssessmentComplete=programmeAssessments.filter(function(item){return item.completed===true;}).length;
    var programmeProgress=programmeTopicTotal?Math.round(programmeTopicComplete/programmeTopicTotal*100):0;
    var currentCourse=subjects.find(function(course){return course.currentTopic&&course.currentTopic.id;})||null;
    var currentTopic=currentCourse&&currentCourse.currentTopic||null;
    var nextTopic=currentCourse&&currentCourse.upNextTopic||null;
    var programmeDashboard='<section class="gb-academy-programme-dashboard">'+
      '<div class="gb-academy-programme-progress-head"><div><span class="gb-portal-kicker">OVERALL PROGRAMME PROGRESS</span><strong>'+programmeProgress+'%</strong></div><span>'+programmeTopicComplete+' of '+programmeTopicTotal+' topics completed</span></div>'+
      '<div class="gb-academy-programme-progress-track"><span style="width:'+programmeProgress+'%"></span></div>'+
      '<div class="gb-academy-programme-metrics">'+
        '<div><strong>'+subjects.length+'</strong><span>Subjects</span></div>'+
        '<div><strong>'+programmeTopicTotal+'</strong><span>Topics</span></div>'+
        '<div><strong>'+programmeResourceTotal+'</strong><span>Learning resources</span></div>'+
        '<div><strong>'+programmeAssessmentComplete+'/'+programmeAssessments.length+'</strong><span>Assigned CBTs completed</span></div>'+
      '</div>'+
      '<div class="gb-academy-programme-next">'+
        '<article><span class="gb-portal-kicker">CURRENT STUDYING</span><strong>'+(currentTopic?esc(currentTopic.title):'All available topics completed')+'</strong><small>'+(currentCourse?esc(currentCourse.title):'Your programme')+'</small>'+
          (currentTopic?'<button type="button" class="gb-btn gb-btn-gold" onclick="studentAccountContinueLearning(&quot;'+escAttr(programme.id)+'&quot;,&quot;'+escAttr(currentCourse.id)+'&quot;,&quot;'+escAttr(currentTopic.id)+'&quot;)">Continue learning</button>':'')+
        '</article>'+
        '<article><span class="gb-portal-kicker">UP NEXT</span><strong>'+(nextTopic?esc(nextTopic.title):'Next topic will appear here')+'</strong><small>'+(nextTopic&&currentCourse?esc(currentCourse.title):'Complete your current topic to advance.')+'</small></article>'+
      '</div>'+
    '</section>';
    var cards=subjects.map(function(course){
      var topicCount=Number(course.totalTopics)||0;
      var resourceCount=Number(course.totalLessons)||0;
      var current=course.currentTopic&&course.currentTopic.title||'Not started';
      var next=course.upNextTopic&&course.upNextTopic.title||'—';
      var progress=Math.max(0,Math.min(100,Number(course.progressPercent)||0));
      return '<button type="button" class="gb-academy-learning-card gb-academy-subject-card" onclick="studentAccountOpenSubject(&quot;'+escAttr(course.id)+'&quot;)">'+
        '<span class="gb-academy-learning-card-icon">'+academyOutlineIcon('book-open',20)+'</span>'+
        '<span class="gb-academy-learning-card-copy"><strong>'+esc(course.title)+'</strong><small>'+esc(course.description||'Explore this subject and its learning topics.')+'</small><em>'+topicCount+' topics · '+resourceCount+' resources · '+progress+'% complete</em><small>Current: '+esc(current)+' · Up next: '+esc(next)+'</small></span>'+
        '<span class="gb-academy-learning-card-arrow">'+academyOutlineIcon('arrow-right',17)+'</span></button>';
    }).join('');
    var paymentPanel=paymentRequired
      ?'<div class="gb-academy-learning-empty gb-academy-payment-required"><strong>Payment is required to unlock this programme</strong><p>This programme costs '+priceText+(Number(programme.subscription_days||0)>0?' for '+Number(programme.subscription_days)+' days':'')+'. Private access and payment are separate; your programme access has been recognised.</p><button type="button" class="gb-btn gb-btn-gold" onclick="studentOpenProgrammePaymentOptions(&quot;'+escAttr(programme.id)+'&quot;)">View payment options</button></div>'
      :'';
    var refreshWarning=localAccessConfirmed&&state.studentAcademyError&&!state.studentAcademyData
      ?dataWarning('Programme access confirmed.','Your password was accepted, but the learning content could not be refreshed: '+state.studentAcademyError,'loadStudentAcademyData(true)')
      :'';
    return portalShell('<section class="gb-academy-learning-page">'+
      academyStudentBack('My Academy','studentAccountBackToAcademy()')+
      '<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">PROGRAMME DETAILS</span><h1>'+esc(programme.name)+'</h1><p>'+esc(programme.description||'Explore the subjects and guided learning resources in this programme.')+'</p>'+accessNote+'</header>'+
      ((programme.image_url||programme.details)?'<article class="gb-academy-programme-overview">'+(programme.image_url?'<div class="gb-academy-programme-overview-image"><img src="'+escAttr(programme.image_url)+'" alt="'+escAttr(programme.name)+'"></div>':'')+(programme.details?'<div class="gb-academy-programme-overview-copy"><span class="gb-portal-kicker">PROGRAMME OVERVIEW</span><p>'+esc(programme.details)+'</p></div>':'')+'</article>':'')+
      (refreshWarning?refreshWarning:'')+
      programmeDashboard+
      (paymentPanel?paymentPanel:'')+
      '<section class="gb-academy-learning-section"><div class="gb-academy-learning-section-head"><div><span class="gb-portal-kicker">LEARNING CONTENT</span><h2>Available subjects</h2></div><small>'+subjects.length+' subject(s)</small></div>'+
      (cards?'<div class="gb-academy-learning-list">'+cards+'</div>':(paymentRequired?'':'<div class="gb-academy-learning-empty">'+academyOutlineIcon('book-open',24)+'<strong>No subjects have been published yet</strong><p>The administrator will add subjects to this programme.</p></div>'))+
      '</section></section>');
  }
  function studentAccountSubjectPage(){
    var course=studentAcademyCourseById(state.studentSubjectCourseId);
    if(!course)return portalShell('<section class="gb-academy-learning-page">'+academyStudentBack('Programme','studentAccountOpenProgramme(state.studentProgrammeId)')+'<div class="gb-academy-learning-empty"><strong>Subject not found</strong><p>Return to the programme and choose an available subject.</p></div></section>');
    var modules=(course.modules||[]).slice().sort(function(a,b){return Number(a.sort_order||0)-Number(b.sort_order||0);});
    var hasSupplementary=(course.programmeResources||[]).some(function(item){return !item.module_id;})||(course.assignments||[]).some(function(item){return !item.module_id;});
    var cards=modules.map(function(topic){
      var progressState=topic.student_progress_state||'upcoming';
      var stateLabel=progressState==='completed'?'Completed':progressState==='current'?'Current Studying':progressState==='up_next'?'Up Next':'Upcoming';
      var stateIcon=progressState==='completed'?'check':progressState==='current'?'play-circle':progressState==='up_next'?'arrow-right':'circle';
      return '<button type="button" class="gb-academy-learning-card gb-academy-topic-card gb-academy-topic-'+escAttr(progressState)+'" onclick="studentAccountOpenTopic(&quot;'+escAttr(topic.id)+'&quot;)">'+
        '<span class="gb-academy-learning-card-icon">'+academyOutlineIcon('file-text',20)+'</span>'+
        '<span class="gb-academy-learning-card-copy"><strong>'+esc(topic.title)+'</strong><small>'+esc(stateLabel)+' · '+Number(topic.student_progress_percent||0)+'% complete</small></span>'+
        '<span class="gb-academy-topic-complete" aria-label="'+escAttr(stateLabel)+'">'+academyOutlineIcon(stateIcon,16)+'</span>'+
        '<span class="gb-academy-learning-card-arrow">'+academyOutlineIcon('arrow-right',17)+'</span></button>';
    }).join('');
    if(hasSupplementary){
      cards+='<button type="button" class="gb-academy-learning-card gb-academy-topic-card gb-academy-supplementary-card" onclick="studentAccountOpenTopic(&quot;__supplementary__&quot;)">'+
        '<span class="gb-academy-learning-card-icon">'+academyOutlineIcon('clipboard',20)+'</span>'+
        '<span class="gb-academy-learning-card-copy"><strong>Additional practice and resources</strong></span>'+
        '<span class="gb-academy-learning-card-arrow">'+academyOutlineIcon('arrow-right',17)+'</span></button>';
    }
    return portalShell('<section class="gb-academy-learning-page">'+
      academyStudentBack('Programme','studentAccountOpenProgramme(state.studentProgrammeId)')+
      '<header class="gb-academy-learning-intro gb-academy-learning-subject-intro"><h1>'+esc(course.title)+'</h1><div class="gb-academy-current-next">'+
      (course.currentTopic?'<div><small>Current Studying</small><strong>'+esc(course.currentTopic.title)+'</strong><button type="button" onclick="studentAccountOpenTopic(&quot;'+escAttr(course.currentTopic.id)+'&quot;)">Continue learning</button></div>':'<div><small>Current Studying</small><strong>All published topics completed</strong></div>')+
      (course.upNextTopic?'<div><small>Up Next</small><strong>'+esc(course.upNextTopic.title)+'</strong></div>':'')+
      '</div></header>'+
      '<section class="gb-academy-learning-section">'+
      (cards?'<div class="gb-academy-learning-list">'+cards+'</div>':'<div class="gb-academy-learning-empty">'+academyOutlineIcon('file-text',24)+'<strong>No topics have been published yet</strong></div>')+
      '</section></section>');
  }
  function studentAccountTopicPage(){
    var course=studentAcademyCourseById(state.studentSubjectCourseId);
    if(!course)return portalShell('<section class="gb-academy-learning-page">'+academyStudentBack('My Academy','studentAccountBackToAcademy()')+'<div class="gb-academy-learning-empty"><strong>Subject not found</strong></div></section>');
    var supplementary=state.studentTopicId==='__supplementary__';
    var topic=supplementary?null:(course.modules||[]).find(function(item){return String(item.id)===String(state.studentTopicId);})||null;
    if(!supplementary&&!topic)return portalShell('<section class="gb-academy-learning-page">'+academyStudentBack('Subject','studentAccountOpenSubject(state.studentSubjectCourseId)')+'<div class="gb-academy-learning-empty"><strong>Topic not found</strong></div></section>');
    var resources='';
    if(supplementary){
      (course.programmeResources||[]).filter(function(row){return !row.module_id;}).forEach(function(row){
        if(row.resource_type==='assessment'&&row.assessment){
          resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenAssessment(&quot;'+escAttr(row.assessment.slug)+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('clipboard',19)+'</span><span><strong>'+esc(row.assessment.title)+'</strong><small>Assigned CBT assessment</small></span><span class="gb-academy-resource-arrow">'+academyOutlineIcon('arrow-up-right',16)+'</span></button>';
        }else if(row.resource_type==='question_pool'&&row.questionPool){
          resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenPool(&quot;'+escAttr(row.questionPool.slug)+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('puzzle',19)+'</span><span><strong>'+esc(row.questionPool.name)+'</strong><small>Assigned Question Pool</small></span><span class="gb-academy-resource-arrow">'+academyOutlineIcon('arrow-up-right',16)+'</span></button>';
        }else if(row.resource_type==='question_bank'){
          resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenAcademyResource(&quot;question_bank&quot;,&quot;all&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('book-open',19)+'</span><span><strong>Programme Question Bank</strong><small>Reusable practice questions for '+esc(course.title)+'</small></span><span class="gb-academy-resource-arrow">'+academyOutlineIcon('arrow-right',16)+'</span></button>';
        }
      });
      (course.assignments||[]).filter(function(item){return !item.module_id;}).forEach(function(item){
        resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenAcademyResource(&quot;assignment&quot;,&quot;'+escAttr(item.id)+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('file-text',19)+'</span><span><strong>'+esc(item.title)+'</strong><small>Written assignment · '+(Number(item.max_score)||100)+' marks</small></span><span class="gb-academy-resource-arrow">'+academyOutlineIcon('arrow-right',16)+'</span></button>';
      });
    }else{
      (topic.lessons||[]).forEach(function(item){
        var flashcards=studentAcademyFlashcardsFromContent(item.content);
        var icon=flashcards?'book-open':item.lesson_type==='video'||item.lesson_type==='live'?'video':item.lesson_type==='resource'?'file':'file-text';
        var description=flashcards?'Interactive flashcard set':item.description||String(item.lesson_type||'lesson').replace(/_/g,' ');
        var complete=item.progress&&item.progress.status==='completed';
        resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenAcademyResource(&quot;lesson&quot;,&quot;'+escAttr(item.id)+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon(icon,19)+'</span><span><strong>'+esc(item.title)+'</strong><small>'+esc(description)+(item.duration_minutes?' · '+Number(item.duration_minutes)+' min':'')+'</small></span><span class="gb-academy-resource-status">'+(complete?academyOutlineIcon('check',15):academyOutlineIcon('arrow-right',16))+'</span></button>';
      });
      (course.programmeResources||[]).filter(function(row){return String(row.module_id||'')===String(topic.id);}).forEach(function(row){
        if(row.resource_type==='assessment'&&row.assessment){
          resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenAssessment(&quot;'+escAttr(row.assessment.slug)+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('clipboard',19)+'</span><span><strong>'+esc(row.assessment.title)+'</strong><small>Assigned CBT assessment</small></span><span class="gb-academy-resource-arrow">'+academyOutlineIcon('arrow-up-right',16)+'</span></button>';
        }else if(row.resource_type==='question_pool'&&row.questionPool){
          resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenPool(&quot;'+escAttr(row.questionPool.slug)+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('puzzle',19)+'</span><span><strong>'+esc(row.questionPool.name)+'</strong><small>Assigned Question Pool</small></span><span class="gb-academy-resource-arrow">'+academyOutlineIcon('arrow-up-right',16)+'</span></button>';
        }else if(row.resource_type==='question_bank'){
          resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenAcademyResource(&quot;question_bank&quot;,&quot;all&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('book-open',19)+'</span><span><strong>Programme Question Bank</strong><small>Assigned to this topic</small></span><span class="gb-academy-resource-arrow">'+academyOutlineIcon('arrow-right',16)+'</span></button>';
        }
      });
      (course.assignments||[]).filter(function(item){return String(item.module_id||'')===String(topic.id);}).forEach(function(item){
        resources+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenAcademyResource(&quot;assignment&quot;,&quot;'+escAttr(item.id)+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('clipboard',19)+'</span><span><strong>'+esc(item.title)+'</strong><small>Written assignment · '+(Number(item.max_score)||100)+' marks</small></span><span class="gb-academy-resource-arrow">'+academyOutlineIcon('arrow-right',16)+'</span></button>';
      });
    }
    var title=supplementary?'Additional practice and resources':topic.title;
    var completed=topic&&topic.is_student_completed===true;
    var topicState=topic&&topic.student_progress_state||'upcoming';
    var topicStateLabel=completed?'Completed':topicState==='current'?'Current Studying':topicState==='up_next'?'Up Next':'Upcoming';
    return portalShell('<section class="gb-academy-learning-page">'+
      academyStudentBack('Subject','studentAccountOpenSubject(state.studentSubjectCourseId)')+
      '<header class="gb-academy-learning-intro gb-academy-learning-topic-intro"><h1>'+esc(title)+'</h1>'+(topic?'<span class="gb-academy-learning-access">'+academyOutlineIcon(completed?'check':'book-open',14)+' '+esc(topicStateLabel)+' · '+Number(topic.student_progress_percent||0)+'% complete</span>':'')+'</header>'+
      (resources?'<div class="gb-academy-resource-list">'+resources+'</div>':'<div class="gb-academy-learning-empty">'+academyOutlineIcon('file-text',24)+'<strong>No resources have been added yet</strong></div>')+
      '</section>');
  }
  function studentAccountResourcePage(){
    var course=studentAcademyCourseById(state.studentSubjectCourseId);
    if(!course)return portalShell('<section class="gb-academy-learning-page">'+academyStudentBack('My Academy','studentAccountBackToAcademy()')+'<div class="gb-academy-learning-empty"><strong>Subject not found</strong></div></section>');
    var type=state.studentResourceType,id=String(state.studentResourceId||'');
    var back=academyStudentBack('Topic','studentAccountOpenTopic(state.studentTopicId)');
    if(type==='lesson'){
      var lesson=null,topic=null;
      (course.modules||[]).some(function(module){
        var found=(module.lessons||[]).find(function(item){return String(item.id)===id;});
        if(found){lesson=found;topic=module;return true;}return false;
      });
      if(!lesson)return portalShell('<section class="gb-academy-learning-page">'+back+'<div class="gb-academy-learning-empty"><strong>Learning resource not found</strong></div></section>');
      var complete=lesson.progress&&lesson.progress.status==='completed';
      var flashcards=studentAcademyFlashcardsFromContent(lesson.content);
      var body='<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">'+(flashcards?'INTERACTIVE FLASHCARD SET':esc(String(lesson.lesson_type||'lesson').replace(/_/g,' ').toUpperCase()))+'</span><h1>'+esc(lesson.title)+'</h1><p>'+esc(lesson.description||topic&&topic.title||course.title)+'</p></header>';
      if(flashcards)body+=studentAcademyFlashcardViewer(lesson,flashcards);
      else if(lesson.content)body+='<article class="gb-academy-resource-content">'+esc(lesson.content).replace(/\n/g,'<br>')+'</article>';
      if(lesson.media_url){
        var mediaEvent=lesson.lesson_type==='live'?'live_opened':lesson.lesson_type==='video'?'video_opened':'document_opened';
        body+='<button type="button" class="gb-academy-resource-row gb-academy-resource-link" onclick="studentLaunchAcademyLessonLink(&quot;'+escAttr(lesson.id)+'&quot;,&quot;'+escAttr(lesson.media_url)+'&quot;,&quot;'+mediaEvent+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon(lesson.lesson_type==='live'?'video':'play-circle',19)+'</span><span><strong>'+(lesson.lesson_type==='live'?'Open live-class link':lesson.lesson_type==='video'?'Open video lesson':'Open media resource')+'</strong><small>Opens in a new tab and records link access.</small></span>'+academyOutlineIcon('arrow-up-right',16)+'</button>';
      }
      if(lesson.resource_url){
        body+='<button type="button" class="gb-academy-resource-row gb-academy-resource-link" onclick="studentLaunchAcademyLessonLink(&quot;'+escAttr(lesson.id)+'&quot;,&quot;'+escAttr(lesson.resource_url)+'&quot;,&quot;'+(lesson.lesson_type==='live'?'live_opened':'document_opened')+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('file',19)+'</span><span><strong>Open learning material</strong><small>Downloads securely and records document access.</small></span>'+academyOutlineIcon('arrow-up-right',16)+'</button>';
      }
      if(lesson.linkedQuiz)body+='<button type="button" class="gb-academy-resource-row" onclick="studentAccountOpenAssessment(&quot;'+escAttr(lesson.linkedQuiz.slug)+'&quot;)"><span class="gb-academy-resource-icon">'+academyOutlineIcon('clipboard',19)+'</span><span><strong>'+esc(lesson.linkedQuiz.title)+'</strong><small>Knowledge check</small></span>'+academyOutlineIcon('arrow-right',16)+'</button>';
      var lastAccess=lesson.progress&&lesson.progress.last_access_type||'';
      var progressLabel=complete?'Completed':lastAccess==='live_opened'?'Live-class link accessed · attendance not tracked':'Not yet accessed';
      body+='<div class="gb-academy-resource-completion"><span>'+esc(progressLabel)+'</span>'+(lesson.progress&&lesson.progress.last_accessed_at?'<small>Last accessed '+esc(formatDateTime(lesson.progress.last_accessed_at))+'</small>':'')+'</div>';
      return portalShell('<section class="gb-academy-learning-page">'+back+body+'</section>');
    }
    if(type==='assignment'){
      var assignment=(course.assignments||[]).find(function(item){return String(item.id)===id;});
      if(!assignment)return portalShell('<section class="gb-academy-learning-page">'+back+'<div class="gb-academy-learning-empty"><strong>Assignment not found</strong></div></section>');
      var submission=assignment.submission;
      var late=assignment.due_at&&Date.parse(assignment.due_at)<Date.now();
      var content='<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">ASSIGNMENT · '+(Number(assignment.max_score)||100)+' MARKS</span><h1>'+esc(assignment.title)+'</h1><p>'+esc(assignment.instructions||'Complete the assignment and submit your written response.')+'</p>'+(assignment.due_at?'<span class="gb-academy-learning-access">'+academyOutlineIcon('calendar',14)+' Due '+esc(formatDateTime(assignment.due_at))+'</span>':'')+'</header>';
      if(submission){
        content+='<article class="gb-academy-resource-content"><strong>Your submission</strong><p>'+esc(submission.response_text||'Response submitted')+'</p>'+(submission.status==='graded'?'<div class="gb-learning-grade"><strong>'+Number(submission.score||0)+' / '+(Number(assignment.max_score)||100)+'</strong><span>'+esc(submission.feedback||'No additional feedback.')+'</span></div>':'<small>Submitted '+esc(formatDateTime(submission.submitted_at))+' · Awaiting marking.</small>')+'</article>';
      }else if(late){
        content+='<div class="gb-academy-learning-empty"><strong>Submission deadline passed</strong><p>Contact your instructor if you require an extension.</p></div>';
      }else{
        content+='<div class="gb-academy-assignment-submit"><label for="gbAssignment_'+escAttr(assignment.id)+'">Your response</label><textarea id="gbAssignment_'+escAttr(assignment.id)+'" rows="7" maxlength="20000" placeholder="Type your response here..."></textarea><button type="button" class="gb-btn gb-btn-gold" onclick="studentSubmitAcademyAssignment(&quot;'+escAttr(assignment.id)+'&quot;)">Submit assignment</button></div>';
      }
      return portalShell('<section class="gb-academy-learning-page">'+back+content+'</section>');
    }
    if(type==='question_bank'){
      var qstate=state.studentProgrammeQuestionBank;
      var answerMap=state.studentProgrammeQuestionBankFeedback||{};
      var questions=Array.isArray(qstate)?qstate:[];
      var qcontent='<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">PROGRAMME QUESTION BANK</span><h1>Practice questions</h1><p>Answer the questions and review the feedback provided for each response.</p></header>';
      if(state.studentProgrammeQuestionBankLoading)qcontent+='<div class="gb-page-loading"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';
      else if(state.studentProgrammeQuestionBankError)qcontent+=dataWarning('Question Bank could not be loaded.',state.studentProgrammeQuestionBankError,'studentOpenProgrammeQuestionBank(&quot;'+escAttr(course.id)+'&quot;,&quot;'+escAttr(state.studentTopicId==='__supplementary__'?'':state.studentTopicId)+'&quot;)');
      else qcontent+=questions.length?'<div class="gb-academy-question-list">'+questions.map(function(q,index){
        var answer=answerMap[q.id],options=(q.options||[]).map(function(option,optionIndex){
          var chosen=answer&&Number(answer.selected)===optionIndex;
          var correct=answer&&Number(answer.correctAnswer)===optionIndex;
          return '<button type="button" class="gb-academy-question-option '+(chosen?'selected ':'')+(answer&&correct?'correct':'')+'" '+(answer?'disabled':'')+' onclick="studentAnswerProgrammeQuestionBank(&quot;'+escAttr(course.id)+'&quot;,&quot;'+escAttr(q.id)+'&quot;,'+optionIndex+',&quot;'+escAttr(state.studentTopicId==='__supplementary__'?'':state.studentTopicId)+'&quot;)"><strong>'+String.fromCharCode(65+optionIndex)+'.</strong> '+esc(option)+'</button>';
        }).join('');
        return '<article class="gb-academy-question-card"><span class="gb-portal-kicker">QUESTION '+(index+1)+'</span><h3>'+esc(q.text)+'</h3><div class="gb-academy-question-options">'+options+'</div>'+(answer?'<p class="gb-academy-question-feedback '+(answer.isCorrect?'correct':'incorrect')+'">'+(answer.isCorrect?'Correct answer.':'Not quite. The correct answer is '+String.fromCharCode(65+Number(answer.correctAnswer))+'.')+' '+esc(answer.explanation||'')+'</p>':'')+'</article>';
      }).join(''):'<div class="gb-academy-learning-empty"><strong>No practice questions are available yet</strong></div>';
      return portalShell('<section class="gb-academy-learning-page">'+back+qcontent+'</section>');
    }
    var resource=(course.programmeResources||[]).find(function(row){return row.resource_type===type&&String(row.resource_id)===id&&String(row.module_id||'')===(state.studentTopicId==='__supplementary__'?'':String(state.studentTopicId||''));});
    if(!resource)return portalShell('<section class="gb-academy-learning-page">'+back+'<div class="gb-academy-learning-empty"><strong>Resource not found</strong><p>Return to the topic and choose an available resource.</p></div></section>');
    if(type==='assessment'&&resource.assessment){
      return portalShell('<section class="gb-academy-learning-page">'+back+'<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">ASSIGNED ASSESSMENT</span><h1>'+esc(resource.assessment.title)+'</h1><p>'+esc(resource.assessment.description||'Complete this assigned assessment.')+'</p></header><button type="button" class="gb-btn gb-btn-gold" onclick="studentAccountOpenAssessment(&quot;'+escAttr(resource.assessment.slug)+'&quot;)">Open assessment '+academyOutlineIcon('arrow-right',15)+'</button></section>');
    }
    if(type==='question_pool'&&resource.questionPool){
      return portalShell('<section class="gb-academy-learning-page">'+back+'<header class="gb-academy-learning-intro"><span class="gb-portal-kicker">ASSIGNED QUESTION POOL</span><h1>'+esc(resource.questionPool.name)+'</h1><p>'+esc(resource.questionPool.description||'Study and practise questions organised by topic.')+'</p></header><button type="button" class="gb-btn gb-btn-gold" onclick="studentAccountOpenPool(&quot;'+escAttr(resource.questionPool.slug)+'&quot;)">Open Question Pool '+academyOutlineIcon('arrow-right',15)+'</button></section>');
    }
    return portalShell('<section class="gb-academy-learning-page">'+back+'<div class="gb-academy-learning-empty"><strong>Resource not found</strong></div></section>');
  }
  function openStudentAcademyCatalogue(){
    state.studentPortalPage='';
    portalGo('academy');
  }
  function openStudentAcademyProgramme(programmeId){
    studentAccountOpenProgramme(programmeId);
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
        var currentSubject=programmeCourses.find(function(course){return course.currentTopic&&course.currentTopic.id;})||null;
        var continueAction=currentSubject
          ?'<button type="button" class="gb-btn gb-btn-gold gb-student-programme-continue" onclick="studentAccountContinueLearning(&quot;'+escAttr(programme.id)+'&quot;,&quot;'+escAttr(currentSubject.id)+'&quot;,&quot;'+escAttr(currentSubject.currentTopic.id)+'&quot;)">Continue learning</button>'
          :'';
        var terms=privateProgramme?'₦'+(Number(programme.price_kobo||0)/100).toLocaleString('en-NG')+' · '+(Number(programme.subscription_days)||0)+' days':'Free public access';
        var subjectProgress=programmeCourses.map(function(course){
          var topicTotal=Number(course.totalTopics)||0,topicDone=Number(course.completedTopics)||0;
          var subjectPercent=topicTotal?Math.round(topicDone/topicTotal*100):0;
          var currentTitle=course.currentTopic&&course.currentTopic.title||'All topics completed';
          var nextTitle=course.upNextTopic&&course.upNextTopic.title||'—';
          return '<div class="gb-student-programme-subject-progress"><span><strong>'+esc(course.title)+'</strong><small>'+subjectPercent+'% · '+topicDone+'/'+topicTotal+' topics</small></span><small>Current: '+esc(currentTitle)+'<br>Up next: '+esc(nextTitle)+'</small></div>';
        }).join('');
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover gb-academy-cover-icon">'+(window.gb62Icon?window.gb62Icon('graduation',26):'')+'</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">ACADEMY PROGRAMME</span><h3>'+esc(programme.name)+'</h3><p>'+esc(programme.description||'Your programme learning space.')+'</p><div class="gb-student-course-progress"><span style="width:'+percent+'%"></span></div><small>'+programmeCourses.length+' subject(s) · '+complete+'/'+topics+' topics completed</small><small>'+esc(terms)+' · '+esc(statusLabel)+'</small>'+expiryNotice+renewalNotice+'<div class="gb-student-programme-subject-list">'+subjectProgress+'</div>'+continueAction+'<button type="button" class="gb-btn gb-btn-navy" onclick="openStudentAcademyProgramme(&quot;'+escAttr(programme.id)+'&quot;)">'+(expiresSoon?'Renew programme ':active?'Open programme ':status==='pending'?'View payment status ':'Renew programme ')+'</button></div></article>';
      }).join('');
      var visibleProgrammeIds=new Set(programmes.map(function(programme){return String(programme.id);}));
      var subscriptionCards=subscriptions.filter(function(item){return item.programmeId&&!visibleProgrammeIds.has(String(item.programmeId));}).map(function(item){
        var status=item.status||'pending';
        var statusLabel=status==='pending'?'Awaiting payment verification':status==='expired'?'Subscription expired':status==='scheduled'?'Renewal scheduled':'Subscription status: '+status;
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover gb-academy-cover-icon">'+(window.gb62Icon?window.gb62Icon('graduation',26):'')+'</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">PROGRAMME SUBSCRIPTION</span><h3>'+esc(item.programmeName||item.planName||'Academy programme')+'</h3><p>'+esc(statusLabel)+'</p><small>'+(item.endsAt?'Ends '+esc(formatDateTime(item.endsAt)):'Access period pending')+'</small><button type="button" class="gb-btn gb-btn-outline" onclick="openStudentAcademyProgramme(&quot;'+escAttr(item.programmeId)+'&quot;)">'+(status==='expired'?'Renew programme ':status==='pending'?'View payment status ':'Open programme ')+'</button></div></article>';
      }).join('');
      var legacyCourses=courses.filter(function(course){return !course.portal_programme_id;}).map(function(course){
        var completed=Number(course.completedTopics)||0,total=Number(course.totalTopics)||0;
        var percent=total?Math.round(completed/total*100):0;
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover">'+(course.cover_image_url?'<img src="'+escAttr(course.cover_image_url)+'" alt="">':(window.gb62Icon?window.gb62Icon('graduation',26):''))+'</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">ACADEMY COURSE</span><h3>'+esc(course.title)+'</h3><p>'+esc(course.description||'Continue your guided learning.')+'</p><div class="gb-student-course-progress"><span style="width:'+percent+'%"></span></div><small>'+completed+'/'+total+' topics completed</small><button type="button" class="gb-btn gb-btn-navy" onclick="studentOpenCourseFromAcademy(&quot;'+escAttr(course.id)+'&quot;)">Continue learning </button></div></article>';
      }).join('');
      content='<div class="gb-student-course-grid">'+programmeCards+subscriptionCards+legacyCourses+'</div>';
    }else if(subscriptions.length){
      content='<div class="gb-student-course-grid">'+subscriptions.map(function(item){
        var status=item.status||'pending';
        var statusLabel=status==='pending'?'Awaiting payment verification':status==='expired'?'Subscription expired':status==='scheduled'?'Renewal scheduled':'Subscription status: '+status;
        return '<article class="gb-student-course-card"><div class="gb-student-course-cover gb-academy-cover-icon">'+(window.gb62Icon?window.gb62Icon('graduation',26):'')+'</div><div class="gb-student-course-copy"><span class="gb-portal-kicker">PROGRAMME SUBSCRIPTION</span><h3>'+esc(item.programmeName||item.planName||'Academy programme')+'</h3><p>'+esc(statusLabel)+'</p><small>'+(item.endsAt?'Ends '+esc(formatDateTime(item.endsAt)):'Access period pending')+'</small><button type="button" class="gb-btn gb-btn-outline" onclick="openStudentAcademyCatalogue()">View programme </button></div></article>';
      }).join('')+'</div>';
    }else{
      content='<div class="gb-portal-empty"><span class="gb-academy-empty-icon">'+(window.gb62Icon?window.gb62Icon('graduation',26):'')+'</span><strong>You do not have an active Academy programme yet</strong><p>Browse public programmes or view private programme prices and subscription terms. A private programme unlocks its subjects, topics, learning materials and assigned assessments after payment is verified.</p><button type="button" class="gb-btn gb-btn-outline" onclick="openStudentAcademyCatalogue()">Browse Academy programmes </button></div>';
    }
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('GIFTED BRAINZ ACADEMY','My Academy','Your programmes, subject progress, current and upcoming topics, and learning resources.')+content+'</section>');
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
      content='<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';
    }else if(state.studentResultsError){
      content=dataWarning('Your results could not be loaded.',state.studentResultsError,'loadStudentResultsPage('+page+',true)')+(page>0?'<button type="button" class="gb-btn gb-btn-outline" onclick="loadStudentResultsPage('+(page-1)+',true)"> Return to previous page</button>':'');
    }else if(rows.length){
      var list=rows.map(function(row){
        return '<article><div><strong>'+esc(row.quizTitle)+'</strong><small>'+esc(formatDateTime(row.submitted_at))+' · '+esc(scoreOverTotalLabel(row.score,row.total))+' · Attempt '+(Number(row.attempt_no)||1)+'</small></div><span class="gb-student-result-score">'+Math.round(Number(row.percent)||0)+'%</span>'+(row.resultAvailable?'<a class="gb-student-result-tag pass" href="'+location.pathname+'?resultToken='+encodeURIComponent(row.resultToken)+'">View result & review </a>':'<span class="gb-student-result-tag retry">Awaiting release</span>');
      }).join('');
      var rangeStart=page*pageSize+1;
      var rangeEnd=page*pageSize+rows.length;
      content='<div class="gb-student-results-list gb-student-results-full">'+list+'</div>'+
        '<div class="gb-student-results-pagination"><span>Showing attempts '+rangeStart+'–'+rangeEnd+'</span><div><button type="button" class="gb-btn gb-btn-outline" '+(page===0?'disabled':'')+' onclick="loadStudentResultsPage('+(page-1)+',true)"> Previous</button><span>Page '+(page+1)+'</span><button type="button" class="gb-btn gb-btn-outline" '+(!state.studentResultsHasMore?'disabled':'')+' onclick="loadStudentResultsPage('+(page+1)+',true)">Next </button></div></div>';
    }else{
      content='<div class="gb-student-empty-results">'+(page>0?'No more results are available on this page.':'No submitted assessment results are recorded for this account yet.')+'</div>'+(page>0?'<button type="button" class="gb-btn gb-btn-outline" onclick="loadStudentResultsPage('+(page-1)+',true)"> Return to previous page</button>':'');
    }
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('YOUR PERFORMANCE','Results centre','Your full assessment history. Open a released result to see your score, corrections and available feedback.')+
      '<div class="gb-student-page-summary"><span>Assessment history</span><small>Results appear here only after they have been released by Gifted Brainz.</small></div>'+content+'</section>');
  }

  async function loadStudentMistakeBook(showLoading){
    if(state.studentMistakeBookLoading)return;
    state.studentMistakeBookLoading=true;
    state.studentMistakeBookError='';
    if(showLoading)render();
    try{
      state.studentMistakeBook=await api('student-mistake-book',{feedback:showLoading?'compact':'none'});
      state.studentMistakeBookError='';
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentMistakeBook=null;
      state.studentMistakeBookError=error.message||'Your Mistake Book could not be loaded.';
    }finally{
      state.studentMistakeBookLoading=false;
      if(state.studentPortalPage==='preparation')render();
    }
  }



  async function loadStudentPersonalFlashcards(showLoading){
    if(state.studentPersonalFlashcardsLoading)return;
    state.studentPersonalFlashcardsLoading=true;
    state.studentPersonalFlashcardsError='';
    if(showLoading)render();
    try{
      var response=await api('student-flashcards');
      state.studentPersonalFlashcards=Array.isArray(response.cards)?response.cards:[];
      state.studentPersonalFlashcardsLoaded=true;
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentPersonalFlashcardsError=error.message||'Your personal flashcards could not be loaded.';
    }finally{
      state.studentPersonalFlashcardsLoading=false;
      if(state.studentPortalPage==='preparation')render();
    }
  }

  function studentPersonalFlashcardEdit(id){
    var card=(state.studentPersonalFlashcards||[]).find(function(item){return String(item.id)===String(id);});
    if(!card)return;
    state.studentPersonalFlashcardDraft={id:card.id,subject:card.subject||'General',topic:card.topic||'',front:card.front||'',back:card.back||''};
    render();
    document.getElementById('gbPersonalFlashcardFront')?.focus();
  }

  function studentPersonalFlashcardCancelEdit(){
    state.studentPersonalFlashcardDraft={id:'',subject:'General',topic:'',front:'',back:''};
    render();
  }

  async function studentPersonalFlashcardSave(event){
    if(event&&typeof event.preventDefault==='function')event.preventDefault();
    if(state.studentPersonalFlashcardsSaving)return;
    var draft=state.studentPersonalFlashcardDraft||{};
    var front=String(document.getElementById('gbPersonalFlashcardFront')?.value||'').trim();
    var back=String(document.getElementById('gbPersonalFlashcardBack')?.value||'').trim();
    var subject=String(document.getElementById('gbPersonalFlashcardSubject')?.value||'General').trim();
    var topic=String(document.getElementById('gbPersonalFlashcardTopic')?.value||'').trim();
    if(!front||!back){toast('Enter both sides of the flashcard.');return;}
    state.studentPersonalFlashcardDraft={id:draft.id||'',subject,topic,front,back};
    state.studentPersonalFlashcardsSaving=true;
    state.studentPersonalFlashcardsError='';
    render();
    try{
      var result=await api('student-flashcard-save',{method:'POST',body:{id:draft.id||'',subject,topic,front,back}});
      if(result.card){
        var cards=Array.isArray(state.studentPersonalFlashcards)?state.studentPersonalFlashcards.slice():[];
        var index=cards.findIndex(function(item){return String(item.id)===String(result.card.id);});
        if(index>=0)cards[index]=result.card;else cards.unshift(result.card);
        state.studentPersonalFlashcards=cards;
      }
      state.studentPersonalFlashcardDraft={id:'',subject:'General',topic:'',front:'',back:''};
      toast('Flashcard saved.');
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentPersonalFlashcardsError=error.message||'The flashcard could not be saved.';
    }finally{
      state.studentPersonalFlashcardsSaving=false;
      if(state.studentPortalPage==='preparation')render();
    }
  }

  function studentPersonalFlashcardFlip(id){
    var key=String(id||'');
    state.studentPersonalFlashcardFaces=state.studentPersonalFlashcardFaces||{};
    state.studentPersonalFlashcardFaces[key]=!state.studentPersonalFlashcardFaces[key];
    render();
  }

  async function studentPersonalFlashcardReview(id,rating){
    if(state.studentPersonalFlashcardReviewId)return;
    state.studentPersonalFlashcardReviewId=String(id||'');
    state.studentPersonalFlashcardsError='';
    render();
    try{
      var result=await api('student-flashcard-review',{method:'POST',body:{id,rating}});
      if(result.card){
        state.studentPersonalFlashcards=(state.studentPersonalFlashcards||[]).map(function(item){return String(item.id)===String(result.card.id)?Object.assign({},item,result.card,{isDue:false}):item;});
        state.studentPersonalFlashcardFaces[String(id)]=false;
      }
      toast('Review saved. Your next review date has been updated.');
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentPersonalFlashcardsError=error.message||'Your review could not be saved.';
    }finally{
      state.studentPersonalFlashcardReviewId='';
      if(state.studentPortalPage==='preparation')render();
    }
  }

  async function studentPersonalFlashcardArchive(id){
    if(state.studentPersonalFlashcardArchiveId)return;
    if(!confirm('Archive this flashcard? It will be hidden from your active revision collection.'))return;
    state.studentPersonalFlashcardArchiveId=String(id||'');
    render();
    try{
      await api('student-flashcard-archive',{method:'POST',body:{id}});
      state.studentPersonalFlashcards=(state.studentPersonalFlashcards||[]).filter(function(item){return String(item.id)!==String(id);});
      toast('Flashcard archived.');
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentPersonalFlashcardsError=error.message||'The flashcard could not be archived.';
    }finally{
      state.studentPersonalFlashcardArchiveId='';
      if(state.studentPortalPage==='preparation')render();
    }
  }

  function studentAccountPersonalFlashcardsPanel(){
    var cards=Array.isArray(state.studentPersonalFlashcards)?state.studentPersonalFlashcards:[];
    var due=cards.filter(function(item){return item.isDue||!Number.isFinite(Date.parse(item.next_review_at||''))||Date.parse(item.next_review_at)<=Date.now();});
    var draft=state.studentPersonalFlashcardDraft||{id:'',subject:'General',topic:'',front:'',back:''};
    var subjectOptions=['General','Use of English','Mathematics','Physics','Chemistry','Biology','Economics','Government','Literature','Christian Religious Studies'];
    var cardHtml=cards.map(function(card){
      var flipped=Boolean(state.studentPersonalFlashcardFaces&&state.studentPersonalFlashcardFaces[String(card.id)]);
      var isDue=card.isDue||!Number.isFinite(Date.parse(card.next_review_at||''))||Date.parse(card.next_review_at)<=Date.now();
      var text=flipped?card.back:card.front;
      var busy=state.studentPersonalFlashcardReviewId===String(card.id);
      var archiveBusy=state.studentPersonalFlashcardArchiveId===String(card.id);
      var ratings=isDue&&flipped
        ?'<div class="gb-personal-flashcard-ratings"><span>How well did you recall it?</span><div><button type="button" onclick="studentPersonalFlashcardReview(\''+escAttr(card.id)+'\',\'again\')" '+(busy?'disabled':'')+'>Again</button><button type="button" onclick="studentPersonalFlashcardReview(\''+escAttr(card.id)+'\',\'hard\')" '+(busy?'disabled':'')+'>Hard</button><button type="button" onclick="studentPersonalFlashcardReview(\''+escAttr(card.id)+'\',\'good\')" '+(busy?'disabled':'')+'>Good</button><button type="button" onclick="studentPersonalFlashcardReview(\''+escAttr(card.id)+'\',\'easy\')" '+(busy?'disabled':'')+'>Easy</button></div></div>'
        :isDue?'<p class="gb-personal-flashcard-hint">Flip the card to rate your recall and schedule the next review.</p>':'<p class="gb-personal-flashcard-hint">Next review: '+esc(formatDateTime(card.next_review_at))+'</p>';
      return '<article class="gb-personal-flashcard"><div class="gb-personal-flashcard-header"><div><span>'+esc(card.subject||'General')+'</span><strong>'+esc(card.topic||'Personal revision')+'</strong></div><span class="gb-personal-flashcard-state '+(isDue?'due':'scheduled')+'">'+(isDue?'Due now':'Scheduled')+'</span></div>'+
        '<button type="button" class="gb-personal-flashcard-face '+(flipped?'back':'front')+'" aria-expanded="'+(flipped?'true':'false')+'" onclick="studentPersonalFlashcardFlip(\''+escAttr(card.id)+'\')"><small>'+(flipped?'BACK':'FRONT')+'</small><strong>'+esc(text||'').replace(/\n/g,'<br>')+'</strong><span>Tap to flip</span></button>'+ratings+
        '<div class="gb-personal-flashcard-footer"><button type="button" onclick="studentPersonalFlashcardEdit(\''+escAttr(card.id)+'\')">Edit</button><button type="button" onclick="studentPersonalFlashcardArchive(\''+escAttr(card.id)+'\')"'+(archiveBusy?'disabled':'')+'>Archive</button></div></article>';
    }).join('');
    var form='<form class="gb-personal-flashcard-form" onsubmit="studentPersonalFlashcardSave(event)"><div class="gb-personal-flashcard-form-heading"><div><strong>'+(draft.id?'Edit flashcard':'Create a personal flashcard')+'</strong><p>Turn a concept, formula or difficult point into a prompt and answer.</p></div>'+(draft.id?'<button type="button" class="gb-btn gb-btn-outline" onclick="studentPersonalFlashcardCancelEdit()">Cancel edit</button>':'')+'</div>'+
      '<div class="gb-personal-flashcard-fields"><label>Subject<select id="gbPersonalFlashcardSubject">'+subjectOptions.map(function(item){return '<option value="'+escAttr(item)+'" '+(draft.subject===item?'selected':'')+'>'+esc(item)+'</option>';}).join('')+'</select></label><label>Topic (optional)<input id="gbPersonalFlashcardTopic" maxlength="120" value="'+escAttr(draft.topic||'')+'" placeholder="e.g. Quadratic equations"></label>'+
      '<label>Front / prompt<textarea id="gbPersonalFlashcardFront" rows="3" maxlength="1500" placeholder="What should you recall?">'+esc(draft.front||'')+'</textarea></label><label>Back / answer<textarea id="gbPersonalFlashcardBack" rows="3" maxlength="1500" placeholder="Write the answer or explanation">'+esc(draft.back||'')+'</textarea></label></div>'+
      '<div class="gb-personal-flashcard-form-footer"><small>Up to 500 active cards per student. Your cards are private to your account.</small><button type="submit" class="gb-btn gb-btn-navy" '+(state.studentPersonalFlashcardsSaving?'disabled':'')+'>'+(state.studentPersonalFlashcardsSaving?'Saving…':draft.id?'Save changes':'Save flashcard')+'</button></div></form>';
    var body=state.studentPersonalFlashcardsLoading&&!state.studentPersonalFlashcardsLoaded
      ?'<div class="gb-page-loading"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading your personal flashcards…</span></div>'
      :state.studentPersonalFlashcardsError?dataWarning('Personal flashcards could not be loaded.',state.studentPersonalFlashcardsError,'loadStudentPersonalFlashcards(true)')
      :cards.length?'<div class="gb-personal-flashcard-summary"><span>'+cards.length+' active cards</span><span>'+due.length+' due for review</span></div><div class="gb-personal-flashcard-grid">'+cardHtml+'</div>'
      :'<div class="gb-preparation-empty"><h3>Your revision collection is empty</h3><p>Create your first personal flashcard to begin a spaced-review collection.</p></div>';
    return '<section class="gb-personal-flashcard-section"><div class="gb-preparation-section-heading"><div><span class="gb-portal-kicker">PERSONAL REVISION</span><h2>My flashcards</h2><p>Create your own question-and-answer cards and review them on a spaced schedule.</p></div><button type="button" class="gb-btn gb-btn-outline" onclick="loadStudentPersonalFlashcards(true)">Refresh</button></div>'+
      (state.studentPersonalFlashcardsError&&state.studentPersonalFlashcardsLoaded?'<div class="gb-preparation-tutor-error" role="alert">'+esc(state.studentPersonalFlashcardsError)+'</div>':'')+body+form+'</section>';
  }

  function studentAccountTutorClear(){
    state.studentTutorMessages=[];
    state.studentTutorError='';
    render();
  }

  async function studentAccountTutorSend(event){
    if(event&&typeof event.preventDefault==='function')event.preventDefault();
    if(state.studentTutorBusy)return;
    var message=String(document.getElementById('gbPreparationTutorMessage')?.value||'').trim();
    var subject=String(document.getElementById('gbPreparationTutorSubject')?.value||'General').trim().slice(0,80)||'General';
    var topic=String(document.getElementById('gbPreparationTutorTopic')?.value||'').trim().slice(0,120);
    if(!message){toast('Type a question for the AI Tutor first.');return;}
    state.studentTutorSubject=subject;
    state.studentTutorTopic=topic;
    var history=(state.studentTutorMessages||[]).slice(-8).map(function(item){return {role:item.role,content:String(item.content||'').slice(0,1800)};});
    state.studentTutorMessages=[...(state.studentTutorMessages||[]),{role:'user',content:message}].slice(-24);
    state.studentTutorBusy=true;
    state.studentTutorError='';
    render();
    try{
      var response=await api('student-ai-tutor',{method:'POST',body:{subject:subject,topic:topic,message:message,history:history}});
      state.studentTutorMessages=[...(state.studentTutorMessages||[]),{role:'assistant',content:String(response.answer||'No answer was returned.') }].slice(-24);
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentTutorError=error.message||'The AI Tutor could not respond. Please try again.';
    }finally{
      state.studentTutorBusy=false;
      if(state.studentPortalPage==='preparation')render();
    }
  }

  function studentAccountTutorPanel(){
    var messages=Array.isArray(state.studentTutorMessages)?state.studentTutorMessages:[];
    var transcript=messages.map(function(item){
      return '<article class="gb-preparation-tutor-message '+(item.role==='assistant'?'assistant':'student')+'"><span>'+(item.role==='assistant'?'GIFTED BRAINZ AI TUTOR':'YOU')+'</span><div>'+richHtml(String(item.content||''),'smart')+'</div></article>';
    }).join('');
    if(!transcript)transcript='<div class="gb-preparation-tutor-welcome"><strong>Hello! I’m your AI Tutor.</strong><p>Ask me to explain a concept, work through a calculation, compare ideas or create a few practice questions. Choose a subject and topic to guide the response.</p></div>';
    var options=['General','Use of English','Mathematics','Physics','Chemistry','Biology','Economics','Government','Literature','Christian Religious Studies'];
    return '<section class="gb-preparation-tutor-panel"><div class="gb-preparation-tutor-heading"><div><span class="gb-portal-kicker">PERSONALISED LEARNING SUPPORT</span><h2>AI Tutor</h2><p>Get an explanation and ask follow-up questions in the same conversation.</p></div><button type="button" class="gb-btn gb-btn-outline" onclick="studentAccountTutorClear()" '+(messages.length?'':'disabled')+'>Clear chat</button></div>'+
      '<div class="gb-preparation-tutor-transcript" id="gbPreparationTutorTranscript" aria-live="polite" aria-label="AI Tutor conversation">'+transcript+(state.studentTutorBusy?'<article class="gb-preparation-tutor-message assistant"><span>GIFTED BRAINZ AI TUTOR</span><div><span class="gb63-small-loading" aria-hidden="true"></span> Thinking through your question…</div></article>':'')+'</div>'+
      (state.studentTutorError?'<div class="gb-preparation-tutor-error" role="alert">'+esc(state.studentTutorError)+'</div>':'')+
      '<form class="gb-preparation-tutor-form" onsubmit="studentAccountTutorSend(event)"><div class="gb-preparation-tutor-context">'+
        '<label>Subject<select id="gbPreparationTutorSubject">'+options.map(function(item){return '<option value="'+escAttr(item)+'" '+(state.studentTutorSubject===item?'selected':'')+'>'+esc(item)+'</option>';}).join('')+'</select></label>'+
        '<label>Topic (optional)<input id="gbPreparationTutorTopic" maxlength="120" value="'+escAttr(state.studentTutorTopic||'')+'" placeholder="e.g. Simultaneous equations"></label></div>'+
        '<label class="gb-preparation-tutor-prompt">Your question<textarea id="gbPreparationTutorMessage" rows="3" maxlength="1600" placeholder="What would you like help understanding?" '+(state.studentTutorBusy?'disabled':'')+'></textarea></label>'+
        '<div class="gb-preparation-tutor-actions"><small>AI responses may contain errors. Check important facts against your approved learning materials.</small><button type="submit" class="gb-btn gb-btn-navy" '+(state.studentTutorBusy?'disabled':'')+'>'+(state.studentTutorBusy?'Thinking…':'Ask AI Tutor')+'</button></div></form>'+
      '<p class="gb-preparation-tutor-privacy">This conversation is held in the current page session and is not saved as a permanent chat history.</p></section>';
  }

  function studentStudyPlanLocalDate(daysAhead, timezone){
    var target=new Date(Date.now()+Number(daysAhead||0)*86400000);
    var parts=new Intl.DateTimeFormat('en-CA',{timeZone:timezone||'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(target);
    var get=function(key){return parts.find(function(part){return part.type===key;})?.value||'';};
    return get('year')+'-'+get('month')+'-'+get('day');
  }
  function studentStudyPlanTimerText(startedAt){
    var start=Date.parse(startedAt||'');
    var seconds=Number.isFinite(start)?Math.max(0,Math.floor((Date.now()-start)/1000)):0;
    var hours=String(Math.floor(seconds/3600)).padStart(2,'0');
    var minutes=String(Math.floor(seconds%3600/60)).padStart(2,'0');
    var secs=String(seconds%60).padStart(2,'0');
    return hours+':'+minutes+':'+secs;
  }
  function studentStudyPlanTicker(activeSession){
    if(activeSession){
      if(window.gbStudentStudyPlanTicker)return;
      window.gbStudentStudyPlanTicker=setInterval(function(){
        var el=document.querySelector('[data-study-plan-timer]');
        if(el)el.textContent=studentStudyPlanTimerText(activeSession.started_at);
      },1000);
    }else if(window.gbStudentStudyPlanTicker){
      clearInterval(window.gbStudentStudyPlanTicker);
      window.gbStudentStudyPlanTicker=null;
    }
  }
  async function loadStudentStudyPlan(showLoading){
    if(state.studentStudyPlanLoading)return;
    state.studentStudyPlanLoading=true;
    state.studentStudyPlanError='';
    if(showLoading)render();
    try{
      state.studentStudyPlanData=await api('student-study-plan');
      state.studentStudyPlanLoaded=true;
    }catch(error){
      if(handleStudentSessionError(error))return;
      state.studentStudyPlanError=error.message||'Your study planner could not be loaded.';
    }finally{
      state.studentStudyPlanLoading=false;
      if(state.studentPortalPage==='preparation')render();
    }
  }
  async function studentStudyPlanSave(){
    var data=state.studentStudyPlanData||{},plan=data.plan||{};
    var examType=document.getElementById('gbStudyPlanExam')?.value||'';
    var targetDate=document.getElementById('gbStudyPlanTargetDate')?.value||'';
    var minutesPerDay=Number(document.getElementById('gbStudyPlanMinutes')?.value||60);
    var preferredStartTime=document.getElementById('gbStudyPlanStartTime')?.value||'18:00';
    var preferredDays=Array.from(document.querySelectorAll('[data-study-plan-day]:checked')).map(function(el){return Number(el.value);});
    var selectedSubjects=Array.from(document.querySelectorAll('[data-study-plan-subject]:checked')).map(function(el){return el.value;});
    if(!examType||!targetDate||preferredDays.length===0){toast('Choose your examination, target date and at least one study day.');return;}
    var button=document.querySelector('[data-study-plan-save]');
    if(button){button.disabled=true;button.textContent='Saving…';}
    try{
      await api('student-study-plan-save',{method:'POST',body:{
        examType:examType,targetDate:targetDate,minutesPerDay:minutesPerDay,
        preferredStartTime:preferredStartTime,preferredDays:preferredDays,
        selectedSubjects:selectedSubjects,timezone:'Africa/Lagos'
      }});
      toast('Your study-plan preferences have been saved.');
      await loadStudentStudyPlan(false);
    }catch(error){
      if(!handleStudentSessionError(error))toast(error.message||'Your study plan could not be saved.');
    }finally{
      if(button){button.disabled=false;button.textContent='Save preferences';}
    }
  }
  async function studentStudyPlanGenerate(){
    var result;
    try{
      result=await api('student-study-plan-generate',{method:'POST',body:{}});
      if(result?.needsConfirmation){
        if(!await appConfirm('Replace future planned tasks?',result.message||'Completed and in-progress tasks will be preserved.','Replace future tasks'))return;
        result=await api('student-study-plan-generate',{method:'POST',body:{confirmReplace:true}});
      }
      toast(Number(result.created||0)+' study task(s) placed on your timetable.');
      await loadStudentStudyPlan(false);
    }catch(error){
      if(!handleStudentSessionError(error))toast(error.message||'The timetable could not be generated.');
    }
  }
  async function studentStudyPlanUpdateItem(itemId,status){
    try{
      await api('student-study-plan-item-update',{method:'POST',body:{itemId:itemId,status:status}});
      toast(status==='completed'?'Study task marked as completed.':status==='skipped'?'Study task skipped.':'Study task updated.');
      await loadStudentStudyPlan(false);
    }catch(error){
      if(!handleStudentSessionError(error))toast(error.message||'The study task could not be updated.');
    }
  }
  async function studentStudyPlanReschedule(itemId){
    var input=document.getElementById('gbStudyPlanReschedule_'+itemId);
    var scheduledDate=input?.value||'';
    if(!scheduledDate){toast('Choose a new date for this study task.');return;}
    try{
      await api('student-study-plan-item-update',{method:'POST',body:{itemId:itemId,status:'planned',scheduledDate:scheduledDate}});
      toast('Study task rescheduled.');
      await loadStudentStudyPlan(false);
    }catch(error){
      if(!handleStudentSessionError(error))toast(error.message||'The study task could not be rescheduled.');
    }
  }
  async function studentStudyPlanStartTimer(itemId){
    try{
      await api('student-study-session-start',{method:'POST',body:{itemId:itemId}});
      toast('Study timer started.');
      await loadStudentStudyPlan(false);
    }catch(error){
      if(!handleStudentSessionError(error))toast(error.message||'The study timer could not be started.');
    }
  }
  async function studentStudyPlanStopTimer(){
    try{
      var result=await api('student-study-session-stop',{method:'POST',body:{}});
      toast('Study session saved: '+Math.round(Number(result.session?.duration_seconds||0)/60)+' minute(s).');
      await loadStudentStudyPlan(false);
    }catch(error){
      if(!handleStudentSessionError(error))toast(error.message||'The study timer could not be stopped.');
    }
  }
  function studentAccountStudyPlannerPanel(){
    var data=state.studentStudyPlanData||{},plan=data.plan||null,items=Array.isArray(data.items)?data.items:[];
    var sessions=Array.isArray(data.sessions)?data.sessions:[];
    var subjects=Array.isArray(data.approvedSubjects)?data.approvedSubjects:[];
    var activeSession=sessions.find(function(session){return !session.ended_at;})||null;
    studentStudyPlanTicker(activeSession);
    if(state.studentStudyPlanLoading&&!state.studentStudyPlanLoaded){
      return '<section class="gb-study-planner-panel"><div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading"></span><span>Loading your personalised study planner…</span></div></section>';
    }
    if(state.studentStudyPlanError){
      return '<section class="gb-study-planner-panel"><div class="gb-preparation-section-heading"><div><span class="gb-portal-kicker">PERSONALISED STUDY PLANNER</span><h2>Study planner</h2></div><button type="button" class="gb-btn gb-btn-outline" onclick="loadStudentStudyPlan(true)">Retry</button></div><p class="gb-study-planner-error">'+esc(state.studentStudyPlanError)+'</p></section>';
    }
    var defaultTarget=plan?.target_date||studentStudyPlanLocalDate(60,'Africa/Lagos');
    var defaultDays=Array.isArray(plan?.preferred_study_days)?plan.preferred_study_days:[1,2,3,4,5,6];
    var days=[['Mon',1],['Tue',2],['Wed',3],['Thu',4],['Fri',5],['Sat',6],['Sun',7]];
    var dayInputs=days.map(function(day){
      return '<label class="gb-study-day-option"><input type="checkbox" data-study-plan-day value="'+day[1]+'" '+(defaultDays.indexOf(day[1])>=0?'checked':'')+'><span>'+day[0]+'</span></label>';
    }).join('');
    var subjectInputs=subjects.map(function(subject){
      var chosen=!Array.isArray(plan?.selected_subjects)||!plan.selected_subjects.length||plan.selected_subjects.indexOf(subject)>=0;
      return '<label class="gb-study-subject-option"><input type="checkbox" data-study-plan-subject value="'+escAttr(subject)+'" '+(chosen?'checked':'')+'><span>'+esc(subject)+'</span></label>';
    }).join('');
    var settings='<details class="gb-study-plan-settings" '+(!plan?'open':'')+'><summary>'+(plan?'Edit study preferences':'Set up your study plan')+'</summary>'+
      '<div class="gb-study-plan-form-grid"><label>Examination<select id="gbStudyPlanExam">'+[['UTME','UTME'],['WAEC','WAEC'],['NECO','NECO'],['Post-UTME','Post-UTME'],['General','General examination preparation']].map(function(option){return '<option value="'+option[0]+'" '+((plan?.exam_type||'UTME')===option[0]?'selected':'')+'>'+option[1]+'</option>';}).join('')+'</select></label>'+
      '<label>Target examination date<input id="gbStudyPlanTargetDate" type="date" min="'+studentStudyPlanLocalDate(0,'Africa/Lagos')+'" value="'+escAttr(defaultTarget)+'"></label>'+
      '<label>Study target per day<select id="gbStudyPlanMinutes">'+[30,45,60,90,120,150,180,240,300,360].map(function(value){return '<option value="'+value+'" '+(Number(plan?.minutes_per_day||60)===value?'selected':'')+'>'+value+' minutes</option>';}).join('')+'</select></label>'+
      '<label>Preferred start time<input id="gbStudyPlanStartTime" type="time" value="'+escAttr(String(plan?.preferred_start_time||'18:00').slice(0,5))+'"></label></div>'+
      '<div class="gb-study-plan-days"><strong>Preferred study days</strong><div>'+dayInputs+'</div></div>'+
      (subjects.length?'<div class="gb-study-plan-subjects"><strong>Subjects to include</strong><small>Leave all selected to use every approved subject in this syllabus.</small><div>'+subjectInputs+'</div></div>':'<p class="gb-study-plan-note">'+(plan?'No administrator-approved subjects are available for this examination yet.':'Save the examination choice first. Your available approved syllabus subjects will appear here afterwards.')+'</p>')+
      '<button type="button" class="gb-btn gb-btn-navy" data-study-plan-save onclick="studentStudyPlanSave()">Save preferences</button></details>';
    if(!plan){
      return '<section class="gb-study-planner-panel"><div class="gb-study-planner-heading"><div><span class="gb-portal-kicker">PERSONALISED STUDY PLANNER</span><h2>Build a study timetable</h2><p>Set your examination date and weekly study routine. Your planner uses syllabus topics approved by Gifted Brainz.</p></div><span class="gb-study-planner-icon">▦</span></div>'+settings+'</section>';
    }
    var completed=items.filter(function(item){return item.status==='completed';}).length;
    var open=items.filter(function(item){return item.status!=='completed'&&item.status!=='skipped';}).length;
    var totalSeconds=sessions.reduce(function(sum,session){return sum+Number(session.duration_seconds||0);},0);
    if(activeSession){
      var elapsedStart=Date.parse(activeSession.started_at);
      if(Number.isFinite(elapsedStart))totalSeconds+=Math.max(0,Math.floor((Date.now()-elapsedStart)/1000));
    }
    var hours=Math.floor(totalSeconds/3600),minutes=Math.floor(totalSeconds%3600/60);
    var timerCard=activeSession
      ?'<div class="gb-study-active-timer"><div><small>STUDY TIMER RUNNING</small><strong data-study-plan-timer>'+studentStudyPlanTimerText(activeSession.started_at)+'</strong><span>'+esc(items.find(function(item){return String(item.id)===String(activeSession.plan_item_id);})?.topic||'Study session')+'</span></div><button type="button" class="gb-btn gb-btn-navy" onclick="studentStudyPlanStopTimer()">Stop timer</button></div>'
      :'<div class="gb-study-active-timer idle"><div><small>NO ACTIVE TIMER</small><strong>'+hours+'h '+minutes+'m</strong><span>Total recorded study time</span></div><span class="gb-study-timer-idle-label">Start a task to track your next study session.</span></div>';
    var sorted=items.slice().sort(function(left,right){return String(left.scheduled_date).localeCompare(String(right.scheduled_date))||String(left.subject).localeCompare(String(right.subject));});
    var taskCards=sorted.map(function(item){
      var status=item.status||'planned',dateLabel='';
      try{dateLabel=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Lagos'}).format(new Date(item.scheduled_date+'T12:00:00Z'));}catch{dateLabel=item.scheduled_date;}
      var reschedule='<div class="gb-study-task-reschedule"><input type="date" id="gbStudyPlanReschedule_'+escAttr(item.id)+'" min="'+studentStudyPlanLocalDate(0,'Africa/Lagos')+'" value="'+escAttr(item.scheduled_date)+'"><button type="button" class="gb-btn gb-btn-outline" onclick="studentStudyPlanReschedule(&quot;'+escAttr(item.id)+'&quot;)">Reschedule</button></div>';
      var controls=status==='completed'?'<span class="gb-study-task-completed">Completed</span>':status==='skipped'?'<span class="gb-study-task-skipped">Skipped</span>':
        '<div class="gb-study-task-actions"><button type="button" class="gb-btn gb-btn-outline" onclick="studentStudyPlanStartTimer(&quot;'+escAttr(item.id)+'&quot;)" '+(activeSession?'disabled':'')+'>Start timer</button><button type="button" class="gb-btn gb-btn-outline" onclick="studentStudyPlanUpdateItem(&quot;'+escAttr(item.id)+'&quot;,&#39;completed&#39;)">Mark complete</button><button type="button" class="gb-btn gb-btn-text" onclick="studentStudyPlanUpdateItem(&quot;'+escAttr(item.id)+'&quot;,&#39;skipped&#39;)">Skip</button></div>'+reschedule;
      return '<article class="gb-study-task-card '+escAttr(status)+'"><div class="gb-study-task-date">'+esc(dateLabel)+'</div><div class="gb-study-task-content"><span>'+esc(item.subject)+'</span><h3>'+esc(item.topic)+'</h3>'+(item.subtopic?'<small>'+esc(item.subtopic)+'</small>':'')+'<p>'+Number(item.planned_minutes||30)+' planned minutes · '+esc(String(item.scheduled_start_time||plan.preferred_start_time||'18:00').slice(0,5))+'</p></div><div class="gb-study-task-state">'+controls+'</div></article>';
    }).join('');
    return '<section class="gb-study-planner-panel"><div class="gb-study-planner-heading"><div><span class="gb-portal-kicker">YOUR EXAMINATION PREPARATION</span><h2>Personalised study planner</h2><p>'+esc(plan.exam_type)+' · Target date '+esc(defaultTarget)+' · '+Number(plan.minutes_per_day||60)+' minutes per day</p></div><span class="gb-study-planner-icon">▦</span></div>'+
      '<div class="gb-study-plan-stats"><article><small>TOPICS COMPLETED</small><strong>'+completed+'</strong></article><article><small>UPCOMING TASKS</small><strong>'+open+'</strong></article><article><small>RECORDED STUDY TIME</small><strong>'+hours+'h '+minutes+'m</strong></article></div>'+timerCard+
      '<div class="gb-study-plan-toolbar"><button type="button" class="gb-btn gb-btn-navy" onclick="studentStudyPlanGenerate()" '+(!subjects.length?'disabled':'')+'>Generate timetable</button><button type="button" class="gb-btn gb-btn-outline" onclick="loadStudentStudyPlan(true)">Refresh</button></div>'+
      (!subjects.length?'<p class="gb-study-plan-note">The administrator has not approved syllabus topics for this examination yet. Your plan is saved; the timetable will become available after topics are approved.</p>':'')+
      (taskCards?'<div class="gb-study-plan-task-list">'+taskCards+'</div>':'<div class="gb-study-plan-empty"><strong>No timetable tasks yet</strong><p>Generate a timetable from your approved examination syllabus.</p></div>')+
      settings+'</section>';
  }

  function studentAccountPreparationPage(){
    var data=state.studentMistakeBook||{};
    var groups=Array.isArray(data.groups)?data.groups:[];
    var content='';
    if(state.studentMistakeBookLoading&&!state.studentMistakeBook){
      content='<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Building your Mistake Book...</span></div>';
    }else if(state.studentMistakeBookError){
      content=dataWarning('Your Mistake Book could not be loaded.',state.studentMistakeBookError,'loadStudentMistakeBook(true)');
    }else if(groups.length){
      var cards=groups.map(function(group){
        var attempts=(group.assessments||[]).map(function(item){
          var href=location.pathname+'?resultToken='+encodeURIComponent(item.resultToken||'');
          return item.resultToken
            ?'<a class="gb-preparation-mistake-result-link" href="'+escAttr(href)+'">Open corrections · '+esc(item.quizTitle||'Assessment')+(item.submittedAt?' · '+esc(formatDateTime(item.submittedAt)):'')+'</a>'
            :'';
        }).join('');
        return '<article class="gb-preparation-mistake-card"><div class="gb-preparation-mistake-main"><span class="gb-preparation-mistake-kicker">'+esc(group.subject||'Unclassified subject')+'</span><h3>'+esc(group.topic||'Unclassified topic')+'</h3><p>'+Number(group.missedCount||0)+' missed or unanswered question(s) across '+Number(group.assessmentCount||0)+' assessment(s).</p></div><div class="gb-preparation-mistake-meta"><strong>'+Number(group.missedCount||0)+'</strong><small>to review</small></div>'+(attempts?'<div class="gb-preparation-mistake-links">'+attempts+'</div>':'')+'</article>';
      }).join('');
      content='<div class="gb-preparation-stats"><article><small>MISSED / UNANSWERED</small><strong>'+Number(data.totalMistakes||0)+'</strong></article><article><small>ASSESSMENTS ANALYSED</small><strong>'+Number(data.attemptsAnalysed||0)+'</strong></article><article><small>TOPIC AREAS</small><strong>'+groups.length+'</strong></article></div>'+
        '<div class="gb-preparation-mistake-list">'+cards+'</div>';
      if(data.capped)content+='<p class="gb-preparation-limit-note">This view analyses your 20 most recent submitted assessments with released corrections. Older assessments may not be included yet.</p>';
    }else{
      var hasAnalysedAttempts=Number(data.attemptsAnalysed||0)>0;
      var emptyTitle=hasAnalysedAttempts?'No missed topics to revisit':'Your Mistake Book is ready';
      var emptyCopy=hasAnalysedAttempts
        ?'Great work. No incorrect or unanswered questions were found in the released assessments analysed.'
        :'When you complete an assessment and its results and corrections are released, topics containing incorrect or unanswered questions will appear here.';
      content='<div class="gb-preparation-empty"><span class="gb-preparation-empty-icon">'+(window.gb62Icon?window.gb62Icon('book-open',25):'')+'</span><h3>'+emptyTitle+'</h3><p>'+emptyCopy+'</p><button type="button" class="gb-btn gb-btn-navy" onclick="studentAccountNavigate(\'results\')">View assessment results</button></div>';
      if(!hasAnalysedAttempts)content+='<p class="gb-preparation-limit-note">Only released assessments with correction review enabled are included.</p>';
    }
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('YOUR LEARNING PLAN','Preparation Centre','Plan your study sessions, monitor your study time and review topics that need more attention. The Mistake Book includes incorrect and unanswered questions from released assessments.')+
      studentAccountStudyPlannerPanel()+'<div class="gb-preparation-section-heading"><div><span class="gb-portal-kicker">MISTAKE BOOK</span><h2>Topics to revisit</h2><p>Open the original correction report for the full question, answer options, explanations, passages and diagrams.</p></div><button type="button" class="gb-btn gb-btn-outline" onclick="loadStudentMistakeBook(true)">Refresh</button></div>'+content+studentAccountTutorPanel()+studentAccountPersonalFlashcardsPanel()+'</section>');
  }

  function studentAccountServicesPage(){
    var content=state.studentEngagementLoading&&!state.studentEngagementData
      ?'<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>'
      :state.studentEngagementError
        ?dataWarning('Student services could not be loaded.',state.studentEngagementError,'loadStudentEngagementData(true)')
        :studentEngagementDashboard();
    return portalShell('<section class="gb-student-workspace-page">'+content+'</section>');
  }

  function studentAccountProfilePage(){
    var student=state.studentAccountData&&state.studentAccountData.student||{};
    var groups=state.studentAccountData&&state.studentAccountData.groups||[];
    var groupNames=groups.length?groups.map(function(g){return esc(g.name);}).join(', '):'No learning group assigned';
    return portalShell('<section class="gb-student-workspace-page">'+workspaceHeading('YOUR ACCOUNT','Student profile','Your registered learner details and group memberships. Contact the administrator if any information needs to be corrected.')+
      '<div class="gb-student-profile-card"><div class="gb-student-profile-avatar">'+esc((student.fullName||'S').trim().slice(0,1).toUpperCase())+'</div><div><h2>'+esc(student.fullName||'Student')+'</h2><p>'+esc(student.email||'')+'</p><span class="gb-student-code-pill">'+esc(student.studentCode||'Student account')+'</span></div></div>'+
      '<div class="gb-student-profile-details"><article><small>FULL NAME</small><strong>'+esc(student.fullName||'—')+'</strong></article><article><small>EMAIL ADDRESS</small><strong>'+esc(student.email||'—')+'</strong></article><article><small>PHONE NUMBER</small><strong>'+esc(student.phone||'Not provided')+'</strong></article><article><small>STUDENT CODE</small><strong>'+esc(student.studentCode||'—')+'</strong></article><article class="gb-student-profile-wide"><small>LEARNING GROUPS</small><strong>'+groupNames+'</strong></article></div>'+
      '<div class="gb-student-data-warning"><strong>Need to update your details or reset your password?</strong><p>Contact the Gifted Brainz administrator so your account changes can be verified and recorded securely.</p><button type="button" class="gb-btn gb-btn-navy" onclick="studentAccountNavigate(\'services\')">Contact support </button></div>'+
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
    return studentAuth.token?'<button type="button" class="gb-back-link gb-student-return-link" onclick="studentReturnToWorkspace()"> Back to student workspace</button>':'';
  }

  function studentWorkspaceLoadingMarkup(){
    return '<div class="gb-page-loading" role="status" aria-live="polite"><span class="gb63-small-loading" aria-hidden="true"></span><span>Loading...</span></div>';
  }
  function renderStudentAccountPage(){
    if(state.studentPortalPage==='loading'){
      app.innerHTML=studentWorkspaceLoadingMarkup();
      return;
    }
    if(state.studentPortalPage==='dashboard-error'){app.innerHTML=studentAccountDashboardError();renderMath(app);return;}
    if(state.studentPortalPage==='dashboard'&&state.studentAccountData){app.innerHTML=studentAccountDashboard();renderMath(app);return;}
    if(state.studentPortalPage==='assessments'){app.innerHTML=studentAccountAssessmentsPage();renderMath(app);return;}
    if(state.studentPortalPage==='libraries'){app.innerHTML=studentAccountCataloguePage('libraries');renderMath(app);return;}
    if(state.studentPortalPage==='pools'){app.innerHTML=studentAccountCataloguePage('pools');renderMath(app);return;}
    if(state.studentPortalPage==='my-academy'){app.innerHTML=studentAccountAcademyPage();renderMath(app);return;}
    if(state.studentPortalPage==='results'){app.innerHTML=studentAccountResultsPage();renderMath(app);return;}
    if(state.studentPortalPage==='preparation'){app.innerHTML=studentAccountPreparationPage();renderMath(app);return;}
    if(state.studentPortalPage==='services'){app.innerHTML=studentAccountServicesPage();renderMath(app);return;}
    if(state.studentPortalPage==='profile'){app.innerHTML=studentAccountProfilePage();renderMath(app);return;}
    if(state.studentPortalPage==='programme'){app.innerHTML=studentAccountProgrammePage();renderMath(app);return;}
    if(state.studentPortalPage==='subject'){app.innerHTML=studentAccountSubjectPage();renderMath(app);return;}
    if(state.studentPortalPage==='topic'){app.innerHTML=studentAccountTopicPage();renderMath(app);return;}
    if(state.studentPortalPage==='resource'){app.innerHTML=studentAccountResourcePage();renderMath(app);return;}
    if(state.studentPortalPage==='course'&&state.studentAcademyData){app.innerHTML=studentCourseWorkspace();renderMath(app);return;}
    if(state.studentPortalPage==='denied'){app.innerHTML=studentAccountAccessDenied();return;}
    app.innerHTML=studentAccountLogin();
    if((window.gb59AuthMode||'signin')==='signin')gb59PrepareGoogleSignIn();
  }

  function studentAccountOpenLibrary(slug){
    if(!slug)return;
    location.assign(location.pathname+'?library='+encodeURIComponent(slug));
  }
  function studentAccountOpenPool(slug,topicId){
    if(!slug)return;
    location.assign(location.pathname+'?pool='+encodeURIComponent(slug)+(topicId?'&poolTopic='+encodeURIComponent(topicId):''));
  }
  function studentAccountBackToAcademy(){
    state.studentProgrammeId='';state.studentSubjectCourseId='';state.studentTopicId='';state.studentResourceType='';state.studentResourceId='';
    studentAccountNavigate('my-academy');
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
  window.studentWorkspaceMenuToggle=studentWorkspaceMenuToggle;
  window.studentWorkspaceMenuClose=studentAccountMenuClose;
  window.studentOpenLearningCatalogue=studentOpenLearningCatalogue;
  window.loadStudentLearningCatalogue=loadStudentLearningCatalogue;
  window.loadStudentResultsPage=loadStudentResultsPage;
  window.loadStudentMistakeBook=loadStudentMistakeBook;
  window.loadStudentStudyPlan=loadStudentStudyPlan;
  window.studentStudyPlanSave=studentStudyPlanSave;
  window.studentStudyPlanGenerate=studentStudyPlanGenerate;
  window.studentStudyPlanUpdateItem=studentStudyPlanUpdateItem;
  window.studentStudyPlanReschedule=studentStudyPlanReschedule;
  window.studentStudyPlanStartTimer=studentStudyPlanStartTimer;
  window.studentStudyPlanStopTimer=studentStudyPlanStopTimer;
  window.studentAccountTutorSend=studentAccountTutorSend;
  window.studentAccountTutorClear=studentAccountTutorClear;
  window.loadStudentPersonalFlashcards=loadStudentPersonalFlashcards;
  window.studentPersonalFlashcardSave=studentPersonalFlashcardSave;
  window.studentPersonalFlashcardEdit=studentPersonalFlashcardEdit;
  window.studentPersonalFlashcardCancelEdit=studentPersonalFlashcardCancelEdit;
  window.studentPersonalFlashcardFlip=studentPersonalFlashcardFlip;
  window.studentPersonalFlashcardReview=studentPersonalFlashcardReview;
  window.studentPersonalFlashcardArchive=studentPersonalFlashcardArchive;
  window.loadStudentEngagementData=loadStudentEngagementData;
  window.loadStudentAcademyData=loadStudentAcademyData;
  window.loadStudentAccountDashboard=loadStudentAccountDashboard;
  window.studentReturnToWorkspace=studentReturnToWorkspace;
  window.studentWorkspaceReturnButton=studentWorkspaceReturnButton;
  window.studentAccountOpenLibrary=studentAccountOpenLibrary;
  window.studentAccountOpenPool=studentAccountOpenPool;
  window.studentAccountBackToAcademy=studentAccountBackToAcademy;
  window.studentAccountOpenProgramme=studentAccountOpenProgramme;
  window.studentAccountContinueLearning=studentAccountContinueLearning;
  window.studentSubmitProgrammePassword=studentSubmitProgrammePassword;
  window.studentOpenProgrammePaymentOptions=studentOpenProgrammePaymentOptions;
  window.studentAccountOpenSubject=studentAccountOpenSubject;
  window.studentAccountOpenTopic=studentAccountOpenTopic;
  window.studentAccountOpenAcademyResource=studentAccountOpenAcademyResource;
  window.studentAcademyFlashcardFlip=studentAcademyFlashcardFlip;
  window.studentAcademyFlashcardMove=studentAcademyFlashcardMove;
  window.studentAcademyFlashcardCompleteReview=studentAcademyFlashcardCompleteReview;
  window.openStudentAcademyCatalogue=openStudentAcademyCatalogue;
  window.openStudentAcademyProgramme=openStudentAcademyProgramme;
  window.studentOpenCourseFromAcademy=studentOpenCourseFromAcademy;

  // Keep the account view usable when the overlay is opened after a previous
  // script has already rendered the public landing page.
  if(state.studentPortalPage&&state.studentPortalPage!=='login')renderStudentAccountPage();
  if(state.studentPortalPage==='preparation'){
    if(!state.studentMistakeBook&&!state.studentMistakeBookLoading)loadStudentMistakeBook(false);
    if(!state.studentPersonalFlashcardsLoaded&&!state.studentPersonalFlashcardsLoading)loadStudentPersonalFlashcards(false);
    if(!state.studentStudyPlanLoaded&&!state.studentStudyPlanLoading)loadStudentStudyPlan(false);
  }
})();
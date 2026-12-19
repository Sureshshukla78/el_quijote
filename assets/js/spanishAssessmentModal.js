(function(global){
  'use strict';

  const state={quiz:null,answers:{},currentIndex:0,remainingSeconds:300,timer:null,returnFocus:null,submitted:false,assessmentResult:null,stage:'welcome'};

  function iconClose(){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'}

  function createModal(){
    if(document.getElementById('spanishAssessmentModal'))return;
    const modal=document.createElement('div');
    modal.id='spanishAssessmentModal';modal.className='assessment-modal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-hidden','true');modal.setAttribute('aria-labelledby','assessmentModalTitle');
    modal.innerHTML=`<div class="assessment-modal-card" role="document"><button class="assessment-close" type="button" aria-label="Close assessment">${iconClose()}</button><div class="assessment-modal-content" id="assessmentModalContent"><div class="assessment-loading"><span></span><p>Preparing your assessment…</p></div></div></div>`;
    document.body.append(modal);
    modal.querySelector('.assessment-close').addEventListener('click',closeAssessment);
    modal.addEventListener('click',event=>{if(event.target===modal)closeAssessment()});
  }

  function openAssessment(trigger){
    createModal();const modal=document.getElementById('spanishAssessmentModal');state.returnFocus=trigger||document.activeElement;state.submitted=false;state.assessmentResult=null;state.stage='welcome';modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
    modal.querySelector('.assessment-close').focus();
    if(!state.quiz){global.QuizDataService.loadAssessment().then(quiz=>{state.quiz=quiz;state.remainingSeconds=quiz.durationSeconds||300;renderWelcome()}).catch(error=>renderLoadError(error))}else{state.remainingSeconds=state.quiz.durationSeconds||300;renderWelcome()}
  }

  function closeAssessment(){
    const modal=document.getElementById('spanishAssessmentModal');if(!modal||!modal.classList.contains('open'))return;
    clearTimer();modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';state.submitted=false;state.answers={};state.currentIndex=0;state.stage='welcome';state.assessmentResult=null;
    if(state.returnFocus?.isConnected)state.returnFocus.focus();
  }

  function clearTimer(){if(state.timer){clearInterval(state.timer);state.timer=null}}

  function startTimer(){
    clearTimer();if(!state.quiz)return;
    state.remainingSeconds=state.quiz.durationSeconds||300;
    updateTimerDisplay();
    state.timer=setInterval(()=>{
      state.remainingSeconds-=1;updateTimerDisplay();
      if(state.remainingSeconds<=0){clearTimer();submitAssessment(true)}
    },1000);
  }

  function updateTimerDisplay(){
    const element=document.getElementById('assessmentTimer');if(!element)return;
    const minutes=Math.floor(Math.max(0,state.remainingSeconds)/60),seconds=Math.max(0,state.remainingSeconds)%60;
    element.textContent=`${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
    element.classList.toggle('warning',state.remainingSeconds<=60);
    element.setAttribute('aria-label',`${minutes} minutes ${seconds} seconds remaining`);
  }

  function formatMinutes(seconds){const minutes=Math.floor(seconds/60);return minutes===1?'1 minute':`${minutes} minutes`}

  function renderLoadError(error){
    document.getElementById('assessmentModalContent').innerHTML=`<div class="assessment-error"><div class="assessment-kicker">Assessment unavailable</div><h2 id="assessmentModalTitle">We could not prepare the assessment.</h2><p>${escapeHtml(error.message)}</p><button class="assessment-primary" type="button" data-assessment-action="close">Close</button></div>`;
  }

  function renderWelcome(){
    state.stage='welcome';const quiz=state.quiz;if(!quiz)return;
    const levelCount=quiz.levels?.length||5;
    document.getElementById('assessmentModalContent').innerHTML=`<div class="assessment-welcome">
      <div class="assessment-kicker">CEFR Spanish Placement</div>
      <h2 id="assessmentModalTitle">${escapeHtml(quiz.title)}</h2>
      <p class="assessment-subtitle">${escapeHtml(quiz.subtitle)}</p>
      <p class="assessment-description">Take our quick 5-minute Spanish assessment and discover the Spanish learning level that may be right for you.</p>
      <div class="assessment-facts"><div><strong>5</strong><span>minutes</span></div><div><strong>${quiz.totalQuestions}</strong><span>questions</span></div><div><strong>${levelCount}</strong><span>proficiency levels</span></div></div>
      <div class="assessment-instructions"><h3>Before you begin</h3><ul>${(quiz.instructions||[]).map(item=>`<li>${escapeHtml(item)}</li>`).join('')}</ul></div>
      <button class="assessment-primary assessment-start" type="button">Start My Assessment <span aria-hidden="true">→</span></button>
    </div>`;
    document.querySelector('.assessment-start').addEventListener('click',()=>{state.answers={};state.currentIndex=0;renderQuestion();startTimer()});
  }

  function renderQuestion(){
    state.stage='question';const quiz=state.quiz,question=quiz.questions[state.currentIndex];if(!question)return;
    const selected=state.answers[question.id];
    document.getElementById('assessmentModalContent').innerHTML=`<div class="assessment-question-screen">
      <div class="assessment-question-top">
        <div><span class="assessment-kicker">Question ${state.currentIndex+1} of ${quiz.questions.length}</span><div class="assessment-progress" role="progressbar" aria-label="Assessment progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(((state.currentIndex+1)/quiz.questions.length)*100)}"><span style="width:${Math.round(((state.currentIndex+1)/quiz.questions.length)*100)}%"></span></div></div>
        <div class="assessment-timer" id="assessmentTimer" aria-live="polite">05:00</div>
      </div>
      <div class="assessment-question-meta"><span class="assessment-level-badge">${escapeHtml(question.level)}</span><span>${escapeHtml(question.skill)}</span></div>
      <h2 id="assessmentModalTitle">${escapeHtml(question.question)}</h2>
      <div class="assessment-options" role="radiogroup" aria-label="Answer options">${question.options.map(option=>`<button class="assessment-option${selected===option.id?' selected':''}" type="button" role="radio" aria-checked="${selected===option.id?'true':'false'}" data-option-id="${escapeHtml(option.id)}"><span class="assessment-option-letter">${escapeHtml(option.id)}</span><span>${escapeHtml(option.text)}</span></button>`).join('')}</div>
      <div class="assessment-navigation"><button class="assessment-secondary" type="button" data-assessment-action="previous" ${state.currentIndex===0?'disabled':''}>← Previous</button><button class="assessment-primary" type="button" data-assessment-action="next">${state.currentIndex===quiz.questions.length-1?'Submit':'Next'} <span aria-hidden="true">→</span></button></div>
    </div>`;
    updateTimerDisplay();
    document.querySelectorAll('.assessment-option').forEach(button=>button.addEventListener('click',()=>{
      state.answers[question.id]=button.dataset.optionId;renderQuestion();
    }));
  }

  function submitAssessment(fromTimeout=false){
    if(state.submitted)return;if(!state.quiz)return;
    if(!fromTimeout){const unanswered=state.quiz.questions.filter(question=>!state.answers[question.id]).length;if(unanswered>0&&!global.confirm(`You have ${unanswered} unanswered question${unanswered===1?'':'s'} remaining. Submit anyway?`))return}
    state.submitted=true;clearTimer();const result=global.QuizScoringService.calculateAssessment(state.quiz,state.answers);const levelResult=state.quiz.results[result.estimatedLevel];result.recommendedCourse=levelResult.recommendedCourse;state.assessmentResult=result;renderResult();
  }

  function renderResult(){
    state.stage='result';const quiz=state.quiz,result=state.assessmentResult,level=quiz.results[result.estimatedLevel];
    document.getElementById('assessmentModalContent').innerHTML=`<div class="assessment-result-screen">
      <div class="assessment-result-copy">
        <div class="assessment-kicker">Assessment complete</div>
        <h2 id="assessmentModalTitle">${escapeHtml(level.heading)}</h2>
        <div class="assessment-level-display"><span>${escapeHtml(result.estimatedLevel)}</span><div><strong>${escapeHtml(level.title)}</strong><small>${escapeHtml(quiz.levels.find(item=>item.id===result.estimatedLevel)?.description||level.description)}</small></div></div>
        <p class="assessment-result-description">${escapeHtml(level.description)}</p>
        <div class="assessment-score-grid"><div><strong>${result.percentage}%</strong><span>Total score</span></div><div><strong>${result.totalCorrect}/${result.totalQuestions}</strong><span>Correct answers</span></div><div><strong>${result.unanswered}</strong><span>Unanswered</span></div></div>
        <div class="assessment-course"><span>Recommended course</span><strong>${escapeHtml(level.recommendedCourse)}</strong></div>
        <p class="assessment-disclaimer">This is an indicative placement assessment, not an official DELE examination or certification.</p>
      </div>
      ${renderLeadForm(quiz,result)}
    </div>`;
    bindLeadForm(quiz,result);
  }

  function renderLeadForm(quiz,result){
    const lead=quiz.leadForm;const fields=lead.fields||[];
    return `<aside class="assessment-lead"><div class="assessment-kicker">Ready to begin</div><h3>${escapeHtml(lead.title)}</h3><p>${escapeHtml(lead.description)}</p>
      <form class="assessment-lead-form" novalidate>
        ${fields.map(field=>`<div class="assessment-field" data-field="${escapeHtml(field.name)}"><label for="assessment-${escapeHtml(field.name)}">${escapeHtml(field.label)} ${field.required?'*':''}</label><input id="assessment-${escapeHtml(field.name)}" name="${escapeHtml(field.name)}" type="${escapeHtml(field.type)}" autocomplete="${field.name==='fullName'?'name':field.name==='email'?'email':field.name==='phone'?'tel':'off'}" ${field.required?'required':''}><small class="assessment-field-error" aria-live="polite"></small></div>`).join('')}
        <div class="assessment-field" data-field="consent"><label class="assessment-consent"><input id="assessment-consent" name="consent" type="checkbox"><span>${escapeHtml(lead.consentText)}</span></label><small class="assessment-field-error" aria-live="polite"></small></div>
        <div class="assessment-auto-fields"><div><span>Estimated level</span><strong>${escapeHtml(result.estimatedLevel)}</strong></div><div><span>Recommended course</span><strong>${escapeHtml(result.recommendedCourse)}</strong></div><div><span>Assessment score</span><strong>${result.totalCorrect}/${result.totalQuestions} (${result.percentage}%)</strong></div></div>
        <button class="assessment-primary assessment-submit" type="submit">${escapeHtml(lead.submitButton)} <span aria-hidden="true">→</span></button>
      </form>
    </aside>`;
  }

  function bindLeadForm(quiz,result){
    const form=document.querySelector('.assessment-lead-form');if(!form)return;
    form.addEventListener('submit',event=>{
      event.preventDefault();if(state.submitted&&document.getElementById('assessmentThankYou'))return;
      const formData={fullName:form.elements.fullName?.value||'',email:form.elements.email?.value||'',phone:form.elements.phone?.value||'',consent:!!form.elements.consent?.checked};
      const response=global.AssessmentSubmissionService.handleAssessmentSubmission(formData,result);
      form.querySelectorAll('.assessment-field-error').forEach(element=>element.textContent='');form.querySelectorAll('.assessment-field').forEach(element=>element.classList.remove('invalid'));
      if(!response.success){Object.entries(response.errors).forEach(([name,message])=>{const field=form.querySelector(`[data-field="${CSS.escape(name)}"]`);if(field){field.classList.add('invalid');field.querySelector('.assessment-field-error').textContent=message}});const first=form.querySelector('.assessment-field.invalid input');if(first)first.focus();return}
      closeAssessment();showThankYou(quiz.thankYou);
    });
  }

  function showThankYou(config){
    let overlay=document.getElementById('assessmentThankYou');if(!overlay){overlay=document.createElement('div');overlay.id='assessmentThankYou';overlay.className='assessment-thank-you';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-hidden','true');document.body.append(overlay)}
    overlay.innerHTML=`<div class="assessment-thank-you-card" role="document"><div class="assessment-success-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19.5 6.5"/></svg></div><div class="assessment-kicker">${escapeHtml(config.title||'¡Muchas gracias!')}</div><h2>${escapeHtml(config.heading||'Thank You for Your Interest!')}</h2><p>${escapeHtml(config.message||'Your details have been received successfully. Our team will get in touch with you soon to discuss your Spanish learning journey and the available course options.')}</p><button class="assessment-primary" type="button">${escapeHtml(config.button||'Close')}</button></div>`;
    document.body.style.overflow='hidden';overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');overlay.querySelector('button').focus();
    overlay.querySelector('button').addEventListener('click',closeThankYou,{once:true});overlay.onclick=event=>{if(event.target===overlay)closeThankYou()};
  }

  function closeThankYou(){const overlay=document.getElementById('assessmentThankYou');if(!overlay)return;overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');document.body.style.overflow='';if(state.returnFocus?.isConnected)state.returnFocus.focus()}

  function escapeHtml(value){return String(value??'').replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]))}

  document.addEventListener('click',event=>{
    const action=event.target.closest('[data-assessment-action]');if(action){if(action.dataset.assessmentAction==='close')closeAssessment();if(action.dataset.assessmentAction==='previous'&&state.currentIndex>0){state.currentIndex-=1;renderQuestion()}if(action.dataset.assessmentAction==='next')state.currentIndex===state.quiz.questions.length-1?submitAssessment(false):(state.currentIndex+=1,renderQuestion())}
  });

  document.addEventListener('keydown',event=>{
    const quizModal=document.getElementById('spanishAssessmentModal'),thank=document.getElementById('assessmentThankYou');
    if(event.key==='Escape'){
      if(thank?.classList.contains('open'))closeThankYou();else if(quizModal?.classList.contains('open'))closeAssessment();return
    }
    const activeModal=thank?.classList.contains('open')?thank:(quizModal?.classList.contains('open')?quizModal:null);if(event.key==='Tab'&&activeModal){const focusable=[...activeModal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(element=>element.offsetParent!==null);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
  });

  const findLevelButton=document.getElementById('findSpanishLevelBtn');
  if(findLevelButton)findLevelButton.addEventListener('click',()=>openAssessment(findLevelButton));

  global.SpanishAssessment={open:openAssessment,close:closeAssessment};
})(window);

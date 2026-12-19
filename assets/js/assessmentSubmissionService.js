(function(global){
  'use strict';

  let lastSubmission=null;

  function validate(formData){
    const errors={};
    if(!String(formData.fullName||'').trim())errors.fullName='Please enter your full name.';
    const email=String(formData.email||'').trim();
    if(!email)errors.email='Please enter your email address.';
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))errors.email='Please enter a valid email address.';
    const phone=String(formData.phone||'').trim();
    const digits=phone.replace(/\D/g,'');
    if(!phone)errors.phone='Please enter a phone or WhatsApp number.';
    else if(digits.length<7||digits.length>15)errors.phone='Please enter a valid phone number.';
    if(!formData.consent)errors.consent='Please give consent to continue.';
    return errors;
  }

  function handleAssessmentSubmission(formData,assessmentResult){
    const errors=validate(formData);
    if(Object.keys(errors).length)return{success:false,errors};

    const submission={
      formData:{
        fullName:formData.fullName.trim(),
        email:formData.email.trim(),
        phone:formData.phone.trim(),
        consent:!!formData.consent,
        estimatedSpanishLevel:assessmentResult.estimatedLevel,
        recommendedCourse:assessmentResult.recommendedCourse,
        assessmentScore:assessmentResult.totalScore
      },
      assessmentResult,
      submittedAt:new Date().toISOString()
    };

    // FRONTEND-ONLY: Submission is kept in memory for this page session.
    // Later, replace or follow this local success block with an email/API call.
    // Do not use localStorage or sessionStorage for personal information.
    lastSubmission=submission;
    return{success:true,submission,errors:{}};
  }

  global.AssessmentSubmissionService={
    handleAssessmentSubmission,
    validate,
    getLastSubmission:()=>lastSubmission
  };
})(window);

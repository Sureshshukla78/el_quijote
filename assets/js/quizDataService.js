(function(global){
  'use strict';

  const ASSESSMENT_URL='./data/spanish-level-assessment.json';

  async function loadAssessment(){
    const response=await fetch(ASSESSMENT_URL,{cache:'no-store'});
    if(!response.ok)throw new Error(`Could not load Spanish assessment data (${response.status}).`);
    const data=await response.json();
    if(!data?.quiz?.questions?.length)throw new Error('Spanish assessment data is invalid.');
    return data.quiz;
  }

  global.QuizDataService={loadAssessment};
})(window);

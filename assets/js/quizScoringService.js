(function(global){
  'use strict';

  function calculateAssessment(quiz,answers){
    const levelOrder=quiz.levels.map(level=>level.id);
    const scoring=quiz.scoring||{};
    const minimumDefault=scoring.minimumCorrectPerLevel||2;
    const byLevel={};
    let totalCorrect=0;

    quiz.questions.forEach(question=>{
      const selected=answers[question.id];
      if(!Object.prototype.hasOwnProperty.call(byLevel,question.level))byLevel[question.level]={correct:0,total:0,incorrect:0,unanswered:0};
      byLevel[question.level].total+=1;
      if(!selected){byLevel[question.level].unanswered+=1;return}
      if(selected===question.correctAnswer){byLevel[question.level].correct+=1;totalCorrect+=1}else{byLevel[question.level].incorrect+=1}
    });

    levelOrder.forEach(levelId=>{
      const stats=byLevel[levelId]||{correct:0,total:0,incorrect:0,unanswered:0};
      stats.incorrect=stats.incorrect||0;
      stats.unanswered=stats.unanswered||0;
    });

    let estimatedLevel=scoring.fallbackLevel||levelOrder[0];
    let previousPassed=true;

    for(const levelId of levelOrder){
      const levelConfig=scoring.levels?.[levelId]||{};
      const minimum=levelConfig.minimumCorrect||minimumDefault;
      const passed=previousPassed&&(byLevel[levelId]?.correct||0)>=minimum;
      if(!passed){previousPassed=false;break}
      estimatedLevel=levelId;
    }

    const totalQuestions=quiz.questions.length;
    const unanswered=quiz.questions.filter(question=>!answers[question.id]).length;
    const incorrect=totalQuestions-totalCorrect-unanswered;

    return{
      estimatedLevel,
      totalCorrect,
      incorrect,
      unanswered,
      totalQuestions,
      totalScore:totalCorrect*(scoring.pointsPerCorrectAnswer||1),
      percentage:totalQuestions?Math.round((totalCorrect/totalQuestions)*100):0,
      correctPerLevel:Object.fromEntries(levelOrder.map(levelId=>[levelId,byLevel[levelId]?.correct||0])),
      byLevel
    };
  }

  global.QuizScoringService={calculateAssessment};
})(window);

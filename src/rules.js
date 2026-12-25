const intervals = [0, 0, 1, 3, 7, 14];

function dayNumber(date) {
  const [year, month, day] = date.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 864e5);
}

function recordAnswer(state, id, correct, date) {
  const box = state.box[id] || 0;
  if (!box) state.nd[date] = (state.nd[date] || 0) + 1;
  const nextBox = correct ? Math.min(5, box + 1 < 2 ? 2 : box + 1) : 1;
  state.box[id] = nextBox;
  state.due[id] = dayNumber(date) + intervals[nextBox];
  const day = state.days[date] = state.days[date] || { a: 0, c: 0 };
  day.a++;
  if (correct) day.c++;
}

// Keep today's quota stable as new questions are answered.
function studyPlan(state, ids, date) {
  const today = dayNumber(date);
  const done = state.nd[date] || 0;
  const base = ids.filter(id => !state.box[id]).length + done;
  let days = dayNumber(state.goalDate) - today;
  const late = days < 1;
  if (late) days = Math.max(1, dayNumber(state.examDate) - today);
  return { quota: Math.ceil(base / days), done, days, late: late && base > 0 };
}

function recordCriticalAnswer(streaks, id, correct) {
  streaks[id] = correct ? (streaks[id] || 0) + 1 : 0;
}

function masteredCritical(streaks, id) {
  return (streaks[id] || 0) >= 3;
}

function shuffle(items) {
  const shuffled = items.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.random() * (i + 1) | 0;
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function makeExam(criticalIds, byChapter, questions) {
  const nonCritical = chapter => byChapter(chapter).filter(id => !questions[id].liet);
  const pick = (ids, count) => shuffle(ids).slice(0, count);
  return shuffle([
    ...pick(criticalIds, 1),
    ...pick(nonCritical('I'), 8),
    ...pick(nonCritical('II'), 1),
    ...pick(nonCritical('III'), 1),
    ...pick(byChapter('IV'), 1),
    ...pick(byChapter('V'), 9),
    ...pick(byChapter('VI'), 9),
  ]);
}

function gradeExam(ids, questions, answers, record) {
  let score = 0;
  let criticalWrong = false;
  const wrong = [];
  for (const id of ids) {
    const question = questions[id];
    const correct = answers[id] !== undefined && question.da[answers[id]].ok;
    if (correct) {
      score++;
    } else {
      wrong.push(id);
      if (question.liet) criticalWrong = true;
    }
    record(id, correct);
  }
  return { score, criticalWrong, wrong, pass: score >= 27 && !criticalWrong };
}

// Nothing answered or tested yet: an import cannot destroy anything, so it needs no confirmation.
function hasProgress(state) {
  return ['box', 'due', 'days', 'liet', 'exams', 'nd'].some(k => Object.keys(state[k] || {}).length > 0);
}

module.exports = {
  hasProgress,
  dayNumber, shuffle, recordAnswer, studyPlan, recordCriticalAnswer,
  masteredCritical, makeExam, gradeExam,
};

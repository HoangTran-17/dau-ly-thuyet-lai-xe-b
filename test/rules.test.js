const assert = require('node:assert/strict');
const { test } = require('node:test');
const questions = require('../data/cau_hoi.json');
const {
  dayNumber, recordAnswer, studyPlan, recordCriticalAnswer,
  masteredCritical, makeExam, gradeExam, hasProgress,
} = require('../src/rules.js');

const ids = questions.map(q => q.n);
const critical = questions.filter(q => q.liet).map(q => q.n);
const byId = Object.fromEntries(questions.map(q => [q.n, q]));
const byChapter = chapter => questions.filter(q => q.ch === chapter).map(q => q.n);
const newState = () => ({
  box: {}, due: {}, nd: {}, days: {}, goalDate: '2027-03-02', examDate: '2027-03-16',
});

test('Leitner schedules 1, 3, 7 and 14 days and caps the top box', () => {
  const state = newState();
  const date = '2026-12-31';
  for (const [box, dateDue] of [
    [2, '2027-01-01'], [3, '2027-01-03'], [4, '2027-01-07'],
    [5, '2027-01-14'], [5, '2027-01-14'],
  ]) {
    recordAnswer(state, 1, true, date);
    assert.equal(state.box[1], box);
    assert.equal(state.due[1], dayNumber(dateDue));
  }
  assert.equal(state.nd[date], 1);
  assert.deepEqual(state.days[date], { a: 5, c: 5 });
});

test('Leitner sends an incorrect answer to box 1, due the same day', () => {
  const state = newState();
  state.box[1] = 5;
  const date = '2026-12-31';
  recordAnswer(state, 1, false, date);
  assert.equal(state.box[1], 1);
  assert.equal(state.due[1], dayNumber(date));
  assert.deepEqual(state.days[date], { a: 1, c: 0 });
  recordAnswer(state, 1, true, date);
  assert.equal(state.box[1], 2);
  assert.equal(state.due[1], dayNumber('2027-01-01'));
  assert.equal(state.nd[date], undefined);
});

test('quota uses the study goal first and stays fixed within a day', () => {
  const state = newState();
  const date = '2027-01-01';
  assert.deepEqual(studyPlan(state, ids, date), { quota: 10, done: 0, days: 60, late: false });
  recordAnswer(state, 1, true, date);
  assert.deepEqual(studyPlan(state, ids, date), { quota: 10, done: 1, days: 60, late: false });
  assert.deepEqual(studyPlan(state, ids, '2027-01-02'), { quota: 11, done: 0, days: 59, late: false });
});

test('quota falls back to the exam date at the goal and clamps to one day', () => {
  const state = newState();
  assert.deepEqual(studyPlan(state, ids, '2027-03-02'), { quota: 43, done: 0, days: 14, late: true });
  assert.deepEqual(studyPlan(state, ids, '2027-03-15'), { quota: 600, done: 0, days: 1, late: true });
  assert.deepEqual(studyPlan(state, ids, '2027-03-17'), { quota: 600, done: 0, days: 1, late: true });
  for (const id of ids) state.box[id] = 1;
  assert.deepEqual(studyPlan(state, ids, '2027-03-17'), { quota: 0, done: 0, days: 1, late: false });
});

test('all 60 critical questions require independent streaks of three correct answers', () => {
  assert.equal(critical.length, 60);
  const streaks = {};
  for (const id of critical) {
    assert.equal(masteredCritical(streaks, id), false);
    for (const correct of [true, true, false, true, true]) {
      recordCriticalAnswer(streaks, id, correct);
      assert.equal(masteredCritical(streaks, id), false);
      if (!correct) assert.equal(streaks[id], 0);
    }
    assert.equal(critical.every(n => masteredCritical(streaks, n)), false);
    recordCriticalAnswer(streaks, id, true);
    assert.equal(masteredCritical(streaks, id), true);
  }
  assert.equal(critical.every(n => masteredCritical(streaks, n)), true);
});

test('mock exams draw 30 distinct questions in the required proportions', () => {
  for (let attempt = 0; attempt < 30; attempt++) {
    const exam = makeExam(critical, byChapter, byId);
    assert.equal(exam.length, 30);
    assert.equal(new Set(exam).size, 30);
    const counts = {};
    for (const id of exam) {
      const q = byId[id];
      const category = q.liet ? 'critical' : q.ch;
      counts[category] = (counts[category] || 0) + 1;
    }
    assert.deepEqual(counts, { I: 8, critical: 1, II: 1, III: 1, IV: 1, V: 9, VI: 9 });
  }
});

for (const { title, errors, criticalAnswer, score, pass } of [
  { title: 'passes at 27 with the critical question correct', errors: 3, criticalAnswer: 'correct', score: 27, pass: true },
  { title: 'fails at 26 with the critical question correct', errors: 4, criticalAnswer: 'correct', score: 26, pass: false },
  { title: 'fails at 29 with the critical question wrong', errors: 0, criticalAnswer: 'wrong', score: 29, pass: false },
  { title: 'fails at 29 with the critical question blank', errors: 0, criticalAnswer: 'blank', score: 29, pass: false },
]) {
  test('mock exam ' + title, () => {
    const exam = makeExam(critical, byChapter, byId);
    const answers = Object.fromEntries(exam.map(id => [id, byId[id].da.findIndex(a => a.ok)]));
    const criticalId = exam.find(id => byId[id].liet);
    const wrongIds = exam.filter(id => !byId[id].liet).slice(0, errors);
    if (criticalAnswer !== 'correct') wrongIds.push(criticalId);
    for (const id of wrongIds) answers[id] = byId[id].da.findIndex(a => !a.ok);
    if (criticalAnswer === 'blank') delete answers[criticalId];
    const recorded = [];
    const result = gradeExam(exam, byId, answers, (id, correct) => recorded.push([id, correct]));
    assert.deepEqual(result, {
      score, pass, criticalWrong: criticalAnswer !== 'correct', wrong: exam.filter(id => wrongIds.includes(id)),
    });
    assert.deepEqual(recorded, exam.map(id => [id, !wrongIds.includes(id)]));
  });
}

test('import asks only when there is progress to lose', () => {
  const empty = { box: {}, due: {}, days: {}, liet: {}, exams: [], nd: {}, examDate: '2027-03-01' };
  assert.equal(hasProgress(empty), false);
  for (const one of [{ box: { 1: 1 } }, { days: { '2027-01-01': { a: 1 } } }, { liet: { 19: 1 } }, { exams: [{}] }, { nd: { 1: 1 } }]) {
    assert.equal(hasProgress({ ...empty, ...one }), true);
  }
});

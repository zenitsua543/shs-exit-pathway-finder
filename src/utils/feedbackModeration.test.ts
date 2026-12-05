import assert from 'node:assert/strict';
import test from 'node:test';
import {
  containsInappropriateLanguage,
  moderateFeedbackSubmission,
} from './feedbackModeration';

test('allows clean genuine student reviews and local terms without false positives', () => {
  const cleanInputs = [
    'Super helpful for choosing BS Nursing and BPSU Balanga!',
    'Salamat MMDBCSI Grade 12 St. Stephen! Very useful commute fare estimator.',
    'Class assessment and strand comparisons are easy to read.',
    'Great guide for Bataan & Pampanga TESDA scholarship options.',
  ];

  for (const comment of cleanInputs) {
    assert.equal(containsInappropriateLanguage(comment), false, `Expected clean: ${comment}`);
    const result = moderateFeedbackSubmission({
      author: 'Maria Clara',
      sectionOrRole: 'Gr. 12 STEM',
      comment,
    });
    assert.equal(result.allowed, true);
    assert.deepEqual(result.flaggedFields, []);
  }
});

test('blocks English and Filipino profanity, leetspeak, and spaced evasions', () => {
  const badInputs = [
    'This website is fucking useless',
    'Ang bobo ng nagawa nito gago',
    'p.u.t.a.n.g.i.n.a mo',
    't4ng1n4 nyo',
    'f u c k this',
    'shitttt guide',
    'pakyu kayo',
  ];

  for (const comment of badInputs) {
    assert.equal(containsInappropriateLanguage(comment), true, `Expected blocked: ${comment}`);
  }
});

test('flags inappropriate words in author or section fields as well as comment', () => {
  const badAuthor = moderateFeedbackSubmission({
    author: 'KupalUser',
    sectionOrRole: 'Gr. 12',
    comment: 'Nice website!',
  });
  assert.equal(badAuthor.allowed, false);
  assert.equal(badAuthor.reason, 'inappropriate');
  assert.deepEqual(badAuthor.flaggedFields, ['author']);

  const badSection = moderateFeedbackSubmission({
    author: 'Juan',
    sectionOrRole: 'Section Bitch',
    comment: 'Helpful guide!',
  });
  assert.equal(badSection.allowed, false);
  assert.equal(badSection.reason, 'inappropriate');
  assert.deepEqual(badSection.flaggedFields, ['sectionOrRole']);
});

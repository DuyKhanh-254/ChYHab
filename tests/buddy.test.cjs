const test=require('node:test');
const assert=require('node:assert/strict');
const {languageTip,practiceTip}=require('../js/buddy-feedback');

test('ChyBuddy catches known errors before asking the local model',()=>{
  assert.match(languageTip('She give me advice about a book every day.'),/she gives/);
  assert.match(languageTip('I need an advice about this book.'),/a piece of advice/);
  assert.match(languageTip('Yesterday I buy a book and ask for advice.'),/bought.*asked/);
  assert.match(languageTip('My friend give me advice about a book yesterday.'),/gave/);
  assert.match(languageTip('I am agree.'),/I agree/);
  assert.match(languageTip('He don’t read.'),/doesn’t/);
});

test('ChyBuddy avoids common false positives on time and auxiliary verbs',()=>{
  for(const sentence of [
    'She gives me advice every day.','Does she give you advice?', 'She did not go yesterday.',
    'I read an advice column.', 'I need some advice about this book.',
    'I go to school every day. Yesterday I bought a book and asked for advice.',
    'I need the book I bought yesterday.', 'I need a receipt from yesterday.',
    'My friend gave me advice about a book yesterday.', 'I went shopping yesterday.',
    'If I buy a book, will you give me advice?', 'I am agreeing with you.'
  ]) assert.equal(languageTip(sentence),'',sentence);
});

test('ChyBuddy recognises target phrases and missing words without matching substrings',()=>{
  const terms=['book','advice'];
  assert.match(practiceTip('I bought a book yesterday.',terms),/“advice”/);
  assert.match(practiceTip('My notebook has advice.',terms),/“book”/);
  assert.equal(practiceTip('These books have great advice.',terms),'');
  assert.equal(practiceTip('I am keen on horse riding!',['be keen on','horse-riding']),'');
  assert.equal(practiceTip('We went cycling and made paper flowers.',['make paper flowers','go cycling']),'');
  assert.match(practiceTip('We made a card.',['make paper flowers']),/“make paper flowers”/);
  assert.match(practiceTip('The cat disappeared.',['appear']),/“appear”/);
});

test('ChyBuddy asks for context when a learner only echoes both terms',()=>{
  for(const reply of ['book · advice','Advice and books','book, advice!']) {
    assert.match(practiceTip(reply,['book','advice']),/sentence/);
  }
});

const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync('dist/'+path,'utf8');
const vm=require('node:vm');
test('24 topics link to unique lesson cards and have a quiz',()=>{
  const ctx={window:{}};
  vm.runInNewContext(read('js/topics.js'),ctx);
  const topics=ctx.window.EplanTopics;
  assert.equal(topics.length,24);
  assert.equal(new Set(topics.map(t=>t.slug)).size,24);
  assert.equal(new Set(topics.map(t=>t.href)).size,24);
  for(const topic of topics){
    const [file,id]=topic.href.split('#');
    const card=read(file).split('id="'+id+'"')[1];
    assert.ok(card,topic.href);
    assert.ok(card.split('</h3>')[0].includes(topic.title));
  }
  assert.equal(read('js/study.js').match(/^    \['/gm).length,topics.length);
  assert.match(read('downloads/motor-start-stop/parts-list.csv'),/部件编号/);
});
test('video links reference existing playlist entries',()=>{
  const video=read('videos/index.html');
  for (const file of fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'))){
    for(const [,id] of read(file).matchAll(/videos\/index\.html#p(\d+)/g))assert.ok(video.includes('p:'+id+','),file+' p'+id);
  }
});

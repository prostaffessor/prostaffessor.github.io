import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// Exercise the same scoring class loaded by the arcade, without a DOM or timers.
const source=readFileSync(new URL('../public/play/breaker.js',import.meta.url),'utf8');
const Round=runInNewContext(source+'\nBreakerRound',{CSLPlay:{}});

test('chain points cap at 20, reset on paddle and miss, and never double count',()=>{
  const run=new Round();
  assert.deepEqual(Array.from({length:8},()=>run.hit()),[10,12,14,16,18,20,20,20]);
  run.bounce();assert.equal(run.hit(),10);
  run.miss();assert.equal(run.hit(),10);
  assert.equal(run.life,2);
  assert.equal(run.longest,8);
  assert.equal(run.bonus,50);
  assert.equal(run.score,150);
});
test('ready, serve and pause time are excluded; results cannot change after finish',()=>{
  const run=new Round();
  assert.equal(run.seconds(5000),0);
  run.resume(5000);run.pause(7850);run.pause(8080);
  assert.equal(run.seconds(45000),2);
  run.resume(45000);
  assert.equal(run.seconds(45149),2);
  assert.equal(run.seconds(45150),3);
  const res=run.finish(false,46000);
  assert.equal(run.finish(true,55000),res);
  run.resume(56000);
  assert.equal(run.seconds(80000),3);
});
test('only a clear pays the clock and spare lives, time never becomes negative',()=>{
  for(const [seconds,lives,speed,life] of [[38,3,142,100],[90,2,90,50],[179,1,1,0],[180,2,0,50],[285,1,0,0]]){
    const run=new Round();
    for(let n=0;n<44;n++){run.hit();run.bounce()}
    while(run.life>lives)run.miss();
    run.resume(0);
    const res=run.finish(true,seconds*1000);
    assert.deepEqual([res.base,res.speed,res.life,res.combo,res.total],[440,speed,life,0,440+speed+life]);
    assert.equal(run.score,res.total);
  }
  const lost=new Round();lost.hit();lost.hit();
  for(let i=0;i<3;i++)lost.miss();
  assert.deepEqual({...lost.finish(false,0)},{base:20,speed:0,life:0,combo:2,total:22,grade:'D'});
});
test('all grade thresholds are inclusive, including SSS at exactly 850',()=>{
  for(const [min,grade,lower] of [[850,'SSS','SS'],[800,'SS','S'],[750,'S','A'],[700,'A','B'],[600,'B','C'],[500,'C','D']]){
    for(const [score,want] of [[min,grade],[min-1,lower]]){
      const run=new Round();
      run.bricks=44;run.life=1;run.bonus=score-440;run.resume(0);
      assert.equal(run.finish(true,180000).grade,want);
    }
  }
});

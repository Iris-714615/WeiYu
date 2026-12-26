import test from "node:test";
import assert from "node:assert/strict";
import {exercise,modeFrom,options} from "../../src/lib/workshop";
import {day,shift,summarize,finish} from "../../src/lib/progress";
import {chatLimit,todayCount} from "../../src/lib/limits";
import {coach} from "../../src/lib/coach";
import {dataKeys} from "../../src/components/Privacy";
import {readChatState} from "../../src/lib/chat-storage";

const monday=new Date(2026,0,5,0,1);
test("周日跨周一，累计、本周、连续天数独立计算",()=>{
  const entries=[-1,0,0].map(n=>({date:day(shift(monday,n)),mode:"expression" as const}));
  const p=summarize(entries,monday,7);
  assert.deepEqual([p.total,p.week,p.streak],[10,2,2]);
  assert.deepEqual(p.days,[0,0,0,0,0,1,2]);
});
test("跨年与本地午夜",()=>{
  assert.equal(day(shift(new Date(2026,0,1),-1)),"2025-12-31");
  assert.equal(todayCount([0,-1].map((n)=>({id:"x",content:"a",role:"user",createdAt:shift(monday,n).toISOString()})),monday),1);
});
test("今日任务刷新后不重复计算，损坏记录可恢复",()=>{
  const memory=new Map<string,string>();
  const storage={getItem:(k:string)=>memory.get(k)??null,setItem:(k:string,v:string)=>memory.set(k,v)};
  Object.assign(globalThis,{localStorage:storage,window:{localStorage:storage,dispatchEvent:()=>true}});
  try{
    memory.set("weiyu-wenyu-state","{");
    assert.equal(readChatState("wenyu"),null);
    assert.equal(finish("daily",monday),true);
    assert.equal(finish("daily",monday),false);
    assert.equal(finish("daily",shift(monday,1)),true);
  }finally{
    Reflect.deleteProperty(globalThis,"localStorage");
    Reflect.deleteProperty(globalThis,"window");
  }
});
test("40 条和 20、30 分钟边界",()=>{
  assert.equal(chatLimit(39,19,false).text,"");
  assert.ok(chatLimit(0,20,false).text);
  assert.ok(chatLimit(0,30,false).stop);
  assert.ok(chatLimit(40,1,true).stop);
});
test("风险信号先于夜间规则和普通表达",()=>{
  for(const text of ["他威胁我","我被霸凌","我不 想，活了","我想伤害别人","最近一直很难受"]){
    assert.equal(exercise(text,"老师","紧张","休息").lines.length,0);
    assert.ok(coach(text,"xiaoye",true).safety.requiresHumanSupport);
  }
  assert.ok(!coach("感冒了按时喝药","wenyu",false).safety.requiresHumanSupport);
});
test("五个入口映射与非法参数回退",()=>{
  assert.equal(new Set(options.map(([k])=>modeFrom(k))).size,5);
  assert.equal(modeFrom("unknown"),"expression");
});
test("表达按感受和需要生成不同句子",()=>{
  const lines=exercise("马上考试","老师","紧张","晚点谈").lines;
  assert.equal(new Set(lines.map(l=>l.text)).size,3);
  assert.ok(lines.every(l=>l.text.includes("紧张")&&l.text.includes("晚点谈")));
  assert.equal(exercise(" ","老师","紧张","休息").lines.length,0);
});
test("数据工具只操作练习与聊天，排除账号和身份凭据",()=>{
  assert.ok(dataKeys.includes("weiyu-wenyu-state"));
  assert.ok(!dataKeys.some(k=>/user|auth|token|secret/.test(k)));
});

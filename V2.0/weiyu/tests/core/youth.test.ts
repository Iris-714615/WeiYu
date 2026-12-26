import assert from "node:assert/strict";
import test from "node:test";
import {setOwner,deviceKey} from "../../src/lib/device";
test("游客旧记录与两个账号互不混用",()=>{
  Object.assign(globalThis,{window:{}});
  try{
    const keys=[null,"A","B"].map(id=>{setOwner(id);return deviceKey("weiyu-stage")});
    assert.equal(new Set(keys).size,3);
    assert.equal(keys[0],"weiyu-stage");
  }finally{setOwner(null);Reflect.deleteProperty(globalThis,"window")}
});

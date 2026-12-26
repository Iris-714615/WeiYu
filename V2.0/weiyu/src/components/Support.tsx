"use client";
import {useState} from "react";

export function Support({urgent=false}:{urgent?:boolean}){
  const [notice,set]=useState("");
  const words="我现在不太安全，需要你来陪我，一起找人帮忙。";
  return <details open={urgent || undefined} className="my-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
    <summary className="cursor-pointer font-semibold">现在需要帮助？查看求助步骤</summary>
    <p className="mt-2">先到安全且有人的地方，远离危险物品。找一位你信任、没有伤害你的大人，比如老师、亲戚或邻居。如果第一位没能帮你，请再找一位。</p>
    <p className="my-2 font-medium">“{words}”</p>
    <button className="underline" onClick={async()=>{
      try {await navigator.clipboard.writeText(words);set("已复制，请发给可信任的大人");}
      catch {set("可以直接把这句话给大人看");}
    }}>复制求助话术</button> <span role="status">{notice}</span>
    <p className="mt-3">在中国大陆，遇到眼前危险请拨 <a className="underline font-bold" href="tel:110">110</a>，受伤或需要急救请拨 <a className="underline font-bold" href="tel:120">120</a>。其他地区请拨当地紧急电话。未语不会自动联系任何人。</p>
  </details>;
}

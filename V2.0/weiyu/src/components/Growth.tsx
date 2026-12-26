"use client";
import {useProgress,read,type Mode} from "@/lib/progress";
import {useEffect,useState} from "react";

const abilities=[
  ["认识情绪","emotion_recognition",["emotion"]],
  ["清楚表达","clear_expression",["expression"]],
  ["社交练习","social_practice",["roleplay"]],
  ["自我调节","self_regulation",["emotion","rest"]],
  ["现实连接","real_world_support",["daily"]]
] as const;

export function Growth(){
  const stats=useProgress();
  const [legacy,setLegacy]=useState<Record<string,number>>({});
  useEffect(()=>{
    const scores=read("weiyu-growth-scores");
    if(scores&&typeof scores==="object") setLegacy(scores as Record<string,number>);
  },[]);
  return <section className="rounded-3xl bg-white p-5 shadow-sm">
    <div className="flex items-baseline justify-between">
      <h2 className="font-bold">我的五项练习</h2>
      <span className="text-sm text-rose-800">本周 {stats.week} 次</span>
    </div>
    <p className="mt-2 text-xs leading-5 text-stone-600">进度表示练习量。每次增加两格，满 100 格后仍记录次数。</p>
    {abilities.map(([label,key,modes])=>{
      const old=legacy[key];
      const value=Math.min(100,(typeof old==="number"&&Number.isFinite(old)?Math.max(0,old):0)+
        stats.entries.filter(e=>(modes as readonly Mode[]).includes(e.mode)).length*2);
      return <label key={key} className="mt-4 block text-sm">
        <span className="flex justify-between">{label}<span>{value}/100</span></span>
        <progress className="w-full h-2 accent-rose-600" value={value} max="100"/>
      </label>;
    })}
    {stats.total>0&&<p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-900">第一步 · 已完成第一次练习</p>}
  </section>;
}

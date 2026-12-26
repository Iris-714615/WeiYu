"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {TabBar} from "@/components/layout/TabBar";
import {GlassHeader} from "@/components/layout/GlassHeader";
import {useProgress} from "@/lib/progress";
import {isLateNight} from "@/lib/utils";
import {options} from "@/lib/workshop";
import {Support} from "@/components/Support";

function Landscape(){
  return <svg className="absolute inset-x-0 bottom-0 w-full" viewBox="0 0 440 204" fill="none" aria-hidden="true">
    <circle cx="369" cy="81" r="56" fill="#fff2c8"/>
    <path d="M0 176Q84 132 194 172T440 122V204H0Z" fill="#efb6a3"/>
    <path d="M0 193Q85 163 175 186T440 139V204H0Z" fill="#ce7980"/>
    <path d="M140 199C289 190 300 118 254 123S265 195 369 62" stroke="#983f58" strokeWidth="1.7" strokeDasharray="4 6" strokeLinecap="round"/>
    <path d="M282 70L411 26 359 110 345 75Z" fill="white"/>
    <path d="M324 78L411 26 345 84 325 112Z" fill="#db6074"/>
    <path d="M325 112L345 84 357 93Z" fill="#9a3557"/>
    <path d="M341 83L411 26 357 110Z" fill="#fff7ee"/>
    <path d="M279 32v17m-8-9h16m112 72v12m-6-6h12" stroke="white" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}
export default function Discover(){
  const stats=useProgress();
  const [night,setNight]=useState(false);
  useEffect(()=>{
    const sync=()=>setNight(isLateNight());
    sync();
    const timer=setInterval(sync,30000);
    return ()=>clearInterval(timer);
  },[]);
  return <div className="min-h-dvh bg-[#fff9f6]">
    <GlassHeader showAuth title="未语 · 青少年版"/>
    <main className="px-5 pt-5 pb-28">
      <section className={"relative isolate overflow-hidden rounded-[28px] p-6 pb-14 "+(night?"bg-[#e4dff4]":"bg-[#ffded4]")}>
        <Landscape/>
        <div className="relative">
          <p className="text-sm text-[#74344d]">我的表达练习场</p>
          <h1 className="mt-2 text-[28px] leading-tight font-bold tracking-tight">{night?<>把今天<br/>轻轻放下</>:<>说不出口的话，<br/>先练一遍。</>}</h1>
          <Link href={night?"/practice?mode=rest":"/practice?mode=expression"} className="mt-5 inline-block rounded-full bg-[#82334d] px-5 py-3 text-sm font-semibold text-white">
            {night?"睡前放下":"练习第一句"}　→
          </Link>
        </div>
      </section>
      <section className="my-5 flex items-center justify-between gap-3 rounded-2xl border border-[#f2ded8] bg-white p-4">
        <div><p className="font-bold">本周练习 {stats.week} 次</p><p className="mt-1 text-xs text-stone-600">最近七天 · 从左到右</p></div>
        <div className="flex h-10 gap-1.5 items-end" role="img" aria-label={"最近七天每天的练习次数为"+stats.days.join("、")}>
          {stats.days.map((n,i)=><span key={i} className={"w-2 rounded-full "+(n?"bg-[#ba5269]":"bg-[#efdeda]")} style={{height:n?8+30*n/Math.max(...stats.days,1):5}}/>)}
        </div>
      </section>
      <Link className="flex mb-5 items-center justify-between rounded-2xl p-4 bg-[#e0eee8] text-teal-950" href="/practice/scenes"><span><strong>从生活场景开始</strong><span className="mt-1 block text-xs">小学到高中 · 32 个开口示例</span></span><span>→</span></Link>
      <h2 className="mb-3 text-xl font-bold">今天想先练什么？</h2>
      <div className="grid grid-cols-2 gap-3">
        {options.slice(0,4).map(([key,title,desc],i)=><Link key={key} href={"/practice?mode="+key}
          className="rounded-2xl p-4 hover:shadow-sm transition-shadow" style={{background:["#fce3e9","#dff1ec","#e8e5fa","#f9ecc8"][i]}}>
          <div className="flex justify-between text-xs font-bold opacity-75">0{i+1}<span aria-hidden>↗</span></div>
          <h3 className="mt-3 text-base font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-stone-700">{desc}</p>
        </Link>)}
      </div>
      <div className="mt-4 flex justify-between gap-2 text-sm">
        <Link className="py-2 underline" href="/practice?mode=rest">睡前放下</Link>
        <Link className="py-2 underline" href="/chat">聊天与搜索</Link>
        <Link className="py-2 underline" href="/practice#progress">查看成长</Link>
      </div>
      <p className="mt-3 text-xs leading-5 text-stone-600">未语是 AI 表达练习助手，当前使用预设话术。遇到危险时请立即找安全可信的大人。</p>
      <Support/>
    </main>
    <TabBar/>
  </div>;
}

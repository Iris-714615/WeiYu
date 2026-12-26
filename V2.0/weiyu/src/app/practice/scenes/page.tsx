"use client";
import Link from "next/link";
import {useState,useEffect} from "react";
import {bands,scenes} from "@/lib/scenes";
import {device} from "@/lib/device";
import {TabBar} from "@/components/layout/TabBar";
import {Support} from "@/components/Support";

export default function SceneLibrary(){
  const [band,select]=useState<string>("初中阶段");
  useEffect(()=>{
    try{select(bands.find(b=>b===device.getItem("weiyu-age-band"))??"初中阶段")}catch{}
  },[]);
  const list=scenes.filter(s=>s.band===band);
  return <main className="min-h-dvh px-5 pt-8 pb-28 bg-[#fff9f6]">
    <Link href="/practice" className="text-sm text-rose-900">← 回到练习场</Link>
    <h1 className="my-4 text-3xl font-bold">生活场景库</h1>
    <div className="flex flex-wrap gap-2 mb-4">{bands.map(b=>
      <button key={b} aria-pressed={band===b} className="rounded-full py-3 px-4 bg-white text-sm aria-pressed:bg-[#843951] aria-pressed:text-white"
        onClick={()=>{select(b);try{device.setItem("weiyu-age-band",b)}catch{}}}>{b}</button>)}</div>
    <p className="my-3 text-sm text-stone-600" role="status">{list.length} 个场景 · 选一张试着念出来</p>
    <section className="grid gap-3 sm:grid-cols-2">
      {list.map(s=><article className="rounded-2xl bg-white p-5 shadow-sm" key={s.id}>
        <p className="text-xs text-rose-900">{s.category} · 对{ s.person }说</p>
        <h2 className="mt-2 font-semibold">{s.title}</h2>
        <p className="my-2 text-sm leading-6">{s.fact}。</p>
        <details className="text-sm text-teal-900"><summary className="cursor-pointer py-2">试试这样开口</summary>我希望{ s.person==="老师"?"您":"你" }能{s.need}。</details>
      </article>)}
    </section>
    <Support/><TabBar/>
  </main>
}

"use client";
import Link from "next/link";
import {Growth} from "@/components/Growth";
import {TabBar} from "@/components/layout/TabBar";
import {useProgress} from "@/lib/progress";

export default function GrowthPage(){
  const stats=useProgress();
  return <main className="space-y-5 px-5 pt-10 pb-28">
    <h1 className="text-3xl font-bold">我的成长</h1>
    <p className="text-sm">累计练习 {stats.total} 次 · 连续 {stats.streak} 天</p>
    <Growth/>
    <Link className="block text-center rounded-2xl bg-rose-700 px-4 py-3 text-white" href="/practice">去表达练习场</Link>
    <Link className="block text-center text-sm text-rose-900" href="/memories">查看收藏的聊天片段</Link>
    <TabBar/>
  </main>;
}

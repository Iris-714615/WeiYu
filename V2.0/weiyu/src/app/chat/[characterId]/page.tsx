"use client";
import {useLimit} from "@/lib/limits";
import {useState,useRef,useEffect} from "react";
import {useParams,notFound} from "next/navigation";
import {getCharacterById} from "@/config/characters";
import {ChatBubble} from "@/components/chat/ChatBubble";
import {ChatInput} from "@/components/chat/ChatInput";
import {GlassHeader} from "@/components/layout/GlassHeader";
import {Support} from "@/components/Support";
import {generateTempId,isLateNight} from "@/lib/utils";
import {readChatState,writeChatState,type StoredChatMessage} from "@/lib/chat-storage";
import {coach} from "@/lib/coach";

function message(role:StoredChatMessage["role"],content:string):StoredChatMessage{
  return {id:generateTempId(),role,content,createdAt:new Date().toISOString()};
}
export default function ChatPage(){
  const {characterId}=useParams<{characterId:string}>();
  const person=getCharacterById(characterId);
  if(!person) return notFound();
  return <Session key={characterId} id={characterId} name={person.name}/>;
}
function Session({id,name}:{id:string;name:string}){
  const [list,setList]=useState<StoredChatMessage[]>([]);
  const limit=useLimit(id,list);
  const current=useRef<StoredChatMessage[]>([]);
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const [risk,setRisk]=useState("");
  const [notice,setNotice]=useState("");
  const pending=useRef<AbortController|null>(null);
  const end=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const old=readChatState(id)?.messages;
    current.current=old?.length?old:[message("assistant","今天想练习哪句话？可以只说一件小事。")];
    setList(current.current);
    setReady(true);
    return ()=>{pending.current?.abort();pending.current=null;};
  },[id]);
  useEffect(()=>{end.current?.scrollIntoView({block:"nearest"});},[list.length,busy]);
  function persist(next:StoredChatMessage[]){
    current.current=next;
    setList(next);
    if(!writeChatState(id,{messages:next,greetingSent:true,relation:readChatState(id)?.relation}))
      setNotice("本机无法保存。离开页面后新消息可能丢失。");
  }
  async function send(text:string){
    if(!ready||pending.current||risk||limit.stop) return;
    const local=coach(text,id,isLateNight());
    if(["L3","L4"].includes(local.safety.level)){
      setRisk(local.reply);
      return;
    }
    setNotice("");
    persist([...current.current,message("user",text)]);
    if(local.safety.requiresHumanSupport){
      persist([...current.current,message("assistant",local.reply)]);
      return;
    }
    const controller=new AbortController();
    pending.current=controller;
    setBusy(true);
    const timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch("/api/chat/"+id,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({message:text,night:isLateNight()}),signal:controller.signal});
      const data=await response.json();
      if(pending.current!==controller) return;
      if(!response.ok || typeof data?.reply!=="string"){
        setNotice(response.status===429?"发送太快了，请稍后再试。":"暂时没有回复，你的话还在这里。");
        return;
      }
      if(["L3","L4"].includes(data.safety?.level)) setRisk(data.reply);
      else persist([...current.current,message("assistant",data.reply)]);
    }catch{
      if(pending.current===controller) setNotice("暂时连不上服务，请稍后再试。需要帮助时可直接查看求助步骤。");
    }finally{
      clearTimeout(timeout);
      if(pending.current===controller){pending.current=null;setBusy(false);}
    }
  }
  return <div className="flex h-dvh flex-col">
    <GlassHeader title={name+" · AI 表达练习"} showBack rightContent={<a className="text-sm" href="/practice">去练习</a>}/>
    <p className="px-4 py-2 text-xs leading-5">这里用预设话术练习沟通，无法替代老师或医生。普通消息将提交至本站，记录留在本浏览器。请勿填写真实姓名和联系方式。</p>
    {risk?<main className="overflow-y-auto p-4">
      <p role="alert" className="leading-7">{risk}</p><Support urgent/>
      <a className="underline" href="/discover">结束这次练习</a>
    </main>:<>
      <div className="flex-1 min-h-0 overflow-y-auto" role="log">
        {list.map(m=><ChatBubble key={m.id} message={m} showTime onSave={m.memory?undefined:()=>{
          persist(current.current.map(a=>a.id===m.id?{...a,memory:true}:a));
        }}/>)}
        {busy&&<p className="text-center text-sm">正在整理…</p>}
        <div ref={end}/>
      </div>
      {notice&&<p role="status" className="px-4 text-sm">{notice}</p>}
      <div className="px-4 max-h-[44dvh] overflow-auto"><Support/></div>
      {limit.text&&<p className="px-4 pb-2 text-sm" role="status">{limit.text}</p>}
      <ChatInput disabled={!ready||busy||limit.stop} onSend={send} quickReplies={limit.text?[]:["我想拒绝同学","想和家长谈谈","考试有压力"]}/>
    </>}
  </div>;
}

import {useEffect,useRef,useState} from "react";
import {CHARACTERS} from "@/config/characters";
import {readChatState,type StoredChatMessage} from "./chat-storage";
import {day} from "./progress";
import {isLateNight} from "./utils";

export function todayCount(messages:StoredChatMessage[],now:Date){
  const today=day(now);
  return messages.filter(m=>m.role==="user" && day(new Date(m.createdAt))===today).length;
}
export function chatLimit(n:number,minutes:number,night:boolean){
  if(n>=40) return {stop:true,text:"今天已经聊了 40 条。休息一下，明天再练。"};
  if(minutes>=30) return {stop:true,text:"这次练习满 30 分钟了。先离开屏幕休息一会儿。"};
  if(minutes>=20) return {stop:false,text:"练习已满 20 分钟，起来活动一下吧。"};
  return {stop:false,text:night?"夜深了，留一句给明天，早点休息吧。":""};
}
export function useLimit(id:string,list:StoredChatMessage[]){
  const started=useRef(Date.now());
  const [now,set]=useState<Date|null>(null);
  useEffect(()=>{
    const sync=()=>set(new Date());
    const timer=setInterval(sync,15000);
    sync();
    window.addEventListener("storage",sync);
    window.addEventListener("focus",sync);
    return ()=>{clearInterval(timer);window.removeEventListener("storage",sync);window.removeEventListener("focus",sync);};
  },[]);
  if(!now) return {stop:false,text:""};
  const n=CHARACTERS.reduce((sum,c)=>sum+todayCount(c.id===id?list:readChatState(c.id)?.messages??[],now),0);
  return chatLimit(n,(now.getTime()-started.current)/60000,isLateNight(now));
}

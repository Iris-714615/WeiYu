"use client";
import {useState} from "react";
import {CHARACTERS} from "@/config/characters";
import {progressKey} from "@/lib/progress";

export const dataKeys=[progressKey,"weiyu-practice-count","weiyu-practice-history",
  "weiyu-practice-dates","weiyu-last-practice","weiyu-saved-lines","weiyu-growth-scores",
  "weiyu-start-date","weiyu-stage","weiyu-current-character","weiyu-age-band",
  ...CHARACTERS.map(c=>"weiyu-"+c.id+"-state")];

export function Privacy(){
  const [notice,set]=useState("");
  function download(){
    try{
      const data=Object.fromEntries(dataKeys.map(k=>[k,localStorage.getItem(k)]).filter(([,v])=>v!=null));
      const link=document.createElement("a");
      link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
      link.download="weiyu-local.json";
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),2000);
      set("已请求下载，请妥善保管文件。");
    }catch{set("导出失败，请检查浏览器权限。");}
  }
  function clear(){
    if(!window.confirm("清除本浏览器所有未语聊天、收藏、学段和成长记录？包括其他使用者的记录，无法撤销。"))return;
    try{
      dataKeys.forEach(key=>localStorage.removeItem(key));
      location.reload();
    }catch{set("清除未完成，请检查浏览器设置。");}
  }
  return <section className="space-y-3 text-sm leading-6">
    <p>普通聊天文字会发到本站获取回复。聊天、收藏和练习进度保存在此浏览器，登录后也不会同步。共用浏览器的人可以看到这些记录。导出文件包含聊天原文，不含账号凭据。</p>
    <button className="block rounded-xl bg-rose-50 text-rose-900 p-3 w-full" onClick={download}>导出本机数据</button>
    <button className="block rounded-xl border border-red-200 text-red-700 p-3 w-full" onClick={clear}>清除本机数据</button>
    <p role="status">{notice}</p>
  </section>;
}

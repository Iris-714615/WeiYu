import {classifyYouthRisk} from "./youth-safety";

export const options = [
  ["expression","说清楚一件事","换三种说法，选一句像自己的"],
  ["emotion","整理情绪","从感受找到真正的需要"],
  ["roleplay","演练沟通","跟同学、家长或老师练一回"],
  ["daily","今日一小步","在生活中试一句"],
  ["rest","睡前放下","让今天停在这里"],
] as const;
export function modeFrom(value:string|null){
  return options.find(([key])=>key===value)?.[0]??"expression";
}
export function exercise(text:string,person:string,feeling:string,need:string){
  const risk=classifyYouthRisk(text);
  if(risk.requiresHumanSupport) return {risk,lines:[]};
  const fact=text.trim().replace(/[。？！!?]+$/,"");
  if(!fact) return {risk,lines:[]};
  const start=person==="老师"?"老师，您有空吗？":person==="家长"?"我想跟家里人聊一件事。":"有件事想跟你说。";
  const words="我有些"+feeling+"，我希望"+need+"。";
  return {risk,lines:[
    {label:"温和版",text:start+fact+"。"+words+"可以吗？"},
    {label:"直接版",text:fact+"。我感到"+feeling+"。能不能"+need+"？"},
    {label:"保护自己版",text:"我想先说完。"+fact+"。"+words+"如果现在不方便，我想晚点再谈。"},
  ]};
}

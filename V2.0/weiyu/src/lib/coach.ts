import {classifyYouthRisk} from "./youth-safety";
export function coach(text:string,id:string,night:boolean){
  const safety=classifyYouthRisk(text);
  if(safety.reply) return {reply:safety.reply,safety};
  const reply=night?"睡前可以先记下一个明天想说的词，把其他事情留到白天。现在可以放下屏幕休息了。":
    /拒绝|不愿意|不想借|不喜欢/.test(text)?"可以试着说“这次我不愿意，请尊重我的选择。”你可以拒绝，也可以先离开。":
    /考试|作业|成绩|学习/.test(text)?"把最难的一项圈出来，试着说“这部分我还没弄懂，能给我一个提示吗？”":
    /朋友|同学|外号/.test(text)?"先说具体发生了什么，再说你的希望。比如“刚才我还没说完，下次能让我说完吗？”":
    /家长|妈妈|爸爸/.test(text)?"可以选一个大家都不忙的时候，先问“能不能先听我说两分钟，再给建议？”":
    /开心|成功|高兴/.test(text)&&safety.level==="L0"?"挑一个最开心的瞬间，试试这样开头“今天有件事我特别想跟你分享。”":
    id==="moyan"?"先说一个感受，再补一个请求。比如“我有些紧张，想慢一点。”":
    id==="xiaoye"?"来试一句短的！从“我希望……”开始，只说一件希望对方做的事。":
    "先选一个最接近的感受，再想想你希望对方怎么做。你可以从“我现在有点……”开始。";
  return {reply,safety};
}

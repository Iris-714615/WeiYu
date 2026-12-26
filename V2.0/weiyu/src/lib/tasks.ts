const tasks = {
  小学阶段: [
    "问一位同学「课间可以一起玩吗？」",
    "告诉家人今天最开心的一件事。",
    "对帮过你的人说说你为什么谢谢他。",
    "遇到没听清的地方，试着请老师再讲一遍。",
  ],
  初中阶段: [
    "试着说出自己对小组分工的一个建议。",
    "告诉朋友一件你喜欢一起做的小事。",
    "向家人提出一个希望自己决定的小选择。",
    "找一位信任的人，请他先听你说两分钟。",
  ],
  高中阶段: [
    "挑一道卡住的题，跟老师说说你卡在哪一步。",
    "邀请家人约一个方便的时间讨论安排。",
    "给同学一句具体的肯定，说说他帮到了你什么。",
    "试着礼貌地拒绝一件暂时接不下的事。",
  ],
};
export function taskFor(band: string, date: string, offset: number) {
  const list = tasks[Object.hasOwn(tasks, band) ? (band as keyof typeof tasks) : "初中阶段"];
  return list[(Math.floor(Date.parse(date + "T00:00:00Z") / 86400000) + offset) % list.length];
}

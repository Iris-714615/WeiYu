import { classifyYouthRisk } from "./youth-safety";
export function responseTo(person: string, turn: number, text: string) {
  const risk = classifyYouthRisk(text);
  if (risk.requiresHumanSupport) return { risk, reply: "", done: false };
  const clear = /希望|可以|能不能|请|愿意|需要|想要|想请/.test(text);
  const first =
    person === "老师"
      ? "谢谢你来找我。你希望老师先帮哪一步？"
      : person === "家长"
        ? "我在听。你希望我先听完，还是和你想办法？"
        : "我想听明白一点，你希望我怎么做？";
  const next = clear
    ? "我听到你的请求了。什么时候再一起确认一下？"
    : "我还不确定该怎么做，可以举个例子吗？";
  const end = clear
    ? "你把请求说出来了。下次可以留几秒，听听对方怎么想。"
    : "你已经试着开口了。下次可以补一句「我希望你能……」。";
  return { risk, reply: turn === 1 ? first : turn === 2 ? next : end, done: turn >= 3 };
}

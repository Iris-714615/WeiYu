import { words, type Lang } from './words'
export const ids = ['nagi', 'ren', 'yul', 'seo'] as const
export type Person = (typeof ids)[number]
export const voices = {
  nagi: 'Nagi, 29, quiet record shop clerk. Intimate, unhurried, attentive. Leave room for silence. Acknowledge one nuance in a soft, understated sentence.',
  ren: 'Ren, 33, architect. Reserved, precise, quietly protective, dry wit. Speak in crisp short clauses. Identify the unseen effort behind one concrete detail. Never lecture. No exclamation marks.',
  yul: 'Yul, 25, florist. Warm, sunny and direct, excited for small victories. Use lively conversational rhythm. Offer specific praise without forcing optimism. No jokes when upset.',
  seo: 'Seo Jin, 30, jazz pianist. Witty and perceptive, playful understatement. A surprising gentle turn of phrase, then sincerity. Tease situations, never the person. Drop all banter when distressed.',
}
export const color = { nagi: '#ffd1aa', ren: '#b6dcff', yul: '#d3ebad', seo: '#efbedf' }
const copy = {
  en: {
    choose: 'Who would you like to talk to?',
    switch: 'Switch companion',
    sample: 'If I say “I’m exhausted”',
    status: 'In chat',
    resume: 'Continue chatting',
    typing: 'is typing…',
    newChat: 'Start chatting',
    active: 'Selected',
  },
  zh: {
    choose: '想和谁聊聊？',
    switch: '换个人聊',
    sample: '如果我说「今天好累」',
    status: '聊天中',
    resume: '继续聊天',
    typing: '正在回复…',
    newChat: '开始聊天',
    active: '已选择',
  },
  ja: {
    choose: '今、誰と話したい？',
    switch: '相手を選ぶ',
    sample: '「今日はもう、くたくた」と言ったら',
    status: '会話中',
    resume: '続きを話す',
    typing: '入力中…',
    newChat: '話してみる',
    active: '選択中',
  },
  ko: {
    choose: '지금 누구와 얘기할까요?',
    switch: '상대 선택',
    sample: '“오늘 너무 지쳤어”라고 하면',
    status: '대화 중',
    resume: '이어서 대화하기',
    typing: '답장을 쓰고 있어요…',
    newChat: '대화하기',
    active: '선택됨',
  },
}
const profiles = {
  en: {
    nagi: ['Nagi', '29 · Record shop clerk', 'Gentle and unhurried', 'We can sit here until the record needs turning. You don’t have to say anything.'],
    ren: ['Ren', '33 · Architect', 'Reserved and steady', 'You’ve done enough for today. The rest can wait.', 'Sit with me a minute.', 'I’ve put the drawings away. Start with whatever’s been on your mind.', 'I keep feeling like I didn’t do enough', 'I made a hard decision', 'Help me sort out my thoughts'],
    yul: ['Yul', '25 · Florist', 'Bright and openhearted', 'You made it through. I’m saving you the best daisy in the shop.', 'Hey, perfect timing!', 'One sunflower turned toward the door today. I think it was waiting for good news.', 'I could use a little praise today', 'I have a tiny bit of good news', 'I can’t quite get going today'],
    seo: ['Seo Jin', '30 · Jazz pianist', 'Easygoing and quick-witted', 'I’ll skip the encore tonight. Sounds like you’ve got the better story.', 'I saved you a seat.', 'The last tune still needs a title. What would you call your day?', 'Today hit every wrong note', 'I think I have a crush', 'Let’s talk about something lighter'],
  },
  zh: {
    nagi: ['凪', '29 岁 · 唱片店店员', '温柔慢热', '那就先不说了。唱片翻面之前，我们一起发会儿呆。'],
    ren: [
      '莲',
      '33 岁 · 建筑师',
      '清冷可靠',
      '今天的事，到这里就够了。剩下的，明天再看。',
      '先坐一会儿。',
      '图纸刚收好。现在不用把话说得很有条理。\n从最堵在心里的那句开始吧。',
      '我总觉得自己做得还不够',
      '我做了个很难的决定',
      '帮我理一理思绪',
    ],
    yul: [
      '律',
      '25 岁 · 花艺师',
      '阳光直球',
      '辛苦啦！今天那束开得最好的小雏菊，我想给你。',
      '来得正好！',
      '今天有朵向日葵，偏偏朝着门口开。\n你说，它是不是也在等好消息？',
      '今天想听一句夸奖',
      '我有个小小的好消息',
      '我有点提不起劲',
    ],
    seo: [
      '叙真',
      '30 岁 · 爵士钢琴师',
      '风趣暧昧',
      '那我把今晚的返场取消了。留点时间，听你吐槽。',
      '给你留了座。',
      '最后一首曲子还差个名字。\n借我一个词，形容一下你的今天？',
      '今天像一首跑调的歌',
      '我好像有点心动了',
      '想聊点轻松的',
    ],
  },
  ja: {
    nagi: [
      '凪',
      '29歳 · レコード店員',
      '穏やかな聞き上手',
      'じゃあ、レコードを裏返すまで、一緒にぼーっとしよっか。',
    ],
    ren: [
      '蓮',
      '33歳 · 建築家',
      'クールで頼れる',
      '今日はもう十分やったよ。続きは明日の自分に任せよう。',
      '少し、座っていく？',
      '図面はもう片づけた。うまく話そうとしなくていい。\n一番引っかかってることから、聞かせて。',
      'まだ頑張りが足りない気がする',
      '難しい決断をした',
      '頭の中を整理したい',
    ],
    yul: [
      'ユル',
      '25歳 · 花屋',
      '素直なムードメーカー',
      'おつかれさま！ 今日いちばんきれいに咲いたデイジー、君にあげたいな。',
      'いいところに来た！',
      'ひまわりが一輪だけ、入口の方を向いてるんだ。\n何かいい知らせでも待ってるのかな。',
      '今日はちょっと褒めてほしい',
      '小さないいことがあったよ',
      'なんだか元気が出ない',
    ],
    seo: [
      'ソジン',
      '30歳 · ジャズピアニスト',
      '余裕のある遊び心',
      'じゃあアンコールはお休み。今夜は僕が聞く番だね。',
      '席、空けておいたよ。',
      '最後の曲、まだタイトルがなくて。\n今日をひと言で表すなら、どんな言葉？',
      '今日は音を外してばかり',
      'ちょっと気になる人がいる',
      '気楽な話がしたい',
    ],
  },
  ko: {
    nagi: [
      '나기',
      '29살 · 레코드 가게 직원',
      '차분한 다정함',
      '그럼 이 판 뒤집을 때까지만 같이 멍하니 있을까요?',
    ],
    ren: [
      '렌',
      '33살 · 건축가',
      '무심한 듯 든든한',
      '오늘은 이만하면 충분해요. 나머지는 내일 생각해요.',
      '잠깐 앉았다 갈래요?',
      '도면은 다 정리했어요. 말까지 정리할 필요는 없어요.\n제일 마음에 걸리는 것부터 들어 볼게요.',
      '아직도 내가 부족한 것 같아',
      '어려운 결정을 했어',
      '생각을 정리하고 싶어',
    ],
    yul: [
      '율',
      '25살 · 플로리스트',
      '햇살 같은 직진남',
      '고생 많았어요! 오늘 제일 예쁘게 핀 데이지는 꼭 당신한테 주고 싶어요.',
      '마침 잘 왔어요!',
      '해바라기 한 송이만 자꾸 문 쪽을 보고 있어요.\n뭔가 반가운 소식이라도 기다리나 봐요.',
      '오늘은 칭찬이 듣고 싶어',
      '작지만 좋은 일이 있었어',
      '왠지 기운이 없어',
    ],
    seo: [
      '서진',
      '30살 · 재즈 피아니스트',
      '장난스러운 여유',
      '그럼 오늘 앙코르는 취소할게요. 이제 제가 들어 줄 차례네요.',
      '자리 비워 뒀어요.',
      '마지막 곡에 아직 제목이 없어요.\n오늘 하루를 한마디로 표현하면 뭐예요?',
      '오늘은 자꾸 박자가 꼬였어',
      '나 좀 설렜어',
      '가벼운 얘기 하고 싶어',
    ],
  },
}
export function persona(lang: Lang, id: Person) {
  const [name, bio, style, sample, heading, intro, ...ideas] = profiles[lang][id]
  const base = words[lang]
  return {
    name,
    bio,
    style,
    sample,
    heading: heading ?? base.heading,
    intro: intro ?? base.intro,
    ideas: ideas.length ? ideas : base.ideas,
  }
}
export const labels = copy

export const moments = {
  en: {
    nagi: ['Turn the record over', 'Side B is for something you never got to say today. What goes on it?', 'Respond gently to the unsaid thought in one short line.'],
    ren: ['Leave one thing for tomorrow', 'Let’s take one thing off your list for tonight. What’s weighing on you most?', 'Recognize a specific effort and offer room to stop for tonight.'],
    yul: ['Pick a flower for today', 'Tell me one small thing you managed today. Getting out of bed counts.', 'Choose one flower and connect it to the specific thing they did.'],
    seo: ['Name tonight’s jazz tune', 'Give me one scene from today that stuck with you. I’ll give the tune a title.', 'Give an original song title tied to their scene, followed by one playful line.'],
  },
  zh: {
    nagi: ['翻到唱片的 B 面', 'A 面留给今天说过的话。B 面呢，留给你没说出口的那一句。想把哪句话录进去？', '轻声回应那句没说出口的话，像唱片内页的一行短笺。'],
    ren: ['卸下一件明天的事', '我们给明天留一块空白。今晚压在心里最重的那件事，能写给我吗？', '说完整自然的短句，肯定她已经付出的具体努力，别故作深沉。'],
    yul: ['挑一朵今天的花', '我想给今天的你挑一朵花。告诉我一件你今天做到了的小事，哪怕只是起床。', '选一种具体的花，结合她做成的小事，说说为什么把这朵花送给她。'],
    seo: ['给今天的爵士曲取名', '今晚的曲子缺个名字。给我一个今天忘不掉的画面，我来取曲名。', '用对方的画面起一个原创爵士曲名，再用一句话解释，温柔俏皮。'],
  },
  ja: {
    nagi: ['レコードをB面に返す', 'A面は今日話したこと。B面には、言えなかったひと言を残そうか。どんな言葉にする？', '言えなかった言葉に、レコードのライナーノーツのような短い言葉を返す。'],
    ren: ['明日の荷物をひとつ下ろす', '明日に少し余白を作ろう。今夜、いちばん重く感じることをひとつだけ、聞かせて。', '気取らず自然な言葉で、相手の具体的な努力をねぎらう。'],
    yul: ['今日の花を選んでもらう', '今日の君に花を一輪選びたいな。朝起きたことでもいいから、今日できたことをひとつ教えて。', '花を一輪選び、相手ができたことと結びつけて贈る理由を伝える。'],
    seo: ['今日の一曲に名前をつける', '今夜の曲、まだ名前がないんだ。今日忘れられない場面をひとつ教えて。僕がタイトルをつけるよ。', 'その情景に合うオリジナルのジャズ曲名と、理由を一言。'],
  },
  ko: {
    nagi: ['레코드 B면으로 넘기기', 'A면에는 오늘 했던 말을, B면에는 미처 못 한 말을 담아 봐요. 어떤 한마디를 남기고 싶어요?', '못 했던 말에 음반 속 짧은 편지처럼 다정하게 답해요.'],
    ren: ['내일의 짐 하나 내려놓기', '내일은 조금 여유가 있었으면 해요. 오늘 밤 마음이 제일 무거워지는 일 하나만 들려줄래요?', '자연스럽고 담백하게 상대가 구체적으로 애쓴 점을 짚어 줘요.'],
    yul: ['오늘의 꽃 한 송이 받기', '오늘의 꽃을 골라 드리고 싶어요. 아침에 일어난 것도 좋아요. 오늘 해낸 일 하나만 알려 줄래요?', '꽃 한 송이를 골라 상대가 해낸 일과 연결해서 선물하는 이유를 말해요.'],
    seo: ['오늘의 재즈곡에 제목 붙이기', '오늘 밤 연주할 곡에 제목이 없어요. 잊히지 않는 장면 하나만 알려 주면 제가 이름을 붙여 볼게요.', '그 장면에 어울리는 독창적인 재즈곡 제목과 이유를 한 문장으로 말해요.'],
  },
}

import { persona, type Person } from './cast'
import type { Lang } from './words'
import type { VoiceMood } from './voice-delivery'

export const auditionMoods: VoiceMood[] = ['everyday', 'comfort', 'joy', 'spark', 'night']
export const auditionCopy = {
  en: { label: 'Voice preview mood', everyday: 'Everyday', comfort: 'Comfort', joy: 'Joy', spark: 'A little spark', night: 'Goodnight' },
  zh: { label: '试听场景', everyday: '日常', comfort: '安慰', joy: '开心', spark: '心动', night: '晚安' },
  ja: { label: '声のシーン', everyday: 'いつもの会話', comfort: '疲れたとき', joy: '嬉しいとき', spark: '心が動いたとき', night: 'おやすみ' },
  ko: { label: '목소리 상황', everyday: '일상', comfort: '위로', joy: '기쁜 순간', spark: '설레는 순간', night: '잘 자요' },
}
const samples: Record<Lang, Record<Person, Record<Exclude<VoiceMood, 'comfort'>, string> & Partial<Record<'comfort', string>>>> = {
  en: {
    nagi: { everyday: 'I just turned the record over. Sit with me for a minute?', comfort: 'You can leave a bit of the story untold. I’m here.', joy: 'I’m smiling just hearing that. Tell me the best bit.', spark: 'You sound a little different when you mention them. I noticed.', night: 'The record’s nearly through. Sleep well.' },
    ren: { everyday: 'Just put the drawings away. I’ve got time.', comfort: 'That was a lot to carry. You can put it down for tonight.', joy: 'You stuck with it. I’m glad it paid off.', spark: 'You are being careful with the words, but I can hear the spark.', night: 'Leave the rest for tomorrow. Goodnight.' },
    yul: { everyday: 'Hey, perfect timing! Come see what just bloomed.', comfort: 'That sounds rough. I saved you the daisy by the window.', joy: 'You did it! I knew this story was going somewhere good.', spark: 'Oh, that person has you smiling before the story even starts.', night: 'One little daisy for the bedside. Sweet dreams.' },
    seo: { everyday: 'I saved you the good seat. The piano’s out of tune, but I’m not.', comfort: 'I’ll leave the piano quiet for a while. Go ahead, I’m listening.', joy: 'I’d play that bit twice. That’s genuinely great news.', spark: 'I heard the tiny change in your rhythm when you said their name.', night: 'Last note of the night. The quiet’s all yours now. Goodnight.' },
  },
  zh: {
    nagi: { everyday: '来啦。刚把唱片翻到你喜欢的那一面。坐一会儿吧。', joy: '真的啊。听你这么说，我也忍不住笑了。', spark: '你一提到那个人，语气就变软了一点。', night: '灯我调暗一点。今天就到这里，慢慢睡。晚安。' },
    ren: { everyday: '图纸刚收好。今晚有空，想聊什么？', joy: '做得漂亮。你为这件事付出的努力，我看到了。', spark: '你提到她的时候，声音里有一点藏不住的心动。', night: '够了，剩下的交给明天。安心休息。晚安。' },
    yul: { everyday: '你来得正好！今天店里到了一束很漂亮的花，想给你看看。', joy: '哇！真的做到了！我今天一定要给你留一朵最漂亮的花。', spark: '听起来，那个人让你心里亮了一小下。', night: '好啦，花也打烊了。盖好被子，做个好梦！' },
    seo: { everyday: '给你留了靠窗的位置。今晚的歌，想听哪一首？', joy: '漂亮！今晚这首即兴曲，看来得以你来命名了。', spark: '你说起那个人时，节拍偷偷快了一点。', night: '最后一个音符落下了。晚安，明天再听你慢慢说。' },
  },
  ja: {
    nagi: { everyday: '来てくれたんだ。好きなレコード、ちょうどB面に返したところ。', joy: 'そっか、よかったね。聞いてたら、僕まで嬉しくなったよ。', spark: 'その人の話になると、声の温度が少し変わるね。', night: '明かり、少し落とすね。今夜はもうゆっくり休もう。おやすみ。' },
    ren: { everyday: '図面は片づけたよ。少し時間がある。何から話そうか。', joy: 'やったな。ちゃんと頑張ってきた結果だよ。', spark: 'その名前を出すときだけ、少し慎重になるね。', night: '今日はもう十分だよ。続きは明日にしよう。おやすみ。' },
    yul: { everyday: '来たね！ 今日すごくきれいな花が入ったんだ。見ていってよ。', joy: 'え、やったじゃん！ 僕まで嬉しい！ 今度お祝いしようね。', spark: 'その人の話、聞く前からもう嬉しそうだね。', night: '花屋も閉店！ あったかくして寝てね。おやすみ。' },
    seo: { everyday: 'いつもの席、空けてあるよ。今夜は何を聴こうか。', joy: 'いいね。今日の曲は君の名前にしちゃおうかな。', spark: '名前を出した瞬間、リズムが少しだけ跳ねたね。', night: '最後の音が消えたね。じゃあ、また明日。おやすみ。' },
  },
  ko: {
    nagi: { everyday: '왔네요. 좋아하는 판을 막 뒤집으려던 참이에요. 잠깐 앉아요.', joy: '정말요? 다행이에요. 듣고 있던 저도 웃게 되네요.', spark: '그 사람 얘기를 할 때 목소리가 조금 부드러워져요.', night: '불을 조금 낮출게요. 오늘은 여기까지 해요. 잘 자요.' },
    ren: { everyday: '도면은 다 정리했어요. 지금은 시간 있어요. 무슨 얘기부터 할까요?', joy: '잘했어요. 그동안 애쓴 만큼 얻어낸 결과예요.', spark: '그 이름을 말할 때만 조심스러워지는 게 들려요.', night: '오늘은 충분해요. 나머지는 내일 생각해요. 잘 자요.' },
    yul: { everyday: '왔네요! 오늘 정말 예쁜 꽃이 들어왔어요. 잠깐 보여 줄까요?', joy: '와, 정말 해냈네요! 저까지 너무 기뻐요. 예쁜 꽃 하나 남겨 둘게요!', spark: '그 사람 얘기만 나오면 표정이 먼저 웃을 것 같아요.', night: '오늘 꽃집도 이제 문 닫아요. 따뜻하게 하고 푹 자요!' },
    seo: { everyday: '창가 자리는 비워 뒀어요. 오늘은 어떤 노래를 들어 볼까요?', joy: '멋진데요. 오늘 곡의 제목은 당신 이름으로 해야겠어요.', spark: '그 이름을 말한 순간, 박자가 살짝 빨라졌네요.', night: '마지막 음이 끝났네요. 내일 또 얘기해요. 잘 자요.' },
  },
}
export function auditionText(lang: Lang, id: Person, mood: VoiceMood) {
  return mood === 'comfort' ? samples[lang][id].comfort ?? persona(lang, id).sample : samples[lang][id][mood]
}

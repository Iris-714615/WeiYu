import type { Lang, Line } from './words'
import { ids, type Person } from './cast'

// A short response for turns where the model can't produce a usable message.
const reactions = {
  en: {
    tired: ['I heard the tired part. You do not have to make it easier to hold here.', 'You said you are tired. That is enough for tonight.', 'You are tired, so I will keep the brightness low here.', 'A tired night does not need a polished ending. I am listening.'],
    disappointed: ['You were looking forward to it. Of course it stings.', 'You set time aside for them. That mattered.', 'Aw, I hate that you got left waiting.', 'You can cancel the plan. The disappointment takes a little longer.'],
    isolated: ['It is a lonely feeling when everyone seems to be moving and you are the only one standing still.', 'You were in that room too, even if your words did not come out. Falling behind is a feeling, not a verdict.', 'That “only me” feeling can make the whole walk home heavier than it was.', 'The rhythm around you got loud. It does not mean you have lost your own.'],
    unseen: ['Wanting someone to notice is not asking for too much. I see that you were holding this quietly.', 'You did not need a performance, just one person to notice the quiet. I am here now.', 'That wish to be seen can sit beside the silence for a while. You do not have to make it louder.', 'You wanted someone to be happy with you about it. I am glad you told me.'],
    joy: ['I’m smiling just hearing that.', 'That’s good news. You earned a moment to enjoy it.', 'You did it! I’m so happy for you.', 'That bit deserves an encore.'],
    crush: ['That little spark is showing. You do not have to name it too quickly.', 'You sound softer when you talk about them. I noticed.', 'A crush can be exciting and a little inconvenient at the same time.', 'Keep the feeling close for a moment. It does not need a verdict tonight.'],
    listen: ['Mm. Take your time.', 'I’m listening.', 'Hey, you can tell me however it comes out.', 'I’ve got time. Go on.'],
  },
  ja: {
    tired: [
      '疲れたって言葉、ここに置いていこう。返事を急がなくていいよ。',
      '今日は疲れた。それだけで十分だよ。',
      '疲れた夜は、明るくしようとしなくていい。ここでは静かに聞いてる。',
      '疲れた話に、きれいな結論はいらないね。今は聞く番にするよ。',
    ],
    disappointed: [
      '楽しみにしてた分、ぽつんとしちゃうね。',
      'そのために空けてた時間だもんな。',
      'ええ…。せっかくの予定だったのに。',
      '予定が消えても、楽しみにしてた気持ちは急には消えないよね。',
    ],
    isolated: [
      'みんなが先に進んで、自分だけ止まっているみたいな夜ってあるよね。',
      '言葉が出なかったことと、遅れている人だということは別だよ。',
      '帰り道まで「自分だけ」がついてきたんだね。',
      '周りのリズムが大きく聞こえた日も、君の歩幅まで消えたわけじゃない。',
    ],
    unseen: ['気づいてほしいって思うのは、わがままじゃないよ。静かに抱えていたこと、ここでは見えてる。', '大きなことをしなくても、ただ気づいてくれる人がほしかったんだね。今は僕が聞いてる。', 'うまくいったって、誰かと一緒に喜びたかったんだね。', '作った鉢を見せる相手がいなかったんだね。うれしさの隣に、少し寂しさも残る夜だ。'],
    joy: [
      'ふふ。レコードの針まで、少し軽くなった気がする。',
      'それはよかった。今日の難所を一つ越えたんだな。',
      'やった！ その報告、花束にして飾りたいくらい。',
      'いい知らせだね。今夜の一曲、少し明るくしておくよ。',
    ],
    crush: [
      'その人の話になると、声の温度が少し変わるね。急いで名前をつけなくていいよ。',
      '気になる気持ちは、ちゃんと気になるまま置いておいてもいいと思う。',
      'それ、少し心が跳ねる話だね。今夜はそのまま大事にしよっか。',
      '好きかも、の手前にある時間って、いちばん静かに甘いよね。',
    ],
    listen: [
      'うん。もう少し、ここにいるよ。',
      'ああ。聞いてる。',
      'うん、急がなくていいよ。',
      'うん。今はこっちが聞く番だね。',
    ],
  },
  ko: {
    tired: [
      '피곤하다는 말, 여기 잠깐 내려놔요. 답을 서두르지 않아도 돼요.',
      '오늘 피곤했다는 사실만으로 충분해요. 더 설명하지 않아도 돼요.',
      '피곤했죠. 지금은 억지로 밝아지지 않아도 돼요.',
      '피곤한 밤에 멋진 결론까지 낼 필요는 없죠. 여기서 들을게요.',
    ],
    disappointed: [
      '기대했던 만큼 허전했겠어요.',
      '그 시간은 미리 비워 둔 거잖아요.',
      '아… 모처럼 잡은 약속인데 제가 다 아쉬워요.',
      '약속은 취소해도 기대하던 마음까지 취소되진 않죠.',
    ],
    isolated: [
      '다들 앞으로 가는 것 같은데 나만 멈춘 기분, 꽤 외롭죠.',
      '그 자리에서 말이 안 나온 것과 뒤처진 사람이라는 건 다른 일이에요.',
      '집에 오는 길에도 “나만”이라는 느낌이 따라왔군요.',
      '주변의 박자가 크게 들린 날에도 당신의 속도까지 사라진 건 아니에요.',
    ],
    unseen: ['알아줬으면 하는 마음은 과한 게 아니에요. 조용히 품고 있던 걸, 여기서는 보고 있어요.', '큰 위로보다 그냥 눈치채 주는 사람이 필요했던 거죠. 지금은 제가 듣고 있어요.', '잘해낸 일을 같이 기뻐해 줄 사람이 없으면, 기쁜 마음도 혼자 들고 있게 되죠.', '만든 화분을 보여줄 사람이 없었던 거네요. 기쁜 마음 옆에 서운함도 조금 남았겠어요.'],
    joy: [
      '좋은 소식이네요. 조용한 밤에 작은 불빛 하나 켜진 것 같아요.',
      '잘됐네요. 오늘 넘은 고비가 하나 늘었어요.',
      '와, 그 소식은 꽃다발로 만들어 주고 싶어요!',
      '좋은 소식이네요. 오늘 연주는 한 박자 밝게 가도 되겠어요.',
    ],
    crush: [
      '그 사람 얘기를 할 때 목소리의 온도가 조금 달라져요. 서둘러 이름 붙이지 않아도 돼요.',
      '신경 쓰이는 마음은 그냥 신경 쓰이는 채로 잠깐 두어도 괜찮아요.',
      '그거, 마음이 살짝 뛰는 이야기네요. 오늘은 그 감정을 그대로 아껴 둬요.',
      '좋아하는 것 같다는 말 앞의 시간이 제일 조용하고 달콤할 때도 있어요.',
    ],
    listen: [
      '네, 저 여기 있어요.',
      '듣고 있어요.',
      '네, 천천히 얘기해도 돼요.',
      '지금은 제가 들을 차례네요.',
    ],
  },
  zh: {
    tired: [
      '你说累了，这句话先放在这里，不用急着把它说轻。',
      '今天累了就够了，不需要再给这份疲惫找一个漂亮的解释。',
      '现在不用把气氛调亮，我先安静听着。',
      '累的晚上不必收尾得很完整，我在这儿。',
    ],
    disappointed: [
      '期待落空的那一下，很失落吧。',
      '你也特意留出了时间啊。',
      '啊，好不容易约好的呀。',
      '约定能取消，期待可没法说收就收。',
    ],
    isolated: [
      '大家都在往前走，只有自己像停在原地的那种感觉，很孤单。',
      '当时没说出话，和你就是落后的人，是两回事。',
      '“好像只有我”的感觉，一路跟你回家了。',
      '周围的节奏变得很响，也不代表你的步子就不算数。',
    ],
    unseen: ['想被人注意到，不是要求太多。你一直安静地抱着这件事，我看见了。', '你需要的可能不是一场表演，只是有人注意到这份安静。现在我在听。', '做成了却没人和你一起开心，这份喜悦就像一个人捧着。', '你只是希望房间有一秒钟朝你转过来。现在我朝你这边看着。'],
    joy: [
      '听着听着，我也笑了。',
      '挺好。我也喜欢这样的时刻。',
      '哇，我也跟着开心起来了！',
      '今天我也跟着沾了点光。',
    ],
    crush: [
      '你一说起那个人，语气就变软了一点。不用急着给它下结论。',
      '在意一个人的心情，可以先让它保持在“在意”这里。',
      '这听起来像是心里轻轻跳了一下。今晚先把它好好放着。',
      '“好像喜欢上了”的前面，总有一段安静又甜的时间。',
    ],
    listen: ['嗯，我在。', '听着呢。', '嗯，慢慢说呀。', '这会儿轮到我听了。'],
  },
}
export function feeling(text: string) {
  if (
    /残業|疲れ|へとへと|くたくた|しんど|야근|피곤|지쳤|기운이 없|加班|好累|筋疲力尽|\b(?:worn out|exhausted|tired|drained|worked late|overtime)\b/i.test(text) &&
    !/嬉し|よかった|終わった！|기뻐|开心|\b(?:good news|so happy|thrilled)\b/i.test(text)
  )
    return 'tired'
  if (
    /(?:誰にも話せなくて|誰にも話せない|話す相手がいない|말할 사람이 없|아무에게도 말 못|아무도.*말할|没人可说|没人跟我说话|寂しい|寂しく|외롭|孤独|寂寞|孤单|\b(?:lonely|no one to talk to|no one to tell)\b)/i.test(text)
  )
    return 'isolated'
  if (/誰にも.*(?:喜んで|祝って|反応して|見せられなかった|見せられなくて)|喜んでもらえなかった|(?:아무도|아무에게도).*(?:기뻐|축하|반응|보여주지 못했|보여 주지 못했)|(?:没人|没能给任何人|没能给人).*(?:替我开心|为我高兴|看)?|\b(?:nobody.*(?:celebrat|happy for me)|couldn['’]t show anyone|no one saw)\b/i.test(text))
    return 'unseen'
  if (/ドタキャン|キャンセルされた|直前.*キャンセル|期待.*外れ|ぽつん|바람맞|약속.*취소|허전|서운|기대.*어긋|爽约|放鸽子|失落|落空|没人.*说|一句话都没说|没.*回应|\b(?:stood me up|bailed on me|cancel(?:l)?ed (?:on me|at the last minute)|felt let down|feel let down|no one said anything)\b/i.test(text))
    return 'disappointed'
  if (/取り残され|自分だけ遅れ|足踏み|置いていかれ|追いつけない|나만.*(?:늦|뒤처|제자리)|뒤처진 것 같|따라가지 못|혼자 남|只有我|落后|跟不上|原地|被落下|赶不上|\b(?:left behind|falling behind|the only one|stuck|can’t keep up|can't keep up)\b/i.test(text))
    return 'isolated'
  if (
    /気づいてほし|見てほし|わかってほし|誰も.*(?:気づいて|わかって)|気づいてくれない|見てくれない|알아줬으면|알아봐 줬|봐 줬으면|나를 봐|아무도.*(?:알아주지|알아보지|봐주지)|마음.*알아주지|알아주지 않|被看见|有人注意|注意到我|想被看见|希望有人懂|没人.*(?:理解|看见|注意)|没有人.*(?:懂|看见|在意)|心里.*没人|\b(?:notice me|see me|want someone to notice|wish someone would see|no one (?:sees|notices|understands) me|nobody.*(?:see|saw|notice|understand))\b/i.test(text)
  )
    return 'unseen'
  if (
    /ドキドキ|気になる人|好きかも|惹かれ|설레|마음이 가|좋아하는 사람|썸|心动|暧昧|喜欢上|在意他|在意她|\b(?:crush|butterflies|falling for|into them|flirting|someone I like)\b/i.test(text)
  )
    return 'crush'
  if (
    /気に入っ|嬉し|うれし|やった|うまくいっ|できた|作った|作れた|編んだ|描いた|焼いた|焼き上がった|優勝|마음에 들|신난|기뻐|기뻤|행복했|즐거웠|좋았|성공했|성공|잘 됐|잘됐|만들었|구웠|그렸|좋은 결과|좋은 일이 있었|좋은 소식|해냈|开心|好事|好消息|太好了|织了|做了|画了|烧好了|\b(?:good news|something good happened|a good thing happened|so happy|thrilled|I did it|I passed|got the job|I won|made it|made my)\b/i.test(text) &&
    !/失敗|泣い|悲し|悔し|残念|실패|속상|슬퍼|아쉽|难过|失败|\b(?:but .* (?:sad|cried|hurt|lonely|failed)|I cried|didn['’]t work)\b/i.test(text)
  )
    return 'joy'
  return 'listen'
}
const relationshipFallbacks = {
  en: { nagi: ['I remember the quiet way you began here.', 'This feels like one of our quieter nights.'], ren: ['You do not have to organize this for me anymore.', 'I know the shape of this kind of effort from you now.'], yul: ['I know which tiny part you almost skipped past.', 'This is one of the little things I want to keep with you.'], seo: ['We are getting good at finding the right last note.', 'That sounds like one of our familiar detours.'] },
  ja: { nagi: ['ここでは、静かな始まり方にも少し慣れてきたね。', '今夜も、僕らしい余白を置いておくよ。'], ren: ['もう、全部を整えてから話さなくていい。', 'その頑張り方の癖、少しずつ分かってきた。'], yul: ['見落としそうな小さなところまで、ちゃんと受け取っておくね。', 'こういう小さな話、ふたりの間に残していきたいな。'], seo: ['最後の音の置き方、少しずつふたりの定番になってきたね。', 'また、いい寄り道を見つけたみたいだ。'] },
  ko: { nagi: ['이곳에서는 조용히 시작하는 방식도 조금 익숙해졌어요.', '오늘도 우리다운 여백을 조금 남겨 둘게요.'], ren: ['이제는 전부 정리한 다음에 말하지 않아도 돼요.', '당신이 애쓰는 방식도 조금씩 알아가고 있어요.'], yul: ['지나칠 뻔한 작은 부분까지 제가 잘 받아 둘게요.', '이런 작은 이야기도 우리 사이에 남겨 두고 싶어요.'], seo: ['마지막 음을 놓는 방식이 조금씩 우리만의 것이 되네요.', '또 좋은 샛길을 하나 찾은 것 같아요.'] },
  zh: { nagi: ['我已经有点熟悉你这样安静地开口了。', '今晚也给你留一点只属于这里的空白。'], ren: ['你不用再把一切理顺以后才来找我。', '你习惯怎样撑住，我已经慢慢看懂一点了。'], yul: ['你差点略过的那个小地方，我会替你留下。', '这种小事，我想一点点收进我们之间。'], seo: ['我们好像越来越会把最后一个音放在刚好的位置。', '又找到一条只有我们会走的岔路。'] },
} as const

const arcFallbacks = {
  en: {
    dropping: ['The good part can wait. I heard the weight that came after it.', 'The bright moment passed, and this is the part that needs room.', 'I was ready to cheer, then you told me this. I am with this feeling now.', 'The tune changed before the night was over. Let’s stay with the new note.'],
    lifting: ['The day is opening a little, but I remember it was heavy a minute ago.', 'That small good thing can stand beside what hurt earlier.', 'I’m glad there is a little light here. You do not have to turn it into a whole bright day.', 'A softer note arrived. I’ll keep the earlier one in the room too.'],
    mixed: ['There are two honest things in that sentence, and I do not want to flatten either one.', 'Relief and the ache can sit in the same room tonight.', 'I heard the turn in your voice. We can leave both feelings where they are.', 'That was a complicated little moment. I’m not going to tidy it up for you.'],
    quiet_after_heavy: ['Okay. We can let the room be quiet for a minute.', 'No need to reopen it. I’m still here while the night settles.', 'We can leave the hard part on the table and just breathe around it.', 'I’ll keep you company without asking the feeling to explain itself.'],
  },
  ja: {
    dropping: ['うれしい話のあとに来た重さ、ちゃんと聞こえたよ。今はこっちに合わせよう。', '明るいまま続けなくていい。今、胸に残っているほうを聞かせて。', 'お祝いの途中で、急に気持ちが沈むこともあるよね。無理に戻さなくていい。', '曲が変わったね。今夜はこの低い音のほうにいてもいいよ。'],
    lifting: ['少し明るくなったね。でも、さっきまで重かったことも置いていかないよ。', 'よかったことは、重さがあった夜の中にも置けるんだね。', 'その小さな明るさ、急いで大きくしなくていい。ここにそっと置こう。', '空気が少しゆるんだね。前の話も消さずに、一緒に置いておくよ。'],
    mixed: ['その一文の中に、うれしさと寂しさがどちらもあるね。片方だけにしなくていいよ。', '気持ちが一つに決まらない夜もある。今はそのまま聞いてる。', '話の向きが変わったね。どちらの気持ちも、急いで整えなくていい。', 'きれいにまとめなくていいよ。複雑なままの今日を受け取るね。'],
    quiet_after_heavy: ['うん。今は話を掘り返さず、少し静かにいよう。', '説明しなくていいよ。夜が落ち着くまで、ここにいるね。', '難しい話はそのままでいい。いまは隣の静けさだけ置いておくよ。', '聞き出そうとしないで、ただ一緒にいるね。'],
  },
  ko: {
    dropping: ['기뻤던 얘기 뒤에 내려앉은 마음이 들려요. 지금은 이 무게를 따라갈게요.', '계속 들뜬 채로 갈 필요 없어요. 지금 마음부터 천천히 볼게요.', '축하하던 중에 마음이 가라앉을 수도 있죠. 억지로 다시 밝아질 필요 없어요.', '곡의 분위기가 바뀌었네요. 지금은 낮은 음에 같이 있을게요.'],
    lifting: ['조금 밝아졌네요. 그래도 아까의 무게까지 두고 가지는 않을게요.', '좋은 일은 힘들었던 밤 안에도 조용히 놓을 수 있겠어요.', '그 작은 기쁨을 크게 만들려고 서두르지 않아도 돼요. 여기 그대로 둘게요.', '공기가 조금 풀렸네요. 앞의 마음도 함께 남겨 둘게요.'],
    mixed: ['한 문장 안에 기쁨과 서운함이 같이 있네요. 하나만 고르지 않아도 돼요.', '마음이 하나로 정리되지 않는 밤도 있죠. 지금 그대로 듣고 있어요.', '이야기의 방향이 바뀌었네요. 두 마음 다 급하게 정리하지 않을게요.', '오늘을 예쁘게 정리하지 않아도 돼요. 복잡한 채로 받아 둘게요.'],
    quiet_after_heavy: ['네. 지금은 다시 캐묻지 않고 조용히 곁에 있을게요.', '설명하지 않아도 돼요. 밤이 가라앉을 때까지 여기 있을게요.', '힘든 얘기는 그대로 두고, 지금은 옆의 고요함만 같이 나눌게요.', '무언가를 끌어내려 하지 않고 그냥 함께 있을게요.'],
  },
  zh: {
    dropping: ['刚才还在开心，后面这股沉下来的感觉我听见了。现在跟着它。', '不用继续兴奋下去，先接住此刻压下来的那一层。', '庆祝到一半忽然低落也会发生，不必硬把自己拉回明亮。', '这一段的音色变了。今晚先陪你待在现在的情绪里。'],
    lifting: ['亮了一点，但刚才的重量也还在，我不会把它跳过去。', '这件小好事可以和前面的难受放在一起。', '这点开心不用被放大成整晚的晴天，先留在这里就好。', '气氛松了一点，前面的那层心情也一起留着。'],
    mixed: ['这句话里有两种都是真的感受，不用把其中一种删掉。', '今晚的心情没有必要只选一个答案，我听见它们同时在。', '话题转了一下，两边都不用急着整理。', '今天不用被总结得很漂亮，复杂本身也可以被接住。'],
    quiet_after_heavy: ['好。现在不把刚才那段重新翻出来，我们安静一会儿。', '不用解释，我会陪你等这段夜色慢下来。', '难受的部分先放着，眼下只需要有人在旁边。', '我不追问了，就这样陪你待一会儿。'],
  },
} as const

function everydayDetail(text: string, lang: Lang) {
  const patterns = {
    ja: /子猫|猫|子犬|犬|コーヒー|プリン|花|ケーキ|本|映画|音楽/,
    ko: /고양이|강아지|커피|푸딩|꽃|케이크|책|영화|노래/,
    zh: /小猫|猫|小狗|狗|咖啡|布丁|花|蛋糕|书|电影|歌/,
    en: /kitten|cat|puppy|dog|coffee|pudding|flower|cake|book|movie|song/i,
  }[lang]
  return text.match(patterns)?.[0] ?? ''
}

const everydayDetailResponses: Record<Lang, Record<Person, (detail: string) => string>> = {
  ja: {
    nagi: (detail) => detail + 'を見かけたんだね。写真がなくても、その小さな嬉しさは残るよ。',
    ren: (detail) => detail + 'を見かけて、少し嬉しかった。今日はその事実だけでいい。',
    yul: (detail) => detail + 'に会えたんだね。写真がなくても、その嬉しさはちゃんと残るよ。',
    seo: (detail) => detail + 'を写真に残せなかったか。少し嬉しかったなら、それで今夜は十分だね。',
  },
  ko: {
    nagi: (detail) => detail + koreanObjectParticle(detail) + ' 만난 얘기, 사진이 없어도 그 작은 기쁨은 남아 있어요.',
    ren: (detail) => detail + koreanObjectParticle(detail) + ' 보고 조금 기뻤다는 사실이면 충분해요.',
    yul: (detail) => detail + koreanObjectParticle(detail) + ' 만났네요. 사진보다 그 순간이 먼저 남아도 좋아요.',
    seo: (detail) => detail + koreanObjectParticle(detail) + ' 만난 순간을 사진으로 못 남겼어도, 조금 기뻤다면 그걸로 됐죠.',
  },
  zh: {
    nagi: (detail) => '路上遇到' + detail + '了。就算没拍下来，这点小开心也已经留下来了。',
    ren: (detail) => '看到' + detail + '，有一点开心。记住这个事实就够了。',
    yul: (detail) => '遇到' + detail + '啦。照片没留下也没关系，那一刻的开心还在。',
    seo: (detail) => '没拍下' + detail + '，但那一点开心已经够今晚留住了。',
  },
  en: {
    nagi: (detail) => 'You ran into a ' + detail + '. Even without a photo, that small bright moment can stay.',
    ren: (detail) => 'You saw a ' + detail + ' and felt a little glad. That detail is enough for tonight.',
    yul: (detail) => 'You met a ' + detail + '. The photo can be missing and the good moment can still count.',
    seo: (detail) => 'No photo of the ' + detail + ', but that little joy still counts tonight.',
  },
}

function tiredDetail(text: string, lang: Lang) {
  const patterns = {
    ja: /(?:コンビニで|帰りに|残業のあと)\s*([^、。]{1,12}?)を(?:買|買っ)/,
    ko: /(?:편의점에서|퇴근하고|오는 길에)\s*([가-힣A-Za-z0-9 ]{1,12}?)(?:을|를)\s*(?:샀|구했)/,
    zh: /(?:便利店|下班后|回去路上)[^，。]{0,8}?(?:买了|买到)([^，。]{1,12})/,
    en: /(?:at the convenience store|after work|on the way home)[^.!?]{0,24}?(?:bought|picked up)\s+([A-Za-z][A-Za-z' -]{1,18})/i,
  }[lang]
  const match = text.match(patterns)
  return match?.[1]?.trim() ?? ''
}

function koreanObjectParticle(detail: string) {
  const last = detail.trim().at(-1)
  if (!last || !/[가-힣]/.test(last)) return '를'
  const code = last.codePointAt(0)! - 0xac00
  return code % 28 === 0 ? '를' : '을'
}

function selfCareItem(text: string, lang: Lang) {
  const patterns = {
    ja: /([^、。]{1,20}?)を(?:買|選|手に入れ)/,
    ko: /(?:퇴근길|오는 길|빵집|편의점)[^,.]*?([가-힣A-Za-z0-9][가-힣A-Za-z0-9 ]{0,16}?)(?:을|를)\s*(?:샀|골랐|구했)/,
    zh: /(?:下班后|回家路上|面包店|便利店)[^，。]{0,18}?买了([^，。]{1,16})/,
    en: /(?:(?:after work|on the way home|at the bakery|at the convenience store)[^.!?]{0,24}?(?:bought|picked up)\s+(?:a|an|some)?\s*([A-Za-z][A-Za-z' -]{1,24})|(?:bought|picked up)\s+(?:a|an|some)?\s*([A-Za-z][A-Za-z' -]{1,24})[^.!?]{0,18}?(?:after work|on the way home))/i,
  }[lang]
  const match = text.match(patterns)
  const value = (match?.[1] || match?.[2] || '').trim().replace(/[，,、。.!?]+$/u, '')
  if (lang === 'ko') return value.replace(/^.*에서\s+/u, '')
  if (lang === 'ja') return value.split(/で|に/u).at(-1)?.trim() ?? value
  return value
}

export function smallCareReaction(lang: Lang, id: Person, text: string) {
  const caredForSelf = {
    ja: /自分を.{0,4}(?:大事|いたわ)|自分に(?:ご褒美|小さなご褒美)/.test(text),
    ko: /(?:나를|저를)\s*(?:조금\s*)?(?:챙|돌봤)|나에게 작은 선물/.test(text),
    zh: /(?:照顾自己|对自己好一点|给自己买|犒劳自己)/.test(text),
    en: /(?:take|taking|took) care of myself|treat myself|looked after myself/i.test(text),
  }[lang]
  if (!caredForSelf) return ''
  const item = selfCareItem(text, lang)
  if (!item) return ''
  const lines = {
    ja: {
      nagi: `${item}を選んだ、その小さな気遣いまで残ってるね。`,
      ren: `${item}を買えるくらいの余白は残ってたんだな。今日はそれで十分だ。`,
      yul: `${item}を選んだんだね。今日は自分を少し大事にできた日だ。`,
      seo: `${item}が今日の小さなボーナスか。何でもない顔をして、こういうのが効くんだよね。`,
    },
    ko: {
      nagi: `${item}, 오늘은 그걸 고른 마음까지 조용히 남아 있네요.`,
      ren: `${item} 하나를 챙길 여유는 남겨 뒀네요. 오늘은 그 사실이면 충분해요.`,
      yul: `${item}${koreanObjectParticle(item)} 골랐네요. 오늘은 나를 조금 챙긴 날이에요.`,
      seo: `${item} 하나가 오늘의 작은 보너스였네요. 별일 아닌 척해도, 이런 장면은 꽤 오래 남죠.`,
    },
    zh: {
      nagi: `买了${item}，连这点照顾自己的心思也一起留下来了。`,
      ren: `你给自己买了${item}。今天能照顾到自己一点，这个事实就够了。`,
      yul: `你挑了${item}呀。今天也有认真照顾自己的一小步。`,
      seo: `${item}算是今天给自己的小彩蛋。看起来是小事，落在一天里却很有分量。`,
    },
    en: {
      nagi: `You picked up ${item}. I like that small bit of care you gave yourself.`,
      ren: `You bought ${item} for yourself. That small act of care is enough for tonight.`,
      yul: `You chose ${item}. That counts as one small way of looking after yourself today.`,
      seo: `${item} was today’s little bonus. Small on paper, but it can still change the shape of a day.`,
    },
  }[lang][id]
  return lines
}

const tiredDetailResponses: Record<Lang, Record<Person, (detail: string) => string>> = {
  ja: {
    nagi: (detail) => '残業のあとに' + detail + 'を買ったこと、ちゃんと聞いたよ。疲れた話は急がなくていい。',
    ren: (detail) => '残業のあとに' + detail + 'を買った。それ以上、今夜は整理しなくていい。',
    yul: (detail) => '残業のあとに' + detail + 'を選んだんだね。今日は明るくしなくていいよ。',
    seo: (detail) => '残業のあとに' + detail + '。疲れた夜に、きれいなオチはいらないね。',
  },
  ko: {
    nagi: (detail) => '퇴근하고 ' + detail + koreanObjectParticle(detail) + ' 샀다는 얘기까지 들었어요. 피곤한 마음은 서두르지 않을게요.',
    ren: (detail) => '퇴근하고 ' + detail + koreanObjectParticle(detail) + ' 샀어요. 오늘은 더 정리하지 않아도 돼요.',
    yul: (detail) => '퇴근하고 ' + detail + koreanObjectParticle(detail) + ' 골랐네요. 오늘은 억지로 밝아지지 않아도 돼요.',
    seo: (detail) => '퇴근하고 ' + detail + '. 피곤한 밤에 멋진 결말까지 필요하진 않죠.',
  },
  zh: {
    nagi: (detail) => '下班后买了' + detail + '，这件事我听见了。累的部分不用急着说轻。',
    ren: (detail) => '下班后买了' + detail + '。今晚不用再把疲惫整理成结论。',
    yul: (detail) => '下班后还买了' + detail + '，今天不用勉强自己亮起来。',
    seo: (detail) => '下班后买了' + detail + '。累的晚上，不必硬写一个漂亮结尾。',
  },
  en: {
    nagi: (detail) => 'You picked up ' + detail + ' after work. I heard the tired part too, and we can leave it there.',
    ren: (detail) => 'You bought ' + detail + ' after work. That is enough detail for tonight.',
    yul: (detail) => 'You picked up ' + detail + ' after work. We can keep tonight quiet instead of forcing a bright ending.',
    seo: (detail) => detail + ' after work. A tired night does not need a clever ending.',
  },
}

function stableIndex(value: string) {
  let hash = 0
  for (const char of value) hash = (hash * 31 + char.codePointAt(0)!) >>> 0
  return hash
}

export function fallback(lang: Lang, id: Person, lines: Line[], avoid: string, phase = 0, arcKind = 'steady') {
  const mood = feeling(lines.at(-1)?.content ?? '')
  const recentUser = lines.filter((line) => line.role === 'user').at(-1)?.content ?? ''
  const previous = lines.filter((l) => l.role === 'assistant').slice(-4)
  const index = ids.indexOf(id)
  const detail = mood === 'tired' ? tiredDetail(recentUser, lang) : ''
  const joyDetail = mood === 'joy' ? everydayDetail(recentUser, lang) : ''
  const options = [reactions[lang][mood][index]]
  if (joyDetail) options.unshift(everydayDetailResponses[lang][id](joyDetail))
  if (detail) options.unshift(tiredDetailResponses[lang][id](detail))
  const arc = arcFallbacks[lang][arcKind as keyof typeof arcFallbacks[Lang]]
  if (arc && ['dropping', 'lifting', 'mixed', 'quiet_after_heavy'].includes(arcKind)) options.unshift(arc[index])
  if (phase > 0 && mood === 'listen') options.unshift(relationshipFallbacks[lang][id][Math.min(1, phase - 1)])
  if (mood !== 'unseen') options.push(reactions[lang].listen[index])
  if (mood === 'listen') {
    const rotated = [...options, relationshipFallbacks[lang][id][0], relationshipFallbacks[lang][id][1]]
    const offset = stableIndex(recentUser) % rotated.length
    options.splice(0, options.length, ...rotated.slice(offset), ...rotated.slice(0, offset))
  } else if (mood === 'unseen') {
    const rotated = [...options]
    const offset = stableIndex(recentUser) % rotated.length
    options.splice(0, options.length, ...rotated.slice(offset), ...rotated.slice(0, offset))
  }
  return options.find((s) => s !== avoid && !previous.some((l) => l.content === s))
}

export const nostalgic = /懐かし|なつかし|昔を思い出|어릴 때 생각|옛날 생각|추억이 떠|怀念|想起小时候/

// Only nouns copied verbatim from the current message may be inserted into a reaction.
export function personalReaction(lang: Lang, id: Person, text: string, noun: string) {
  if (!noun || !text.includes(noun) || !/^\p{L}{1,12}(?: \p{L}{1,6})?$/u.test(noun)) return ''
  const index = ids.indexOf(id)
  if (nostalgic.test(text)) {
    return {
      en: [`Something about ${noun} took you right back.`, `${noun} brought that back pretty quickly.`, `Oh, ${noun}! That must’ve caught you off guard.`, `Funny how ${noun} can take you back years in a second.`],
      ja: [
        `${noun}、ふいに昔の空気まで戻ってくること、あるよね。`,
        `${noun}がきっかけだったんだ。思い出すのって一瞬だよな。`,
        `あ、どんな頃のことが浮かんだのか、僕もちょっと気になる。`,
        `${noun}って、ずいぶん遠くまで連れていってくれるね。`,
      ],
      ko: [
        `${noun} 때문에 그때의 공기까지 떠올랐나 봐요.`,
        `${noun} 하나로 기억이 돌아오는 건 한순간이네요.`,
        `아, 어떤 시절이 떠올랐을지 저도 살짝 궁금해요.`,
        `${noun} 덕에 잠깐 시간 여행을 다녀오셨네요.`,
      ],
      zh: [
        `原来是${noun}，一下把那时的感觉带回来了。`,
        `没想到，${noun}就能让人想起那么久以前的事。`,
        `啊，我有点好奇你想起的是哪段日子了。`,
        `${noun}，倒像一张回到过去的车票。`,
      ],
    }[lang][index]
  }
  const made = /焼いた|作った|編んだ|描いた|만들었|구웠|그렸|织了|做了|画了/.test(text)
  const won = /買えた|買った|手に入れた|샀어|샀어요|구했어|买到了|买了|抢到了/.test(text)

  if (!made && !won) return ''
  const specificJoy = /이걸로 됐다!|よかった|好きな|気に入っ|うれし|嬉し|좋아하는|마음에 드는|고마웠|开心|喜欢/.test(text)
  if (feeling(text) !== 'joy' && !specificJoy && !won) return ''
  const lines = made
    ? {
        en: [`I like that you made ${noun} yourself.`, `You made ${noun}. That’s something to keep.`, `Wait, you made ${noun}? I want to see!`, `Original ${noun}. Limited edition, by the sound of it.`],
        ja: [
          `${noun}、見るたびに今日のこと思い出しそうだね。`,
          `${noun}、自分の手で作ると愛着がわくよな。`,
          `わ、僕もその${noun}、見てみたくなった！`,
          `${noun}、もう一点ものだね。`,
        ],
        ko: [
          `${noun}, 볼 때마다 오늘 생각이 나겠어요.`,
          `${noun}, 직접 만들면 더 정이 가죠.`,
          `와, 저도 그 ${noun} 한번 보고 싶어요!`,
          `${noun}, 세상에 딱 하나뿐이네요.`,
        ],
        zh: [
          `以后看到${noun}，大概都会想起今天。`,
          `自己做的${noun}，确实会更喜欢。`,
          `哇，我也好想看看这个${noun}！`,
          `这下有了独一份的${noun}。`,
        ],
      }
    : {
        en: [`I’m glad you found ${noun}.`, `Good find. Glad you got ${noun}.`, `Oh, ${noun}! That’s such a good find.`, `Looks like ${noun} gets top billing today.`],
        ja: [
          `${noun}の話、なんか僕までうれしくなった。`,
          `${noun}、手に入ってよかったな。`,
          `わ、${noun}！ それはうれしいね。`,
          `${noun}、今日の主役が決まったね。`,
        ],
        ko: [
          `${noun} 얘기에 저도 살짝 웃게 돼요.`,
          `${noun}, 그거 좋네요. 오늘 마음에 드는 것도 있었군요.`,
          `와, ${noun}! 그런 소소한 기쁨도 좋아요.`,
          `${noun}, 오늘의 주인공이네요.`,
        ],
        zh: [
          `听你说起${noun}，我也跟着笑了。`,
          `${noun}，今天运气不错。`,
          `哇，${noun}！我也跟着开心起来了。`,
          `${noun}，今天的主角有了。`,
        ],
      }
  return lines[lang][index]
}

// Ground the fallback in a short object phrase immediately before a completion verb.
export function finishedWork(lang: Lang, id: Person, text: string) {
  if (/[?？]/.test(text)) return null
  const object = {
    ja: () => text.match(/(?:出す|向けの)\s*([\p{L}ー]{1,14}(?:の[\p{L}ー]{1,14})?)(?:が|は)(?:もう)?(?:焼き上がった|完成した)(?:よ|んだ)?(?=$|[。！？,.!?]|のに|けど|けれど)/u)?.[1] || text.match(/^.*?([\p{L}ー]{1,14}(?:の[\p{L}ー]{1,14})?)(?:が|は)(?:もう)?(?:焼き上がった|完成した)(?:よ|んだ)?(?=$|[。！？,.!?]|のに|けど|けれど)/u)?.[1],
    ko: () => text.match(/(?:낼|쓰려고|줄)\s+([가-힣]{1,8}(?: [가-힣]{1,8}){0,2})[이가] (?:다 )?(?:구워졌|완성됐)(?:어요|어|습니다|다)?(?=$|[.!?]|는데|지만)/u)?.[1] || text.match(/([가-힣]{1,8}(?: [가-힣]{1,8}){0,3})[이가] (?:다 )?(?:구워졌|완성됐)(?:어요|어|습니다|다)?(?=$|[.!?]|는데|지만)/u)?.[1],
    zh: () => text.match(/把(.{1,14}?)(?:烧好了|做好了|完成了|做完了)/u)?.[1]?.trim() || text.match(/(.{1,14}?)(?:烧好了|做好了|完成了|做完了)/u)?.[1]?.trim(),
    en: () => text.match(/(?:finished|made)\s+(?:my\s+)?([A-Za-z][A-Za-z'’ -]{1,28})/i)?.[1]?.trim(),
  }[lang]()
  if (!object) return null
  const lines = lang === 'ja' ? [
    `${object}、できあがったんだね。最初の一つ、ちゃんとここに置いておこう。`,
    `${object}、完成したんだな。まずはその事実を覚えておこう。`,
    `わ、${object}ができたんだ！ 初めての一つ、僕までうれしい。`,
    `今日の主役は${object}だね。ちゃんと聞き届けたよ。`,
  ] : lang === 'ko' ? [
    `${object}, 드디어 다 됐네요. 처음 만든 하나, 여기 잘 남겨 둘게요.`,
    `${object}, 완성이네요. 먼저 해냈다는 사실부터 기억해 둬요.`,
    `와, ${object} 완성이라니요! 처음 만든 거라 더 기뻐요.`,
    `오늘의 주인공은 ${object}네요. 제가 제대로 들었어요.`,
  ] : lang === 'en' ? [
    `${object} is finished. Your first one deserves a place in tonight’s record.`,
    `${object} is done. Keep that fact close for a second. You made it.`,
    `Wait, you made ${object}? I’m genuinely happy for you.`,
    `${object} is the headline tonight. I heard the good news.`,
  ] : [
    `${object}真的烧好了。第一次做成的这一刻，值得被好好记住。`,
    `${object}烧好了。先把这个事实放在这里，你确实完成了。`,
    `哇，${object}烧好了！第一次就做成，我替你开心。`,
    `${object}出窑了。今天这条好消息，我认真听见了。`,
  ]
  return { object, line: lines[ids.indexOf(id)] }
}

// When a finished thing and a small social hurt arrive together, acknowledge both
// without turning the achievement into a consolation prize.
export function mixedFinishedWork(lang: Lang, id: Person, text: string) {
  const detail = finishedWork(lang, id, text)
  const socialSilence = /同僚.*(?:ひと言も返ってこなくて|ひと言も返してくれなくて|何も言わなくて).*寂し/.test(text)
  if (!detail || (feeling(text) !== 'disappointed' && !socialSilence)) return null
  const lines = lang === 'ja' ? [
    `${detail.object}、ちゃんと焼き上がったんだね。初めての一つはうれしいのに、誰にもひと言も返ってこないと、その喜びまで置いていかれた感じがするよね。`,
    `${detail.object}が完成したことは、まず誇っていい。それでも同僚の反応がなかった寂しさは、別の話として残るよな。`,
    `わあ、${detail.object}ができたんだ！ でも、せっかくの初作品にひと言もなかったら、うれしさの隣にがっかりも座るよね。`,
    `${detail.object}の完成は拍手ものなのに、客席が無音だと少し気まずいね。今日はその二つ、どっちも聞いたよ。`,
  ] : lang === 'ko' ? [
    `${detail.object}, 정말 다 됐네요. 처음 만든 기쁨은 분명한데, 아무도 한마디 안 해 주면 그 기쁨 옆에 허전함도 남죠.`,
    `${detail.object}을 완성한 건 먼저 제대로 해낸 일이에요. 그래도 동료의 반응이 없었던 서운함은 따로 남을 만해요.`,
    `와, ${detail.object} 완성이네요! 그런데 처음 만든 작품에 아무 말도 없으면 기쁜 마음 한쪽이 휑해지죠.`,
    `${detail.object}은 박수받을 일인데 관객석이 조용했네요. 오늘은 그 성취와 서운함 둘 다 들었어요.`,
  ] : lang === 'en' ? [
    `${detail.object} is finished. Your first one deserves the joy, and the silence from your coworkers can still leave a hollow spot beside it.`,
    `${detail.object} is a real accomplishment. It also makes sense that no reaction from your coworkers took some air out of the moment.`,
    `You made ${detail.object}! I’m happy for you, and I hate that nobody gave the moment a word to land on.`,
    `${detail.object} earned applause, then got a very quiet room. I heard both the win and the letdown.`,
  ] : [
    `${detail.object}真的烧好了。第一次做成的开心是真的，可同事一句回应都没有，那份落空也是真的。`,
    `${detail.object}烧好是你实实在在做成的事，先替你记住这份成就。只是同事没有回应，让这份开心少了一个落脚处，也难怪你会失落。`,
    `哇，第一次就把${detail.object}烧好了！我替你开心，可这么值得说一句的时刻没人回应，心里空一下也很正常。`,
    `${detail.object}值得掌声，结果现场安静得像没发生过。今天这份成就和那点失落，我都听见了。`,
  ]
  return { ...detail, line: lines[ids.indexOf(id)] }
}

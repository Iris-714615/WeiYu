import { listeningRequest } from './dialogue'
import { mixedFinishedWork } from './reactions'
import type { Lang, Line } from './words'
import { ids, type Person } from './cast'

// Short conversational turns with an explicit boundary need no model inference.
const responses = {
  en: {
    listen: ['Okay. Take your time.', 'I’ll keep my advice to myself.', 'Of course. You can say it however it comes out.', 'All right. I’ll just listen.'],
    hurt: ['Laughing it off doesn’t make it hurt less.', 'You laughed to get through it. That doesn’t mean you were fine with it.', 'Oh. You don’t have to laugh it off here.', 'The joke passed. The hurt’s still there.'],
    credit: ['I wish they’d listened the first time you brought it up.', 'Same idea, different person. That’s unfair.', 'Wait, you said it first. I’d be upset too.', 'Apparently their hearing kicked in on the second try. That’d sting.'],
    mixed: ['You meant the congratulations. The tears made sense too.', 'You can be happy for them and sad for yourself at the same time.', 'You showed up for your friend. We can sit with how it felt for you, too.', 'The congratulations were real. What came after deserves a little room, too.'],
    smallWin: ['Oh, good. I’m smiling over here.', 'You saw it through. That counts.', 'You did it! I’m so happy for you.', 'I’d play that one again. Nicely done.'],
    creditDraft: ['Could we talk for a minute about the idea I raised earlier?', 'Could I present the part I proposed at our next meeting?', 'Could we present the idea together next time?', 'I’d like to explain how that idea started at our next meeting.'],
  },
  ja: {
    listen: [
      'うん。今日は答えを出さずに、ここで一緒に聞いてる。',
      'わかった。こっちの意見は挟まないよ。',
      'うん、聞く。まとまってなくても、そのままでいいよ。',
      '了解。今日は僕の出番、相づちだけね。',
    ],
    hurt: [
      '笑って話せることと、平気なことって、別だよね。',
      '悔しいよな。笑って流したからって、納得したわけじゃない。',
      'ああ、悔しかったんだね。ここでは笑わなくていいよ。',
      'そっか。笑ったところで、悔しさまで消えてくれないよね。',
    ],
    credit: [
      '同じ話なのに、最初に言った時に聞いてほしかったよね。',
      '同じ案で、発言した人が違うだけ。それで扱いが変わるのはおかしい。',
      'えっ、それ先に言ってたのに。僕まで悔しくなってきた。',
      'ずいぶん都合のいい耳だね、二度目だけ聞こえるなんて。',
    ],
    mixed: [
      'おめでとうって気持ちも、涙が出たのも、どっちも本当だよね。',
      '友達を祝えた。それと、自分が寂しいかどうかは別の話だよ。',
      'お祝いしたあと、ふっと寂しくなったんだね。今はそっちの話、聞きたいな。',
      'お祝いの言葉のあとに残った気持ちにも、ちゃんと居場所があっていいと思う。',
    ],
    smallWin: [
      'それ、聞かせてくれてうれしい。今ちょっと、にやけてる。',
      '自分でやり切ったんだな。そこは、胸を張っていい。',
      'やった！ ちょっと待って、僕も一緒に喜びたい！',
      'それ、もう一回聞いても喜べる自信あるよ。',
    ],
    creditDraft: [
      '先ほどの件、私が最初に出した案の続きも少しお話ししていいですか。',
      '昨日の会議で私が提案した件、次の打ち合わせでは私から補足してもよろしいですか。',
      '私もあの案をもっと形にしたいので、次は一緒に説明させてもらえませんか。',
      'あの案、最初に提案した私からも次回ひと言添えさせてください。',
    ],
  },
  ko: {
    listen: [
      '네. 오늘은 답을 찾지 말고 그냥 얘기만 해요.',
      '알겠어요. 제 의견은 잠시 접어 둘게요.',
      '네! 말이 좀 엉켜도 괜찮아요. 그대로 들을게요.',
      '오늘 제 몫은 고개 끄덕이는 거네요. 듣고 있어요.',
    ],
    hurt: [
      '웃으면서 말해도 억울한 건 그대로잖아요.',
      '웃어넘겼다고 해서 납득한 건 아니죠. 억울할 만해요.',
      '아… 속은 그렇게 상했는데요. 여기선 안 웃어도 돼요.',
      '웃음 뒤에 남은 게 그 억울함이었네요. 오늘은 농담 안 할게요.',
    ],
    credit: [
      '처음 얘기했을 때 그렇게 귀 기울여 줬으면 좋았을 텐데요.',
      '같은 얘긴데 말한 사람만 바뀌니까 반응이 달라진 거잖아요. 그건 불공평하죠.',
      '아니, 먼저 얘기한 사람이 따로 있는데요. 제가 다 속상해요.',
      '다들 두 번째에만 귀가 열리나 봐요. 먼저 말한 사람은 참 허탈하죠.',
    ],
    mixed: [
      '축하하는 마음도 진심이고, 눈물이 난 것도 진심이겠죠.',
      '친구를 축하하는 마음과 내 마음이 허전한 건 별개예요.',
      '축하해 주고 나니까 울컥했나 봐요. 지금은 그 얘기도 들어 주고 싶어요.',
      '축하한다는 말 뒤에 남은 마음은 어디에 두나 싶었겠어요.',
    ],
    smallWin: [
      '이 얘기 들으니까 저도 모르게 웃음이 나요.',
      '끝까지 해낸 건 본인이잖아요. 그건 꽤 큰일이에요.',
      '와, 해냈네요! 저 오늘 이 얘기 좀 더 듣고 싶어요.',
      '이 소식은 앙코르로 한 번 더 들어도 좋겠는데요.',
    ],
    creditDraft: [
      '선배님, 제가 처음 말씀드린 아이디어에 덧붙이고 싶은 게 있는데 잠깐 시간 괜찮으세요?',
      '선배님, 회의에서 제가 먼저 제안한 부분은 다음에 제가 직접 설명드려도 될까요?',
      '선배님, 저도 그 아이디어를 더 발전시키고 싶은데 다음엔 같이 발표해도 될까요?',
      '선배님, 그 아이디어가 나온 과정도 다음 회의에서 제가 짧게 말씀드리고 싶어요.',
    ],
  },
  zh: {
    listen: [
      '嗯，今晚不用找答案。慢慢说。',
      '好，我先把意见收起来。',
      '好呀，不用想好怎么讲，我听着。',
      '行，今天我负责听。',
    ],
    hurt: [
      '笑得出来，跟真的没事，是两回事。',
      '笑着带过去，不等于你认了。',
      '啊，原来这么委屈。在这里不用陪笑了。',
      '笑话讲完了，委屈可没跟着走。',
    ],
    credit: [
      '要是你第一次说的时候，他们就肯认真听就好了。',
      '同一个想法，换个人说就过了。这对你不公平。',
      '明明是你先说的啊，我听着都替你憋屈。',
      '这耳朵倒挺挑人，第二遍才肯听见。',
    ],
    mixed: [
      '为朋友开心是真的，掉眼泪也是真的。',
      '祝福朋友和自己失落并不冲突。',
      '抱着那么多心情，还认真送上了祝福啊。',
      '祝福送出去了，剩下那点心酸也该有人接着。',
    ],
    smallWin: [
      '听你说完，我也忍不住笑了。',
      '是你自己做到的，这点值得记住。',
      '太好了！今天这件事我也要一起庆祝！',
      '这个好消息，值得再听一遍。',
    ],
    creditDraft: [
      '我想接着聊聊我最早提的那个想法，方便吗？',
      '上次会上我先提出的方案，下次能由我来补充说明吗？',
      '那个点子我还想继续做，下次我们一起介绍可以吗？',
      '关于那个方案的起点，下次会上我想亲自补充几句。',
    ],
  },
}
export function subtext(lang: Lang, id: Person, lines: Line[], mode: number, wording: boolean) {
  const users = lines.filter((l) => l.role === 'user').map((l) => l.content)
  const text = users.at(-1) ?? ''
  const previous = users.slice(-4, -1).join(' ')
  const pick = (key: keyof typeof responses.ja) => responses[lang][key][ids.indexOf(id)]
  const credit = (s: string) =>
    /회의|会議|提案|企画|아이디어|開会|开会|方案/.test(s) &&
    /똑같|같은|同じ|一样|相同|照搬/.test(s) &&
    /先輩|上司|同僚|선배|팀장|동료|同事|领导|前辈/.test(s)
  if (wording) return credit(previous) && /先輩|선배|前辈/.test(text) ? pick('creditDraft') : ''
  if (mode === 2) return ''
  const listening = listeningRequest(text)
  if (listening.requested) return listening.standalone ? pick('listen') : ''
  const mixedWork = mixedFinishedWork(lang, id, text)
  if (mixedWork) return mixedWork.line
  if (credit(text)) return pick('credit')
  if (
    /祝|友達|축하|친구|朋友/.test(text) &&
    /结婚|婚礼|結婚|결혼/.test(text) &&
    /泣|寂し|涙|울었|눈물|허전|哭|难过/.test(text)
  )
    return pick('mixed')
  if (/^(やった|できた|해냈|드디어 됐|我做到了|终于成功|I did it|I made it)[!！啊よ。.~요\s]*$/i.test(text))
    return pick('smallWin')
  return ''
}

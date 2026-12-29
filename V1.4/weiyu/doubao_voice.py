"""Server-side Doubao TTS adapter for the local WeiYu preview."""
import base64
import io
import json
import os
import urllib.request
import uuid
import wave
from pathlib import Path

ENDPOINT = 'https://openspeech.bytedance.com/api/v3/tts/unidirectional'
CONFIG = Path(__file__).with_name('voice.secrets.json')
DEFAULTS = Path(__file__).with_name('voice.defaults.json')
LANGUAGES = ('ja', 'ko', 'zh', 'en')
PERSONS = ('nagi', 'ren', 'yul', 'seo')
SAMPLE_RATE = 24000
MAX_AUDIO_BYTES = SAMPLE_RATE * 2 * 180

# Each actor has a consistent baseline and a different response to the scene.
# TTS 2.0 supports speech_rate and context_texts; directions are never part of the spoken text.
VOICE_DIRECTION = {
    'nagi': (-12, '二十九岁的温柔男生，温润、亲近、慢热，像安静地坐在身旁说话，气息自然。',
             {'everyday': (0, '语调柔和，句间留一点自然空隙。'), 'comfort': (-5, '轻声认真地听对方，不渲染悲伤，不急着安慰。'), 'joy': (6, '带一点自然笑意，真诚地分享对方的好心情。'), 'spark': (2, '声音带一点藏不住的笑意和靠近感，不急着表白，留一点暧昧余韵。'), 'night': (-4, '声音轻柔，句尾自然收住，像睡前最后几句话。')}),
    'ren': (-5, '三十三岁的成熟男人，清冷可靠，沉着而有分量，短句干净，像熟悉的人在身边。',
             {'everyday': (0, '稳定克制，不拖长句尾。'), 'comfort': (-5, '态度坚定而温和，放慢一点，认真回应对方。'), 'joy': (4, '难得露出笑意，简短而诚恳，保持稳重。'), 'spark': (1, '语气比平时柔一点，克制地接住心动，不替对方下结论。'), 'night': (-4, '语气放轻，沉稳笃定，节奏舒缓。')}),
    'yul': (8, '二十五岁的年轻男生，明亮、真诚、有一点俏皮，像正在和喜欢的人聊天，清爽不喊叫。',
             {'everyday': (0, '自然明快，有轻微跳跃的节奏。'), 'comfort': (-13, '收起兴奋，放慢语速，温柔认真地陪伴，仍保留年轻声线。'), 'joy': (5, '明显的笑意，轻快雀跃，像真心替朋友高兴，不夸张。'), 'spark': (4, '轻快但不喊叫，像听见喜欢的人时自然亮起来，留一点俏皮。'), 'night': (-10, '安静下来，温柔有点笑意，像轻轻道晚安。')}),
    'seo': (-1, '三十岁的爵士钢琴师，成熟醇厚、松弛从容，带一点幽默感和音乐般的自然节奏。',
             {'everyday': (0, '不经意的笑意，句尾松弛，重音轻巧。'), 'comfort': (-8, '收起玩笑和暧昧，真诚、安静，有分寸地回应。'), 'joy': (4, '含着笑的轻快语气，俏皮但不过火。'), 'spark': (2, '带一点成熟的暧昧和笑意，像爵士即兴里轻轻偏离一拍。'), 'night': (-7, '声音温暖松弛，慢慢收束，留一点余韵。')}),
}
LANGUAGE_DIRECTION = {'en': '用自然流畅的会话英语，按英语母语习惯读音、停顿和重音。',
                      'ja': '用自然标准日语，按日语母语习惯断句、读音和重音。',
                      'ko': '用自然标准韩语，按韩国母语习惯读音、断句和语尾。',
                      'zh': '用自然普通话，按中文口语习惯停顿和重音。'}


def delivery(lang, person, mood):
    base, character, scenes = VOICE_DIRECTION[person]
    offset, scene = scenes.get(mood, scenes['everyday'])
    return base + offset, LANGUAGE_DIRECTION[lang] + character + scene + '保持真实对话感，不要播音腔。'



class CloudVoiceUnavailable(Exception):
    pass


def settings():
    try:
        config = json.loads(CONFIG.read_text('utf-8-sig')) if CONFIG.exists() else {}
        return config if isinstance(config, dict) else {}
    except (ValueError, OSError):
        return {}


def voice_config(config, lang, person):
    if lang not in LANGUAGES or person not in PERSONS:
        return None
    mapping = config.get('voices', {})
    group = mapping.get(lang, {}) if isinstance(mapping, dict) else {}
    voice = group.get(person, {}) if isinstance(group, dict) else {}
    if not isinstance(voice, dict) or voice.get('disabled') is True:
        return None
    # Defaults use distinct voices whose language is listed in the official TTS 2.0 table.
    # Explicit overrides must be complete; do not silently replace a partially configured voice.
    if not voice.get('speaker') and not voice.get('resource_id'):
        try:
            voice = json.loads(DEFAULTS.read_text('utf-8-sig')).get(lang, {}).get(person, {})
        except (OSError, ValueError):
            return None
    if not all(isinstance(voice.get(key), str) and voice[key].strip() for key in ('speaker', 'resource_id')):
        return None
    return voice


def api_key(config):
    key = os.environ.get('WEIYU_DOUBAO_API_KEY') or config.get('api_key')
    return key.strip() if isinstance(key, str) else ''


def capabilities():
    config = settings()
    enabled = bool(api_key(config))
    return {lang: [person for person in PERSONS if enabled and voice_config(config, lang, person)] for lang in LANGUAGES}


def synthesize(text, lang, person, mood='everyday', *, urlopen=urllib.request.urlopen):
    config = settings()
    key = api_key(config)
    voice = voice_config(config, lang, person)
    if not key or not voice:
        raise CloudVoiceUnavailable('unconfigured')
    speed, direction = delivery(lang, person, mood)
    additions = {'explicit_language': 'zh-cn' if lang == 'zh' else lang,
                 'context_texts': [direction]}
    params = {'text': text, 'speaker': voice['speaker'],
              'audio_params': {'format': 'pcm', 'sample_rate': SAMPLE_RATE, 'speech_rate': speed},
              'additions': json.dumps(additions)}
    body = json.dumps({'user': {'uid': 'weiyu-local-preview'}, 'req_params': params}, ensure_ascii=False).encode('utf-8')
    request = urllib.request.Request(ENDPOINT, data=body, headers={
        'Content-Type': 'application/json', 'X-Api-Key': key,
        'X-Api-Resource-Id': voice['resource_id'], 'X-Api-Request-Id': str(uuid.uuid4()),
    })
    pcm = bytearray()
    finished = False
    try:
        with urlopen(request, timeout=25) as response:
            for line in response:
                if not line.strip():
                    continue
                packet = json.loads(line)
                if packet.get('code') == 20000000:
                    finished = True
                    break
                if packet.get('code') != 0:
                    raise CloudVoiceUnavailable('upstream rejected')
                if packet.get('data'):
                    pcm.extend(base64.b64decode(packet['data'], validate=True))
                    if len(pcm) > MAX_AUDIO_BYTES:
                        raise CloudVoiceUnavailable('audio limit')
    except (OSError, ValueError, TypeError) as exc:
        raise CloudVoiceUnavailable('upstream failed') from exc
    if not finished or not pcm or len(pcm) % 2:
        raise CloudVoiceUnavailable('incomplete audio')
    wav = io.BytesIO()
    with wave.open(wav, 'wb') as output:
        output.setparams((1, 2, SAMPLE_RATE, 0, 'NONE', ''))
        output.writeframes(pcm)
    return wav.getvalue()

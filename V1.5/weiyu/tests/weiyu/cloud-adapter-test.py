import base64, io, json, sys, unittest, wave
from unittest.mock import patch
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
import doubao_voice as d
class Test(unittest.TestCase):
    def test_defaults(self):
        config={'api_key':'synthetic-test-only','voices':{}}
        with patch.object(d,'settings',return_value=config):
            self.assertEqual(d.capabilities(),{lang: list(d.PERSONS) for lang in d.LANGUAGES})
            for lang in d.LANGUAGES:
                self.assertEqual(len({d.voice_config(config,lang,role)['speaker'] for role in d.PERSONS}),4)
                for role in d.PERSONS:
                    everyday, direction = d.delivery(lang,role,'everyday')
                    comfort, soft_direction = d.delivery(lang,role,'comfort')
                    joy, _ = d.delivery(lang,role,'joy')
                    night, _ = d.delivery(lang,role,'night')
                    self.assertLess(comfort,everyday)
                    self.assertGreater(joy,everyday)
                    self.assertLess(night,everyday)
                    self.assertNotEqual(direction,soft_direction)
        self.assertIsNone(d.voice_config({'voices':{'ko':{'ren':{'disabled':True}}}},'ko','ren'))
        self.assertIsNone(d.voice_config({'voices':{'ko':{'ren':{'speaker':'missing-resource'}}}},'ko','ren'))
    def test_protocol(self):
        config={'api_key':'synthetic-test-only','voices':{'ja':{'nagi':{'speaker':'test-voice','resource_id':'test-resource'}}}}
        audio=b'\x00\x00\x01\x00'*120
        packets=[{'code':0,'data':base64.b64encode(audio).decode()},{'code':20000000}]
        def fake(req,timeout):
            self.assertEqual(req.get_header('X-api-key'),'synthetic-test-only')
            self.assertEqual(req.get_header('X-api-resource-id'),'test-resource')
            data=json.loads(req.data)['req_params']
            self.assertEqual(data['speaker'],'test-voice')
            additions=json.loads(data['additions'])
            self.assertEqual(additions['explicit_language'],'ja')
            speed,direction=d.delivery('ja','nagi','comfort')
            self.assertEqual(data['audio_params']['speech_rate'],speed)
            self.assertEqual(additions['context_texts'],[direction])
            self.assertEqual(data['text'],'おやすみ')
            return io.BytesIO(b'\n'.join(json.dumps(p).encode() for p in packets))
        with patch.object(d,'settings',return_value=config),patch.dict(d.os.environ,{'WEIYU_DOUBAO_API_KEY':'synthetic-test-only'}):
            self.assertEqual(d.capabilities(),{lang: list(d.PERSONS) for lang in d.LANGUAGES})
            with wave.open(io.BytesIO(d.synthesize('おやすみ','ja','nagi','comfort',urlopen=fake))) as w:
                self.assertEqual(w.getframerate(),24000)
                self.assertEqual(w.readframes(w.getnframes()),audio)
            with self.assertRaises(d.CloudVoiceUnavailable): d.synthesize('hello','de','seo',urlopen=fake)
            with self.assertRaises(d.CloudVoiceUnavailable): d.synthesize('hello','ja','nagi',urlopen=lambda *a,**k:io.BytesIO(b'{"code":999}\n'))
            with self.assertRaises(d.CloudVoiceUnavailable): d.synthesize('hello','ja','nagi',urlopen=lambda *a,**k:io.BytesIO(b'{"code":0}\n'))
if __name__=='__main__': unittest.main(verbosity=2)
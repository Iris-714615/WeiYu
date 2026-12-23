import io
import json
import sys
import wave
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "voice-libs"))
from supertonic import TTS
from doubao_voice import settings, api_key, capabilities, synthesize as cloud_speech, CloudVoiceUnavailable

engine = TTS(model_dir=root / "voice-model", auto_download=False, intra_op_num_threads=4)
# The role's timbre comes from the voice preset. Pace is tuned separately by language.
voices = {
    "ja": {"nagi": ("M4", 0.92), "ren": ("M2", 0.98), "yul": ("M1", 1.06), "seo": ("M5", 1.01)},
    "ko": {"nagi": ("M4", 0.95), "ren": ("M2", 1.02), "yul": ("M1", 1.10), "seo": ("M5", 1.04)},
}
styles = {name: engine.get_voice_style(name) for name in {name for roster in voices.values() for name, _ in roster.values()}}


ORIGINS = ("http://127.0.0.1:5273", "http://localhost:5273")


class Voice(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            body = {"status": "ok"}
        elif self.path == "/capabilities" and self.headers.get("Origin") in ORIGINS:
            body = {"status": "ok", "doubao": capabilities(), "doubaoConfigured": bool(api_key(settings()))}
        else:
            return self.send_error(404)
        self.send_response(200)
        if self.headers.get("Origin") in ORIGINS:
            self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def do_POST(self):
        origin = self.headers.get("Origin")
        if origin not in ORIGINS or self.path != "/voice":
            return self.send_error(403)
        length = int(self.headers.get("Content-Length", "0"))
        if not 0 < length <= 8192:
            return self.send_error(413)
        try:
            data = json.loads(self.rfile.read(length))
            person, lang, text = data["id"], data["lang"], data["text"]
            provider = data.get("provider", "local")
            mood = data.get("mood", "everyday")
            if mood not in ("everyday", "comfort", "joy", "night"):
                return self.send_error(400)
            if not isinstance(text, str) or not 0 < len(text.strip()) <= 800:
                return self.send_error(400)
            if provider == "doubao":
                audio = cloud_speech(text.strip(), lang, person, mood)
            elif provider == "local":
                name, speed = voices[lang][person]
                sound, _ = engine.synthesize(text.strip(), voice_style=styles[name], lang=lang, speed=speed, total_steps=8)
                buffer = io.BytesIO()
                with wave.open(buffer, "wb") as output:
                    output.setparams((1, 2, engine.sample_rate, 0, "NONE", ""))
                    output.writeframes((sound.clip(-1, 1) * 32767).astype("<i2").tobytes())
                audio = buffer.getvalue()
            else:
                return self.send_error(400)
        except (KeyError, ValueError, TypeError, AttributeError):
            return self.send_error(400)
        except CloudVoiceUnavailable:
            return self.send_error(503)
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Content-Type", "audio/wav")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(audio)
        except (BrokenPipeError, ConnectionResetError):
            pass

HTTPServer(("127.0.0.1", 18994), Voice).serve_forever()

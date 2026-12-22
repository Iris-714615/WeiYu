import io
import json
import sys
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "asr-libs"))
sys.path.insert(0, str(root / "asr-compat"))
from faster_whisper import WhisperModel

engine = WhisperModel(str(root / "asr-model"), device="cpu", compute_type="int8", cpu_threads=4)

class Listener(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200 if self.path == "/health" else 404)
        self.end_headers()
        self.wfile.write(b'{"status":"ok"}')

    def do_POST(self):
        origin = self.headers.get("Origin")
        if origin not in ("http://127.0.0.1:5273", "http://localhost:5273"):
            return self.send_error(403)
        if self.path not in ("/ja", "/ko", "/zh", "/en"):
            return self.send_error(404)
        length = int(self.headers.get("Content-Length", "0"))
        if not 0 < length <= 4000000:
            return self.send_error(413)
        try:
            segments, _ = engine.transcribe(io.BytesIO(self.rfile.read(length)), language=self.path[1:],
                                            beam_size=3, vad_filter=True, condition_on_previous_text=False)
            result = "".join(part.text for part in segments).strip()
        except Exception:
            return self.send_error(422)
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(json.dumps({"text":result}).encode())

HTTPServer(("127.0.0.1", 18993), Listener).serve_forever()

from http.server import BaseHTTPRequestHandler
import io
import json
import re
from urllib.parse import parse_qs, urlparse
from gtts import gTTS


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            payload = json.loads(raw)
        except Exception:
            payload = {}
        self._synthesize(payload.get("text", ""), payload.get("lang", "en"))

    def do_GET(self):
        qs = parse_qs(urlparse(self.path).query)
        text = qs.get("text", [""])[0]
        lang = qs.get("lang", ["en"])[0]
        self._synthesize(text, lang)

    def _synthesize(self, text: str, lang: str):
        cleaned = str(text or "").strip()[:5000]
        safe_lang = str(lang or "en").strip()
        if not re.match(r"^[a-z]{2,3}(-[A-Za-z]{2,4})?$", safe_lang):
            safe_lang = "en"

        if not cleaned:
            self.send_response(400)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Missing text"}).encode("utf-8"))
            return

        try:
            buf = io.BytesIO()
            gTTS(text=cleaned, lang=safe_lang).write_to_fp(buf)
            audio = buf.getvalue()
            self.send_response(200)
            self.send_header("Content-Type", "audio/mpeg")
            self.send_header("Content-Length", str(len(audio)))
            self.send_header("Cache-Control", "public, max-age=3600")
            self.end_headers()
            self.wfile.write(audio)
        except Exception as exc:
            self.send_response(503)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": str(exc)}).encode("utf-8"))

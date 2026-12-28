# Chạy kiểm thử v1.0 bằng Edge headless qua HTTP server cục bộ (ES modules không chạy được với file://).
# Trang test gửi kết quả về server bằng POST /__result.
# Chạy: python english-app/tools/run_test.py  → kết quả ghi ra english-app/tools/test-result.txt
import functools, http.server, pathlib, shutil, socketserver, subprocess, sys, tempfile, threading, uuid

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = pathlib.Path(__file__).resolve().parent.parent
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
TIMEOUT = 150

done = threading.Event()
state = {"result": None, "last": ""}


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0))).decode("utf-8", "replace")
        if self.path == "/__result":
            state["result"] = body
            done.set()
        else:
            state["last"] = body
        self.send_response(204)
        self.end_headers()


Handler.extensions_map.update({".js": "text/javascript", ".webmanifest": "application/manifest+json"})
socketserver.ThreadingTCPServer.daemon_threads = True
httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(ROOT)))
port = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()

prof = pathlib.Path(tempfile.gettempdir()) / ("edgeprof" + uuid.uuid4().hex)
args = [EDGE, "--headless=new", "--disable-gpu", f"--user-data-dir={prof}", "--no-first-run",
        "--autoplay-policy=no-user-gesture-required", f"http://127.0.0.1:{port}/tools/test.html"]
proc = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    done.wait(TIMEOUT)
finally:
    proc.kill()
    proc.wait()
    httpd.shutdown()
    shutil.rmtree(prof, ignore_errors=True)

res = state["result"] or f"FAIL timeout after {TIMEOUT}s | last step: {state['last']}"
(ROOT / "tools" / "test-result.txt").write_text(res, encoding="utf-8")
lines = res.splitlines()
fails = [l for l in lines if l.startswith("FAIL")]
print(f"{len(lines) - len(fails)} OK, {len(fails)} FAIL")
for l in fails:
    print(l)
sys.exit(1 if fails else 0)

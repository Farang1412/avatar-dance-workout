"""Start Motion Studio locally with Python 3. No pip installation required."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import threading
import webbrowser

root = Path(__file__).resolve().parent
handler = partial(SimpleHTTPRequestHandler, directory=str(root))
# Explicit MIME types for JavaScript modules and WebAssembly.
handler.func.extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".task": "application/octet-stream"}
host, port = "127.0.0.1", 8000
try:
    server = ThreadingHTTPServer((host, port), handler)
except OSError:
    server = ThreadingHTTPServer((host, 0), handler)
url = f"http://{host}:{server.server_port}/"
print(f"Motion Studio is running at {url}")
print("Keep this window open. Press Ctrl+C to stop.")
threading.Timer(0.7, lambda: webbrowser.open(url)).start()
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()

"""Open the ARC-BRES website on a local HTTP server."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


def main():
    website = Path(__file__).resolve().parents[1] / "website"
    if not (website / "index.html").is_file():
        raise SystemExit(f"Homepage missing from {website}")

    handler = partial(SimpleHTTPRequestHandler, directory=str(website))
    # Let the OS choose an available port so the preview can run alongside other sites.
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"ARC-BRES preview: {url}\nPress Ctrl+C to stop.", flush=True)
        try:
            webbrowser.open(url)
        except webbrowser.Error:
            print(f"Open {url} in your browser.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()

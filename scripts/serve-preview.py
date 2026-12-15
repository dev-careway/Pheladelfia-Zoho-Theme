#!/usr/bin/env python3
"""Serve only generated previews and public theme assets on loopback."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        path=urlsplit(path).path
        if path.startswith('/template/'):
            resolved=(ROOT/path.lstrip('/')).resolve()
            if resolved.is_relative_to(ROOT/'template'):return str(resolved)
        route={'/':'index','/category':'category','/product':'product','/collection':'collection','/search':'search','/checkout':'checkout','/checkout-long':'checkout-long','/devices':'devices'}.get(path)
        if route:return str(ROOT/'.preview'/(route+'.html'))
        return str(ROOT/'.preview'/'not-found')
print('Layout preview: http://127.0.0.1:8765 (Zoho runtime is not emulated)',flush=True)
ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()

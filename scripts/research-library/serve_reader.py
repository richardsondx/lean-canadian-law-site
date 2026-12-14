"""Optional local-only live checks. Serve only the packaged file and known case keys."""
import base64,gzip,json
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from semantic_cases import check

html=Path('Federal-Library.html').read_bytes()
encoded=Path('preview/data/scenarios.js').read_bytes().split(b'","')[1][:-2]
if encoded not in html: raise ValueError('Rebuild the reader before serving')
cases=json.loads(gzip.decompress(base64.b64decode(encoded)))['results']
class Handler(BaseHTTPRequestHandler):
    def reply(self,mime,body):
        self.send_response(200)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.headers.get('Host')!=host or self.path!='/':
            return self.send_error(404)
        self.reply('text/html; charset=utf-8',html)
    def do_POST(self):
        if (self.headers.get('Host')!=host or self.headers.get('Origin')!='http://'+host
            or self.path!='/compare' or self.headers.get('Content-Type')!='application/json'):
            return self.send_error(403)
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<100: return self.send_error(400)
            key=json.loads(self.rfile.read(length))
            if type(key) is not str or key not in cases:return self.send_error(400)
        except ValueError: return self.send_error(400)
        self.reply('application/json',json.dumps(check(key)).encode())
if __name__=='__main__':
    server=HTTPServer(('127.0.0.1',0),Handler)
    host='127.0.0.1:'+str(server.server_port)
    print('http://'+host+'/',flush=True)
    import sys,webbrowser
    if '--open' in sys.argv:
        webbrowser.open('http://'+host+'/')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()

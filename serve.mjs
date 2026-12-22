// 내 컴퓨터에서 앱을 여는 작은 서버. node serve.mjs [포트]
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url)), port = +(process.argv[2] ?? 8080)
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json',
}
http.createServer((req, res) => {
  let file
  try { file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)) } catch { res.writeHead(400).end(); return }
  if (file.endsWith(path.sep)) file += 'index.html'
  // 프로젝트 폴더 밖과 숨김 파일은 내보내지 않는다
  const rel = path.relative(root, file)
  if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep).some((x) => x.startsWith('.'))) { res.writeHead(403).end(); return }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404).end('Not found'); return }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-cache' })
    fs.createReadStream(file).pipe(res)
  })
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port} 을 브라우저에서 여세요. 끝내려면 Ctrl+C`))

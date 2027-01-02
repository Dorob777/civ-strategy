import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** 빌드한 파일 전체를 기기에 담아 두는 sw.js를 만든다. 내용이 바뀌면 캐시 이름도 바뀐다 */
const offline = (): Plugin => ({
  name: 'offline',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const hash = createHash('sha256');
    for (const f of Object.values(bundle)) hash.update(f.fileName).update(f.type === 'chunk' ? f.code : f.source);
    const assets = readdirSync('public');
    for (const f of assets) hash.update(f).update(readFileSync(`public/${f}`));
    const files = [...new Set(['index.html', ...Object.keys(bundle), ...assets])];
    const source = readFileSync('src/app/sw.js', 'utf8')
      .replace('__CACHE__', JSON.stringify(hash.digest('hex').slice(0, 12)))
      .replace('__FILES__', JSON.stringify(files));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source });
  },
});

// 상대 경로라 GitHub Pages의 하위 폴더에서도 열린다.
// 설명과 빈칸만 지우고 코드는 그대로 둔다. Vite 8.4.6의 압축이 함수를 합치면서 변수 이름을 잘못 바꿔, 꺼 둔 시간을 반영할 때 오류가 났다
export default defineConfig({ base: './', build: { minify: false, rolldownOptions: { output: { minify: { compress: false, mangle: false, codegen: true } } } }, plugins: [react(), offline()] });

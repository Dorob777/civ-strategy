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
    const sha = (x: string | Uint8Array) => createHash('sha256').update(x).digest('hex');
    const files = JSON.stringify([...Object.values(bundle).map(f => [f.fileName, sha(f.type === 'chunk' ? f.code : f.source)]), ...readdirSync('public').map(f => [f, sha(readFileSync(`public/${f}`))])]);
    const source = readFileSync('src/app/sw.js', 'utf8')
      .replace('__CACHE__', JSON.stringify(sha(files).slice(0, 12)))
      .replace('__FILES__', files);
    this.emitFile({ type: 'asset', fileName: 'sw.js', source });
  },
});

// 상대 경로라 GitHub Pages의 하위 폴더에서도 열린다.
// 설명과 빈칸만 지우고 코드는 그대로 둔다. Vite 8.4.6의 압축이 함수를 합치면서 변수 이름을 잘못 바꿔, 꺼 둔 시간을 반영할 때 오류가 났다
export default defineConfig({ base: './', define: { __BUILT__: Date.now() }, build: { minify: false, rolldownOptions: { output: { minify: { compress: false, mangle: false, codegen: true } } } }, plugins: [react(), offline()] });

import { useState } from 'react'
import { DIT as M, INFER as I, PIPE as P, link, short } from '../code.js'

const ROWS = [
  ['실행 설정 (해상도, step, 묶음 크기)', I, 23], ['LoRA 불러오기', I, 99], ['컷 묶음 반복', I, 152], ['레퍼런스·글 구성', I, 181], ['컷 꺼내기 outputs[::4]', I, 210],
  ['scheduler 설정', P, 41], ['파이프라인 __call__', P, 194], ['denoising 반복', P, 322], ['guidance 결합', P, 360], ['노이즈 만들기', P, 401], ['글 인코딩', P, 449], ['레퍼런스 VAE 인코딩', P, 521],
  ['모델 forward', P, 781], ['latent 이어 붙이기', P, 889], ['레퍼런스 없는 계산', P, 896], ['RoPE 좌표', P, 908], ['레퍼런스 부분 잘라 내기', P, 993],
  ['RoPE 회전 속도', M, 74], ['rope_apply', M, 91], ['SelfAttention', M, 123], ['CrossShotAttention', M, 187], ['DiTBlock', M, 244]]

export default function CodeMap() {
  const [q, setQ] = useState('')
  const found = ROWS.filter(([what, file]) => `${what} ${file}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <input type="search" placeholder="하는 일이나 파일 이름으로 찾기 (예: RoPE, guidance)" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="scroll"><table><tbody>
        <tr><th>하는 일</th><th>파일 : 줄</th></tr>
        {found.map(([what, file, line]) => (
          <tr key={what}><td>{what}</td><td><a href={link(file, line)}><code>{short(file, line)}</code></a></td></tr>
        ))}
      </tbody></table></div>
    </>
  )
}

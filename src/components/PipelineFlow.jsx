import { Fragment, useState } from 'react'
import { DIT, INFER, PIPE, link, short } from '../code.js'

const STEPS = [
  { title: '입력 인코딩', sub: '레퍼런스 → Video VAE · 컷 → 노이즈 latent · 글 → umT5', file: PIPE, line: 521,
    detail: '레퍼런스는 한 장씩 따로 VAE에 넣고, 결과를 시간축으로 모읍니다. 글은 프레임 수만큼의 임베딩이 됩니다.' },
  { title: '시간축으로 이어 붙이기', sub: '[ 레퍼런스 | 컷 1 | 컷 2 | … ]', file: PIPE, line: 889,
    detail: '레퍼런스가 앞, 컷이 뒤입니다. 이 순서가 곧 RoPE의 t 좌표가 됩니다.' },
  { title: 'patchify와 3D RoPE', sub: '2×2 patch → 토큰 한 줄, 좌표 (t, h, w)', file: PIPE, line: 908,
    detail: '토큰 하나는 원본의 16×16 픽셀에 해당합니다. 좌표별 회전값은 모든 block이 함께 씁니다.' },
  { title: 'DiT block × 40', sub: 'self-attention → shot-wise cross-attention → FFN', file: DIT, line: 244,
    detail: 'self-attention에서 모든 프레임이 서로를 보고, cross-attention에서는 프레임마다 자기 글만 봅니다.' },
  { title: '컷만 업데이트', sub: '레퍼런스 부분은 잘라 냄 (4 step 반복)', file: PIPE, line: 993,
    detail: '모델 출력에서 레퍼런스 자리는 버립니다. 레퍼런스 latent는 step이 지나도 깨끗한 그대로입니다.' },
  { title: 'VAE decode', sub: '4프레임 간격으로 한 장씩 저장', file: INFER, line: 210,
    detail: '디코딩 결과는 1 + (N−1)×4 프레임이고, outputs[::4]로 컷 N장을 꺼냅니다.' },
]

export default function PipelineFlow() {
  const [sel, setSel] = useState(1)
  const step = STEPS[sel]
  return (
    <>
      <p className="sub">단계를 누르면 설명과 코드 위치가 나옵니다.</p>
      <div className="flow">
        {STEPS.map((s, i) => (
          <Fragment key={s.title}>
            {i > 0 && <div className="arrow">↓</div>}
            <button type="button" className={`box${i === sel ? ' sel' : ''}`} onClick={() => setSel(i)}>
              <b>{s.title}</b><br />{s.sub}
            </button>
          </Fragment>
        ))}
      </div>
      <div className="card detail">
        {step.detail} <a href={link(step.file, step.line)}><code>{short(step.file, step.line)}</code></a>
      </div>
    </>
  )
}

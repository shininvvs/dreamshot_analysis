import { useState } from 'react'

const RESOLUTIONS = [['720x1280', '720×1280 (기본)'], ['480x832', '480×832'], ['352x640', '352×640']]
const num = (x) => x.toLocaleString('ko-KR')

export default function TokenCalculator() {
  const [res, setRes] = useState('720x1280')
  const [refs, setRefs] = useState(3)
  const [shots, setShots] = useState(6)
  const [H, W] = res.split('x').map(Number)
  const R = Math.max(0, Number(refs) || 0)
  const N = Math.max(1, Number(shots) || 1)
  const h = H / 16, w = W / 16, per = h * w, F = R + N
  const rows = [
    ['컷 latent (C×F×H×W)', `16 × ${N} × ${H / 8} × ${W / 8}`],
    ['레퍼런스까지 이어 붙인 뒤', `16 × ${F} × ${H / 8} × ${W / 8}`],
    ['프레임 하나의 토큰', `${h} × ${w} = ${num(per)}`],
    ['self-attention 토큰 수', <>{F} × {num(per)} = <b>{num(F * per)}</b></>],
    ['그중 레퍼런스 비율', `${((100 * R) / F).toFixed(0)}%`],
    ['VAE가 디코딩하는 프레임', `1 + (${N}−1)×4 = ${1 + (N - 1) * 4} (저장은 ${N}장)`],
  ]
  return (
    <div className="card">
      <div className="controls">
        <label>해상도 <select value={res} onChange={(e) => setRes(e.target.value)}>
          {RESOLUTIONS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select></label>
        <label>레퍼런스 <input type="number" min="0" max="12" value={refs} onChange={(e) => setRefs(e.target.value)} /></label>
        <label>컷 <input type="number" min="1" max="30" value={shots} onChange={(e) => setShots(e.target.value)} /></label>
      </div>
      <div className="scroll"><table><tbody>
        {rows.map(([label, value]) => <tr key={label}><th>{label}</th><td>{value}</td></tr>)}
      </tbody></table></div>
    </div>
  )
}

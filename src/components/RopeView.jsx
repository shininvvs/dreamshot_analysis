import { useState } from 'react'
import Tiles from './Tiles.jsx'
import { FRAMES } from './frames.js'

export default function RopeView() {
  const [free, setFree] = useState(false)
  const [picked, setSel] = useState(2)
  const list = FRAMES.map((f, i) => ({ ...f, i })).filter((f) => !(free && f.kind === 'ref'))
  const sel = list.some((f) => f.i === picked) ? picked : list[0].i
  const t = list.findIndex((f) => f.i === sel)
  return (
    <div className="card">
      <p style={{ marginTop: 0 }}>프레임을 누르면 t 좌표를 볼 수 있습니다.</p>
      <div className="controls">
        <label><input type="radio" name="pass" checked={!free} onChange={() => setFree(false)} /> 레퍼런스 포함 계산</label>
        <label><input type="radio" name="pass" value="free" checked={free} onChange={() => setFree(true)} /> 레퍼런스 없는 계산 (guidance용)</label>
      </div>
      <Tiles onSelect={setSel} items={list.map((f, pos) => ({
        key: f.i, cls: `${f.kind}${f.i === sel ? ' sel' : ''}`, label: <>{f.name}<br /><b>t = {pos}</b></>,
      }))} />
      <p><b>{list[t].name}</b>의 토큰 좌표는 (t={t}, h, w)입니다. h, w는 프레임 안의 격자 위치라 모든 프레임이 같은 범위를 씁니다.</p>
    </div>
  )
}

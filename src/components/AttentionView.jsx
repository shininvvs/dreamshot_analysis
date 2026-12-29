import { useState } from 'react'
import Tiles from './Tiles.jsx'
import { FRAMES } from './frames.js'

export default function AttentionView() {
  const [kind, setKind] = useState('self')
  const [sel, setSel] = useState(2)
  const self = kind === 'self'
  return (
    <div className="card">
      <div className="controls">
        {[['self', 'self-attention'], ['cross', 'shot-wise cross-attention']].map(([v, label]) => (
          <label key={v}><input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} /> {label}</label>
        ))}
      </div>
      <Tiles onSelect={setSel} items={FRAMES.map((f, i) => ({
        key: i, label: f.name, cls: `${f.kind}${i === sel ? ' sel' : ''}${!self && i !== sel ? ' off' : ''}`,
      }))} />
      <Tiles items={FRAMES.map((f, i) => ({ key: i, label: f.text, cls: `text${self || i !== sel ? ' off' : ''}` }))} />
      <p>{self
        ? `${FRAMES[sel].name}의 토큰은 모든 레퍼런스와 모든 컷의 토큰을 봅니다. 글은 여기서 보지 않습니다.`
        : `${FRAMES[sel].name}의 토큰은 "${FRAMES[sel].text}" 글만 봅니다.`}</p>
    </div>
  )
}

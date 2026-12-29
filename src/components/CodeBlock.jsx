import { useState } from 'react'
import highlight from './highlight.jsx'
import { link } from '../code.js'

export default function CodeBlock({ block, expandAll }) {
  const [open, setOpen] = useState({})
  const shown = (i) => open[i] ?? expandAll
  return (
    <div className="codeblock">
      <div className="codehead">
        <b>{block.title}</b>
        <a href={`${link(block.file, block.start)}-L${block.end}`}><code>{block.file.split('/').pop()}:{block.start}–{block.end}</code></a>
      </div>
      <div className="code">
        {block.lines.map((line, i) => {
          const note = block.notes[i]
          return (
            <div key={i}>
              <div className={`line${note ? ' noted' : ''}${note && shown(i) ? ' open' : ''}`}
                onClick={note && (() => setOpen((o) => ({ ...o, [i]: !shown(i) })))}
                role={note && 'button'} tabIndex={note && 0} aria-expanded={note && shown(i)}
                onKeyDown={note && ((e) => e.key === 'Enter' && setOpen((o) => ({ ...o, [i]: !shown(i) })))}>
                <span className="no">{block.start + i}</span>
                <span className="src">{highlight(line)}</span>
              </div>
              {note && shown(i) && (note.text || note.shape) && (
                <div className="note">
                  {note.text}
                  {note.shape && <span className="shape">{note.shape}</span>}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

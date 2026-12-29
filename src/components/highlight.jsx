const TOKEN = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(def|class|return|if|elif|else|for|in|not|and|or|is|import|from|with|as|None|True|False|continue)\b/g
const CLASSES = ['', 'com', 'str', 'kw']

export default function highlight(line) {
  const out = []
  let last = 0
  for (const m of line.matchAll(TOKEN)) {
    const kind = m[1] ? 1 : m[2] ? 2 : 3
    if (m.index > last) out.push(line.slice(last, m.index))
    out.push(<span key={m.index} className={CLASSES[kind]}>{m[0]}</span>)
    last = m.index + m[0].length
  }
  out.push(line.slice(last))
  return out
}

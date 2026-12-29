import { useState } from 'react'
import content from '../data/content.json'
import CodeBlock from '../components/CodeBlock.jsx'
import CallMap from '../components/CallMap.jsx'

const { lessons } = content
const KEY = 'dreamshot-read'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {} } catch { return {} } }

export default function CodeStudy({ id }) {
  const [done, setDone] = useState(load)
  const [expandAll, setExpandAll] = useState(false)
  const index = lessons.findIndex((l) => l.id === id)
  const lesson = lessons[index]
  const toggleDone = () => {
    const next = { ...done, [lesson.id]: !done[lesson.id] }
    setDone(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private window */ }
  }
  const count = lessons.filter((l) => done[l.id]).length
  return (
    <div className="study">
      <aside>
        <a href="#/code" className={lesson ? '' : 'on'}>지도: 무엇이 무엇을 부르나</a>
        {lessons.map((l, i) => (
          <div key={l.id}>
            {l.part !== lessons[i - 1]?.part && <div className="part">{l.part}</div>}
            <a href={`#/code/${l.id}`} className={l.id === id ? 'on' : ''}>{done[l.id] ? '✓ ' : ''}{i + 1}. {l.title}</a>
          </div>
        ))}
        <div className="part">읽음 {count} / {lessons.length}</div>
      </aside>
      <article>
        {!lesson && (
          <>
            <h2>먼저 지도부터</h2>
            <p>DreamShot을 한 문장으로 말하면, <b>Wan2.1 영상 모델에서 "컷 하나 = latent 프레임 하나"로 두고, 인물 레퍼런스 latent를 그 앞에 붙여 생성하는 모델</b>입니다. 원래 모델과 다른 점은 세 가지입니다.</p>
            <ol>
              <li>레퍼런스를 프레임 축 앞에 붙인다 (<a href="#/code/forward">model_fn</a>)</li>
              <li>cross-attention을 프레임별로 나눈다 (<a href="#/code/cross">CrossShotAttention</a>)</li>
              <li>"레퍼런스 없는" 예측과 비교해 레퍼런스를 강조한다 (<a href="#/code/cfg">CFG</a>)</li>
            </ol>
            <p>아래는 실행 순서입니다. 들여쓰기는 "위의 것이 부른다"는 뜻입니다. 처음이면 1번부터 차례로, 구조만 급하면 <a href="#/code/forward">model_fn</a>부터 보세요.</p>
            <CallMap />
            <h3>읽는 법</h3>
            <ul>
              <li>왼쪽에 색 띠가 있는 줄을 누르면 설명이 열립니다.</li>
              <li>파란 상자는 그 줄을 지난 뒤의 tensor 크기입니다. 예시 상황은 <b>레퍼런스 3장, 컷 6개, 720×1280</b>입니다.</li>
              <li>크기 순서는 (batch, 채널, 프레임, 높이, 너비) 또는 (batch, 토큰 수, 채널)입니다.</li>
              <li>파일 이름을 누르면 GitHub의 원본 줄로 갑니다.</li>
            </ul>
            <p><a className="next" href={`#/code/${lessons[0].id}`}>1. {lessons[0].title} →</a></p>
          </>
        )}
        {lesson && (
          <>
            <h2>{index + 1}. {lesson.title}</h2>
            <p>{lesson.goal}</p>
            <label className="expand"><input type="checkbox" checked={expandAll} onChange={(e) => setExpandAll(e.target.checked)} /> 설명 모두 펼치기</label>
            {lesson.blocks.map((b) => <CodeBlock key={`${lesson.id}-${b.file}-${b.start}-${expandAll}`} block={b} expandAll={expandAll} />)}
            <div className="pager">
              {index > 0 ? <a href={`#/code/${lessons[index - 1].id}`}>← {lessons[index - 1].title}</a> : <span />}
              <button type="button" onClick={toggleDone}>{done[lesson.id] ? '✓ 읽음' : '읽음 표시'}</button>
              {index < lessons.length - 1 ? <a href={`#/code/${lessons[index + 1].id}`}>{lessons[index + 1].title} →</a> : <a href="#/practice">실습·퀴즈 →</a>}
            </div>
          </>
        )}
      </article>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import content from '../data/content.json'
import { NODES } from '../data/nodes.js'
import CodeBlock from '../components/CodeBlock.jsx'

const lessons = Object.fromEntries(content.lessons.map((l, i) => [l.id, { ...l, no: i + 1 }]))
const find = ([lesson, title]) => lessons[lesson].blocks.find((b) => b.title === title)

function Box({ id, sel, kind = '', children }) {
  return (
    <a href={`#/map/${id}`} className={`node ${kind}${sel === id ? ' sel' : ''}`} aria-current={sel === id || undefined}>
      <b>{NODES[id].title}</b>
      {children && <small>{children}</small>}
    </a>
  )
}

const Arrow = ({ label }) => <div className="flowarrow">↓{label && <span>{label}</span>}</div>

function Diagram({ sel }) {
  const p = { sel }
  return (
    <div className="diagram">
      <div className="row">
        <Box id="script" {...p} kind="aux">inference_dreamshot.py</Box>
        <Box id="load" {...p} kind="aux">처음 한 번</Box>
      </div>
      <Arrow />
      <div className="row">
        <Box id="ref" {...p} kind="refc">이미지 3장</Box>
        <Box id="noise" {...p} kind="shotc">컷 6개</Box>
        <Box id="text" {...p} kind="textc">문장 9개</Box>
      </div>
      <div className="row single"><Box id="vaeenc" {...p} kind="aux">VAE는 어떻게 압축하나</Box></div>
      <Arrow />
      <div className="group">
        <Box id="loop" {...p} kind="title">이 상자 안을 4번 반복</Box>
        <div className="group">
          <div className="grouplabel">DiT 한 번 실행 (model_fn_wan_video) · step마다 레퍼런스 있음/없음 2번</div>
          <Box id="concat" {...p}>[ 레퍼런스 3 | 컷 6 ]</Box>
          <Arrow label="(1, 16, 9, 90, 160)" />
          <div className="row">
            <Box id="patch" {...p}>토큰으로</Box>
            <Box id="rope" {...p}>위치 정보</Box>
          </div>
          <Arrow label="(1, 32400, 5120)" />
          <div className="group">
            <Box id="block" {...p} kind="title">× 40</Box>
            <Box id="selfattn" {...p}>모든 프레임이 서로 봄</Box>
            <Arrow />
            <Box id="cross" {...p} kind="textc">← 글 (프레임마다 자기 글)</Box>
            <Arrow />
            <Box id="ffn" {...p}>토큰별 처리</Box>
          </div>
          <Arrow label="(1, 32400, 5120)" />
          <Box id="head" {...p}>레퍼런스 자리는 버림</Box>
        </div>
        <Arrow label="예측 (1, 16, 6, 90, 160)" />
        <Box id="cfg" {...p}>있음과 없음의 차이를 키움</Box>
        <Arrow />
        <Box id="sched" {...p}>↺ 다음 step의 컷 latent</Box>
      </div>
      <Arrow label="깨끗한 latent" />
      <Box id="decode" {...p} kind="shotc">컷 6장</Box>
      <div className="row single"><Box id="train" {...p} kind="aux">생성과 별개</Box></div>
    </div>
  )
}

export default function Structure({ id }) {
  const sel = NODES[id] ? id : 'concat'
  const node = NODES[sel]
  const panel = useRef(null)
  const [expandAll, setExpandAll] = useState(false)
  useEffect(() => {
    if (!panel.current) return
    panel.current.scrollTop = 0
    // on a narrow screen the code sits under the picture, so bring it into view after a click
    if (id && window.matchMedia('(max-width: 900px)').matches) panel.current.scrollIntoView()
  }, [id])
  return (
    <>
      <p className="sub">그림에서 궁금한 상자를 누르면 그 부분의 코드가 보입니다. 코드의 파란 띠가 있는 줄을 누르면 설명이 열립니다.</p>
      <div className="explorer">
        <Diagram sel={sel} />
        <div className="panel" ref={panel}>
          <h2>{node.title}</h2>
          <p>{node.what}</p>
          <p><span className="shape">{node.io}</span></p>
          <label className="expand"><input type="checkbox" checked={expandAll} onChange={(e) => setExpandAll(e.target.checked)} /> 설명 모두 펼치기</label>
          {node.code.map((ref) => <CodeBlock key={`${sel}-${ref.join()}-${expandAll}`} block={find(ref)} expandAll={expandAll} />)}
          <p className="sub">이어서 읽기: {[...new Set(node.code.map(([l]) => l))].map((l) => <a key={l} className="lessonlink" href={`#/code/${l}`}>{lessons[l].no}강 {lessons[l].title}</a>)}</p>
        </div>
      </div>
    </>
  )
}

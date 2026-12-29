import Overview from '../sections/Overview.jsx'
import Architecture from '../sections/Architecture.jsx'
import Tokens from '../sections/Tokens.jsx'
import Attention from '../sections/Attention.jsx'
import Rope from '../sections/Rope.jsx'
import Inference from '../sections/Inference.jsx'
import Training from '../sections/Training.jsx'
import Dataset from '../sections/Dataset.jsx'
import Results from '../sections/Results.jsx'
import Differences from '../sections/Differences.jsx'
import CodeMapSection from '../sections/CodeMapSection.jsx'

const SECTIONS = [
  ['한눈에', Overview],
  ['전체 구조', Architecture],
  ['토큰 계산', Tokens],
  ['attention', Attention],
  ['3D RoPE', Rope],
  ['추론', Inference],
  ['학습', Training],
  ['데이터', Dataset],
  ['실험', Results],
  ['논문과 코드 차이', Differences],
  ['코드 위치 검색', CodeMapSection],
]

export default function Paper() {
  return (
    <>
      <div className="chips">
        {SECTIONS.map(([label], i) => (
          <button type="button" key={label} onClick={() => document.getElementById(`sec${i}`).scrollIntoView()}>{label}</button>
        ))}
      </div>
      {SECTIONS.map(([label, Section], i) => <div className="sec" id={`sec${i}`} key={label}><Section /></div>)}
    </>
  )
}

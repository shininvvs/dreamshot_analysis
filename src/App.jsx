import Overview from './sections/Overview.jsx'
import Architecture from './sections/Architecture.jsx'
import Tokens from './sections/Tokens.jsx'
import Attention from './sections/Attention.jsx'
import Rope from './sections/Rope.jsx'
import Inference from './sections/Inference.jsx'
import Training from './sections/Training.jsx'
import Dataset from './sections/Dataset.jsx'
import Results from './sections/Results.jsx'
import Differences from './sections/Differences.jsx'
import CodeMapSection from './sections/CodeMapSection.jsx'

const NAV = [["overview", "한눈에"], ["arch", "전체 구조"], ["tokens", "토큰 계산"], ["attn", "attention"], ["rope", "3D RoPE"], ["infer", "추론"], ["train", "학습"], ["data", "데이터"], ["result", "실험"], ["diff", "논문과 코드 차이"], ["map", "코드 지도"]]

export default function App() {
  return (
    <>
      <header>
<h1>DreamShot 분석: 논문과 코드</h1>
<p className="sub">영상 생성 모델(Wan 2.1)로 인물이 유지되는 여러 컷의 스토리보드를 만드는 모델. 논문 설명과 공개 코드를 나란히 놓고 정리한 학습용 페이지입니다.</p>
<p>
<a href="https://arxiv.org/abs/2604.17195">논문 (arXiv 2604.17195)</a>{" · "}
<a href="https://ll3rd.github.io/DreamShot/">프로젝트 페이지</a>{" · "}
<a href="https://github.com/LL3RD/DreamShot-Code">공식 코드</a>{" · "}
<a href="https://huggingface.co/LL3RD/DreamShot">가중치</a>
</p>
<p className="sub" style={{ fontSize: 13 }}>비공식 분석입니다. 코드 설명은 커밋 <code>b2e0dff</code> 기준이며, 코드를 <b>읽어서</b> 정리했습니다(이 페이지를 위해 실행해 확인하지는 않았습니다). 링크는 해당 줄로 이동합니다.</p>
      </header>
      <nav><div>
        {NAV.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </div></nav>
      <main>
        <Overview />
        <Architecture />
        <Tokens />
        <Attention />
        <Rope />
        <Inference />
        <Training />
        <Dataset />
        <Results />
        <Differences />
        <CodeMapSection />
      </main>
      <footer>그림과 설명은 직접 작성했습니다. 수치와 식은 Huang et al., "DreamShot: Personalized Storyboard Synthesis with Video Diffusion Prior"(arXiv 2604.17195v2)에서, 코드 조각은 LL3RD/DreamShot-Code에서 인용했습니다.</footer>
    </>
  )
}

import { useEffect, useState } from 'react'
import CodeStudy from './pages/CodeStudy.jsx'
import Paper from './pages/Paper.jsx'
import Practice from './pages/Practice.jsx'

const TABS = [['code', '코드 따라 읽기'], ['paper', '모델·논문'], ['practice', '실습·퀴즈']]

// routes look like #/code/forward so that every lesson has its own link (works on GitHub Pages)
const parse = () => {
  const [, tab, sub] = window.location.hash.split('/')
  return { tab: TABS.some(([t]) => t === tab) ? tab : 'code', sub }
}

export default function App() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const onChange = () => { setRoute(parse()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return (
    <>
      <header>
        <h1>DreamShot 코드 읽기</h1>
        <p className="sub">모델 코드 전체를 실행되는 순서대로, 줄마다 설명과 tensor 크기를 붙여 읽습니다.</p>
      </header>
      <nav><div>
        {TABS.map(([id, label]) => <a key={id} href={`#/${id}`} className={route.tab === id ? 'on' : ''}>{label}</a>)}
      </div></nav>
      <main>
        {route.tab === 'code' && <CodeStudy id={route.sub} />}
        {route.tab === 'paper' && <Paper />}
        {route.tab === 'practice' && <Practice />}
      </main>
      <footer>
        비공식 학습 페이지입니다. 코드 발췌는 <a href="https://github.com/LL3RD/DreamShot-Code">LL3RD/DreamShot-Code</a> 커밋 b2e0dff(저작권은 원 저자에게 있습니다),
        논문은 <a href="https://arxiv.org/abs/2604.17195">arXiv 2604.17195v2</a>입니다. 설명은 코드를 읽고 작성했으며 실제 가중치로 실행해 확인하지는 않았습니다.
      </footer>
    </>
  )
}

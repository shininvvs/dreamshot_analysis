import { useState } from 'react'
import content from '../data/content.json'
import highlight from '../components/highlight.jsx'

const { toy, quiz } = content

const Code = ({ text }) => (
  <pre><code>{text.split('\n').map((line, i) => <span key={i}>{highlight(line)}{'\n'}</span>)}</code></pre>
)

const TORCH = [
  ['torch.cat([a, b], dim=2)', '2번 축으로 이어 붙이기'],
  ['x[:, :, 3:]', '2번 축에서 3번부터 끝까지'],
  ['x.shape, x.shape[2]', '크기, 2번 축의 길이'],
  ['x.view / reshape', '숫자는 그대로, 모양만 바꾸기'],
  ["rearrange(x, 'b (f hw) c -> (b f) hw c')", '축을 나누고 합치고 옮기기 (einops). 괄호는 "합쳐진 축"'],
  ['x.expand(f, h, w, -1)', '길이 1인 축을 복사한 것처럼 늘리기'],
  ['x.unsqueeze(0) / squeeze(0)', '길이 1인 축 더하기 / 없애기'],
  ['x.chunk(2, dim=1)', '2조각으로 나누기'],
  ['x.to(device / dtype)', 'GPU로 옮기기, 자료형 바꾸기'],
  ['nn.Linear(a, b)', '마지막 축 a개 → b개'],
  ['nn.Conv3d(in, out, kernel, stride)', '(프레임, 높이, 너비)를 훑는 convolution'],
  ['F.scaled_dot_product_attention(q, k, v)', 'softmax(q·kᵀ/√d)·v'],
  ['@torch.no_grad()', '추론: 기울기를 기록하지 않음'],
]

function Quiz() {
  const [picked, setPicked] = useState({})
  const right = quiz.filter((q, i) => picked[i] === q.answer).length
  return (
    <>
      {quiz.map((q, i) => (
        <div className="card" key={q.q}>
          <p><b>{i + 1}. {q.q}</b></p>
          {q.options.map((o, j) => (
            <button type="button" key={o} onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
              className={`option${picked[i] === undefined ? '' : j === q.answer ? ' right' : picked[i] === j ? ' wrong' : ''}`}>{o}</button>
          ))}
          {picked[i] !== undefined && <p>{picked[i] === q.answer ? '맞았습니다. ' : '아닙니다. '}{q.why}</p>}
        </div>
      ))}
      <p><b>{right} / {quiz.length}</b></p>
    </>
  )
}

export default function Practice() {
  return (
    <>
      <h2>작은 DreamShot 직접 돌려 보기</h2>
      <p>추론 흐름만 남긴 축소판입니다. 가중치가 무작위라 그림은 나오지 않지만, <b>tensor 크기와 호출 순서</b>는 실제와 같은 모양입니다. GPU와 모델 다운로드 없이 CPU에서 돌아갑니다.</p>
      <pre><code>{'git clone https://github.com/shininvvs/dreamshot_analysis\ncd dreamshot_analysis\npip install torch einops\npython study/toy_dreamshot.py'}</code></pre>
      <h3>출력</h3>
      <pre><code>{toy.output}</code></pre>
      <details><summary>전체 코드 보기 (study/toy_dreamshot.py)</summary><Code text={toy.code} /></details>
      <h3>바꿔 보기</h3>
      <ul>
        <li><code>R, N = 2, 3</code>을 바꾸면 "토큰 한 줄"의 크기가 어떻게 달라지나요?</li>
        <li><code>CrossShotAttention</code>의 첫 <code>rearrange</code>를 지우고 <code>text</code>를 한 줄로 이어 붙이면, 마지막 실험의 "그대로"가 어떻게 바뀌나요?</li>
        <li><code>img_cfg = 1.0</code>이면 <code>pred</code>는 무엇과 같아지나요?</li>
      </ul>
      <h2>퀴즈</h2>
      <Quiz />
      <h2>코드에 나오는 PyTorch 표현</h2>
      <div className="scroll"><table><tbody>
        {TORCH.map(([code, what]) => <tr key={code}><td><code>{code}</code></td><td>{what}</td></tr>)}
      </tbody></table></div>
    </>
  )
}

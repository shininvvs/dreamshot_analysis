import PipelineFlow from '../components/PipelineFlow.jsx'

export default function Architecture() {
  return (
    <section>
<h2 id="arch">2. 전체 구조</h2>
<PipelineFlow />
<p>핵심은 두 가지입니다. 레퍼런스를 별도 인코더가 아니라 <b>같은 VAE와 같은 토큰 줄</b>에 넣는다는 것, 그리고 글은 <b>프레임별로 나눠서</b> 읽는다는 것입니다.</p>

<h3>VAE의 시간 압축과 "컷 반복"</h3>
<p>Wan VAE는 인과적(causal)이어서 첫 프레임은 혼자, 그 뒤는 4프레임씩 latent 하나가 됩니다. 논문은 첫 컷을 뺀 나머지 컷을 4번 반복해 인코딩해서 컷 하나가 latent 하나에 대응하게 합니다. 추론 코드에서는 <code>num_frames = 1 + (N−1)×4</code>로 노이즈를 만들고, 디코딩 결과에서 <code>outputs[::4]</code>로 컷을 꺼냅니다.</p>
    </section>
  )
}

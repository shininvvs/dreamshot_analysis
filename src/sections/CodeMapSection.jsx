import CodeMap from '../components/CodeMap.jsx'

export default function CodeMapSection() {
  return (
    <section>
<h2 id="map">11. 코드 지도</h2>
<p>저장소는 DiffSynth-Studio 구조를 바탕으로 해서 다른 모델용 코드가 많습니다. DreamShot을 이해하려면 아래 세 파일이면 됩니다.</p>
<CodeMap />
<h3>권장 읽기 순서</h3>
<ol>
<li><code>inference_dreamshot.py</code>: 입력(레퍼런스, 글)이 어떻게 묶이는지</li>
<li><code>DreamShotPipeline.__call__</code>: guidance와 denoising 반복</li>
<li><code>model_fn_wan_video</code>: latent 이어 붙이기, RoPE, block 반복, 잘라 내기</li>
<li><code>DiTBlock</code>과 <code>CrossShotAttention</code>: attention 두 종류</li>
</ol>

<h3>용어</h3>
<div className="scroll"><table><tbody>
<tr><th>용어</th><th>뜻</th></tr>
<tr><td>latent</td><td>VAE가 이미지를 압축한 표현. 모델은 픽셀이 아니라 이 위에서 작동합니다.</td></tr>
<tr><td>DiT</td><td>transformer로 된 diffusion 모델</td></tr>
<tr><td>flow matching</td><td>노이즈에서 데이터로 가는 속도를 예측하게 학습하는 방식</td></tr>
<tr><td>LoRA</td><td>원래 가중치는 두고 작은 저차원 가중치만 더해 학습하는 방법</td></tr>
<tr><td>CFG</td><td>조건 있는 예측과 없는 예측의 차이를 키워 조건을 강하게 반영</td></tr>
</tbody></table></div>
    </section>
  )
}

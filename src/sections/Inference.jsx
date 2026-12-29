export default function Inference() {
  return (
    <section>
<h2 id="infer">6. 추론</h2>
<h3>컷을 6개씩 묶어 생성</h3>
<p><a href="https://github.com/LL3RD/DreamShot-Code/blob/b2e0dff/model_inference/inference_dreamshot.py#L152">추론 스크립트</a>는 이야기를 <code>target_frame=6</code>개 컷씩 나눕니다. 그 묶음에 나오는 모든 인물의 레퍼런스를 모아 번호순으로 넣습니다. 글은 <code>[인물 설명들] + [컷 설명들]</code> 순서라서 latent 순서와 일치합니다. 레퍼런스는 비율을 유지한 채 흰 여백을 채워 출력 크기에 맞춥니다.</p>

<h3>Reference-free CFG</h3>
<p>일반 CFG에 "레퍼런스가 있을 때와 없을 때의 차이"를 더한 것입니다. 논문 식 (9):</p>
<pre><code>{"ε = ε(∅, neg)\n  + ω1 · [ ε(ref, neg) − ε(∅, neg) ]      # 레퍼런스를 더 따르게\n  + ω2 · [ ε(ref, pos) − ε(ref, neg) ]    # 글을 더 따르게        (논문: ω1=4, ω2=5)"}</code></pre>
<p>공개 스크립트의 기본 설정은 4-step 증류 LoRA(LightX2V)를 쓰기 때문에 <code>cfg_scale=1</code>, <code>img_cfg_scale=1.5</code>입니다. 이때 코드는 글 negative 없이 다음만 계산합니다 (step마다 모델 2번).</p>
<pre><code>{"ε = ε(∅, pos) + 1.5 · [ ε(ref, pos) − ε(∅, pos) ]"}</code></pre>
<p>인물이 없는 컷(<code>no_role_indices</code>)은 배율을 1.0으로 되돌려 레퍼런스 강조를 하지 않습니다.</p>

<h3>기본 실행 설정</h3>
<div className="scroll"><table><tbody>
<tr><th>항목</th><th>값</th></tr>
<tr><td>base 모델</td><td>Wan2.1-T2V-14B (+ umT5-XXL, Wan VAE)</td></tr>
<tr><td>LoRA</td><td><code>sft_lora_model</code> + <code>rl_lora_model</code> + LightX2V 4-step</td></tr>
<tr><td>해상도 / step</td><td>720×1280 / 4</td></tr>
<tr><td>scheduler</td><td>UniPC, flow_shift 3.0</td></tr>
<tr><td>묶음 / 이전 컷 참조</td><td>6컷 / 0 (<code>context_frame=0</code>)</td></tr>
</tbody></table></div>
    </section>
  )
}

export default function Training() {
  return (
    <section>
<h2 id="train">7. 학습 <span className="tag">논문 내용, 학습 코드는 미공개</span></h2>
<h3>Flow matching</h3>
<p>레퍼런스(또는 앞 컷)는 깨끗하게 두고, 만들 컷에만 노이즈를 넣습니다.</p>
<pre><code>{"z_t = (1 − t) · z_shot + t · z_noise          # 식 (3)\n정답 속도  ε = z_noise − z_shot\nL_diff = E ‖ ε − ε_θ(z_t, C_t, t) ‖           # 식 (4)"}</code></pre>

<h3>Role-Attention Consistency Loss (RACL)</h3>
<p>인물이 여러 명일 때 attention이 겹치면 얼굴과 옷이 섞입니다. RACL은 <b>레퍼런스의 인물 k가 컷 안의 인물 k 영역을 보도록</b> attention map을 직접 감독합니다.</p>
<ol>
<li>레퍼런스 마스크는 saliency 추출로, 컷 안 인물 마스크는 Grounded-SAM으로 얻습니다.</li>
<li>ArcFace와 VLM으로 레퍼런스 인물과 컷 인물을 1:1로 짝짓습니다.</li>
<li>self-attention에서 인물 k의 토큰이 컷 토큰에 주는 attention을 block 평균해 map <code>A</code>를 만듭니다.</li>
<li>map이 그 컷의 인물 k 마스크 <code>m</code>과 같아지도록 BCE를 겁니다. 레퍼런스↔컷, 컷↔컷 둘 다 감독합니다.</li>
</ol>
<pre><code>{"L_RAC = (1/S) Σ_s (1/K) Σ_k [ BCE(A(ref_k → shot_s), m_s^k) + BCE(A(shot_s'_k → shot_s), m_s^k) ]\nL     = L_diff + λ · L_RAC"}</code></pre>
<p>마스크는 <b>학습 때 정답</b>으로만 쓰고, 추론 때는 필요 없습니다.</p>

<h3>학습 설정</h3>
<div className="scroll"><table><tbody>
<tr><th>단계</th><th>해상도</th><th>반복</th><th>손실</th></tr>
<tr><td>1</td><td>192p</td><td>10k</td><td>L_diff + 0.2·L_RAC</td></tr>
<tr><td>2</td><td>480p</td><td>10k</td><td>L_diff만 (lr 3e-5)</td></tr>
</tbody></table></div>
<p>AdamW, LoRA rank 256, A800 GPU 8장, 약 48시간.</p>
    </section>
  )
}

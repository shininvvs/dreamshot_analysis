import AttentionView from '../components/AttentionView.jsx'

export default function Attention() {
  return (
    <section>
<h2 id="attn">4. 두 가지 attention</h2>
<p>아래에서 프레임을 누르면, 그 프레임의 토큰이 <b>어디를 볼 수 있는지</b> 표시됩니다.</p>
<AttentionView />
<ul>
<li><b>self-attention</b>은 마스크 없는 전체 attention입니다. 인물 외형은 이 경로로 레퍼런스에서 컷으로 전달됩니다. 어느 컷에 없는 인물의 레퍼런스도 볼 수 있습니다.</li>
<li><b>cross-attention</b>은 <code>(f·hw)</code>를 <code>(b f) hw</code>로 접어서 프레임을 batch처럼 다룹니다. 레퍼런스 프레임은 인물 설명을, 컷 프레임은 그 컷의 설명을 읽습니다 (<a href="https://github.com/LL3RD/DreamShot-Code/blob/b2e0dff/diffsynth/models/wan_video_dit.py#L187">CrossShotAttention</a>).</li>
</ul>
<pre><code>{"shot_num = y.shape[0]                                   # 글 임베딩 개수 = 프레임 수\nx = rearrange(x, 'b (f hw) c -> (b f) hw c', f=shot_num) # 프레임별로 분리\nq = self.norm_q(self.q(x)); k = self.norm_k(self.k(ctx)); v = self.v(ctx)\nx = self.attn(q, k, v)                                   # 프레임 i 는 글 i 만 본다"}</code></pre>
<p>따라서 "컷 2에 Role1이 있다"는 정보는 <b>글의 <code>&lt;Role1&gt;</code> 태그와 self-attention</b>을 거쳐서만 레퍼런스와 연결됩니다. 모델 입력에 "이 영역은 이 레퍼런스"라는 마스크는 없습니다.</p>
    </section>
  )
}

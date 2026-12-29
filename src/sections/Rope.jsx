import RopeView from '../components/RopeView.jsx'

export default function Rope() {
  return (
    <section>
<h2 id="rope">5. 3D RoPE</h2>
<p>RoPE는 query와 key 벡터를 <b>위치에 비례한 각도로 회전</b>시켜, attention 점수에 위치 차이가 반영되게 하는 방법입니다. 영상 모델은 시간 t, 세로 h, 가로 w의 세 축을 씁니다. head 차원 128을 t 44, h 42, w 42로 나눠 각각 회전합니다.</p>
<RopeView />
<ul>
<li>레퍼런스를 <b>앞에</b> 붙이므로 "인물이 먼저 나오고 이야기가 이어지는" 시간 순서가 됩니다.</li>
<li>회전은 self-attention의 q, k에만 적용합니다. 글 토큰에는 화면 위치가 없으므로 cross-attention에는 없습니다.</li>
<li>레퍼런스 없는 계산에서는 앞부분을 잘라 낸 뒤 좌표를 만들기 때문에 <b>컷의 t가 0부터 다시 시작</b>합니다.</li>
</ul>
<pre><code>{"freqs = torch.cat([\n    dit.freqs[0][:f].view(f, 1, 1, -1).expand(f, h, w, -1),   # t\n    dit.freqs[1][:h].view(1, h, 1, -1).expand(f, h, w, -1),   # h\n    dit.freqs[2][:w].view(1, 1, w, -1).expand(f, h, w, -1)    # w\n], dim=-1).reshape(f * h * w, 1, -1)"}</code></pre>

<h3>논문의 위치 임베딩 비교 (Table 3 일부)</h3>
<div className="scroll"><table><tbody>
<tr><th>레퍼런스 배치 방식</th><th>CIDS self</th><th>CIDS cross</th><th>CSD self</th><th>CSD cross</th><th>AES</th><th>Align</th></tr>
<tr><td>위상 오프셋 (Phase-Pos)</td><td className="n">43.6</td><td className="n">20.0</td><td className="n">67.2</td><td className="n">36.2</td><td className="n">5.47</td><td className="n">2.96</td></tr>
<tr><td>음수 위치 (Neg-Pos)</td><td className="n">47.2</td><td className="n">40.9</td><td className="n">60.5</td><td className="n">35.0</td><td className="n">5.20</td><td className="n">3.03</td></tr>
<tr><td>뒤에 붙이기 (Last-Pos)</td><td className="n">43.5</td><td className="n">43.5</td><td className="n">65.3</td><td className="n">43.4</td><td className="n">5.53</td><td className="n">3.26</td></tr>
<tr className="us"><td>앞에 붙이기 (채택)</td><td className="n">48.7</td><td className="n">51.6</td><td className="n">64.5</td><td className="n">45.1</td><td className="n">5.50</td><td className="n">3.39</td></tr>
</tbody></table></div>
    </section>
  )
}

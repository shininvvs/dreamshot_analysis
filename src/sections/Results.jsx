export default function Results() {
  return (
    <section>
<h2 id="result">9. 실험 결과 <span className="tag">논문 보고 값</span></h2>
<p><b>CIDS</b>는 인물 유사도, <b>CSD</b>는 화풍·장면 유사도입니다. self는 생성 컷끼리, cross는 레퍼런스와 비교합니다. <b>AES</b>는 미적 점수, <b>Align</b>은 GPT로 매긴 글 일치도입니다. 모두 높을수록 좋습니다.</p>
<h3>VistoryBench, Reference-to-Shot (Table 2)</h3>
<div className="scroll"><table><tbody>
<tr><th>방법</th><th>CIDS self</th><th>CIDS cross</th><th>CSD self</th><th>CSD cross</th><th>AES</th><th>Align</th></tr>
<tr><td>Story-Adapter</td><td className="n">60.5</td><td className="n">46.0</td><td className="n">54.8</td><td className="n">45.6</td><td className="n">4.99</td><td className="n">2.69</td></tr>
<tr><td>SEED-Story</td><td className="n">58.7</td><td className="n">28.7</td><td className="n">74.8</td><td className="n">22.7</td><td className="n">3.82</td><td className="n">1.23</td></tr>
<tr><td>UNO</td><td className="n">62.0</td><td className="n">48.5</td><td className="n">60.2</td><td className="n">39.1</td><td className="n">5.23</td><td className="n">3.01</td></tr>
<tr><td>OmniGen2</td><td className="n">64.7</td><td className="n">54.8</td><td className="n">60.0</td><td className="n">45.4</td><td className="n">5.25</td><td className="n">3.10</td></tr>
<tr><td>Qwen-Image</td><td className="n">57.4</td><td className="n">47.5</td><td className="n">59.3</td><td className="n">38.1</td><td className="n">5.50</td><td className="n">3.28</td></tr>
<tr className="us"><td>DreamShot</td><td className="n">65.6</td><td className="n">60.2</td><td className="n">61.8</td><td className="n">43.9</td><td className="n">5.40</td><td className="n">3.37</td></tr>
</tbody></table></div>
<p>인물 유사도(CIDS)와 Align은 가장 높고, CSD와 AES는 1위가 아닙니다.</p>
<h3>RACL 유무 (Table 3 일부, DreamShot 테스트셋)</h3>
<div className="scroll"><table><tbody>
<tr><th></th><th>CIDS self</th><th>CIDS cross</th><th>CSD self</th><th>CSD cross</th><th>AES</th><th>Align</th></tr>
<tr><td>RACL 없음</td><td className="n">46.7</td><td className="n">48.3</td><td className="n">64.2</td><td className="n">43.7</td><td className="n">5.49</td><td className="n">3.26</td></tr>
<tr className="us"><td>전체</td><td className="n">48.7</td><td className="n">51.6</td><td className="n">64.5</td><td className="n">45.1</td><td className="n">5.50</td><td className="n">3.39</td></tr>
</tbody></table></div>
<h3>논문이 밝힌 한계</h3>
<ul>
<li>컷이 많아지면 인물 일관성(CIDS)이 점점 떨어집니다. 학습 데이터가 대부분 6~10컷입니다.</li>
<li>흐린 프레임을 걸러 낸 탓에 격투처럼 움직임이 큰 장면이 정적으로 나옵니다.</li>
<li>영상 모델 기반이라 해상도(480p~720p)가 이미지 모델보다 낮습니다.</li>
</ul>
    </section>
  )
}

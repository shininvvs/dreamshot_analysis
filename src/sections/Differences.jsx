export default function Differences() {
  return (
    <section>
<h2 id="diff">10. 논문과 공개 코드에서 눈여겨볼 차이</h2>
<p>코드를 읽고 찾은 것입니다. 의도된 것일 수 있습니다.</p>
<div className="scroll"><table><tbody>
<tr><th>항목</th><th>내용</th></tr>
<tr><td>guidance 값</td><td>논문은 ω1=4, ω2=5. 공개 스크립트의 4-step 설정은 1.5와 1(글 CFG 없음).</td></tr>
<tr><td>추가 LoRA</td><td>스크립트는 <code>rl_lora_model</code>도 불러오는데, 이 페이지에서 읽은 논문 본문에서는 설명을 찾지 못했습니다.</td></tr>
<tr><td>레퍼런스의 timestep</td><td>레퍼런스 latent는 깨끗하지만, 14B T2V 설정에서는 컷과 <b>같은 timestep 임베딩</b>을 받습니다.</td></tr>
<tr><td>컷 참조 이어 쓰기</td><td>기본값 <code>context_frame=0</code>이라 6컷 묶음끼리는 이전 컷을 주고받지 않습니다. 묶음 사이 연결은 같은 레퍼런스·글·seed뿐입니다.</td></tr>
<tr><td>Text-to-Shot</td><td>이 스크립트에서 <code>shot_mode</code>를 ref2shot이 아닌 값으로 두면, <code>context_images</code> 키가 만들어지기 전에 <code>+=</code>를 하게 되어 오류가 날 것으로 보입니다 (<a href="https://github.com/LL3RD/DreamShot-Code/blob/b2e0dff/diffsynth/pipelines/dreamshot.py#L307">L307–312</a>). 실행해 확인하지는 않았습니다.</td></tr>
<tr><td>sigma_shift</td><td>인자로 받지만 scheduler 설정에는 쓰이지 않습니다(<code>set_timesteps</code>에 step 수만 전달).</td></tr>
<tr><td>VistoryBench 수치</td><td>본문은 CIDS-Cross가 2위보다 8.2 높다고 쓰지만, Table 2의 값으로는 60.2 − 54.8 = 5.4입니다.</td></tr>
<tr><td>self 지표</td><td>Table 1의 Shot-to-Shot에서는 CIDS self가 Story-Adapter 42.2, DreamShot 40.4로, DreamShot이 더 낮습니다.</td></tr>
</tbody></table></div>
    </section>
  )
}

export default function Overview() {
  return (
    <section>
<h2 id="overview">1. 한눈에</h2>
<p><b>풀려는 문제.</b> 이미지 모델로 스토리보드를 만들면 컷마다 배경이 달라지고, 인물이 여러 명이면 얼굴과 옷이 섞입니다(role confusion). 반대로 영상 모델로 긴 영상을 다 만들면 비싸고 편집이 어렵습니다.</p>
<p><b>아이디어.</b> 컷 하나를 영상의 <b>프레임 하나(latent)</b>처럼 취급합니다. 그러면 영상 모델이 원래 가진 시간축 일관성이 컷 사이의 일관성이 됩니다.</p>
<div className="scroll"><table><tbody>
<tr><th>생성 모드</th><th>조건</th><th>쓰임</th></tr>
<tr><td>Reference-to-Shot</td><td>인물 레퍼런스 이미지 + 설명 글</td><td>인물을 지정해 이야기 만들기</td></tr>
<tr><td>Text-to-Shot</td><td>설명 글만</td><td>글에서 바로 만들기</td></tr>
<tr><td>Shot-to-Shot</td><td>앞서 만든 컷(노이즈 없이)</td><td>이야기 이어 쓰기</td></tr>
</tbody></table></div>
<p><b>논문의 기여 네 가지:</b> 영상 모델 기반 통합 프레임워크, Role-Attention Consistency Loss(RACL), 스토리보드 데이터셋, 성능 평가.</p>
    </section>
  )
}

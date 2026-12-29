export default function Dataset() {
  return (
    <section>
<h2 id="data">8. 데이터셋</h2>
<div className="flow">
<div className="box">① 영상 수집: 웹 영상 + AI 생성 영상</div><div className="arrow">↓</div>
<div className="box">② 컷 분리(PySceneDetect) → 선명한 대표 프레임 → 품질·워터마크 필터 → VLM으로 같은 장면 묶기</div><div className="arrow">↓</div>
<div className="box">③ 인물 추출·중복 제거 → 다른 장면의 같은 인물을 레퍼런스로 + 다각도 생성</div><div className="arrow">↓</div>
<div className="box">④ VLM 주석: 컷(구도·환경·행동·화풍), 인물(성별·외형·머리·옷)</div>
</div>
<p>결과는 실사 41,110개 + 생성 38,068개 스토리보드입니다. ③은 현재 컷에서 잘라 낸 인물을 그대로 레퍼런스로 쓰면 <b>복사-붙여넣기</b>를 배우기 때문에 넣은 장치입니다. 데이터셋은 영화 데이터 검토 때문에 아직 공개되지 않았습니다(README 기준).</p>
    </section>
  )
}

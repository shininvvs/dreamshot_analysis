# DreamShot 분석

[DreamShot: Personalized Storyboard Synthesis with Video Diffusion Prior](https://arxiv.org/abs/2604.17195)의 논문과 [공식 코드](https://github.com/LL3RD/DreamShot-Code)를 이해하기 위한 비공식 학습 페이지입니다. React(Vite)로 만들었습니다.

## 보기

- `docs/index.html`을 내려받아 브라우저로 엽니다(파일 하나로 동작).
- 웹 주소로 보려면: 저장소 **Settings → Pages → Deploy from a branch → `main` / `/docs`** 를 켭니다.
  켜면 <https://shininvvs.github.io/dreamshot_analysis/> 에서 볼 수 있습니다.

## 수정하기

```bash
npm install
npm run dev     # 개발 서버
npm run build   # docs/index.html 다시 만들기 (고친 뒤에는 꼭 실행해서 함께 커밋)
```

| 위치 | 내용 |
|---|---|
| `src/sections/` | 장별 본문 |
| `src/components/` | 토큰 계산기, attention·RoPE 보기, 전체 구조, 코드 지도 |
| `src/code.js` | 코드 링크 기준 커밋 |

## 기준

- 논문: arXiv 2604.17195v2
- 코드: `LL3RD/DreamShot-Code` 커밋 `b2e0dff` (읽어서 정리했고 실행 확인은 하지 않음)

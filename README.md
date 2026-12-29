# DreamShot 코드 읽기

[DreamShot](https://arxiv.org/abs/2604.17195)의 [공식 코드](https://github.com/LL3RD/DreamShot-Code)를 이해하기 위한 비공식 학습 페이지입니다.

**보기: <https://shininvvs.github.io/dreamshot_analysis/>**

- **구조 그림**: 모델 구조에서 상자를 누르면 그 부분의 코드와 설명 (상자 정의는 `src/data/nodes.js`)
- **코드 따라 읽기**: 모델 코드 전체를 실행 순서대로 16개 강의로. 줄을 누르면 설명과 tensor 크기
- **모델·논문**: 구조, 토큰 계산, attention·RoPE, 학습, 결과, 논문과 코드의 차이
- **실습·퀴즈**: CPU에서 도는 축소판 `study/toy_dreamshot.py`

## 고치기

```bash
npm ci
npm run dev
# 강의 내용(tools/lessons*.py, quiz.py)이나 study/ 를 고쳤다면 먼저 (torch, einops 필요)
python tools/build_content.py <DreamShot-Code 경로>
npm run build     # docs/ 를 다시 만들어 함께 커밋
```

코드는 `b2e0dff` 커밋 기준이며 저작권은 원 저자에게 있습니다. 설명은 코드를 읽고 작성했고 실제 가중치로 실행해 확인하지는 않았습니다.

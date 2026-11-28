# 도덕경 강독

**도덕경을 읽으며 익히는 한자**

『도덕경』 제1장을 한 글자씩 짚으며 읽는 웹 리더예요. 첫 구절 ‘道可道，非常道。’에서 첫 번째 道와 두 번째 道를 차례로 눌러 보세요. 앞의 글자는 ‘도’라는 대상을 가리키고, 뒤의 글자는 ‘말로 표현하다’라는 뜻으로 쓰여요.

[도덕경 읽기](https://dao.cnst.studio/)

## 읽는 방법

- **글자**를 누르면 훈음과 그 자리에서의 뜻을 볼 수 있어요. 자형 자료가 있는 글자는 부품이 어떻게 모이는지도 살펴볼 수 있어요.
- **행 번호**를 누르면 구절의 독음과 우리말 풀이를 읽고, 왕필과 하상공의 주석을 비교할 수 있어요.
- 글자 풀이를 처음 열면 그 위치의 글자가 **복습 일정**에 등록돼요. 첫 복습은 24시간 뒤예요. 복습할 때가 되면 해당 행 아래에 질문이 나타나요. 기록은 사용하는 브라우저에 저장돼요.

키보드로는 방향키나 `hjkl`로 원문을 탐색해요. `?`를 누르면 전체 조작법을 볼 수 있어요.

## 로컬 실행

Node.js 20.9 이상과 npm이 필요해요. 저장소 루트에서 실행하세요.

```sh
npm ci
npm run dev
```

[로컬 개발 서버](http://localhost:3000)에서 표지를 열 수 있어요. 기본 읽기와 복습은 API 키 없이 작동해요. AI로 복습 질문의 표현을 바꾸려면 서버 환경 변수 `AI_GATEWAY_API_KEY`와 `PRACTICE_MODEL`을 설정하세요.

타입 검사는 `npm run typecheck`, 프로덕션 빌드는 `npm run build`로 실행해요.

## 관련 문서

- [장별 원문 편집과 검수 기준](docs/conventions/chapter-editing.md) · [저본 선정과 판본 비교](docs/decisions/chapter-edition.md)
- [읽기와 복습의 학습 정책](docs/conventions/learning-policy.md)
- [장별 주소와 검색 노출 정책](docs/conventions/seo-policy.md)
- [기술 스택 설계안](docs/architecture/technology-stack.md)
- [원문·자형·글꼴 출처 고지](NOTICE.md)

## 라이선스

프로젝트에서 작성한 앱 코드는 [MIT](LICENSE), 프로젝트가 권리를 보유한 한국어 풀이·해설·복습 문항은 [CC BY 4.0](LICENSES/CC-BY-4.0.txt)으로 제공해요. 외부 자료의 조건과 학습 콘텐츠의 출처 표기 예시는 [출처 고지](NOTICE.md)를 참고하세요.

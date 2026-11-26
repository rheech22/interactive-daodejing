---
title: "道語 원문 리더 기술 스택"
domain: [web]
kind: architecture
status: proposed
related: []
---

# 7.1 권장 기술 아키텍처

『도덕경』 제1장의 원문과 검수된 주석을 함께 배포합니다. 글자를 누르거나 렌즈를 바꿀 때 브라우저가 토큰 ID로 주석을 찾아 표시합니다. AI 호출은 새 주석 초안, 변형 질문, 성찰 질문을 생성할 때 사용합니다.

| 영역 | 권장 기술 | Dao-Lingua 적용 방식 |
| --- | --- | --- |
| 원문 리더 | Next.js 16.4.6 App Router, React 19.3.1, TypeScript 7.0.2 | 장별 원문을 정적 렌더링하고 토큰 선택, 렌즈, 대조 뷰는 하나의 Client Component에서 상태를 공유합니다. |
| 타이포그래피와 레이아웃 | Tailwind CSS 4.3.5 | 원문 명조체, 주석 크기, 렌즈별 강조색을 CSS 테마 토큰으로 정의합니다. |
| 동적 미디어 | Motion 14.14.0, SVG, Lucide React | 검수한 부품별 SVG 경로를 렌더링합니다. 드로어 전환과 부품 이동에는 Motion for React를 사용합니다. |
| 오프라인 읽기와 기록 | Service Worker, Cache Storage, Dexie 4.4.7, Web Crypto | 원문과 앱 파일을 캐시합니다. 읽기 로그와 복습 일정은 AES-GCM으로 암호화한 뒤 Dexie를 통해 IndexedDB에 저장합니다. |
| AI 생성 및 검증 | Vercel AI SDK 7.0.183, Zod 4.6.7 | 서버의 Route Handler가 모델을 호출합니다. Zod 스키마에서 응답 타입을 추론하고 생성 후 원문 토큰 ID와 인용 구절을 대조합니다. |

버전은 2026-11-27 npm의 latest 배포 태그 기준입니다. 프로젝트 초기화 시 빌드와 타입 검사를 거쳐 lockfile에 고정합니다. [Next.js 배포 정보](https://registry.npmjs.org/next/latest) · [Motion for React](https://motion.dev/docs/react)

복습 엔진은 같은 학습 목표에서 파생된 질문들이 하나의 복습 이력을 공유하게 합니다. 모델은 질문과 채점 기준을 생성하고, 앱은 응답 평가를 받아 다음 복습일을 계산합니다. PRD의 1·3·7·16·35일 고정 간격을 채택하면 일정표를 그대로 구현합니다. FSRS를 채택할 경우 간격은 복습 기록에 따라 달라집니다. 네트워크가 끊겼을 때는 미리 저장한 질문을 사용합니다. [AI SDK 구조화 출력](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data)

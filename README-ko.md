# dsh-review-miner

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness용 만 건 규모 이커머스·앱 리뷰 로컬 클러스터링 및 악평 원인 분석 플러그인입니다. Node 24 기본 `Intl.Segmenter`를 사용해 C++ 의존성 없이 100% 재현 가능한 통계를 제공합니다.**

> 호환성: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 네이티브 의존성 없음

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-review-miner
```

프로필에 `perrylink-review-miner`가 마운트되었는지 확인한 뒤 대화에서 리뷰 CSV 분석을 실행하세요.

## 핵심 기능

- **다중 플랫폼 헤더 자동 감지**: Taobao, JD, Douyin, Pinduoduo, Amazon, App Store CSV(UTF-8 BOM / GB18030) 지원.
- **스팸·기본 호평 사전 정제**: 시스템 기본 호평, 이모지 전용, 초단문 및 중복 스팸 리뷰 제거.
- **C++ 없는 결정론적 형태소 분리**: Node 24 내장 `Intl.Segmenter('zh-CN')`로 100% 재현 가능한 집계 보장.
- **기간 대비 악평 귀인 분석**: 이슈별 악평 비중과 증감을 계산하고 Markdown 리포트로 내보냅니다.

## 명령어 및 도구

| 도구명 | 권한/위험 | 용도 |
| --- | --- | --- |
| `review_ingest` | R1 (로컬 쓰기) | 리뷰 CSV 가져오기 및 중복·스팸·기본 호평 필터링 |
| `review_cluster` | R0 (읽기 전용) | `Intl.Segmenter` 기반 결정론적 주제 클러스터링 및 빈도 집계 |
| `review_attribution` | R0 (읽기 전용) | 악평 차원별 비중, 대표 문구 추출 및 기간 비교 |
| `review_export_report` | R1 (로컬 쓰기) | 구조화된 Markdown 회고 리포트 내보내기 |

## 설정

추가 설정 키가 필요 없으며 `cordis.patch.yml`(Cordis ID: `perrylink-review-miner`)로 자동 마운트됩니다.

## 보안 경계 및 제한 사항

- 모든 정제·분절·클러스터링은 로컬 오프라인에서 실행되며 웹사이트 크롤링이나 판매자 계정 로그인을 수행하지 않습니다.
- 대표 샘플은 `<= 8 KB` 가드레일로 제한되어 호스트 LLM 컨텍스트로 전달됩니다.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

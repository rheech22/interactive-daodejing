# 도덕경 강독 출처 고지

이 문서는 도덕경 강독 리더에 수록하거나 연결한 자료의 출처를 기록합니다.

## 프로젝트 저작물의 이용 조건

프로젝트에서 작성한 리더, UI, 복습 로직에는 [MIT 라이선스](LICENSE)를 적용합니다. 프로젝트가 권리를 보유한 한국어 풀이·해설·복습 문항은 수정하거나 상업적으로 재사용할 수 있으며, 저작자와 출처, 라이선스를 표시하고 수정한 경우 변경 사실을 밝혀야 합니다. [CC BY 4.0 전문](LICENSES/CC-BY-4.0.txt)

예를 들어 우리말 풀이를 줄여 수업 자료에 실었다면 다음처럼 표시할 수 있습니다.

> 『도덕경 강독』, rheech22 및 기여자. 제1장 우리말 풀이를 발췌하고 줄임. [원본](https://github.com/rheech22/interactive-daodejing) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

라이선스의 범위는 개별 내용에 따라 정합니다. 같은 파일에 수록된 고전 원문과 인용문은 위 라이선스 적용 범위에서 제외합니다. 외부 자형 데이터·글꼴·아이콘에는 아래에 기재한 각 자료의 이용 조건이 적용됩니다.

## 원문과 고전 주석

본문은 『제자집성(諸子集成)』 수록 『노자도덕경』 왕필주본(華亭張氏原本)을 따릅니다. 제1장은 상편 첫째 면의 큰 글자 59자를 대조했습니다. 4행 첫 글자는 故이며, 5·6행의 元 세 자리는 아래 주석 출전에서 玄으로 적습니다. [제1장 영인본 · PDF 25쪽](https://upload.wikimedia.org/wikipedia/commons/4/48/NLC416-08jh012856-92954_%E8%AB%B8%E5%AD%90%E9%9B%86%E6%88%90.pdf#page=25)

제2장은 상편 첫째 면 뒤쪽과 둘째 면의 큰 글자 88자를 대조했습니다. 인쇄면의 자체 爲·敎는 유니코드 정자 為·教로 적고, 3행 마지막 글자 較와 8행 둘째 글자 唯는 하상공 주석 출전에서 각각 形과 惟로 적습니다. [제2장 영인본 · PDF 25–26쪽](https://upload.wikimedia.org/wikipedia/commons/4/48/NLC416-08jh012856-92954_%E8%AB%B8%E5%AD%90%E9%9B%86%E6%88%90.pdf#page=25)

제3~10장은 같은 세계서국 『제자집성』의 왕필주본 완본 PDF 4–8쪽을 대조했습니다. 제6장의 緜은 綿으로 적고, 제6·10장의 元과 제9장의 功遂는 인쇄면의 표기를 따릅니다. 주석 전자 출전과 다른 표기는 글자 또는 행 풀이에서 설명합니다. [제3~10장 영인본 · PDF 4–8쪽](https://upload.wikimedia.org/wikipedia/commons/6/6d/NLC416-03jh002740-77395_%E8%AB%B8%E5%AD%90%E9%9B%86%E6%88%90_%E7%AC%AC2%E5%8D%B7.pdf#page=4)

문장부호와 장별 행 구분은 강독을 위해 편집했습니다. 화면의 행 번호와 글자 위치는 이 리더에서 구절과 복습 대상을 찾기 위한 표기입니다. 한자 원문과 한국어 훈음·문맥 풀이는 [제1장 데이터](data/chapter-one.json)와 [제2장 데이터](data/chapter-two.json)에서 확인할 수 있습니다.

새 장의 채록과 기존 장의 교정에는 [장별 원문 편집과 검수 기준](docs/conventions/chapter-editing.md)을 적용합니다.

행 풀이에 인용한 고전 주석의 출전은 다음과 같습니다.

- 왕필, [『노자도덕경주』 제1장](https://www.chineseclassic.com/LauTzu/LaoTzu_wongbee/ch01.htm) · [제2장](https://www.chineseclassic.com/LauTzu/LaoTzu_wongbee/ch02.htm)
- 하상공, [『노자하상공장구』 〈체도〉](https://www.chineseclassic.com/LauTzu/LaoTzu_hersongkong/ch01.htm) · [〈양신〉](https://www.chineseclassic.com/LauTzu/LaoTzu_hersongkong/ch02.htm)

인용 옆의 한글 독음, 우리말 풀이와 해설은 독자를 위한 학습 자료입니다. [주석 출전 목록](data/commentaries.ts)

## 한자 자형

분해 애니메이션은 芫荽(Iansui)의 실제 글자 윤곽을 두 부품으로 나누어 표시합니다. 서로 맞닿은 부품은 획이 만나는 지점에서 분리했습니다. 본문의 글자와 부수 교체로 나타나는 글자 모두 같은 글꼴을 사용합니다. [제1장 분해 데이터](public/glyphs/chapter-one.json) · [제2장 분해 데이터](public/glyphs/chapter-two.json) · [Iansui 라이선스](public/glyphs/Iansui-OFL.txt)

부품 구성은 Make Me a Hanzi의 `dictionary.txt`를 참고하고 일부 분류를 조정했습니다. 해당 사전 데이터에는 LGPL 3.0 이상이 적용됩니다. [원본 프로젝트](https://github.com/skishore/makemeahanzi) · [변경 고지](public/glyphs/NOTICE.txt) · [원본 배포 고지](public/glyphs/COPYING.txt) · [LGPL 전문](public/glyphs/LGPL.txt)

필기 시범과 밑글자에는 Iansui 윤곽을 사용합니다. `道`의 획 경로는 손으로 맞췄으며, 다른 글자는 Hanzi Writer Data의 획순과 펜 경로를 Iansui 윤곽에 맞췄습니다. `梲`과 `籥`은 원본에 완성 글자의 자료가 없어 해당 부품의 획 데이터를 조합했습니다. 원본 획 데이터의 이용 조건은 Arphic Public License를 따릅니다. [가공 고지](public/glyphs/NOTICE.txt) · [필기 데이터](public/glyphs/writing-chapters.json) · [Arphic Public License 전문](public/glyphs/ARPHICPL.txt)

글자 풀이 하단의 ‘자형 자료’ 링크는 해당 글자를 더 찾아볼 수 있는 홍콩중문대학교의 자전으로 연결됩니다. [漢語多功能字庫](https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/)

## 한자 글꼴

표지와 본문, 풀이에 표시하는 한자에는 대만 글꼴 芫荽(Iansui)를 사용합니다. Fontsource 패키지를 통해 배포하며 SIL Open Font License 1.1이 적용됩니다. [芫荽 원본 프로젝트](https://github.com/ButTaiwan/iansui) · [라이선스 전문](https://github.com/ButTaiwan/iansui/blob/main/OFL.txt)

## 한글 글꼴

표지와 우리말 풀이에는 네이버 **마루 부리** Regular와 SemiBold를 사용합니다. 두 WOFF2 파일은 앱에 포함되어 있습니다. 글꼴의 지식재산권은 네이버와 네이버 문화재단에 있으며, 네이버는 마루 부리에 나눔 글꼴과 동일한 저작권 규정을 적용합니다. [포함된 글꼴](public/fonts/) · [네이버 공식 배포 및 저작권 안내](https://hangeul.naver.com/font) · [글꼴 라이선스 전문](https://help.naver.com/support/contents/contents.help?serviceNo=1074&categoryNo=3497)

## 인터페이스 아이콘

닫기 버튼과 복습 일정의 폴더 표시 등에는 Lucide 아이콘을 사용합니다. [Lucide 라이선스 및 원저작자 고지](https://lucide.dev/license)

## 종이 배경

표지는 Paper Texture의 PT–06, 본문은 PT–05를 사용합니다. 원본의 일부를 잘라 서비스의 종이색과 명암에 맞춰 합성한 WebP 배경을 수록했습니다. 이 배경에는 Paper Texture의 디자인 이용 조건이 적용됩니다. [Coarse-Grain Watercolor Paper](https://paper-texture.com/textures/watercolor-coarse-grain/) · [Fine-Grain Watercolor Paper](https://paper-texture.com/textures/watercolor-fine-grain/) · [이용 조건](https://paper-texture.com/license/)

## 행 번호 글꼴

행 번호에는 DM Sans Medium의 라틴 문자 세트를 사용합니다. [DM Sans 배포 정보와 SIL Open Font License 1.1](https://github.com/google/fonts/tree/main/ofl/dmsans)

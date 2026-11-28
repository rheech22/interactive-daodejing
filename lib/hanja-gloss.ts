import corpus from "../data/chapter-one.json";

const readings: Record<string, string> = {
  ...Object.fromEntries(Object.entries(corpus.glosses).map(([char, detail]) => [char, detail[0]])),
  丁: "고무래 정", 口: "입 구", 辶: "쉬엄쉬엄 갈 착", 首: "머리 수", 尚: "오히려 상", 巾: "수건 건",
  夕: "저녁 석", 灬: "불 화의 네 점 모양", 大: "큰 대", 土: "흙 토", 也: "어조사 야",
  女: "여자 녀", 台: "별 태", 月: "달 월", 艹: "풀 초의 윗부분 모양", 牜: "소 우의 왼쪽 모양",
  牛: "소 우", 古: "옛 고", 攵: "칠 복", 谷: "골 곡", 欠: "하품 흠", 見: "볼 견",
  少: "적을 소", 彳: "조금 걸을 척", 止: "그칠 지", 匕: "비수 비", 日: "날 일",
  冂: "멀 경", 田: "밭 전", 言: "말씀 언", 亠: "돼지해머리", 幺: "작을 요",
  丶: "점 주", 人: "사람 인", 一: "한 일", 八: "여덟 팔", 屮: "싹날 철", 凵: "입 벌릴 감",
  敫: "빛날 교", 𠂇: "왼손 모양", 勿: "말 물", 共: "함께 공", 耂: "늙을 로의 윗부분 모양",
  禺: "원숭이 우", 血: "피 혈", 乑: "여러 사람이 모인 모양", 雚: "황새 관", 胃: "밥통 위", 肉: "고기 육",
};

export function glossHanja(text: string, selected?: string) {
  return Array.from(text, char =>
    char !== selected && readings[char] ? `${char}(${readings[char]})` : char
  ).join("");
}

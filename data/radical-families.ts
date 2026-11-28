export interface RadicalVariant {
  char: string;
  radical: string;
  radicalName: string;
  reading: string;
  meaning: string;
}

export interface PhoneticFamily {
  phonetic: string;
  phoneticName: string;
  variants: RadicalVariant[];
}

export const radicalFamilies: Record<string, PhoneticFamily> = {
  妙: {
    phonetic: "少",
    phoneticName: "적을 소",
    variants: [
      { char: "妙", radical: "女", radicalName: "여자 녀", reading: "묘할 묘", meaning: "쉽게 헤아리기 어려울 만큼 오묘하다는 뜻이에요. 원문의 其妙에서는 그 오묘함을 가리켜요." },
      { char: "抄", radical: "扌", radicalName: "손 수", reading: "베낄 초", meaning: "손으로 글을 옮겨 적는다는 뜻이에요." },
      { char: "炒", radical: "火", radicalName: "불 화", reading: "볶을 초", meaning: "불에 음식을 볶는다는 뜻이에요." },
    ],
  },
  始: {
    phonetic: "台",
    phoneticName: "별 태",
    variants: [
      { char: "始", radical: "女", radicalName: "여자 녀", reading: "비로소 시", meaning: "처음이나 시작을 뜻해요. 天地之始에서는 천지의 시작을 가리켜요." },
      { char: "治", radical: "氵", radicalName: "물 수", reading: "다스릴 치", meaning: "물을 다스리거나 나라를 다스린다는 뜻으로 쓰여요." },
      { char: "胎", radical: "月", radicalName: "고기 육", reading: "아이 밸 태", meaning: "몸속에서 자라는 태아를 가리켜요. 왼쪽 부품은 달 월과 모양이 같지만 여기서는 肉을 나타내요." },
    ],
  },
};

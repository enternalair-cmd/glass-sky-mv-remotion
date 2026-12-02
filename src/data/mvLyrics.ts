export interface LyricWord {
  w: string;
  s: number;
  e: number;
  highlight?: boolean;
}

export interface LyricLine {
  id: string;
  start: number;
  end: number;
  jp: string;
  cn: string;
  enSub: string;
  words: LyricWord[];
}

/**
 * Verified canonical lyrics of 《玻璃の空》 synced directly to the real faster-whisper
 * word timestamps from public/assets/song.mp3 (00:00 – 00:48 Opening + First Chorus).
 */
export const MV_LYRICS_PART1: LyricLine[] = [
  {
    id: 'L01',
    start: 14.35,
    end: 21.92,
    jp: 'きれいな空 青空 雲の彼方に',
    cn: '澄澈的天空 蔚蓝的天空 在云海的彼方',
    enSub: 'CLEAR GLASS SKY · BEYOND THE CLOUDS',
    words: [
      { w: 'きれいな', s: 14.4, e: 15.74 },
      { w: '空', s: 15.74, e: 16.6, highlight: true },
      { w: ' ', s: 16.6, e: 17.4 },
      { w: '青空', s: 17.44, e: 18.6, highlight: true },
      { w: ' ', s: 18.6, e: 19.1 },
      { w: '雲の', s: 19.1, e: 20.5 },
      { w: '彼方に', s: 20.5, e: 21.92, highlight: true },
    ],
  },
  {
    id: 'L02',
    start: 21.92,
    end: 30.1,
    jp: 'ほら見て、そら あの場所 呼んでるような',
    cn: '你看啊 那片天空与远方 仿佛在轻声呼唤',
    enSub: 'LOOK UP · THAT DISTANT PLACE IS CALLING',
    words: [
      { w: 'ほら見て、', s: 21.92, e: 23.15 },
      { w: 'そら', s: 23.2, e: 24.4, highlight: true },
      { w: ' ', s: 24.4, e: 25.0 },
      { w: 'あの場所', s: 25.0, e: 26.5, highlight: true },
      { w: ' ', s: 26.5, e: 26.75 },
      { w: '呼んでるような', s: 26.76, e: 30.1 },
    ],
  },
  {
    id: 'L03',
    start: 30.1,
    end: 36.82,
    jp: 'ゆうらりゆれて 水面ひろがるように',
    cn: '悠然摇曳 如澄澈水面上的涟漪般蔓延',
    enSub: 'SWAYING SOFTLY · LIKE RIPPLES ACROSS THE WATER',
    words: [
      { w: 'ゆうらり', s: 30.1, e: 31.8 },
      { w: 'ゆれて', s: 31.9, e: 32.9 },
      { w: ' ', s: 32.9, e: 33.35 },
      { w: '水面', s: 33.36, e: 34.58, highlight: true },
      { w: 'ひろがるように', s: 34.58, e: 36.82 },
    ],
  },
  {
    id: 'L04',
    start: 36.82,
    end: 44.1,
    jp: '思い出も、ほら 君に届くよ',
    cn: '连同这份回忆 看啊 也会传达给你',
    enSub: 'EVEN THESE MEMORIES WILL REACH YOU',
    words: [
      { w: '思い出も、', s: 36.82, e: 39.38, highlight: true },
      { w: 'ほら', s: 39.38, e: 40.6 },
      { w: ' ', s: 40.6, e: 41.0 },
      { w: '君に', s: 41.0, e: 42.14, highlight: true },
      { w: '届くよ', s: 42.14, e: 43.92, highlight: true },
    ],
  },
];

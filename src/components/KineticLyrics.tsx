import React from 'react';
import { LyricLine } from '../data/mvLyrics';
import { clamp01 } from '../lib/audio';
import { easeOutExpo, easeOutQuint, seg } from '../lib/motion';

interface KineticLyricsProps {
  line: LyricLine;
  t: number;
  theme: 'light' | 'dark' | 'sunset';
  layout:
    | 'bottom-left'
    | 'card-left'
    | 'card-left-bottom'
    | 'right-vertical'
    | 'hero-left'
    | 'cinema-center';
}

/**
 * Masked ease-out-quint editorial typography:
 * Fast crisp launch -> silky long deceleration settle (zero linear PPT drift!).
 */
export const KineticLyrics: React.FC<KineticLyricsProps> = ({
  line,
  t,
  theme,
  layout,
}) => {
  const isSunset = theme === 'sunset';
  const isDark = theme === 'dark' || isSunset;
  const fadeIn = easeOutExpo(seg(t, line.start - 0.12, line.start + 0.42));
  const fadeOut = 1 - easeOutQuint(seg(t, line.end - 0.35, line.end + 0.14));
  const alpha = clamp01(fadeIn * fadeOut);
  if (alpha <= 0.005) return null;

  const baseColor = isSunset
    ? 'rgba(255, 248, 238, 0.98)'
    : isDark
      ? 'rgba(248, 252, 255, 0.98)'
      : 'rgba(15, 28, 50, 0.96)';
  const dimColor = isSunset
    ? 'rgba(255, 214, 178, 0.54)'
    : isDark
      ? 'rgba(205, 232, 255, 0.56)'
      : 'rgba(22, 36, 62, 0.44)';
  const highlightColor = isSunset ? '#fde68a' : isDark ? '#7dd3fc' : '#1462bd';
  const subColor = isSunset
    ? 'rgba(255, 234, 210, 0.92)'
    : isDark
      ? 'rgba(219, 238, 255, 0.9)'
      : 'rgba(24, 42, 72, 0.8)';
  const microColor = isSunset
    ? 'rgba(253, 186, 116, 0.9)'
    : isDark
      ? 'rgba(125, 211, 252, 0.82)'
      : 'rgba(20, 98, 189, 0.82)';
  const borderAccent = isSunset ? '#f59e0b' : isDark ? '#38bdf8' : '#04479B';

  const renderHorizontalWords = (fontSize: number) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        gap: 2,
        fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
        fontSize,
        fontWeight: 700,
        letterSpacing: '0.1em',
        lineHeight: 1.35,
      }}
    >
      {line.words.map((word, idx) => {
        if (word.w === ' ') {
          return (
            <span
              key={idx}
              style={{ display: 'inline-block', width: fontSize * 0.44 }}
            />
          );
        }
        // Fast snappy easeOutQuint settle per word!
        const active = easeOutQuint(seg(t, word.s - 0.1, word.s + 0.34));
        const yOffset = (1 - active) * 16;
        const color =
          active > 0.25
            ? word.highlight
              ? highlightColor
              : baseColor
            : dimColor;

        return (
          <span
            key={idx}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              paddingBottom: 4,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                color,
                transform: `translateY(${yOffset.toFixed(1)}px)`,
                opacity: 0.54 + 0.46 * active,
                textShadow:
                  isDark && active > 0.25
                    ? word.highlight
                      ? '0 0 28px rgba(56, 189, 248, 0.85), 0 4px 18px rgba(0,0,0,0.75)'
                      : '0 4px 20px rgba(0, 0, 0, 0.8)'
                    : isDark
                      ? '0 2px 10px rgba(0,0,0,0.6)'
                      : 'none',
              }}
            >
              {word.w}
            </span>
          </span>
        );
      })}
    </div>
  );

  if (layout === 'right-vertical') {
    const groups: typeof line.words[] = [[]];
    for (const w of line.words) {
      if (w.w === ' ') groups.push([]);
      else groups[groups.length - 1].push(w);
    }
    const cardReveal = easeOutExpo(seg(t, line.start - 0.12, line.start + 0.55));

    return (
      <div
        style={{
          position: 'absolute',
          right: 112,
          top: 132,
          display: 'flex',
          flexDirection: 'row-reverse',
          alignItems: 'flex-start',
          gap: 34,
          opacity: alpha,
          padding: '28px 30px',
          backgroundColor: 'rgba(248, 252, 255, 0.78)',
          border: '1px solid rgba(20, 98, 189, 0.25)',
          boxShadow: '0 22px 54px rgba(10, 38, 86, 0.14)',
          transform: `translateY(${((1 - cardReveal) * 26).toFixed(1)}px)`,
        }}
      >
        {groups.map((grp, gIdx) => (
          <div
            key={gIdx}
            style={{
              writingMode: 'vertical-rl',
              fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
              fontSize: 52,
              fontWeight: 700,
              letterSpacing: '0.2em',
              lineHeight: 1.25,
              paddingTop: gIdx * 34,
            }}
          >
            {grp.map((word, wIdx) => {
              const active = easeOutQuint(seg(t, word.s - 0.1, word.s + 0.34));
              const color =
                active > 0.25
                  ? word.highlight
                    ? highlightColor
                    : baseColor
                  : dimColor;
              return (
                <span
                  key={wIdx}
                  style={{
                    color,
                    opacity: 0.5 + 0.5 * active,
                  }}
                >
                  {word.w}
                </span>
              );
            })}
          </div>
        ))}
        <div
          style={{
            writingMode: 'vertical-rl',
            fontFamily: '"Noto Sans SC", sans-serif',
            fontSize: 21,
            fontWeight: 500,
            letterSpacing: '0.24em',
            color: subColor,
            paddingTop: 26,
            paddingRight: 18,
            borderRight: '1px solid rgba(20, 98, 189, 0.28)',
            opacity: easeOutQuint(seg(t, line.start + 0.1, line.start + 0.75)),
          }}
        >
          {line.cn}
        </div>
      </div>
    );
  }

  if (layout === 'card-left') {
    return (
      <div style={{ opacity: alpha }}>
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 13,
            letterSpacing: '0.22em',
            color: microColor,
            marginBottom: 14,
          }}
        >
          {line.id} // {line.enSub}
        </div>
        {renderHorizontalWords(46)}
        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: `1px solid ${isDark ? 'rgba(125,211,252,0.22)' : 'rgba(20,98,189,0.2)'}`,
            fontFamily: '"Noto Sans SC", sans-serif',
            fontSize: 23,
            fontWeight: 500,
            letterSpacing: '0.14em',
            color: subColor,
          }}
        >
          {line.cn}
        </div>
      </div>
    );
  }

  if (layout === 'hero-left') {
    const slideIn = easeOutExpo(seg(t, line.start - 0.1, line.start + 0.6));
    return (
      <div
        style={{
          position: 'absolute',
          left: 104,
          top: 325,
          maxWidth: 800,
          opacity: alpha,
          padding: '28px 36px',
          background:
            'linear-gradient(90deg, rgba(4, 13, 30, 0.72) 0%, rgba(4, 13, 30, 0.36) 78%, rgba(4, 13, 30, 0) 100%)',
          borderLeft: '3px solid #38bdf8',
          transform: `translateX(${((1 - slideIn) * -28).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 14,
            letterSpacing: '0.24em',
            color: microColor,
            marginBottom: 16,
          }}
        >
          {line.id} · {line.enSub}
        </div>
        {renderHorizontalWords(62)}
        <div
          style={{
            marginTop: 22,
            fontFamily: '"Noto Sans SC", sans-serif',
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: '0.16em',
            color: subColor,
            textShadow: '0 2px 14px rgba(0,0,0,0.8)',
          }}
        >
          {line.cn}
        </div>
      </div>
    );
  }

  if (layout === 'card-left-bottom') {
    const slideIn = easeOutExpo(seg(t, line.start - 0.1, line.start + 0.55));
    return (
      <div
        style={{
          position: 'absolute',
          left: 108,
          bottom: 120,
          width: 650,
          opacity: alpha,
          padding: '28px 34px',
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          border: '1px solid rgba(4, 71, 155, 0.24)',
          borderLeft: `4px solid ${borderAccent}`,
          boxShadow: '0 22px 54px rgba(4, 44, 108, 0.12)',
          transform: `translateY(${((1 - slideIn) * 24).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 12.5,
            letterSpacing: '0.2em',
            color: microColor,
            marginBottom: 12,
          }}
        >
          {line.id} // {line.enSub}
        </div>
        {renderHorizontalWords(44)}
        <div
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: '1px solid rgba(4,71,155,0.16)',
            fontFamily: '"Noto Sans SC", sans-serif',
            fontSize: 22,
            fontWeight: 500,
            letterSpacing: '0.14em',
            color: subColor,
          }}
        >
          {line.cn}
        </div>
      </div>
    );
  }

  if (layout === 'cinema-center') {
    const slideIn = easeOutExpo(seg(t, line.start - 0.12, line.start + 0.6));
    return (
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 158,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: alpha,
          transform: `translateY(${((1 - slideIn) * 18).toFixed(1)}px)`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            padding: '22px 46px',
            backgroundColor: isDark ? 'rgba(6, 14, 28, 0.64)' : 'rgba(255, 255, 255, 0.86)',
            borderTop: `1px solid ${isDark ? 'rgba(186,230,253,0.28)' : 'rgba(4,71,155,0.24)'}`,
            borderBottom: `1px solid ${isDark ? 'rgba(186,230,253,0.28)' : 'rgba(4,71,155,0.24)'}`,
            maxWidth: 1380,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center' }}>{renderHorizontalWords(48)}</div>
          <div
            style={{
              marginTop: 12,
              fontFamily: '"Noto Sans SC", sans-serif',
              fontSize: 22,
              fontWeight: 500,
              letterSpacing: '0.18em',
              color: subColor,
            }}
          >
            {line.cn}
          </div>
        </div>
      </div>
    );
  }

  // 'bottom-left': Frosted dark glass editorial strip with crisp easeOutExpo entrance
  const stripSlide = easeOutExpo(seg(t, line.start - 0.1, line.start + 0.55));
  return (
    <div
      style={{
        position: 'absolute',
        left: 88,
        bottom: 94,
        maxWidth: 1180,
        opacity: alpha,
        padding: '20px 32px',
        background: isSunset
          ? 'linear-gradient(90deg, rgba(28, 12, 18, 0.84) 0%, rgba(44, 18, 22, 0.58) 76%, rgba(44, 18, 22, 0) 100%)'
          : 'linear-gradient(90deg, rgba(4, 13, 30, 0.82) 0%, rgba(6, 20, 46, 0.58) 76%, rgba(6, 20, 46, 0) 100%)',
        borderLeft: `3px solid ${borderAccent}`,
        transform: `translateX(${((1 - stripSlide) * -26).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 13,
          letterSpacing: '0.24em',
          color: microColor,
          marginBottom: 8,
        }}
      >
        {line.id} · {line.enSub}
      </div>
      {renderHorizontalWords(56)}
      <div
        style={{
          marginTop: 10,
          fontFamily: '"Noto Sans SC", sans-serif',
          fontSize: 24,
          fontWeight: 500,
          letterSpacing: '0.16em',
          color: subColor,
          textShadow: '0 2px 12px rgba(0,0,0,0.85)',
        }}
      >
        {line.cn}
      </div>
    </div>
  );
};

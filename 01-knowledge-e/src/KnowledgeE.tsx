import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
} from 'remotion';
import { loadFont } from '@remotion/google-fonts/NotoSansKR';

const { fontFamily } = loadFont('normal', {
  weights: ['300', '400', '700', '900'],
});

// ─── 디자인 토큰 ───────────────────────────────────────────
const BG = '#0D0D0D';
const WHITE = '#F2F2F2';
const RED = '#D62828';
const GRAY = '#777777';

// ─── 씬 타임라인 (30fps) ───────────────────────────────────
//  S1:  0– 75f ( 0–2.5s)  타이틀
//  S2: 75–165f ( 2.5–5.5s) 천재는 없다
//  S3:165–255f ( 5.5–8.5s) 1만 시간이 있을 뿐
//  S4:255–525f ( 8.5–17.5s) 카운터 + 시계
//  S5:525–675f (17.5–22.5s) 예시 (모차르트·비틀즈·빌게이츠)
//  S6:675–900f (22.5–30s)   엔딩

const S1 = { from: 0,   dur: 75  };
const S2 = { from: 75,  dur: 90  };
const S3 = { from: 165, dur: 90  };
const S4 = { from: 255, dur: 270 };
const S5 = { from: 525, dur: 150 };
const S6 = { from: 675, dur: 225 };

// ─── 공통 헬퍼 ────────────────────────────────────────────

/** 씬 전체를 페이드 인/아웃 */
const useSceneOpacity = (dur: number, fade = 15) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, fade, dur - fade, dur], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

/** 타이핑 효과 */
const TypeText: React.FC<{
  text: string;
  framesPerChar?: number;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ text, framesPerChar = 2, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const visible = Math.max(0, Math.floor((frame - delay) / framesPerChar));
  return <span style={style}>{text.slice(0, visible)}</span>;
};

/** 특정 프레임부터 페이드 인 */
const FadeIn: React.FC<{
  children: React.ReactNode;
  startFrame?: number;
  durationFrames?: number;
}> = ({ children, startFrame = 0, durationFrames = 20 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  return <div style={{ opacity }}>{children}</div>;
};

/** 아날로그 시계 SVG */
const ClockSVG: React.FC<{ progress: number; size?: number }> = ({
  progress,
  size = 220,
}) => {
  const sAngle = (progress * 360 * 60 - 90) * (Math.PI / 180);
  const mAngle = (progress * 360 * 12 - 90) * (Math.PI / 180);

  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = ((i * 30 - 90) * Math.PI) / 180;
    return {
      x1: 50 + 40 * Math.cos(a),
      y1: 50 + 40 * Math.sin(a),
      x2: 50 + 44 * Math.cos(a),
      y2: 50 + 44 * Math.sin(a),
    };
  });

  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <circle cx={50} cy={50} r={47} fill="none" stroke={WHITE} strokeWidth={1.2} opacity={0.25} />
      {ticks.map((t, i) => (
        <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
          stroke={WHITE} strokeWidth={1} opacity={0.4} />
      ))}
      {/* 분침 */}
      <line x1={50} y1={50}
        x2={50 + 28 * Math.cos(mAngle)} y2={50 + 28 * Math.sin(mAngle)}
        stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" />
      {/* 초침 */}
      <line x1={50} y1={50}
        x2={50 + 38 * Math.cos(sAngle)} y2={50 + 38 * Math.sin(sAngle)}
        stroke={RED} strokeWidth={1.5} strokeLinecap="round" />
      <circle cx={50} cy={50} r={2.5} fill={RED} />
    </svg>
  );
};

// ─── 씬 1: 타이틀 ─────────────────────────────────────────
const SceneTitle: React.FC = () => {
  const opacity = useSceneOpacity(S1.dur);
  return (
    <AbsoluteFill style={{ ...center, backgroundColor: BG, opacity }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily, fontSize: 28, color: RED, letterSpacing: 10, fontWeight: 400, marginBottom: 32 }}>
          지식채널 e
        </div>
        <TypeText
          text="1만 시간의"
          framesPerChar={3}
          style={{ fontFamily, fontSize: 92, color: WHITE, fontWeight: 900, display: 'block', lineHeight: 1.15 }}
        />
        <TypeText
          text="법칙"
          framesPerChar={4}
          delay={28}
          style={{ fontFamily, fontSize: 92, color: RED, fontWeight: 900, display: 'block', lineHeight: 1.15 }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ─── 씬 2: 천재는 없다 ────────────────────────────────────
const SceneGenius: React.FC = () => {
  const opacity = useSceneOpacity(S2.dur);
  return (
    <AbsoluteFill style={{ ...center, backgroundColor: BG, opacity }}>
      <div style={{ textAlign: 'center', padding: '0 60px' }}>
        <TypeText
          text="천재는"
          framesPerChar={3}
          style={{ fontFamily, fontSize: 112, color: WHITE, fontWeight: 900, display: 'block', lineHeight: 1.2 }}
        />
        <TypeText
          text="없다."
          framesPerChar={4}
          delay={22}
          style={{ fontFamily, fontSize: 112, color: RED, fontWeight: 900, display: 'block', lineHeight: 1.2 }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ─── 씬 3: 1만 시간이 있을 뿐 ────────────────────────────
const SceneHours: React.FC = () => {
  const opacity = useSceneOpacity(S3.dur);
  return (
    <AbsoluteFill style={{ ...center, backgroundColor: BG, opacity }}>
      <div style={{ textAlign: 'center', padding: '0 60px' }}>
        <TypeText
          text="1만 시간이"
          framesPerChar={2}
          style={{ fontFamily, fontSize: 96, color: WHITE, fontWeight: 900, display: 'block', lineHeight: 1.2 }}
        />
        <TypeText
          text="있을 뿐."
          framesPerChar={3}
          delay={20}
          style={{ fontFamily, fontSize: 96, color: WHITE, fontWeight: 300, display: 'block', lineHeight: 1.2 }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ─── 씬 4: 카운터 + 시계 ─────────────────────────────────
const SceneCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = useSceneOpacity(S4.dur, 20);

  const progress = interpolate(frame, [20, S4.dur - 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const count = Math.floor(progress * 10000);
  const barPct = progress * 100;

  return (
    <AbsoluteFill style={{ ...center, backgroundColor: BG, opacity }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
        <ClockSVG progress={progress} size={210} />

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily, fontSize: 22, color: GRAY, letterSpacing: 4, fontWeight: 300, marginBottom: 8 }}>
            당신이 쏟아부은 시간
          </div>
          <div style={{ fontFamily, fontSize: 118, color: WHITE, fontWeight: 900, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
            {count.toLocaleString()}
          </div>
          <div style={{ fontFamily, fontSize: 38, color: GRAY, fontWeight: 300 }}>
            시간
          </div>
        </div>

        {/* 진행 바 */}
        <div style={{ width: 640 }}>
          <div style={{ width: '100%', height: 5, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 3 }}>
            <div style={{ width: `${barPct}%`, height: '100%', backgroundColor: RED, borderRadius: 3 }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontFamily, fontSize: 20, color: GRAY }}>
            <span>0</span>
            <span style={{ color: WHITE, fontWeight: 700 }}>10,000</span>
          </div>
        </div>

        <FadeIn startFrame={160} durationFrames={25}>
          <div style={{ fontFamily, fontSize: 28, color: GRAY, fontWeight: 300, textAlign: 'center', lineHeight: 1.7 }}>
            하루 3시간 × 10년
          </div>
        </FadeIn>
      </div>
    </AbsoluteFill>
  );
};

// ─── 씬 5: 예시 ──────────────────────────────────────────
const EXAMPLES = [
  { name: '모차르트',   desc: '5세 작곡 시작 → 21세 첫 걸작',       delay: 0  },
  { name: '비틀즈',     desc: '하루 8시간 공연 → 세계 정상',         delay: 45 },
  { name: '빌 게이츠',  desc: '13세 코딩 시작 → 마이크로소프트 창업', delay: 90 },
];

const SceneExamples: React.FC = () => {
  const opacity = useSceneOpacity(S5.dur);
  return (
    <AbsoluteFill style={{ backgroundColor: BG, justifyContent: 'center', opacity, padding: '0 80px' }}>
      <div style={{ fontFamily, fontSize: 22, color: RED, letterSpacing: 5, marginBottom: 52, fontWeight: 400 }}>
        그들의 공통점
      </div>
      {EXAMPLES.map((ex) => (
        <FadeIn key={ex.name} startFrame={ex.delay} durationFrames={18}>
          <div style={{ marginBottom: 44 }}>
            <div style={{ fontFamily, fontSize: 52, color: WHITE, fontWeight: 700, lineHeight: 1.2 }}>
              {ex.name}
            </div>
            <div style={{ fontFamily, fontSize: 28, color: GRAY, fontWeight: 300, marginTop: 6 }}>
              {ex.desc}
            </div>
            <div style={{ width: 36, height: 2, backgroundColor: RED, marginTop: 14 }} />
          </div>
        </FadeIn>
      ))}
    </AbsoluteFill>
  );
};

// ─── 씬 6: 엔딩 ──────────────────────────────────────────
const SceneEnding: React.FC = () => {
  const opacity = useSceneOpacity(S6.dur, 20);
  return (
    <AbsoluteFill style={{ ...center, backgroundColor: BG, opacity }}>
      <div style={{ textAlign: 'center', padding: '0 80px' }}>
        <TypeText
          text="당신의 1만 시간은"
          framesPerChar={3}
          style={{ fontFamily, fontSize: 62, color: GRAY, fontWeight: 300, display: 'block', lineHeight: 1.5, marginBottom: 16 }}
        />
        <TypeText
          text="지금,"
          framesPerChar={4}
          delay={55}
          style={{ fontFamily, fontSize: 104, color: WHITE, fontWeight: 900, display: 'block', lineHeight: 1.2 }}
        />
        <TypeText
          text="시작됩니다."
          framesPerChar={4}
          delay={85}
          style={{ fontFamily, fontSize: 104, color: RED, fontWeight: 900, display: 'block', lineHeight: 1.2 }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ─── 공통 스타일 ──────────────────────────────────────────
const center: React.CSSProperties = {
  alignItems: 'center',
  justifyContent: 'center',
};

// ─── 메인 컴포지션 ────────────────────────────────────────
export const KnowledgeE: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {/*
        BGM 추가 방법:
        1. https://pixabay.com/music/ 에서 "piano ambient" 검색 후 무료 트랙 다운로드
        2. 파일명을 bgm.mp3 로 저장 후 public/ 폴더에 넣기
        3. 아래 Audio 주석 해제
      */}
      {/* <Audio src={staticFile('bgm.mp3')} volume={0.35} /> */}

      <Sequence from={S1.from} durationInFrames={S1.dur}>
        <SceneTitle />
      </Sequence>

      <Sequence from={S2.from} durationInFrames={S2.dur}>
        <SceneGenius />
      </Sequence>

      <Sequence from={S3.from} durationInFrames={S3.dur}>
        <SceneHours />
      </Sequence>

      <Sequence from={S4.from} durationInFrames={S4.dur}>
        <SceneCounter />
      </Sequence>

      <Sequence from={S5.from} durationInFrames={S5.dur}>
        <SceneExamples />
      </Sequence>

      <Sequence from={S6.from} durationInFrames={S6.dur}>
        <SceneEnding />
      </Sequence>
    </AbsoluteFill>
  );
};

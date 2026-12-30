"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { QUESTIONS, TYPES, scoreAnswers, type SportType } from "@/lib/sport-type/data";
import { buzz, prefersReducedMotion, withTransition } from "./effects";
import { SportTypeResult } from "./result";

type Stage = "intro" | "quiz" | "opening" | "result";

// 문항이 넘어갈 때마다 배경이 바뀐다 — 캐릭터 그림 배경에서 가져온 색.
const QUIZ_COLORS = ["#ffd21f", "#22d3d3", "#ff6b4a", "#3fdcae", "#f6a5ff", "#4ade1f", "#ff9f1a", "#7fd0ff"];

export function SportTypeApp() {
  const [stage, setStage] = useState<Stage>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  // 문항마다 보기 순서를 뒤집을지 — 시작할 때 한 번 정한다.
  const [flips, setFlips] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<SportType | null>(null);
  const [burst, setBurst] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  function start() {
    buzz(15);
    withTransition(() => {
      setFlips(QUESTIONS.map(() => Math.random() < 0.5));
      setAnswers([]);
      setIndex(0);
      setPicked(null);
      setResult(null);
      setBurst(false);
      setStage("quiz");
    });
    window.scrollTo({ top: 0 });
  }

  function choose(option: number) {
    if (picked !== null) return;
    buzz(12);
    setPicked(option);
    const next = [...answers.slice(0, index), option];
    later(() => {
      if (index + 1 < QUESTIONS.length) {
        withTransition(() => {
          setAnswers(next);
          setIndex(index + 1);
          setPicked(null);
        });
        return;
      }
      const type = scoreAnswers(next);
      withTransition(() => {
        setAnswers(next);
        setResult(type);
        setStage("opening");
      });
      const wait = prefersReducedMotion() ? 300 : 1700;
      later(() => {
        buzz([20, 30, 20]);
        setBurst(true);
      }, wait);
      later(() => {
        withTransition(() => setStage("result"));
        window.scrollTo({ top: 0 });
      }, wait + 400);
    }, 220);
  }

  function back() {
    if (index === 0 || picked !== null) return;
    withTransition(() => setIndex(index - 1));
  }

  const question = QUESTIONS[index];
  const order = flips[index] ? [3, 2, 1, 0] : [0, 1, 2, 3];
  const progress = stage === "quiz" ? index / QUESTIONS.length : 0;

  const background =
    stage === "result" && result ? result.bg : stage === "quiz" ? QUIZ_COLORS[index % QUIZ_COLORS.length] : "#ffd21f";
  const on = stage === "result" && result ? result.ink : "#151515";
  const style = { "--st-bg": background, "--st-on": on } as CSSProperties;

  return (
    <div className="st-root" style={style}>
      <div className="st-wrap">
        <div className="st-top">
          <Link href="/running">TRI.BE RUN CLUB</Link>
          <span>운동 유형 테스트</span>
        </div>

        <div className="st-stage">
          {stage === "intro" && (
            <div className="st-intro">
              <span className="st-kicker st-display">16가지 운동 동물 뽑기</span>
              <h1 className="st-title st-display">
                <span>나는</span> <span style={{ animationDelay: "0.08s" }}>무슨</span>
                <br />
                <span style={{ animationDelay: "0.16s" }}>운동</span>{" "}
                <span style={{ animationDelay: "0.24s" }}>동물?</span>
              </h1>
              <div className="st-gacha" aria-hidden="true">
                <div className="st-gacha-box st-display">
                  <span className="st-gacha-q">?</span>
                </div>
              </div>
              <p className="st-sub">
                운동할 때의 나를 16문항으로 알아보는 테스트.
                <br />
                1분이면 내 캐릭터가 상자에서 나와요.
              </p>
              <button className="st-btn st-display" type="button" onClick={start}>
                상자 열러 가기
              </button>
              <div className="st-parade" aria-hidden="true">
                <div className="st-parade-track">
                  {[...TYPES, ...TYPES].map((type, i) => (
                    // eslint-disable-next-line @next/next/no-img-element -- 정적 그림
                    <img key={`${type.slug}-${i}`} src={`/sport-type/${type.slug}.webp`} alt="" loading="lazy" />
                  ))}
                </div>
              </div>
            </div>
          )}

          {stage === "quiz" && (
            <>
              <div className="st-progress st-display" aria-label={`${QUESTIONS.length}문항 중 ${index + 1}번째`}>
                <div className="st-track">
                  <div className="st-track-fill" style={{ width: `${progress * 100}%` }} />
                  <div className="st-track-dot" style={{ left: `${progress * 100}%` }} />
                </div>
                <span>
                  {index + 1}/{QUESTIONS.length}
                </span>
              </div>
              <h1 className="st-box st-q st-display">{question.text}</h1>
              <div className="st-opts" key={index}>
                {order.map((option) => (
                  <button
                    className="st-opt"
                    type="button"
                    key={option}
                    data-picked={picked === option}
                    onClick={() => choose(option)}
                  >
                    {question.options[option]}
                  </button>
                ))}
              </div>
              <button className="st-back" type="button" onClick={back} disabled={index === 0}>
                이전 문항
              </button>
            </>
          )}

          {stage === "opening" && (
            <div className="st-opening st-display" role="status">
              <div className={`st-gacha ${burst ? "st-gacha--burst" : "st-gacha--shake"}`} aria-hidden="true">
                <div className="st-gacha-box">
                  <span className="st-gacha-q">?</span>
                </div>
              </div>
              <p>상자 여는 중…</p>
            </div>
          )}

          {stage === "result" && result && <SportTypeResult type={result} mode="own" onRetry={start} />}
        </div>
      </div>
    </div>
  );
}

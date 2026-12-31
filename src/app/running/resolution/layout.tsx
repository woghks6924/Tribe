import "./resolution.css";

// /running/resolution 전용 스타일만 불러온다. 손글씨 글꼴은 CSS의 @font-face로, 쓰이는 것만 내려받는다.
export default function ResolutionLayout({ children }: { children: React.ReactNode }) {
  return children;
}

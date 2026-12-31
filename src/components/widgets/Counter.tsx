import { useState } from "react";

interface Props {
  initial?: number;
  step?: number;
}

/** 글 안에 넣는 동적 컴포넌트의 가장 작은 예시. */
export default function Counter({ initial = 0, step = 1 }: Props) {
  const [count, setCount] = useState(initial);

  return (
    <div className="widget">
      <p style={{ margin: "0 0 12px" }}>
        지금 값: <strong>{count}</strong>
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={() => setCount(count - step)}>
          −{step}
        </button>
        <button type="button" onClick={() => setCount(count + step)}>
          +{step}
        </button>
        <button type="button" onClick={() => setCount(initial)}>
          처음으로
        </button>
      </div>
    </div>
  );
}

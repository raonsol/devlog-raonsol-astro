import { useStore } from "@nanostores/react";
import { $celsius } from "@/stores/demo";

/** 공유 저장소에 값을 쓰는 쪽. TemperatureReadout과 짝으로 쓴다. */
export default function TemperatureSlider() {
  const celsius = useStore($celsius);

  return (
    <div className="widget">
      <label style={{ display: "block" }}>
        섭씨 <strong>{celsius}°C</strong>
        <input
          type="range"
          min={-20}
          max={40}
          value={celsius}
          onChange={(event) => $celsius.set(Number(event.target.value))}
          style={{ display: "block", width: "100%", marginTop: 12 }}
        />
      </label>
    </div>
  );
}

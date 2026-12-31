import { useStore } from "@nanostores/react";
import { $celsius } from "@/stores/demo";

/** 공유 저장소의 값을 읽는 쪽. 다른 섬에 있는 슬라이더를 움직이면 같이 바뀐다. */
export default function TemperatureReadout() {
  const celsius = useStore($celsius);
  const fahrenheit = Math.round((celsius * 9) / 5 + 32);

  return (
    <div className="widget">
      화씨로는 <strong>{fahrenheit}°F</strong>입니다.
    </div>
  );
}

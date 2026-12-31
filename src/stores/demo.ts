import { atom } from "nanostores";

// 글 안의 서로 다른 컴포넌트(섬)는 React Context를 나눠 쓰지 못한다.
// 값을 주고받아야 하면 이렇게 모듈 밖에 저장소를 두고 양쪽에서 구독한다.
export const $celsius = atom(25);

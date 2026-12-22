// 끝없이 도는 가로 줄의 위치 계산. 같은 카드 묶음을 여러 번 그리고, 두 번째 묶음 범위 안에 머물게 한다.

/** 묶음 하나의 폭이 setWidth일 때 left와 똑같이 보이는 [setWidth, 2 * setWidth) 안의 위치 */
export function loopPosition(left: number, setWidth: number): number {
  if (setWidth <= 0) return left
  return setWidth + ((((left - setWidth) % setWidth) + setWidth) % setWidth)
}

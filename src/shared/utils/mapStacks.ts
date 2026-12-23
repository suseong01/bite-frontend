// 같은 건물의 가게는 좌표가 같아서 끝까지 확대해도 핀이 포개진다. 같은 자리의 핀을 한 묶음으로 찾는다.

interface Point {
  id: number | string
  lat: number
  lng: number
}

// 소수 5자리는 약 1m다. 이보다 가까우면 가장 크게 확대해도 떨어져 보이지 않는다
const pointKey = ({ lat, lng }: Point) => `${lat.toFixed(5)},${lng.toFixed(5)}`

export const isSamePoint = (points: Point[]) => new Set(points.map(pointKey)).size === 1

/** 핀 id마다 같은 자리에 있는 핀의 id 목록(자신 포함). 혼자 있는 핀은 넣지 않는다 */
export function findStacks<T extends Point>(points: T[]): Map<T['id'], T['id'][]> {
  const groups = new Map<string, T['id'][]>()
  for (const point of points) {
    const key = pointKey(point)
    const group = groups.get(key)
    if (group) group.push(point.id)
    else groups.set(key, [point.id])
  }
  return new Map([...groups.values()].filter((ids) => ids.length > 1).flatMap((ids) => ids.map((id) => [id, ids])))
}

// 브라우저 위치 (FUNC-STORE-007 내 주변, FUNC-REVIEW-011 위치 인증). 요청에만 쓰고 저장하거나 주소에 넣지 않는다.
export interface Position {
  lat: number
  lng: number
}

/** 위치를 거부했거나 찾지 못했다 */
export class LocationError extends Error {}

const TIMEOUT_MS = 10_000

export function currentPosition(): Promise<Position> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new LocationError())
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      () => reject(new LocationError()),
      { timeout: TIMEOUT_MS },
    )
  })
}

/** 이미 허용한 경우에만 위치를 준다. 화면에 들어오자마자 권한 창을 띄우지 않으려고 쓴다. */
export async function grantedPosition(): Promise<Position | null> {
  try {
    const permission = await navigator.permissions.query({ name: 'geolocation' })
    return permission.state === 'granted' ? await currentPosition() : null
  } catch {
    return null
  }
}

// 카카오 지도 JavaScript SDK 중 실제로 쓰는 부분만 선언한다. 더 쓰게 되면 여기에 추가한다.
export interface KakaoLatLng {
  getLat: () => number
  getLng: () => number
}

export interface KakaoBounds {
  getSouthWest: () => KakaoLatLng
  getNorthEast: () => KakaoLatLng
}

export interface KakaoLatLngBounds {
  extend: (position: KakaoLatLng) => void
}

export interface KakaoMapInstance {
  getCenter: () => KakaoLatLng
  getBounds: () => KakaoBounds
  setCenter: (position: KakaoLatLng) => void
  getLevel: () => number
  setLevel: (level: number, options?: { anchor: KakaoLatLng }) => void
  setDraggable: (draggable: boolean) => void
  setZoomable: (zoomable: boolean) => void
  relayout: () => void
  /** 범위가 다 보이게 맞춘다. 뒤의 값은 위·오른쪽·아래·왼쪽에 비워 둘 픽셀 */
  setBounds: (bounds: KakaoLatLngBounds, top?: number, right?: number, bottom?: number, left?: number) => void
  panBy: (dx: number, dy: number) => void
}

export interface KakaoCustomOverlay {
  setMap: (map: KakaoMapInstance | null) => void
  setZIndex: (zIndex: number) => void
}

/** SDK 주소에 `libraries=clusterer`가 있어야 생긴다 */
export interface KakaoClusterer {
  addMarkers: (overlays: KakaoCustomOverlay[]) => void
  clear: () => void
}

/** 묶음 원 하나 */
export interface KakaoCluster {
  getCenter: () => KakaoLatLng
  getMarkers: () => KakaoCustomOverlay[]
}

export interface KakaoMaps {
  load: (callback: () => void) => void
  LatLng: new (lat: number, lng: number) => KakaoLatLng
  LatLngBounds: new () => KakaoLatLngBounds
  Map: new (container: HTMLElement, options: { center: KakaoLatLng; level?: number }) => KakaoMapInstance
  CustomOverlay: new (options: {
    position: KakaoLatLng
    content: HTMLElement
    xAnchor?: number
    yAnchor?: number
    /** true면 핀을 눌러도 지도의 끌기·클릭이 일어나지 않는다 */
    clickable?: boolean
  }) => KakaoCustomOverlay
  MarkerClusterer: new (options: {
    map: KakaoMapInstance
    averageCenter?: boolean
    minLevel?: number
    calculator?: number[]
    /** true면 묶음을 눌러도 SDK가 확대하지 않는다 */
    disableClickZoom?: boolean
    styles?: Record<string, string>[]
  }) => KakaoClusterer
  event: {
    addListener: {
      (target: KakaoMapInstance, type: 'idle', handler: () => void): void
      (target: KakaoClusterer, type: 'clusterclick', handler: (cluster: KakaoCluster) => void): void
    }
  }
}

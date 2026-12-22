// 카카오 지도 JavaScript SDK 중 실제로 쓰는 부분만 선언한다. 더 쓰게 되면 여기에 추가한다.
export interface KakaoLatLng {
  getLat: () => number
  getLng: () => number
}

export interface KakaoMapInstance {
  setCenter: (position: KakaoLatLng) => void
  setDraggable: (draggable: boolean) => void
  setZoomable: (zoomable: boolean) => void
  relayout: () => void
}

export interface KakaoCustomOverlay {
  setMap: (map: KakaoMapInstance | null) => void
}

export interface KakaoMaps {
  load: (callback: () => void) => void
  LatLng: new (lat: number, lng: number) => KakaoLatLng
  Map: new (container: HTMLElement, options: { center: KakaoLatLng; level?: number }) => KakaoMapInstance
  CustomOverlay: new (options: {
    position: KakaoLatLng
    content: HTMLElement
    xAnchor?: number
    yAnchor?: number
  }) => KakaoCustomOverlay
}

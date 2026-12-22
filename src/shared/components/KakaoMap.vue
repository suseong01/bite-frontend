<script setup lang="ts">
// FUNC-STORE-011 카카오 지도 기본 부품. 크기는 쓰는 쪽에서 정한다.
// 핀 모양은 `pin` 슬롯으로 바꿀 수 있다. 클러스터·지도 이동 이벤트는 필요한 화면이 생길 때 추가한다.
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ErrorState, SkeletonBlock } from '@/shared/components/state'
import type { KakaoCustomOverlay, KakaoMapInstance, KakaoMaps } from '@/shared/types/kakaoMap'
import { loadKakaoMap } from '@/shared/utils/kakaoMap'

export interface MapMarker {
  id: number | string
  lat: number
  lng: number
  /** 화면 읽기 프로그램이 읽는 핀 이름 */
  label: string
}

const props = withDefaults(
  defineProps<{
    center: { lat: number; lng: number }
    markers?: MapMarker[]
    /** 카카오 확대 단계. 작을수록 확대 */
    level?: number
    /** false면 끌기·확대를 막고 터치·휠이 페이지 스크롤로 넘어간다 */
    interactive?: boolean
  }>(),
  { markers: () => [], level: 3, interactive: true },
)

const canvas = ref<HTMLElement | null>(null)
const pins = ref<HTMLElement[]>([])
const status = ref<'loading' | 'ready' | 'error'>('loading')

let maps: KakaoMaps | null = null
let map: KakaoMapInstance | null = null
let overlays: KakaoCustomOverlay[] = []
let observer: ResizeObserver | null = null
let alive = true

const centerPosition = (sdk: KakaoMaps) => new sdk.LatLng(props.center.lat, props.center.lng)

function clearMarkers() {
  overlays.forEach((overlay) => overlay.setMap(null))
  overlays = []
}

function drawMarkers() {
  if (!maps || !map) return
  clearMarkers()
  for (const element of pins.value) {
    const marker = props.markers.find((item) => String(item.id) === element.dataset.markerId)
    if (!marker) continue
    const overlay = new maps.CustomOverlay({
      position: new maps.LatLng(marker.lat, marker.lng),
      content: element,
      xAnchor: 0.5,
      yAnchor: 1,
    })
    overlay.setMap(map)
    overlays.push(overlay)
  }
}

async function init() {
  status.value = 'loading'
  try {
    const sdk = await loadKakaoMap()
    if (!alive || !canvas.value) return
    maps = sdk
    map = new sdk.Map(canvas.value, { center: centerPosition(sdk), level: props.level })
    map.setDraggable(props.interactive)
    map.setZoomable(props.interactive)
    status.value = 'ready'
    drawMarkers()
    // 화면 폭이 바뀌어 지도 크기가 달라지면 다시 그리고 중심을 유지한다.
    observer = new ResizeObserver(() => {
      map?.relayout()
      map?.setCenter(centerPosition(sdk))
    })
    observer.observe(canvas.value)
  } catch {
    if (alive) status.value = 'error'
  }
}

watch(
  () => [props.center.lat, props.center.lng],
  () => {
    if (maps) map?.setCenter(centerPosition(maps))
  },
)

watch(
  () => props.markers,
  async () => {
    clearMarkers()
    await nextTick()
    drawMarkers()
  },
  { deep: true },
)

onMounted(init)

onBeforeUnmount(() => {
  alive = false
  observer?.disconnect()
  clearMarkers()
})
</script>

<template>
  <div class="kakao-map">
    <div ref="canvas" class="kakao-map__canvas" :class="{ 'kakao-map__canvas--static': !interactive }" />
    <SkeletonBlock v-if="status === 'loading'" class="kakao-map__cover" variant="rect" height="100%" />
    <div v-else-if="status === 'error'" class="kakao-map__cover kakao-map__error">
      <ErrorState message="지도를 불러오지 못했어요" @retry="init" />
    </div>

    <!-- 안쪽 요소는 지도 위로 옮겨진다. 바깥 div는 Vue가 목록을 관리하도록 제자리에 남는다. -->
    <div hidden>
      <div v-for="marker in markers" :key="marker.id">
        <div ref="pins" :data-marker-id="marker.id" role="img" :aria-label="marker.label">
          <slot name="pin" :marker="marker">
            <span class="kakao-map__pin" />
          </slot>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kakao-map {
  position: relative;
  overflow: hidden;
  background: var(--color-surface-sub);
  isolation: isolate; /* SDK의 z-index가 하단 바·버튼 위로 올라오지 않게 가둔다 */
}

.kakao-map__canvas {
  width: 100%;
  height: 100%;
}

.kakao-map__canvas--static {
  pointer-events: none;
}

.kakao-map__cover {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.kakao-map__error {
  display: grid;
  place-content: center;
  padding: var(--space-4);
}

.kakao-map__pin {
  display: block;
  box-sizing: border-box;
  width: var(--map-pin-size, var(--size-map-pin));
  height: var(--map-pin-size, var(--size-map-pin));
  border: 3px solid var(--color-surface);
  border-radius: var(--radius-full);
  background: var(--color-brand);
  box-shadow: var(--shadow-float);
}
</style>

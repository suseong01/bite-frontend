<script setup lang="ts">
// FUNC-STORE-011 카카오 지도 기본 부품. 크기는 쓰는 쪽에서 정한다.
// 핀 모양은 `pin` 슬롯으로 바꿀 수 있다. 지도를 옮기며 가게를 찾는 화면은 `explorable`을 켠다.
// 핀에 붙는 말풍선은 `popup` 슬롯에 넣는다. 핀 버튼 밖이라 안에 링크를 둘 수 있다.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ErrorState, SkeletonBlock } from '@/shared/components/state'
import type {
  KakaoCluster,
  KakaoClusterer,
  KakaoCustomOverlay,
  KakaoMapInstance,
  KakaoMaps,
} from '@/shared/types/kakaoMap'
import { loadKakaoMap } from '@/shared/utils/kakaoMap'
import { findStacks, isSamePoint } from '@/shared/utils/mapStacks'

import MapPin from './MapPin.vue'

export interface MapMarker {
  id: number | string
  lat: number
  lng: number
  /** 화면 읽기 프로그램이 읽는 핀 이름 */
  label: string
}

/** 지금 보이는 범위. API-STORE-003의 요청 값과 같은 이름이다 */
export interface MapBounds {
  swLat: number
  swLng: number
  neLat: number
  neLng: number
}

/** 지도 위를 가린 영역(px). 핀을 맞출 때 그만큼 비워 둔다 */
export interface MapPadding {
  top: number
  right: number
  bottom: number
  left: number
}

const props = withDefaults(
  defineProps<{
    center: { lat: number; lng: number }
    markers?: MapMarker[]
    /** 카카오 확대 단계. 작을수록 확대 */
    level?: number
    /** false면 끌기·확대를 막고 터치·휠이 페이지 스크롤로 넘어간다 */
    interactive?: boolean
    /** 핀을 누를 수 있고, 겹친 핀은 숫자로 묶고, 크기가 바뀌어도 사용자가 옮긴 위치를 유지한다 */
    explorable?: boolean
    /** false면 겹친 핀을 묶지 않는다. 화면이 직접 묶어서 줄 때 쓴다 */
    clustered?: boolean
    /** 같은 자리에 겹친 핀을 숫자 하나로 보여 주고, 누르면 stackClick을 알린다 */
    stacked?: boolean
    /** 다른 핀보다 위에 그릴 핀 */
    selectedId?: number | string | null
    /** 핀의 아래 끝을 좌표에 맞춘다. 끄면 explorable 지도는 핀 가운데를 맞춘다 */
    pinTip?: boolean
    /** 핀이 바뀔 때마다 모두 보이게 맞춘다 */
    fit?: boolean
    fitPadding?: () => MapPadding
  }>(),
  {
    markers: () => [],
    level: 3,
    interactive: true,
    explorable: false,
    clustered: true,
    stacked: false,
    selectedId: null,
    pinTip: false,
    fit: false,
    fitPadding: undefined,
  },
)

const emit = defineEmits<{
  /** explorable 지도가 준비되거나 이동·확대가 끝났을 때 */
  idle: [bounds: MapBounds, level: number]
  pinClick: [id: number | string]
  /** 같은 자리에 겹친 핀들을 눌렀다 */
  stackClick: [ids: (number | string)[]]
  /** 마우스를 올리거나 키보드로 고른 핀. 벗어나면 null. 터치로는 일어나지 않는다 */
  pinHover: [id: number | string | null]
}>()

// 묶음의 모양. SDK가 요소의 style에 그대로 넣으므로 CSS 변수를 쓸 수 있다.
const CLUSTER_STYLE = {
  width: 'var(--control-height-button)',
  height: 'var(--control-height-button)',
  lineHeight: 'var(--control-height-button)',
  borderRadius: 'var(--radius-full)',
  background: 'var(--color-brand)',
  color: 'var(--color-text-inverse)',
  boxShadow: 'var(--shadow-float)',
  fontSize: 'var(--font-size-body)',
  fontWeight: 'var(--font-weight-bold)',
  textAlign: 'center',
}
// 가장 크게 확대하면 같은 건물의 가게도 낱개로 보인다.
const CLUSTER_MIN_LEVEL = 2

const canvas = ref<HTMLElement | null>(null)
const pins = ref<HTMLElement[]>([])
const status = ref<'loading' | 'ready' | 'error'>('loading')

let maps: KakaoMaps | null = null
let map: KakaoMapInstance | null = null
let clusterer: KakaoClusterer | null = null
let overlays = new Map<string, KakaoCustomOverlay>()
let observer: ResizeObserver | null = null
let alive = true
// 화면이 중심·확대를 바꾸는 중에는 중간 상태를 알리지 않는다.
let moving = false

// 묶음의 첫 핀만 숫자를 그린다. 나머지도 지도에는 올려 두어야 묶음 원의 개수가 맞는다.
const stacks = computed(() =>
  props.stacked ? findStacks(props.markers) : new Map<number | string, (number | string)[]>(),
)
const stackOf = (id: number | string) => stacks.value.get(id)
const leaderOf = (id: number | string) => stackOf(id)?.[0] ?? id

const centerPosition = (sdk: KakaoMaps) => new sdk.LatLng(props.center.lat, props.center.lng)

function clearMarkers() {
  clusterer?.clear()
  overlays.forEach((overlay) => overlay.setMap(null))
  overlays = new Map()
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
      yAnchor: (props.explorable && !props.pinTip) || stackOf(marker.id) ? 0.5 : 1,
      clickable: props.explorable,
    })
    if (!clusterer) overlay.setMap(map)
    overlays.set(String(marker.id), overlay)
  }
  clusterer?.addMarkers([...overlays.values()])
  raiseSelected()
  if (props.fit) fitMarkers()
}

function fitMarkers() {
  const [first] = props.markers
  if (!maps || !map || !first) return
  const { top, right, bottom, left } = props.fitPadding?.() ?? { top: 0, right: 0, bottom: 0, left: 0 }
  // 핀이 하나면 범위에 맞출 때 끝까지 확대되므로 확대 단계는 그대로 두고 가려지지 않은 곳의 가운데로 옮긴다.
  if (isSamePoint(props.markers)) {
    map.setLevel(props.level)
    map.setCenter(new maps.LatLng(first.lat, first.lng))
    map.panBy((right - left) / 2, (bottom - top) / 2)
    return
  }
  const bounds = new maps.LatLngBounds()
  for (const marker of props.markers) bounds.extend(new maps.LatLng(marker.lat, marker.lng))
  map.setBounds(bounds, top, right, bottom, left)
}

function raiseSelected() {
  const top = props.selectedId === null ? null : String(leaderOf(props.selectedId))
  overlays.forEach((overlay, id) => overlay.setZIndex(id === top ? 1 : 0))
}

// 한 자리에 겹친 묶음은 확대해도 나뉘지 않으므로 바로 알리고, 나머지는 SDK처럼 한 단계 확대한다.
function onClusterClick(cluster: KakaoCluster) {
  const inside = new Set(cluster.getMarkers())
  const markers = props.markers.filter((marker) => {
    const overlay = overlays.get(String(marker.id))
    return overlay && inside.has(overlay)
  })
  if (isSamePoint(markers)) {
    emit(
      'stackClick',
      markers.map((marker) => marker.id),
    )
  } else map?.setLevel(map.getLevel() - 1, { anchor: cluster.getCenter() })
}

function emitIdle() {
  if (!alive || !map || moving) return
  const bounds = map.getBounds()
  const [sw, ne] = [bounds.getSouthWest(), bounds.getNorthEast()]
  emit('idle', { swLat: sw.getLat(), swLng: sw.getLng(), neLat: ne.getLat(), neLng: ne.getLng() }, map.getLevel())
}

function moveTo(move: (target: KakaoMapInstance) => void) {
  if (!map) return
  moving = true
  move(map)
  moving = false
  if (props.explorable) emitIdle()
}

function onPointer(event: PointerEvent, id: number | string | null) {
  if (props.explorable && event.pointerType === 'mouse') emit('pinHover', id)
}
// 터치로 눌러도 버튼에 포커스가 가므로 키보드로 옮겨 온 때만 알린다.
function onFocus(event: FocusEvent, id: number | string) {
  if (props.explorable && (event.target as HTMLElement).matches(':focus-visible')) emit('pinHover', id)
}
function onBlur(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (props.explorable && !(event.currentTarget as HTMLElement).contains(next)) emit('pinHover', null)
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
    if (props.explorable) {
      if (props.clustered) {
        clusterer = new sdk.MarkerClusterer({
          map,
          averageCenter: true,
          minLevel: CLUSTER_MIN_LEVEL,
          calculator: [],
          styles: [CLUSTER_STYLE],
          disableClickZoom: props.stacked,
        })
        if (props.stacked) sdk.event.addListener(clusterer, 'clusterclick', onClusterClick)
      }
      sdk.event.addListener(map, 'idle', emitIdle)
      emitIdle()
    }
    drawMarkers()
    // 화면 폭이 바뀌어 지도 크기가 달라지면 다시 그리고 중심을 유지한다.
    observer = new ResizeObserver(() => {
      const center = props.explorable && map ? map.getCenter() : centerPosition(sdk)
      map?.relayout()
      map?.setCenter(center)
    })
    observer.observe(canvas.value)
  } catch {
    if (alive) status.value = 'error'
  }
}

// 둘을 같이 바꾸면 한 번에 옮긴다. 확대는 중심을 옮긴 뒤에 한다.
watch([() => props.center, () => props.level], ([center, level], [oldCenter]) => {
  const centerMoved = center !== oldCenter
  if (!centerMoved && map?.getLevel() === level) return
  moveTo((target) => {
    if (centerMoved && maps) target.setCenter(centerPosition(maps))
    if (target.getLevel() !== level) target.setLevel(level)
  })
})

watch(() => props.selectedId, raiseSelected)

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
      <slot name="error-action" />
    </div>

    <!-- 안쪽 요소는 지도 위로 옮겨진다. 바깥 div는 Vue가 목록을 관리하도록 제자리에 남는다. -->
    <div hidden>
      <div v-for="marker in markers" :key="marker.id">
        <div
          ref="pins"
          class="kakao-map__marker"
          :data-marker-id="marker.id"
          @pointerenter="onPointer($event, marker.id)"
          @pointerleave="onPointer($event, null)"
          @focusin="onFocus($event, marker.id)"
          @focusout="onBlur"
        >
          <template v-if="stackOf(marker.id)">
            <button
              v-if="leaderOf(marker.id) === marker.id"
              type="button"
              class="kakao-map__stack"
              :class="{ 'kakao-map__stack--selected': selectedId !== null && leaderOf(selectedId) === marker.id }"
              :aria-label="`이 위치의 가게 ${stackOf(marker.id)?.length}곳 보기`"
              @click="emit('stackClick', stackOf(marker.id) ?? [])"
            >
              {{ stackOf(marker.id)?.length }}
            </button>
          </template>
          <component
            v-else
            :is="explorable ? 'button' : 'div'"
            :type="explorable ? 'button' : undefined"
            :role="explorable ? undefined : 'img'"
            :aria-label="marker.label"
            :class="{ 'kakao-map__pin-button': explorable }"
            @click="explorable && emit('pinClick', marker.id)"
          >
            <slot name="pin" :marker="marker">
              <MapPin />
            </slot>
          </component>
          <slot name="popup" :marker="marker" />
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
  gap: var(--space-3);
  padding: var(--space-4);
}

.kakao-map__marker {
  position: relative;
}

.kakao-map__pin-button {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

/* 묶음 원(CLUSTER_STYLE)과 같은 모양 */
.kakao-map__stack {
  display: grid;
  place-items: center;
  width: var(--control-height-button);
  height: var(--control-height-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-brand);
  box-shadow: var(--shadow-float);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
  cursor: pointer;
}

.kakao-map__stack--selected {
  background: var(--color-brand-gradient-end);
}
</style>

<script setup lang="ts">
// S13의 지도. 축소하면 지역 묶음 원, 지역을 고르거나 확대하면 가게별 핀 (FUNC-MYP-006, 009, 010)
// 쓰는 API: API-MYP-009, API-MYP-010
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

import type { CategoryNode } from '@/domains/common'
import {
  fetchReviewMapClusters,
  fetchReviewMapPins,
  type ReviewMapCluster,
  type ReviewMapFilter,
  type ReviewMapPin,
} from '@/domains/myp'
import type { MyReviewItem } from '@/domains/review'
import KakaoMap, { type MapBounds, type MapMarker } from '@/shared/components/KakaoMap.vue'
import RatingStar from '@/shared/components/RatingStar.vue'
import StarRow from '@/shared/components/StarRow.vue'
import { formatDate } from '@/shared/utils/date'
import { shortRegionName } from '@/shared/utils/regionName'

import { useLoad } from '../useLoad'
import {
  boundsOf,
  contains,
  fitView,
  FOCUS_LEVEL,
  KOREA,
  MAX_LEVEL,
  MIN_LEVEL,
  overlaps,
  PIN_LEVEL,
  popupPlacement,
} from './reviewMap'

const props = defineProps<{ filter: ReviewMapFilter; categories: CategoryNode[] }>()

// 묶음 원이 겹치지 않고 지역 핀으로 넘어가지 않는 가장 확대한 단계
const CLUSTER_MIN_LEVEL = PIN_LEVEL + 1
// 지도 가장자리의 핀이 잘리지 않게 빼 두는 비율
const FIT_RATIO = 0.8
const NOTICE_MS = 3000
// 카테고리별 기본색 (FUNC-MYP-007). 보드에 있는 네 가지만 정해져 있다.
const PIN_COLOR: Record<string, string> = {
  한식: 'var(--color-pin-korean)',
  중식: 'var(--color-pin-chinese)',
  일식: 'var(--color-pin-japanese)',
  카페: 'var(--color-pin-cafe)',
}

const root = useTemplateRef<HTMLElement>('root')
const center = ref(KOREA.center)
const level = ref(KOREA.level)
const bounds = ref<MapBounds | null>(null)
/** 지역을 골라 확대한 단계와 범위. 핀을 받아 확대하기 전에는 null */
const regionView = ref<{ level: number; box: MapBounds } | null>(null)
const focusStoreId = ref<number | null>(null)
/** 고른 지역. 화면의 요약(API-MYP-011)이 같이 쓴다 */
const regionId = ref<number | null>(null)
/** 강조한 가게. 목록의 카드도 같이 강조한다 */
const selectedStoreId = ref<number | null>(null)
const openRegionId = ref<number | null>(null)
const hoveredId = ref<string | null>(null)
const toast = ref('')
let toastTimer = 0
let fitted = false
let loadedKey = ''

const clusters = useLoad(() => fetchReviewMapClusters(props.filter))
const pins = useLoad(async () => {
  if (regionId.value !== null) return fetchReviewMapPins({ ...props.filter, regionId: regionId.value })
  return bounds.value ? fetchReviewMapPins({ ...props.filter, ...bounds.value }) : null
})

const showPins = computed(() => (regionId.value === null ? level.value <= PIN_LEVEL : regionView.value !== null))
const clusterOf = computed(
  () =>
    new Map(clusters.data.value?.items.map((item): [string, ReviewMapCluster] => [`region-${item.regionId}`, item])),
)
const pinOf = computed(
  () => new Map(pins.data.value?.items.map((item): [string, ReviewMapPin] => [`store-${item.storeId}`, item])),
)
const markers = computed<MapMarker[]>(() =>
  showPins.value
    ? [...pinOf.value].map(([id, pin]) => ({
        id,
        lat: pin.lat,
        lng: pin.lng,
        label: `${pin.name} 내 별점 ${pin.myRating.toFixed(1)}점`,
      }))
    : [...clusterOf.value].map(([id, item]) => ({
        id,
        lat: item.lat,
        lng: item.lng,
        label: `${item.regionName} ${item.storeCount}곳, 내 평균 ${item.avgRating.toFixed(2)}점`,
      })),
)
// 핀 하나는 묶음 아니면 가게다. 템플릿에서 타입을 좁히려고 0~1개짜리 배열로 준다.
const clustersAt = (id: number | string) => [clusterOf.value.get(String(id)) ?? []].flat()
const pinsAt = (id: number | string) => [pinOf.value.get(String(id)) ?? []].flat()
const openId = computed(() => {
  if (hoveredId.value) return hoveredId.value
  if (showPins.value) return selectedStoreId.value === null ? null : `store-${selectedStoreId.value}`
  return openRegionId.value === null ? null : `region-${openRegionId.value}`
})
const categoryName = computed(() => new Map(props.categories.map((item) => [item.categoryId, item.name])))

const failed = computed(() => clusters.error.value || pins.error.value)
const notice = computed(() => {
  if (toast.value) return toast.value
  if (clusters.loading.value || !clusters.data.value) return ''
  if (!clusters.data.value.items.length) {
    return props.filter.year || props.filter.categoryId ? '조건에 맞는 리뷰가 없어요' : '첫 리뷰를 남겨 보세요'
  }
  if (!showPins.value || pins.loading.value || !pins.data.value) return ''
  if (pins.data.value.truncated) return '지도를 더 확대해 주세요'
  return pins.data.value.items.length ? '' : '이 지역에 쓴 리뷰가 없어요'
})

function showToast(message: string) {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (toast.value = ''), NOTICE_MS)
}

function fit(points: { lat: number; lng: number }[], minLevel: number) {
  const size = {
    width: (root.value?.clientWidth || 1) * FIT_RATIO,
    height: (root.value?.clientHeight || 1) * FIT_RATIO,
  }
  const view = fitView(points, size, minLevel)
  center.value = view.center
  level.value = view.level
}

function clearRegion() {
  regionId.value = null
  regionView.value = null
}

function loadPinsInView() {
  const key = JSON.stringify([props.filter, bounds.value])
  if (key === loadedKey) return
  loadedKey = key
  void pins.load()
}

function onIdle(next: MapBounds, nextLevel: number) {
  bounds.value = next
  level.value = nextLevel
  const region = regionView.value
  if (region) {
    // 지역에서 벗어나거나 더 축소하면 지역 선택을 푼다. 핀이 잘렸으면 확대할 때도 풀어 범위로 다시 찾는다.
    const zoomedForMore = pins.data.value?.truncated && nextLevel < region.level
    if (nextLevel > region.level || zoomedForMore || !overlaps(region.box, next)) clearRegion()
  }

  const selected = pinOf.value.get(`store-${selectedStoreId.value}`)
  if (!showPins.value || (selected && !contains(next, selected))) selectedStoreId.value = null
  if (showPins.value) openRegionId.value = null
  if (showPins.value && regionId.value === null) loadPinsInView()
}

function enterRegion(id: number) {
  openRegionId.value = null
  selectedStoreId.value = null
  focusStoreId.value = null
  regionView.value = null
  regionId.value = id
  loadedKey = ''
  pins.data.value = null
  void pins.load()
}

function onPinClick(id: number | string) {
  const cluster = clusterOf.value.get(String(id))
  if (cluster) {
    // 마우스·키보드는 말풍선이 이미 열려 있어 바로 들어가고, 터치는 첫 탭에 말풍선을 연다
    if (openId.value === id) enterRegion(cluster.regionId)
    else openRegionId.value = cluster.regionId
    return
  }
  const pin = pinOf.value.get(String(id))
  if (pin) selectedStoreId.value = selectedStoreId.value === pin.storeId ? null : pin.storeId
}

/** 목록의 "지도에서 보기" */
function focusOn(review: MyReviewItem) {
  const { storeId, lat, lng } = review.store
  if (lat === null || lng === null) return
  root.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  if (review.status === 'HIDDEN') return showToast('지도에 표시할 수 없는 리뷰예요')
  clearRegion()
  selectedStoreId.value = null
  hoveredId.value = null
  loadedKey = ''
  focusStoreId.value = storeId
  center.value = { lat, lng }
  level.value = FOCUS_LEVEL
}

function reload() {
  void clusters.load()
  loadedKey = ''
  if (regionId.value !== null) void pins.load()
  else if (showPins.value) loadPinsInView()
}

// 처음 받은 묶음이 모두 보이게 맞춘다. 그 뒤에는 사용자가 옮긴 위치를 유지한다.
watch(clusters.data, (data) => {
  if (fitted || !data?.items.length) return
  fitted = true
  if (level.value === KOREA.level) fit(data.items, CLUSTER_MIN_LEVEL)
})

watch(pins.data, (data) => {
  if (!data) return
  if (regionId.value !== null && !regionView.value) {
    if (!data.items.length) return clearRegion()
    fit(data.items, FOCUS_LEVEL)
    regionView.value = { level: level.value, box: boundsOf(data.items) }
    return
  }
  if (focusStoreId.value === null) return
  if (data.items.some((pin) => pin.storeId === focusStoreId.value)) {
    selectedStoreId.value = focusStoreId.value
    focusStoreId.value = null
  } else if (data.truncated && level.value > MIN_LEVEL) {
    level.value -= 1
  } else {
    focusStoreId.value = null
    showToast('지도에 표시할 수 없는 리뷰예요')
  }
})

watch(pins.error, (error) => {
  if (!error) return
  focusStoreId.value = null
  loadedKey = ''
  if (!regionView.value) clearRegion()
})

// 핀과 묶음이 바뀌면 마우스가 벗어난 알림이 오지 않는다
watch(showPins, () => (hoveredId.value = null))
watch(() => props.filter, reload)

onMounted(() => clusters.load())
onBeforeUnmount(() => clearTimeout(toastTimer))

defineExpose({ focusOn, reload, regionId, selectedStoreId })
</script>

<template>
  <div ref="root" class="review-map" role="region" aria-label="내 리뷰 지도">
    <KakaoMap
      class="review-map__canvas"
      explorable
      :clustered="false"
      :center="center"
      :level="level"
      :markers="markers"
      :selected-id="openId"
      @idle="onIdle"
      @pin-click="onPinClick"
      @pin-hover="hoveredId = $event === null ? null : String($event)"
    >
      <template #pin="{ marker }">
        <template v-for="cluster in clustersAt(marker.id)" :key="cluster.regionId">
          <span class="cluster" :style="{ '--count': Math.min(cluster.storeCount, 8) }">
            <b class="cluster__count">{{ cluster.storeCount }}</b>
            <span class="cluster__name">{{ shortRegionName(cluster.regionName) }}</span>
          </span>
        </template>
        <template v-for="pin in pinsAt(marker.id)" :key="pin.storeId">
          <span
            class="pin"
            :class="{ 'pin--selected': pin.storeId === selectedStoreId, 'pin--closed': pin.status === 'CLOSED' }"
            :style="{ '--pin-color': PIN_COLOR[categoryName.get(pin.categoryId) ?? ''] }"
          >
            <span class="pin__score">{{ pin.myRating.toFixed(1) }}</span>
          </span>
        </template>
      </template>

      <template #popup="{ marker }">
        <div
          v-if="marker.id === openId && bounds"
          class="popup"
          :class="[
            `popup--${popupPlacement(marker, bounds).vertical}`,
            `popup--${popupPlacement(marker, bounds).horizontal}`,
          ]"
        >
          <template v-for="cluster in clustersAt(marker.id)" :key="cluster.regionId">
            <div class="popup__box popup__box--cluster">
              <div class="popup__head">
                <b class="popup__title">{{ shortRegionName(cluster.regionName) }} · {{ cluster.storeCount }}곳</b>
                <span class="popup__average">평균 <RatingStar :value="cluster.avgRating.toFixed(2)" /></span>
              </div>
              <ul class="popup__stores" @wheel.stop>
                <li v-for="store in cluster.stores" :key="store.storeId">
                  <span>{{ store.name }}</span>
                  <RatingStar class="popup__store-score" :value="store.myRating.toFixed(1)" />
                </li>
              </ul>
              <button type="button" class="popup__enter" @click="enterRegion(cluster.regionId)">
                눌러서 지역 지도로 보기
              </button>
            </div>
          </template>
          <template v-for="pin in pinsAt(marker.id)" :key="pin.storeId">
            <div class="popup__box">
              <div class="popup__head">
                <RouterLink :to="{ name: 'store-detail', params: { storeId: pin.storeId } }" class="popup__title">
                  {{ pin.name }}
                </RouterLink>
                <span class="popup__date">{{ formatDate(pin.createdAt) }}</span>
              </div>
              <StarRow class="popup__rating" :value="pin.myRating" />
              <img v-if="pin.thumbnailUrl" class="popup__photo" :src="pin.thumbnailUrl" alt="리뷰 사진" />
              <p v-if="pin.contentPreview" class="popup__content">{{ pin.contentPreview }}</p>
            </div>
          </template>
        </div>
      </template>
    </KakaoMap>

    <Transition name="notice">
      <div v-if="failed || notice" class="review-map__notice" role="status">
        {{ failed || notice }}
        <button v-if="failed" type="button" class="review-map__retry" @click="reload">다시 시도</button>
      </div>
    </Transition>

    <div v-if="bounds" class="zoom" role="group" aria-label="지도 확대 축소">
      <button type="button" aria-label="확대" :disabled="level <= MIN_LEVEL" @click="level -= 1">+</button>
      <button type="button" aria-label="축소" :disabled="level >= MAX_LEVEL" @click="level += 1">−</button>
    </div>
  </div>
</template>

<style scoped>
.review-map {
  position: relative;
  height: var(--size-review-map);
  overflow: hidden;
  border-radius: var(--radius-xl);
  background: var(--color-surface-sub);
}

.review-map__canvas {
  width: 100%;
  height: 100%;
}

.cluster {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: calc(var(--size-cluster-base) + var(--count) * var(--size-cluster-step));
  height: calc(var(--size-cluster-base) + var(--count) * var(--size-cluster-step));
  border: 3px solid var(--color-surface);
  border-radius: var(--radius-full);
  background: var(--color-brand);
  box-shadow: var(--shadow-float);
  line-height: 1.1;
  color: var(--color-text-inverse);
}

.cluster__count {
  font-size: var(--font-size-title-sm);
}

.cluster__name {
  font-size: var(--font-size-cluster-name);
  white-space: nowrap;
}

.pin {
  display: grid;
  place-items: center;
  width: var(--size-review-pin);
  height: var(--size-review-pin);
  border: 3px solid var(--color-surface);
  border-radius: 50% 50% 50% 0;
  background: var(--pin-color, var(--color-text-sub));
  box-shadow: var(--shadow-float);
  transform: rotate(-45deg);
}

/* 웹: 고른 핀이 부드럽게 커진다 */
@media (min-width: 768px) {
  .pin {
    transition:
      width var(--duration-hover) var(--ease-out),
      height var(--duration-hover) var(--ease-out);
  }
}

.pin--closed {
  opacity: 0.5;
}

.pin--selected {
  width: var(--size-review-pin-selected);
  height: var(--size-review-pin-selected);
  outline: 4px solid var(--color-pin-ring);
}

.pin__score {
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
  transform: rotate(45deg);
}

/* 핀과 말풍선 사이의 빈틈도 말풍선에 넣어, 마우스를 옮기는 동안 닫히지 않게 한다 */
.popup {
  position: absolute;
  text-align: left;
  letter-spacing: var(--letter-spacing-tight);
  cursor: default;
}

.popup--below {
  top: 100%;
  padding-top: var(--space-3);
}

.popup--above {
  bottom: 100%;
  padding-bottom: var(--space-3);
}

.popup--center {
  left: 50%;
  transform: translateX(-50%);
}

.popup--start {
  left: calc(-1 * var(--space-3));
}

.popup--end {
  right: calc(-1 * var(--space-3));
}

.popup__box {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: var(--size-pin-popup);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
  color: var(--color-text);
  white-space: normal;
}

.popup__box--cluster {
  width: var(--size-cluster-popup);
}

.popup__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-3);
}

.popup__title {
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  text-decoration: none;
}

a.popup__title:hover {
  text-decoration: underline;
}

.popup__average {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  flex: none;
  font-size: var(--font-size-small);
  color: var(--color-text-sub);
}

.popup__date {
  flex: none;
  font-size: var(--font-size-caption);
  color: var(--color-text-sub);
}

.popup__stores {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-height: var(--size-cluster-popup-list);
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  font-size: var(--font-size-body-sm);
}

.popup__stores li {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
}

.popup__store-score {
  flex: none;
}

.popup__enter {
  align-self: flex-start;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-caption);
  color: var(--color-text-sub);
  cursor: pointer;
}

.popup__rating {
  font-size: var(--font-size-body-sm);
}

.popup__photo {
  width: var(--size-popup-photo);
  height: var(--size-popup-photo);
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  object-fit: cover;
}

.popup__content {
  margin: 0;
  font-size: var(--font-size-small);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.review-map__notice {
  position: absolute;
  top: var(--space-5);
  left: 50%;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: max-content;
  max-width: calc(100% - 2 * var(--space-5));
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  box-shadow: var(--shadow-float);
  font-size: var(--font-size-body-sm);
  transform: translateX(-50%);
}

/* 지도 위쪽에 있는 알림이라 위에서 내려온다 */
.notice-enter-active,
.notice-leave-active {
  transition:
    opacity var(--duration-dialog) var(--ease-out),
    transform var(--duration-dialog) var(--ease-out);
}

.notice-enter-from,
.notice-leave-to {
  opacity: 0;
  transform: translate(-50%, calc(-1 * var(--motion-distance)));
}

.review-map__retry {
  flex: none;
  padding: var(--space-1);
  border: 0;
  background: transparent;
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
  cursor: pointer;
}

.zoom {
  position: absolute;
  right: var(--space-5);
  bottom: var(--space-5);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-store-photo);
  box-shadow: var(--shadow-float);
}

.zoom button {
  width: var(--control-height-button);
  height: var(--control-height-button);
  padding: 0;
  border: 0;
  background: var(--color-surface);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.zoom button:first-child {
  border-bottom: 1px solid var(--color-border-sub);
}

.zoom button:disabled {
  color: var(--color-text-mute);
  cursor: default;
}

@media (max-width: 767px) {
  .review-map {
    border-radius: 0 0 var(--radius-section) var(--radius-section);
  }

  .cluster__count {
    font-size: var(--font-size-body);
  }

  .pin__score {
    font-size: var(--font-size-caption);
  }

  .zoom {
    right: var(--space-4);
    bottom: var(--space-4);
  }
}
</style>

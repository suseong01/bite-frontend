<script setup lang="ts">
// S08 리뷰 쓰기 (FUNC-REVIEW-001, FUNC-REVIEW-002, FUNC-REVIEW-011)
// 디자인 기준: 와이어프레임 `리뷰 쓰기 · 웹`/`리뷰 쓰기 · 모바일 웹`
// 쓰는 API: API-STORE-005, API-REVIEW-001, API-REVIEW-002
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/domains/auth'
import {
  CONTENT_MAX,
  createReview,
  isContentValid,
  MenuInput,
  PHOTO_MAX,
  PhotoInput,
  RatingInput,
  type ReviewPhoto,
} from '@/domains/review'
import { fetchStoreDetail, metaLine, type StoreDetailResponse } from '@/domains/store'
import { ApiError } from '@/shared/api'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import type { Position } from '@/shared/utils/geolocation'

import { ensureMember } from './ensureMember'
import LocationVerifyDialog from './reviewWrite/LocationVerifyDialog.vue'
import { takeOver, type Verification } from './reviewWrite/verification'

const NOT_FOUND_CODES = ['STORE_NOT_FOUND', 'INVALID_INPUT']

const props = defineProps<{ storeId: string }>()
const router = useRouter()
const auth = useAuthStore()

const store = shallowRef<StoreDetailResponse | null>(null)
const state = ref<'loading' | 'ready' | 'login' | 'notFound' | 'error'>('loading')
const loadError = ref('')

const rating = ref<number | null>(null)
const photos = ref<ReviewPhoto[]>([])
const menus = ref<string[]>([])
const content = ref('')
// 현재 위치는 등록 요청에만 쓴다. 화면을 벗어나면 함께 사라진다
const location = shallowRef<Position | null>(null)

const uploading = ref(false)
const submitting = ref(false)
const submitError = ref<{ code: string; message: string } | null>(null)
const verifying = ref(false)

const storePath = computed(() => `/stores/${props.storeId}`)
const thumbnail = computed(() => store.value?.imageUrl ?? null)
// 좌표가 없는 가게는 서버가 위치 확인을 면제한다
const exempt = computed(() => store.value !== null && (store.value.lat === null || store.value.lng === null))
const verified = computed(() => location.value !== null || photos.value.some((photo) => photo.geoVerified))
const canSubmit = computed(
  () => rating.value !== null && isContentValid(content.value) && !uploading.value && !submitting.value,
)

let seq = 0

async function load() {
  const current = ++seq
  state.value = 'loading'
  if (!/^\d+$/.test(props.storeId)) {
    state.value = 'notFound'
    return
  }
  const isMember = await ensureMember()
  if (current !== seq) return
  if (!isMember) {
    state.value = 'login'
    return
  }
  try {
    const data = await fetchStoreDetail(props.storeId)
    if (current !== seq) return
    store.value = data
    const handed = takeOver(data.storeId)
    // 인증을 거치지 않았거나(새로고침 포함) 쓸 수 없는 가게면 가게 상세에서 다시 시작한다
    if (data.status === 'CLOSED' || data.my?.reviewed || (!handed && !exempt.value)) {
      void router.replace(storePath.value)
      return
    }
    if (handed) applyVerification(handed)
    state.value = 'ready'
  } catch (error) {
    if (current !== seq) return
    if (error instanceof ApiError && NOT_FOUND_CODES.includes(error.code)) state.value = 'notFound'
    else {
      loadError.value = messageOf(error)
      state.value = 'error'
    }
  }
}

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : '알 수 없는 오류가 발생했습니다.'
}

function applyVerification(verification: Verification) {
  location.value = verification.location
  photos.value = [...photos.value, ...verification.photos]
  verifying.value = false
  submitError.value = null
}

function goToStore() {
  // 가게 상세에서 왔으면 뒤로 가서 방문 기록에 같은 화면이 두 번 쌓이지 않게 한다
  const back = (window.history.state as { back?: string } | null)?.back
  if (back?.split('?')[0] === storePath.value) router.back()
  else void router.replace(storePath.value)
}

async function submit() {
  const target = store.value
  if (!target || !canSubmit.value || rating.value === null) return
  submitError.value = null
  // 위치가 확인된 사진을 모두 뺀 경우. 보내도 거절되므로 바로 다시 인증한다
  if (!exempt.value && !verified.value) {
    verifying.value = true
    return
  }
  submitting.value = true
  const current = seq
  try {
    await createReview(target.storeId, {
      rating: rating.value,
      content: content.value.trim(),
      menus: menus.value,
      photoIds: photos.value.map((photo) => photo.photoId),
      location: location.value,
    })
    if (current === seq) goToStore()
  } catch (error) {
    if (current !== seq) return
    const code = error instanceof ApiError ? error.code : ''
    submitError.value = { code, message: messageOf(error) }
    if (code === 'LOCATION_NOT_VERIFIED') {
      location.value = null
      verifying.value = true
    } else if (code === 'PHOTO_NOT_FOUND') photos.value = [] // 24시간이 지나 지워진 사진 등. 다시 올려야 한다
  } finally {
    submitting.value = false
  }
}

watch(() => props.storeId, load, { immediate: true })
// 이 화면 위의 팝업에서 로그인하면 이어서 불러온다
watch(
  () => auth.member,
  (member) => {
    if (member && state.value === 'login') void load()
  },
)

onBeforeUnmount(() => {
  seq += 1
})
</script>

<template>
  <div class="write page-container">
    <header class="write__header">
      <button type="button" class="write__back" @click="goToStore">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        <span>가게로 돌아가기</span>
      </button>
      <h1 class="write__title">리뷰 쓰기</h1>
    </header>

    <LoadingState v-if="state === 'loading'" class="write__loading">
      <SkeletonBlock variant="rect" height="var(--size-write-store-photo)" />
      <SkeletonBlock v-for="n in 3" :key="n" variant="rect" height="var(--size-write-textarea)" />
    </LoadingState>
    <EmptyState
      v-else-if="state === 'login'"
      message="로그인이 필요해요"
      action-label="로그인"
      :action-to="{ query: { auth: 'login' } }"
    />
    <EmptyState v-else-if="state === 'notFound'" message="가게를 찾을 수 없어요" />
    <ErrorState v-else-if="state === 'error'" :message="loadError" @retry="load" />

    <form v-else-if="store" class="write__form" @submit.prevent="submit">
      <div class="write__store-area">
        <div class="write__store">
          <img v-if="thumbnail" class="write__thumb" :src="thumbnail" alt="" />
          <span v-else class="write__thumb" aria-hidden="true" />
          <span class="write__store-text">
            <b>{{ store.name }}</b>
            <span>{{ metaLine(store) }}</span>
          </span>
          <span v-if="!exempt && verified" class="write__verified" role="status">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            위치 인증됨
          </span>
        </div>
        <PhotoCredit v-if="store.imageSource === 'TOUR_API'" />
      </div>

      <section class="write__section" aria-label="별점">
        <div class="write__section-head"><h2>별점</h2></div>
        <RatingInput v-model="rating" />
      </section>

      <section class="write__section" aria-label="사진">
        <div class="write__section-head">
          <h2>사진</h2>
          <span>{{ photos.length }} / {{ PHOTO_MAX }}장</span>
        </div>
        <PhotoInput v-model="photos" v-model:uploading="uploading" :store-id="store.storeId" />
      </section>

      <section class="write__section" aria-label="먹은 메뉴">
        <div class="write__section-head">
          <h2>먹은 메뉴</h2>
          <span class="write__optional">선택</span>
        </div>
        <MenuInput v-model="menus" />
      </section>

      <section class="write__section" aria-label="리뷰 내용">
        <div class="write__section-head">
          <h2>리뷰 내용</h2>
          <span :class="{ write__full: content.length >= CONTENT_MAX }"
            >{{ content.length }} / {{ CONTENT_MAX }}자</span
          >
        </div>
        <!-- 한글 조합 중에도 글자 수가 바로 바뀌게 v-model 대신 input 이벤트를 쓴다 -->
        <textarea
          class="write__content"
          aria-label="리뷰 내용"
          placeholder="맛, 양, 분위기, 웨이팅처럼 다른 사람에게 도움이 될 이야기를 적어 주세요."
          :maxlength="CONTENT_MAX"
          :value="content"
          @input="content = ($event.target as HTMLTextAreaElement).value"
        />
      </section>

      <div v-if="submitError" class="write__error" role="alert">
        <p>{{ submitError.message }}</p>
        <RouterLink v-if="submitError.code === 'REVIEW_ALREADY_EXISTS'" :to="{ name: 'reviews' }">
          내 리뷰 보기
        </RouterLink>
      </div>

      <div class="write__submit">
        <button type="submit" :disabled="!canSubmit">{{ submitting ? '등록 중' : '리뷰 등록' }}</button>
      </div>
    </form>

    <LocationVerifyDialog
      v-if="store && state === 'ready'"
      :open="verifying"
      :store="store"
      :photo-room="PHOTO_MAX - photos.length"
      @close="verifying = false"
      @verified="applyVerification"
    />
  </div>
</template>

<style scoped>
/* 값은 와이어프레임 `리뷰 쓰기 · 웹`/`리뷰 쓰기 · 모바일 웹` 보드 기준 (docs/design/tokens.md) */
.write {
  max-width: var(--size-write-width);
  padding: var(--space-7) 0 var(--space-10);
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

.write svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.write__header,
.write__form,
.write__loading {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.write__header {
  align-items: flex-start;
  margin-bottom: var(--space-6);
}

.write__back {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-3) 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
  cursor: pointer;
}

.write__back svg {
  width: var(--icon-size-tabbar);
  height: var(--icon-size-tabbar);
}

.write__title {
  margin: 0;
  font-size: var(--font-size-page-title);
  line-height: var(--line-height-page-title);
}

.write__store-area {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.write__store {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.write__thumb {
  flex: none;
  width: var(--size-write-store-photo);
  height: var(--size-write-store-photo);
  border-radius: var(--radius-md);
  background: var(--color-surface-sub);
  object-fit: cover;
}

.write__store-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.write__store-text b {
  font-size: var(--font-size-title);
  color: var(--color-text);
}

.write__verified {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-4);
  border-radius: var(--radius-full);
  background: var(--color-move-up-bg);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-bold);
  color: var(--color-success);
}

.write__verified svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
}

.write__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-7);
  border-radius: var(--radius-md);
  background: var(--color-surface-mute);
}

.write__section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.write__section-head h2 {
  margin: 0;
  font-size: var(--font-size-title);
  color: var(--color-text);
}

.write__section-head .write__optional {
  color: var(--color-text-mute);
}

.write__section-head .write__full {
  color: var(--color-danger);
}

.write__content {
  display: block;
  width: 100%;
  min-height: var(--size-write-textarea);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-size: var(--font-size-body-lg);
  line-height: 1.6;
  resize: vertical;
}

.write__content::placeholder {
  color: var(--color-text-mute);
}

.write__error {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-5);
  border-radius: var(--radius-md);
  background: var(--color-danger-soft);
  font-size: var(--font-size-body);
  line-height: 1.6;
}

.write__error p {
  margin: 0;
}

.write__error a {
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
}

.write__submit button {
  width: 100%;
  height: var(--control-height-cta);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-brand);
  color: var(--color-text-inverse);
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.write__submit button:hover {
  filter: var(--filter-hover);
}

.write__submit button:disabled {
  background: var(--color-brand-disabled);
  filter: none;
  cursor: default;
}

/* 모바일: 회색 바탕에 흰 카드, 등록 버튼은 하단 탭 바로 위에 고정 */
@media (max-width: 767px) {
  .write {
    width: 100%;
    max-width: none;
    min-height: 100dvh;
    /* 하단 바 뒤까지 회색이 이어지게 한다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    margin-bottom: calc(-1 * var(--tabbar-height));
    padding: 0 var(--space-4) calc(var(--tabbar-height) + var(--control-height-cta) + var(--space-8));
    background: var(--color-surface-sub);
  }

  .write__header {
    flex-direction: row;
    align-items: center;
    gap: var(--space-1);
    margin: 0 calc(-1 * var(--space-1)) var(--space-1);
    padding: var(--space-2) 0;
  }

  .write__back {
    justify-content: center;
    width: var(--size-icon-button);
    height: var(--size-icon-button);
    padding: 0;
    color: var(--color-text);
  }

  .write__back span {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }

  .write__title {
    font-size: var(--font-size-title);
  }

  .write__form {
    gap: var(--space-4);
  }

  /* 스켈레톤이 회색 바탕과 같은 색이라 흰 카드 위에 올린다 */
  .write__store,
  .write__loading {
    padding: var(--space-5);
    border-radius: var(--radius-section);
    background: var(--color-surface);
  }

  .write__section {
    padding: var(--space-6) var(--space-5);
    border-radius: var(--radius-section);
    background: var(--color-surface);
  }

  .write__section-head h2 {
    font-size: var(--font-size-title-sm);
  }

  /* 아이폰은 16px보다 작은 입력창을 누르면 화면을 확대한다 */
  .write__content {
    font-size: var(--font-size-title-sm);
  }

  .write__submit {
    position: fixed;
    right: 0;
    bottom: var(--tabbar-height);
    left: 0;
    z-index: 5;
    padding: var(--space-3) var(--space-5);
    border-top: 1px solid var(--color-border-sub);
    background: var(--color-surface);
  }
}
</style>

<script setup lang="ts">
// 위치 인증 (S08 앞 단계, FUNC-REVIEW-011). 웹은 가운데 창, 모바일은 아래에서 올라오는 시트.
// 디자인 기준: 와이어프레임 `위치 인증 · 웹`/`위치 인증 · 모바일 웹`
// 쓰는 API: API-REVIEW-001 (사진 인증). 여기서는 미리 알려 주기만 하고, 최종 판정은 리뷰 등록 때 서버가 한다.
import { onMounted, ref, useTemplateRef, watch } from 'vue'

import { PHOTO_ACCEPT, PHOTO_MAX, photoFilesError, uploadReviewPhotos } from '@/domains/review'
import { distanceText, metaLine, type StoreDetailResponse } from '@/domains/store'
import { ApiError } from '@/shared/api'
import { useDialogMotion } from '@/shared/utils/dialogMotion'
import { currentPosition, LocationError } from '@/shared/utils/geolocation'
import { useSheetDismiss } from '@/shared/utils/sheetDismiss'

import { distanceMeters, isNearStore, type Verification } from './verification'

const props = withDefaults(
  defineProps<{
    open: boolean
    store: StoreDetailResponse
    /** 이미 올린 사진을 뺀, 더 올릴 수 있는 장수 */
    photoRoom?: number
  }>(),
  { photoRoom: PHOTO_MAX },
)
const emit = defineEmits<{ close: []; verified: [verification: Verification] }>()

const PERMISSION_MESSAGE = '현재 위치를 확인할 수 없어요. 위치 권한을 허용하거나, 가게에서 찍은 사진으로 인증해 주세요.'
const PHOTO_MESSAGE =
  '사진에서 가게 근처 촬영 위치를 확인하지 못했어요. 다른 사진을 고르거나 현재 위치로 인증해 주세요.'

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const motion = useDialogMotion(dialog)
const dismiss = useSheetDismiss(dialog, motion.close)
const input = useTemplateRef<HTMLInputElement>('input')

const checking = ref<'here' | 'photo' | null>(null)
const failure = ref('')
const result = ref<{ verification: Verification; how: string } | null>(null)
// 닫거나 다시 시작한 뒤 도착한 결과는 버린다
let seq = 0

function reset() {
  seq += 1
  checking.value = null
  failure.value = ''
  result.value = null
}

function sync(open: boolean) {
  if (open) {
    reset()
    motion.open()
  } else void motion.close()
}
watch(() => props.open, sync)
onMounted(() => {
  if (props.open) sync(true)
})

function onClose() {
  reset() // 현재 위치를 남기지 않는다
  emit('close')
}

async function run(kind: 'here' | 'photo', check: () => Promise<{ verification: Verification; how: string } | string>) {
  if (checking.value) return
  const current = ++seq
  checking.value = kind
  try {
    const outcome = await check()
    if (current !== seq) return
    failure.value = typeof outcome === 'string' ? outcome : ''
    result.value = typeof outcome === 'string' ? null : outcome
  } catch (error) {
    if (current !== seq) return
    if (error instanceof LocationError) failure.value = PERMISSION_MESSAGE
    else failure.value = error instanceof ApiError ? error.message : '알 수 없는 오류가 발생했습니다.'
  } finally {
    if (current === seq) checking.value = null
  }
}

function checkHere() {
  return run('here', async () => {
    const position = await currentPosition()
    const { lat, lng } = props.store
    const meters = lat === null || lng === null ? 0 : distanceMeters(position, { lat, lng })
    if (!isNearStore(meters)) {
      return `지금 위치가 가게에서 ${distanceText(meters)} 떨어져 있어요. 가게 근처에서 다시 시도하거나, 가게에서 찍은 사진으로 인증해 주세요.`
    }
    return {
      verification: { location: position, photos: [] },
      how: `현재 위치 기준 · 가게에서 ${distanceText(meters)}`,
    }
  })
}

function checkPhoto(event: Event) {
  const target = event.target as HTMLInputElement
  const files = [...(target.files ?? [])]
  target.value = ''
  if (!files.length) return
  return run('photo', async () => {
    const invalid = photoFilesError(files, props.photoRoom)
    if (invalid) return invalid
    const { items } = await uploadReviewPhotos(props.store.storeId, files)
    if (!items.some((photo) => photo.geoVerified)) return PHOTO_MESSAGE
    return { verification: { location: null, photos: items }, how: '사진 촬영 위치 기준' }
  })
}

// 바깥(backdrop)을 누르면 target이 dialog 자신이다. 안쪽은 verify__panel이 다 덮는다.
function closeOnBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) void motion.close()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="verify motion-dialog"
    aria-labelledby="verify-title"
    @click="closeOnBackdrop"
    @cancel="motion.onCancel"
    @close="onClose"
  >
    <div class="verify__panel">
      <span class="verify__handle" aria-hidden="true" v-on="dismiss" />
      <div class="verify__head" v-on="dismiss">
        <div class="verify__heading">
          <h2 id="verify-title" class="verify__title">리뷰를 쓰기 전에 위치를 확인할게요</h2>
          <span class="verify__store">{{ store.name }} · {{ metaLine(store) }}</span>
        </div>
        <button type="button" class="verify__close" aria-label="닫기" @click="motion.close()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>

      <template v-if="result">
        <div class="verify__ok" role="status">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M8 12.5l2.7 2.7L16 10" />
          </svg>
          <span class="verify__ok-text">
            <b>위치 인증됨</b>
            <span>{{ result.how }}</span>
          </span>
          <button type="button" class="verify__again" @click="reset">다시 인증</button>
        </div>
        <button type="button" class="verify__go" @click="emit('verified', result.verification)">리뷰 쓰러 가기</button>
      </template>

      <div v-else :class="failure ? 'verify__fail' : 'verify__need'" :role="failure ? 'alert' : undefined">
        <template v-if="failure">
          <b class="verify__fail-title">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9.5 17h-19zM12 10v4M12 17.5v.5" /></svg>
            위치 인증 실패
          </b>
          <p class="verify__fail-message">{{ failure }}</p>
        </template>
        <p v-else class="verify__guide">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          가게 500m 안에 있거나, 가게에서 찍은 사진이 있으면 리뷰를 쓸 수 있어요. 위치 권한을 허용해 주세요.
        </p>
        <div class="verify__buttons">
          <button type="button" class="verify__button verify__button--main" :disabled="!!checking" @click="checkHere">
            <svg v-if="!failure" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            {{ checking === 'here' ? '확인 중' : failure ? '다시 확인' : '현재 위치로 인증' }}
          </button>
          <button type="button" class="verify__button" :disabled="!!checking" @click="input?.click()">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            {{ checking === 'photo' ? '확인 중' : '사진 촬영 위치로 인증' }}
          </button>
        </div>
      </div>
      <input ref="input" type="file" :accept="PHOTO_ACCEPT" multiple hidden @change="checkPhoto" />
    </div>
  </dialog>
</template>

<style scoped>
/* 보드의 실패 글자색(#003FA0)은 --color-compare-text, 성공 색(#E7F3EC·#1F5F3C)은 --color-move-up-bg·--color-success로 맞췄다 */
.verify {
  width: calc(100% - 2 * var(--space-5));
  max-width: var(--size-verify-dialog);
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

.verify::backdrop {
  background: var(--color-overlay);
  backdrop-filter: blur(var(--blur-backdrop));
}

.verify__panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding: var(--space-7);
}

.verify svg {
  flex: none;
  width: var(--icon-size-rail);
  height: var(--icon-size-rail);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.verify__handle {
  display: none;
}

.verify__head {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
}

.verify__heading {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.verify__title {
  margin: 0;
  font-size: var(--font-size-heading);
}

.verify__store {
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
}

.verify__close {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--size-icon-button);
  height: var(--size-icon-button);
  margin: calc(-1 * var(--space-3)) calc(-1 * var(--space-3)) 0 0;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  cursor: pointer;
}

.verify__need,
.verify__fail {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.verify__fail {
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-md);
  background: var(--color-danger-soft);
  color: var(--color-compare-text);
}

.verify__fail-title {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--font-size-title-sm);
}

.verify__guide,
.verify__fail-message {
  margin: 0;
  font-size: var(--font-size-body);
  line-height: 1.6;
}

.verify__guide {
  display: flex;
  gap: var(--space-4);
}

.verify__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.verify__button {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: var(--control-height-field);
  padding: 0 var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.verify__button--main {
  border-color: var(--color-text);
  background: var(--color-text);
  color: var(--color-text-inverse);
}

.verify__fail .verify__button--main {
  border-color: var(--color-compare-text);
  background: var(--color-compare-text);
}

.verify__button:disabled {
  opacity: 0.6;
  cursor: default;
}

.verify__ok {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border-radius: var(--radius-md);
  background: var(--color-move-up-bg);
  color: var(--color-success);
}

.verify__ok-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  font-size: var(--font-size-body-sm);
}

.verify__ok-text b {
  font-size: var(--font-size-title-sm);
}

.verify__again {
  padding: var(--space-4) var(--space-1);
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-sm);
  text-decoration: underline;
  cursor: pointer;
}

.verify__go {
  height: var(--control-height-cta);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-brand);
  color: var(--color-text-inverse);
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.verify__go:hover {
  filter: var(--filter-hover);
}

@media (max-width: 767px) {
  .verify {
    /* 아래에서 올라오는 시트 */
    --motion-dialog-from: translateY(100%);

    width: 100%;
    max-width: none;
    margin: auto 0 0;
    border-radius: var(--radius-section) var(--radius-section) 0 0;
  }

  .verify__panel {
    padding: var(--space-4) var(--space-6) calc(var(--space-7) + env(safe-area-inset-bottom, 0px));
  }

  /* 끌어내려 닫는다 (shared/utils/sheetDismiss.ts) */
  .verify__handle,
  .verify__head {
    touch-action: none;
    user-select: none;
  }

  .verify__handle {
    display: block;
    align-self: center;
    width: var(--control-height-button);
    height: var(--space-1);
    border-radius: var(--radius-full);
    background: var(--color-border);
  }

  .verify__need .verify__button {
    border-color: transparent;
    background: var(--color-surface-sub);
  }

  .verify__need .verify__button--main {
    background: var(--color-brand);
  }
}
</style>

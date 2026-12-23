<script setup lang="ts">
// S08 사진 추가 (FUNC-REVIEW-002, API-REVIEW-001). 고르자마자 올리고, 등록할 때는 photoId만 보낸다.
// 디자인 기준: 와이어프레임 `리뷰 쓰기 · 웹`/`리뷰 쓰기 · 모바일 웹`. "위치 확인" 표시는 보드에 없어 사람이 정함
import { onBeforeUnmount, ref, useTemplateRef } from 'vue'

import { ApiError } from '@/shared/api'
import { SkeletonBlock } from '@/shared/components/state'

import { uploadReviewPhotos } from '../api/reviewApi'
import type { ReviewPhoto } from '../types/review'
import { PHOTO_ACCEPT, PHOTO_MAX, photoFilesError } from './reviewInput'

const props = defineProps<{ storeId: number }>()
const photos = defineModel<ReviewPhoto[]>({ required: true })
/** 올리는 중에는 등록을 막는다 */
const uploading = defineModel<boolean>('uploading', { default: false })

const input = useTemplateRef<HTMLInputElement>('input')
const pendingCount = ref(0)
const error = ref('')
let alive = true

onBeforeUnmount(() => {
  alive = false
})

async function addFiles(event: Event) {
  const target = event.target as HTMLInputElement
  const files = [...(target.files ?? [])]
  target.value = '' // 같은 파일을 다시 고를 수 있게 한다
  if (!files.length || uploading.value) return
  error.value = photoFilesError(files, PHOTO_MAX - photos.value.length)
  if (error.value) return

  uploading.value = true
  pendingCount.value = files.length
  try {
    const { items } = await uploadReviewPhotos(props.storeId, files)
    if (alive) photos.value = [...photos.value, ...items]
  } catch (caught) {
    error.value = caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.'
  } finally {
    uploading.value = false
    pendingCount.value = 0
  }
}

function remove(photoId: number) {
  photos.value = photos.value.filter((photo) => photo.photoId !== photoId)
}
</script>

<template>
  <div class="photo-input">
    <div class="photo-input__grid">
      <button
        type="button"
        class="photo-input__add"
        :disabled="uploading || photos.length >= PHOTO_MAX"
        @click="input?.click()"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        사진 추가
      </button>
      <div v-for="(photo, index) in photos" :key="photo.photoId" class="photo-input__item motion-grow">
        <img :src="photo.url" :alt="`올린 사진 ${index + 1}`" />
        <span v-if="photo.geoVerified" class="photo-input__verified">위치 확인</span>
        <button type="button" class="photo-input__remove" aria-label="사진 빼기" @click="remove(photo.photoId)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      <SkeletonBlock v-for="n in pendingCount" :key="`pending-${n}`" variant="rect" height="var(--size-photo-slot)" />
    </div>
    <input ref="input" type="file" :accept="PHOTO_ACCEPT" multiple hidden @change="addFiles" />
    <p v-if="error" class="photo-input__error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.photo-input {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.photo-input__grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-3);
}

.photo-input__add {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  height: var(--size-photo-slot);
  padding: 0;
  border: 1.5px dashed var(--color-chart-bar);
  border-radius: var(--radius-md);
  background: var(--color-surface-mute);
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
  cursor: pointer;
}

.photo-input__add:disabled {
  color: var(--color-text-mute);
  cursor: default;
}

.photo-input__add svg {
  width: var(--icon-size-rail);
  height: var(--icon-size-rail);
}

.photo-input svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.photo-input__item {
  position: relative;
  overflow: hidden;
  height: var(--size-photo-slot);
  border-radius: var(--radius-md);
  background: var(--color-surface-sub);
}

.photo-input__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-input__verified {
  position: absolute;
  bottom: var(--space-1);
  left: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-move-up-bg);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-bold);
  color: var(--color-success);
}

.photo-input__remove {
  position: absolute;
  top: var(--space-1);
  right: var(--space-1);
  display: grid;
  place-items: center;
  width: var(--size-remove-button);
  height: var(--size-remove-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-overlay);
  color: var(--color-text-inverse);
  cursor: pointer;
}

.photo-input__remove svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
}

.photo-input__error {
  margin: 0;
  font-size: var(--font-size-body-sm);
  color: var(--color-danger);
}

@media (max-width: 767px) {
  .photo-input__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>

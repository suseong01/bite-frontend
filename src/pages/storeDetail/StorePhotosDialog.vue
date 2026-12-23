<script setup lang="ts">
// FUNC-STORE-017 가게 상세(S04)의 리뷰 사진 전체 보기. 3열 격자이고 누르면 크게 본다. API-STORE-006
// 와이어프레임에 없어 사람이 정한 팝업이다.
import { onMounted, ref } from 'vue'

import { fetchStorePhotos } from '@/domains/store'
import { ApiError } from '@/shared/api'
import InfoDialog from '@/shared/components/InfoDialog.vue'
import PhotoViewer from '@/shared/components/PhotoViewer.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'

import { usePagedList } from '../usePagedList'

const props = defineProps<{ storeId: string }>()
const emit = defineEmits<{ close: [] }>()

// 크게 보다가 끝에 가까워지면 다음 사진을 미리 받는다
const PRELOAD = 3

const list = usePagedList(
  (page, size) => fetchStorePhotos(props.storeId, { page, size }),
  (photo) => photo.photoId,
)
const { items, totalCount, hasNext, loading, loadingMore, error, moreError } = list
const opened = ref<number | null>(null)

function messageOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : '알 수 없는 오류가 발생했습니다.'
}

function onMove(index: number) {
  if (index >= items.value.length - PRELOAD) void list.loadMore()
}

onMounted(() => list.reload())
</script>

<template>
  <InfoDialog open title="리뷰 사진 전체 보기" blurred class="photos-dialog" @close="emit('close')">
    <h2 class="photos__title">
      리뷰 사진 <span v-if="!loading && !error">{{ totalCount.toLocaleString() }}장</span>
    </h2>
    <LoadingState v-if="loading" class="photos__grid">
      <SkeletonBlock v-for="n in 9" :key="n" variant="rect" height="var(--size-detail-photo-row)" />
    </LoadingState>
    <ErrorState v-else-if="error" :message="messageOf(error)" @retry="list.reload()" />
    <EmptyState v-else-if="!items.length" message="리뷰 사진이 아직 없어요" />
    <template v-else>
      <div class="photos__grid">
        <button
          v-for="(photo, index) in items"
          :key="photo.photoId"
          type="button"
          class="photos__item"
          :aria-label="`리뷰 사진 ${index + 1} 크게 보기`"
          @click="opened = index"
        >
          <img :src="photo.url" alt="" loading="lazy" />
        </button>
      </div>
      <ErrorState v-if="moreError" :message="messageOf(moreError)" @retry="list.loadMore" />
      <button v-else-if="hasNext" type="button" class="photos__more" :disabled="loadingMore" @click="list.loadMore">
        {{ loadingMore ? '불러오는 중' : '사진 더 보기' }}
      </button>
    </template>
  </InfoDialog>
  <PhotoViewer
    v-if="opened !== null"
    :photos="items"
    :start="opened"
    :total="totalCount"
    @move="onMove"
    @close="opened = null"
  />
</template>

<!-- 팝업이 열린 동안 뒤의 가게 상세는 스크롤되지 않는다 -->
<style>
html:has(.photos-dialog[open]) {
  overflow: hidden;
}
</style>

<style scoped>
.photos-dialog {
  max-width: var(--size-photos-dialog);
}

.photos__title {
  margin: 0;
  font-size: var(--font-size-heading);
}

.photos__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-2);
}

.photos__item {
  aspect-ratio: 1;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  cursor: pointer;
}

.photos__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photos__more {
  align-self: center;
  height: var(--control-height-button);
  padding: 0 var(--space-7);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  cursor: pointer;
}
</style>

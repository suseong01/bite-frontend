<script setup lang="ts">
// S14 팔로우 (FUNC-FOLLOW-001, 002, 005). MY 위에 뜨는 팝업이고 주소는 `/my/follow`다.
// 디자인 기준: 와이어프레임 `팔로우 · 웹`. 모바일도 전체 화면 대신 같은 팝업을 쓴다(사람이 정함).
// 쓰는 API: API-FOLLOW-001, 002, 003, 004, 005
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import type { Me } from '@/domains/auth'
import { type FollowMember, FollowMemberRow } from '@/domains/follow'
import { ApiError } from '@/shared/api'
import InfoDialog from '@/shared/components/InfoDialog.vue'
import SlidingTabs from '@/shared/components/SlidingTabs.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'

import { isAuthCode } from '../useAction'
import { type FollowTab, useFollowList } from './useFollowList'

const NICKNAME_MAX = 30
const SEARCH_DELAY_MS = 300
const TABS: { key: FollowTab; label: string }[] = [
  { key: 'followers', label: '팔로워' },
  { key: 'followings', label: '팔로잉' },
]

const props = defineProps<{ me: Me }>()
const emit = defineEmits<{ close: []; counts: [patch: Pick<Me, 'followerCount' | 'followingCount'>] }>()

const router = useRouter()
const { tab, keyword, counts, list, action, show, toggle } = useFollowList(props.me.memberId, {
  followers: props.me.followerCount,
  followings: props.me.followingCount,
})
const { items, hasNext, loading, loadingMore, error, moreError } = list

const input = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

// v-model은 한글을 조합하는 동안 값이 바뀌지 않아 입력할 때마다 직접 넣는다
function onInput(event: Event) {
  input.value = (event.target as HTMLInputElement).value
  clearTimeout(timer)
  const next = input.value.trim()
  if (next) timer = setTimeout(() => show(tab.value, next), SEARCH_DELAY_MS)
  else show(tab.value, '')
}

function pickTab(next: FollowTab) {
  clearTimeout(timer)
  input.value = ''
  show(next, '')
}

const emptyMessage = computed(() => {
  if (keyword.value) return '검색 결과가 없어요'
  return tab.value === 'followers' ? '아직 나를 팔로우하는 사람이 없어요' : '팔로우한 리뷰어가 없어요'
})
const canExplore = computed(() => !keyword.value && tab.value === 'followers')

function messageOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : '알 수 없는 오류가 발생했습니다.'
}

function askLogin() {
  void router.replace({ path: '/my', query: { auth: 'login' } })
}

async function onToggle(member: FollowMember) {
  if (isAuthCode(await toggle(member))) askLogin()
}

watch([error, moreError], (causes) => {
  if (causes.some((cause) => cause instanceof ApiError && isAuthCode(cause.code))) askLogin()
})
watch(counts, ({ followers, followings }) => emit('counts', { followerCount: followers, followingCount: followings }))

onMounted(() => void list.reload())
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <InfoDialog open :title="`${me.nickname} 팔로우`" hide-title class="follow-dialog" @close="emit('close')">
    <div class="follow">
      <SlidingTabs :active="tab" mobile class="follow__tabs" role="tablist" aria-label="팔로우">
        <button
          v-for="item in TABS"
          :id="`follow-tab-${item.key}`"
          :key="item.key"
          type="button"
          role="tab"
          class="follow__tab"
          :class="{ 'follow__tab--on': tab === item.key }"
          :aria-selected="tab === item.key"
          aria-controls="follow-panel"
          @click="pickTab(item.key)"
        >
          {{ item.label }} {{ counts[item.key].toLocaleString() }}
        </button>
      </SlidingTabs>

      <label class="follow__search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          type="search"
          autocomplete="off"
          aria-label="닉네임 검색"
          placeholder="닉네임 검색"
          :maxlength="NICKNAME_MAX"
          :value="input"
          @input="onInput"
        />
      </label>

      <p v-if="action.error.value" class="follow__error" role="alert">{{ action.error.value }}</p>

      <div id="follow-panel" class="follow__panel" role="tabpanel" :aria-labelledby="`follow-tab-${tab}`">
        <LoadingState v-if="loading" class="follow__loading">
          <SkeletonBlock v-for="n in 4" :key="n" variant="rect" height="var(--size-icon-button)" />
        </LoadingState>
        <ErrorState v-else-if="error" :message="messageOf(error)" @retry="list.reload()" />
        <EmptyState
          v-else-if="!items.length"
          :message="emptyMessage"
          :action-label="canExplore ? '리뷰어 둘러보기' : undefined"
          :action-to="canExplore ? '/ranking' : undefined"
        >
          <template v-if="!keyword" #icon>
            <svg class="follow__empty-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
          </template>
        </EmptyState>
        <template v-else>
          <ul class="follow__list motion-fade">
            <li v-for="member in items" :key="member.memberId">
              <FollowMemberRow :member="member" :busy="action.busy.value" @toggle="onToggle(member)" />
            </li>
          </ul>
          <ErrorState v-if="moreError" :message="messageOf(moreError)" @retry="list.loadMore" />
          <button v-else-if="hasNext" type="button" class="follow__more" :disabled="loadingMore" @click="list.loadMore">
            {{ loadingMore ? '불러오는 중' : '더 보기' }}
          </button>
        </template>
      </div>
    </div>
  </InfoDialog>
</template>

<!-- 팝업이 열린 동안 뒤의 MY는 스크롤되지 않는다 (FUNC-FOLLOW-002) -->
<style>
html:has(.follow-dialog[open]) {
  overflow: hidden;
}
</style>

<style scoped>
.follow {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  letter-spacing: var(--letter-spacing-tight);
}

.follow__tabs {
  --sliding-line-color: var(--color-text);

  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid var(--color-border-sub);
}

.follow__tab {
  height: var(--control-height-field);
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-mute);
  cursor: pointer;
}

.follow__tab--on {
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
}

.follow__search {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--control-height-button);
  padding: 0 var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-surface-sub);
}

.follow__search:focus-within {
  outline: 2px solid var(--color-brand);
}

.follow__search svg {
  flex: none;
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: var(--color-text-mute);
  stroke-width: 2;
  stroke-linecap: round;
}

.follow__search input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: var(--font-size-body);
}

/* 아이폰은 16px보다 작은 입력창을 누르면 화면을 확대한다 */
@media (max-width: 767px) {
  .follow__search input {
    font-size: var(--font-size-title-sm);
  }
}

.follow__error {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  font-size: var(--font-size-body-sm);
}

/* 탭·검색마다 목록 길이가 달라도 팝업 크기가 흔들리지 않게 높이를 고정한다 */
.follow__panel {
  height: 45vh;
  padding-right: var(--space-3);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.follow__loading {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding-top: var(--space-4);
}

.follow__empty-icon {
  width: var(--space-10);
  height: var(--space-10);
  fill: none;
  stroke: var(--color-avatar-figure);
  stroke-width: 1.5;
  stroke-linecap: round;
}

.follow__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.follow__more {
  width: 100%;
  height: var(--control-height-button);
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.follow__more:disabled {
  color: var(--color-text-mute);
  cursor: default;
}
</style>

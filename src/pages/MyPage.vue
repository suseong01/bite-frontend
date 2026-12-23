<script setup lang="ts">
// S09 MY (FUNC-AUTH-005, 008, 009, 011, FUNC-MYP-011). 디자인 기준: 와이어프레임 `MY · 웹`/`MY · 모바일 웹`
// 쓰는 API: API-AUTH-003, 005, 006, 009, 010, 011, 014, 015, 016, API-MYP-012
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { fetchMe, logout, type Me, ProfileCard, ProfileEditDialog, useAuthStore, WithdrawDialog } from '@/domains/auth'
import { fetchRatingStats, RatingSummary } from '@/domains/myp'
import { ApiError } from '@/shared/api'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'

import FollowDialog from './my/FollowDialog.vue'
import { useLoad } from './useLoad'

/** 주소가 `/my/follow`면 팔로우 팝업(S14)을 연다 */
const props = defineProps<{ follow?: boolean }>()

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const me = useLoad(fetchMe)
const stats = useLoad(fetchRatingStats)

// 앱이 로그인 복구를 마친 뒤 화면을 띄우므로, 회원 정보가 없으면 API 응답을 기다리지 않고 바로 안내한다
// 재발급까지 실패하면 UNAUTHORIZED·TOKEN_EXPIRED가 그대로 온다
const loginRequired = computed(() => !auth.member || ['UNAUTHORIZED', 'TOKEN_EXPIRED'].includes(me.errorCode.value))

// 이 화면 위의 팝업에서 로그인하면 다시 불러온다
watch(
  () => auth.member,
  (member) => {
    if (!member || !loginRequired.value) return
    void me.load()
    void stats.load()
  },
)

const editOpen = ref(false)
const withdrawOpen = ref(false)
const logoutError = ref('')
const loggingOut = ref(false)

function applyChange(patch: Partial<Me>) {
  if (me.data.value) me.data.value = { ...me.data.value, ...patch }
  if (patch.nickname !== undefined) auth.updateMember({ nickname: patch.nickname })
  if (patch.profileImageUrl !== undefined) auth.updateMember({ profileImageUrl: patch.profileImageUrl })
}

function closeFollow() {
  // 팝업 안의 링크로 다른 화면에 가는 중이면 되돌리지 않는다
  if (!props.follow) return
  const back = (window.history.state as { back?: string } | null)?.back
  if (back?.split('?')[0] === '/my') router.back()
  else void router.replace('/my')
}

function leave() {
  auth.clear()
  void router.push('/')
}

async function signOut() {
  if (loggingOut.value) return
  loggingOut.value = true
  logoutError.value = ''
  try {
    await logout()
    leave()
  } catch (caught) {
    // 실패하면 Refresh 쿠키가 남아 있으므로 로그아웃된 것처럼 보이게 하지 않는다
    logoutError.value = caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.'
  } finally {
    loggingOut.value = false
  }
}

onMounted(() => {
  void me.load()
  void stats.load()
})
</script>

<template>
  <div class="my-page">
    <div class="my-page__inner">
      <header class="my-page__head">
        <h1 class="my-page__title">MY</h1>
        <div class="my-page__actions">
          <RouterLink to="/search" class="my-page__icon" aria-label="검색">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </RouterLink>
          <button type="button" class="my-page__icon" aria-label="알림" disabled>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
              <path d="M10 21h4" />
            </svg>
          </button>
          <button type="button" class="my-page__icon" aria-label="설정" disabled>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path
                d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"
              />
            </svg>
          </button>
        </div>
      </header>

      <EmptyState
        v-if="loginRequired"
        class="my-page__card"
        message="로그인이 필요해요"
        action-label="로그인"
        :action-to="{ path: route.path, query: { auth: 'login' } }"
      />
      <template v-else>
        <div class="my-page__profile">
          <LoadingState v-if="me.loading.value">
            <SkeletonBlock variant="rect" height="var(--size-my-avatar)" />
          </LoadingState>
          <ErrorState v-else-if="me.error.value" :message="me.error.value" @retry="me.load" />
          <ProfileCard v-else-if="me.data.value" :me="me.data.value" @edit="editOpen = true" />
        </div>

        <section class="my-page__rating" aria-labelledby="my-rating">
          <h2 id="my-rating" class="my-page__section-title">내 평점</h2>
          <LoadingState v-if="stats.loading.value">
            <SkeletonBlock variant="rect" height="var(--size-rating-chart)" />
          </LoadingState>
          <ErrorState v-else-if="stats.error.value" :message="stats.error.value" @retry="stats.load" />
          <RatingSummary v-else-if="stats.data.value" :stats="stats.data.value" />
        </section>

        <footer class="my-page__footer">
          <p v-if="logoutError" class="my-page__footer-error" role="alert">{{ logoutError }}</p>
          <button type="button" class="my-page__link" :disabled="loggingOut" @click="signOut">로그아웃</button>
          <span class="my-page__divider" aria-hidden="true" />
          <button type="button" class="my-page__link" :disabled="!me.data.value" @click="withdrawOpen = true">
            탈퇴하기
          </button>
        </footer>
      </template>
    </div>

    <template v-if="me.data.value">
      <FollowDialog v-if="follow" :me="me.data.value" @close="closeFollow" @counts="applyChange" />
      <ProfileEditDialog :open="editOpen" :me="me.data.value" @close="editOpen = false" @changed="applyChange" />
      <WithdrawDialog
        :open="withdrawOpen"
        :has-password="me.data.value.hasPassword"
        @close="withdrawOpen = false"
        @withdrawn="leave"
      />
    </template>
  </div>
</template>

<style scoped>
/* 값은 와이어프레임 `MY · 웹`/`MY · 모바일 웹` 보드 기준 */
.my-page {
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

.my-page__inner {
  max-width: calc(var(--size-my-width) + 2 * var(--page-gutter));
  margin: 0 auto;
  padding: var(--space-7) var(--page-gutter) var(--space-10);
}

.my-page__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-7) 0 var(--space-4);
}

.my-page__title {
  margin: 0;
  font-size: var(--font-size-my-title);
  line-height: var(--line-height-page-title);
}

.my-page__actions {
  display: flex;
  gap: var(--space-1);
}

.my-page__icon {
  display: grid;
  place-items: center;
  width: var(--size-icon-button);
  height: var(--size-icon-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text);
}

a.my-page__icon:hover {
  background: var(--color-surface-sub);
}

.my-page__icon svg {
  width: var(--icon-size-rail);
  height: var(--icon-size-rail);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.my-page__profile {
  padding: var(--space-4) 0 var(--space-8);
}

.my-page__rating {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
  padding: var(--space-8);
  border-radius: var(--radius-md);
  background: var(--color-surface-mute);
}

.my-page__section-title {
  margin: 0;
  font-size: var(--font-size-my-section);
}

.my-page__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--space-3);
  padding-top: var(--space-9);
}

.my-page__footer-error {
  width: 100%;
  margin: 0;
  text-align: center;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.my-page__link {
  padding: var(--space-2) var(--space-1);
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-mute);
  cursor: pointer;
}

.my-page__divider {
  width: 1px;
  height: var(--font-size-caption);
  background: var(--color-border);
}

/* 모바일: 회색 바탕 위에 흰 카드 */
@media (max-width: 767px) {
  .my-page {
    /* 하단 바 뒤까지 회색이 이어지게 한다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    min-height: 100dvh;
    margin-bottom: calc(-1 * var(--tabbar-height));
    padding-bottom: var(--tabbar-height);
    background: var(--color-surface-sub);
  }

  .my-page__inner {
    padding: 0 0 var(--space-7);
  }

  .my-page__head {
    padding: var(--space-4) var(--space-3) var(--space-3) var(--space-5);
  }

  .my-page__profile,
  .my-page__rating,
  .my-page__card {
    margin: var(--space-1) var(--space-4) 0;
    border-radius: var(--radius-section);
    background: var(--color-surface);
  }

  .my-page__profile {
    padding: var(--space-6) var(--space-5);
  }

  .my-page__rating {
    gap: var(--space-6);
    margin-top: var(--space-4);
    padding: var(--space-6) var(--space-5);
  }

  .my-page__footer {
    padding-top: var(--space-8);
  }
}
</style>

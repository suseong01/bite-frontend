<script setup lang="ts">
// 웹 헤더의 로그인한 계정 표시. 누르면 MY(S09)로 간다. FUNC-AUTH-003
import { useAuthStore } from '../stores/authStore'

const auth = useAuthStore()
</script>

<template>
  <RouterLink v-if="auth.member" to="/my" class="header-account">
    <span class="header-account__avatar">
      <img v-if="auth.member.profileImageUrl" :src="auth.member.profileImageUrl" alt="" />
      <svg v-else viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="9" r="5" />
        <path d="M2 24a10 10 0 0 1 20 0z" />
      </svg>
    </span>
    <span class="header-account__name">{{ auth.member.nickname }}</span>
  </RouterLink>
</template>

<style scoped>
.header-account {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--control-height-field);
  padding: 0 var(--space-4) 0 var(--space-1);
  border-radius: var(--radius-full);
  color: var(--color-text);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-semibold);
  text-decoration: none;
}

.header-account:hover {
  background: var(--color-surface-sub);
}

.header-account__avatar {
  display: flex;
  flex: none;
  align-items: flex-end;
  justify-content: center;
  width: var(--size-header-avatar);
  height: var(--size-header-avatar);
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-border-sub);
}

.header-account__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.header-account__avatar svg {
  width: 80%;
  height: 80%;
  fill: var(--color-avatar-figure);
}

.header-account__name {
  max-width: 10em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

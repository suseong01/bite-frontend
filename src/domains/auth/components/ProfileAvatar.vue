<script setup lang="ts">
// 원형 프로필 사진. 사진이 없으면 실루엣을 그린다. MY(S09)의 프로필과 회원 정보 수정 팝업에서 쓴다.
defineProps<{ url: string | null }>()
</script>

<template>
  <span class="profile-avatar">
    <img v-if="url" :src="url" alt="" />
    <svg v-else viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="9" r="5" />
      <path d="M2 24a10 10 0 0 1 20 0z" />
    </svg>
  </span>
</template>

<style scoped>
.profile-avatar {
  display: flex;
  flex: none;
  align-items: flex-end;
  justify-content: center;
  width: var(--size-my-avatar);
  height: var(--size-my-avatar);
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-border-sub);
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-avatar svg {
  width: 80%;
  height: 80%;
  fill: var(--color-avatar-figure);
}
</style>

<script setup lang="ts">
// FUNC-AUTH-008 내 프로필. 디자인 기준: 와이어프레임 `MY · 웹`/`MY · 모바일 웹`
import type { Me } from '../types/auth'

defineProps<{ me: Me }>()
defineEmits<{ edit: [] }>()
</script>

<template>
  <section class="profile-card" aria-label="내 프로필">
    <div class="profile-card__photo">
      <span class="profile-card__avatar">
        <img v-if="me.profileImageUrl" :src="me.profileImageUrl" alt="" />
        <svg v-else viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="9" r="5" />
          <path d="M2 24a10 10 0 0 1 20 0z" />
        </svg>
      </span>
      <button type="button" class="profile-card__camera" aria-label="프로필 사진 변경" @click="$emit('edit')">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      </button>
    </div>
    <RouterLink to="/my/follow" class="profile-card__link">
      <b class="profile-card__name">{{ me.nickname }}</b>
      <span class="profile-card__counts">
        <span
          >팔로워 <b>{{ me.followerCount }}</b></span
        >
        <span
          >팔로잉 <b>{{ me.followingCount }}</b></span
        >
      </span>
    </RouterLink>
    <button type="button" class="profile-card__edit" @click="$emit('edit')">수정</button>
  </section>
</template>

<style scoped>
.profile-card {
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

.profile-card__photo {
  position: relative;
  flex: none;
  width: var(--size-my-avatar);
  height: var(--size-my-avatar);
}

.profile-card__avatar {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-border-sub);
}

.profile-card__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-card__avatar svg {
  width: 80%;
  height: 80%;
  fill: var(--color-avatar-figure);
}

.profile-card__camera {
  position: absolute;
  right: 0;
  bottom: 0;
  display: grid;
  place-items: center;
  width: var(--size-avatar-badge);
  height: var(--size-avatar-badge);
  padding: 0;
  border: 2px solid var(--color-surface);
  border-radius: var(--radius-full);
  background: var(--color-text);
  cursor: pointer;
}

.profile-card__camera svg {
  width: 60%;
  height: 60%;
  fill: none;
  stroke: var(--color-text-inverse);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.profile-card__link {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  color: inherit;
  text-decoration: none;
}

.profile-card__name {
  overflow: hidden;
  font-size: var(--font-size-profile-name);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-card__counts {
  display: flex;
  gap: var(--space-3);
  font-size: var(--font-size-body-lg);
  color: var(--color-text-sub);
}

.profile-card__counts b {
  color: var(--color-text);
}

.profile-card__edit {
  flex: none;
  height: var(--size-chip-height);
  padding: 0 var(--space-6);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-surface-sub);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

@media (max-width: 767px) {
  .profile-card {
    gap: var(--space-4);
  }

  .profile-card__counts,
  .profile-card__edit {
    font-size: var(--font-size-body-sm);
  }

  .profile-card__edit {
    padding: 0 var(--space-5);
  }
}
</style>

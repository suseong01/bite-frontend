<script setup lang="ts">
// FUNC-FOLLOW-001, 002, 005 회원 한 줄(사진·닉네임·리뷰 수·팔로우 버튼). 디자인 기준: 와이어프레임 `팔로우 · 웹`
import type { FollowMember } from '../types/follow'

defineProps<{ member: FollowMember; busy: boolean }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <div class="member-row">
    <span class="member-row__avatar">
      <img v-if="member.profileImageUrl" :src="member.profileImageUrl" alt="" />
      <svg v-else viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="9" r="5" />
        <path d="M2 24a10 10 0 0 1 20 0z" />
      </svg>
    </span>
    <span class="member-row__text">
      <b class="member-row__name">{{ member.nickname }}</b>
      <span class="member-row__count">리뷰 {{ member.reviewCount.toLocaleString() }}개</span>
    </span>
    <button
      v-if="!member.isMe"
      type="button"
      class="member-row__button"
      :class="{ 'member-row__button--on': member.followedByMe }"
      :aria-pressed="member.followedByMe"
      :aria-label="`${member.nickname} 팔로우`"
      :disabled="busy"
      @click="$emit('toggle')"
    >
      {{ member.followedByMe ? '팔로잉' : '팔로우' }}
    </button>
  </div>
</template>

<style scoped>
.member-row {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) 0;
}

.member-row__avatar {
  display: flex;
  flex: none;
  align-items: flex-end;
  justify-content: center;
  width: var(--size-icon-button);
  height: var(--size-icon-button);
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-border-sub);
}

.member-row__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.member-row__avatar svg {
  width: 80%;
  height: 80%;
  fill: var(--color-avatar-figure);
}

.member-row__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.member-row__name {
  overflow: hidden;
  font-size: var(--font-size-body-lg);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.member-row__count {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.member-row__button {
  flex: none;
  height: var(--size-chip-height);
  padding: 0 var(--space-5);
  border: 1px solid var(--color-brand);
  border-radius: var(--radius-sm);
  background: var(--color-brand);
  color: var(--color-text-inverse);
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.member-row__button--on {
  border-color: var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
}

.member-row__button:hover {
  filter: var(--filter-hover);
}

.member-row__button:disabled {
  cursor: default;
}
</style>

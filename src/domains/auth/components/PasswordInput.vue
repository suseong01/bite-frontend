<script setup lang="ts">
// 비밀번호 입력칸 + 보기/숨기기
import { ref } from 'vue'

defineOptions({ inheritAttrs: false })
defineProps<{ label: string }>()
const model = defineModel<string>({ required: true })

const visible = ref(false)
</script>

<template>
  <div class="password-input">
    <input
      v-model="model"
      v-bind="$attrs"
      class="auth-form__input password-input__field"
      :type="visible ? 'text' : 'password'"
      :aria-label="label"
      :placeholder="label"
      maxlength="64"
    />
    <button type="button" class="password-input__toggle" :aria-pressed="visible" @click="visible = !visible">
      {{ visible ? '숨기기' : '보기' }}
    </button>
  </div>
</template>

<style scoped src="./auth-form.css"></style>
<style scoped>
.password-input {
  position: relative;
}

.password-input__field {
  padding-right: var(--space-10);
}

/* Edge의 기본 보기 아이콘은 아래 버튼과 겹쳐서 숨긴다 */
.password-input__field::-ms-reveal {
  display: none;
}

.password-input__toggle {
  position: absolute;
  top: 50%;
  right: var(--space-4);
  padding: var(--space-1);
  border: 0;
  background: transparent;
  color: var(--color-text-mute);
  font-size: var(--font-size-body-sm);
  cursor: pointer;
  transform: translateY(-50%);
}
</style>

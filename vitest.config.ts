import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

// vite.config.ts의 `@` 별칭을 그대로 이어받는다. 지금은 로직만 테스트하므로 환경은 node.
// 컴포넌트 테스트가 필요해지면 @vue/test-utils, jsdom을 추가하고 environment를 바꾼다.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
      exclude: [...configDefaults.exclude],
    },
  }),
)

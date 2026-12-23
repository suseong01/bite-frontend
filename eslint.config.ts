import type { Linter } from 'eslint'
import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import pluginOxlint from 'eslint-plugin-oxlint'
import skipFormatting from 'eslint-config-prettier/flat'

// To allow more languages other than `ts` in `.vue` files, uncomment the following lines:
// import { configureVueProject } from '@vue/eslint-config-typescript'
// configureVueProject({ scriptLangs: ['ts', 'tsx'] })
// More info at https://github.com/vuejs/eslint-config-typescript/#advanced-setup

// 도메인 간 import 규칙 (docs/architecture.md)
// - 같은 도메인 안은 상대 경로, 다른 도메인은 `@/domains/<도메인>`(index.ts)으로만 import한다.
// - no-restricted-imports는 같은 파일에 여러 설정이 겹치면 마지막 것만 적용되므로,
//   files 범위가 서로 겹치지 않게 (도메인 × 폴더 깊이)별로 나눠서 만든다.
const DOMAINS = ['auth', 'common', 'store', 'review', 'follow', 'ranking', 'award', 'myp', 'admin']
const ISOLATED_DOMAINS = ['auth', 'common'] // 다른 도메인을 import하지 않는 도메인
const MAX_DEPTH = 4 // src/domains/<도메인>/ 아래 폴더 깊이 (0 = 도메인 루트 파일)
const EXT = '{ts,mts,tsx,vue}'

const domainInternalImport = {
  group: ['@/domains/*/**'],
  message: '다른 도메인은 `@/domains/<도메인>`(index.ts)으로만 import하세요. 같은 도메인 안은 상대 경로를 쓰세요.',
}
const layerImports = {
  group: ['@/pages/**', '@/router/**'],
  message: 'domains/는 pages/, router/를 import할 수 없습니다.',
}

const domainImportRules: Linter.Config[] = DOMAINS.flatMap((domain) =>
  Array.from({ length: MAX_DEPTH }, (_, depth): Linter.Config => ({
    name: `app/import-rules/domains/${domain}/depth-${depth}`,
    files: [`src/domains/${domain}/${'*/'.repeat(depth)}*.${EXT}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ISOLATED_DOMAINS.includes(domain)
              ? { group: ['@/domains/**'], message: `${domain} 도메인은 다른 도메인을 import할 수 없습니다.` }
              : domainInternalImport,
            layerImports,
            {
              // 상대 경로로 도메인 밖으로 나가는 것(예: ../../review/api/x)도 막는다.
              group: [`${'../'.repeat(depth + 1)}**`],
              message: '상대 경로로 도메인 밖을 import할 수 없습니다. 도메인 밖은 `@/` 별칭을 쓰세요.',
            },
          ],
        },
      ],
    },
  })),
)

const importRules: Linter.Config[] = [
  ...domainImportRules,
  {
    name: 'app/import-rules/shared',
    files: [`src/shared/**/*.${EXT}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/domains/**', '@/pages/**', '@/router/**', '**/domains/**', '**/pages/**', '**/router/**'],
              message: 'shared/는 domains/, pages/, router/를 import할 수 없습니다.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'app/import-rules/pages-router',
    files: [`src/pages/**/*.${EXT}`, `src/router/**/*.${EXT}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/domains/*/**'],
              message: '도메인은 `@/domains/<도메인>`(index.ts)으로만 import하세요.',
            },
            {
              // 별칭(`@/domains/...`)은 허용하고, `./`·`../`로 시작하는 상대 경로만 막는다.
              regex: '^\\.{1,2}/(.*/)?domains(/|$)',
              message: '도메인은 상대 경로가 아니라 `@/domains/<도메인>` 별칭으로 import하세요.',
            },
          ],
        },
      ],
    },
  },
]

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
  },

  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**']),

  ...pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,

  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

  ...importRules,

  skipFormatting,
)

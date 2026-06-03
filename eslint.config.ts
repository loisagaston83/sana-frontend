import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import vue from 'eslint-plugin-vue'
import vueTsConfig from '@vue/eslint-config-typescript'
import vuePrettierConfig from '@vue/eslint-config-prettier'
import globals from 'globals'

export default tseslint.config(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: [
      '**/dist/**',
      '**/dist-ssr/**',
      '**/coverage/**',
      '**/node_modules/**',
      '**/.specify/**',
      '**/.claude/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs['flat/recommended'],
  ...vueTsConfig(),
  {
    name: 'app/typescript-overrides',
    files: ['**/*.{ts,mts,tsx,vue}'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    name: 'app/language-options',
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    name: 'app/perimeter-art-viii',
    files: ['**/*.{ts,mts,tsx,vue}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[property.name='roles']",
          message:
            'Perimetro Art. VIII: el acceso a `roles` del store solo se permite en features/auth/landing.ts. Ver ADR del perimetro.',
        },
      ],
    },
  },
  {
    name: 'app/perimeter-art-viii-exceptions',
    files: [
      'src/features/auth/landing.ts',
      'src/features/auth/stores/useAuthStore.ts',
      '**/*.spec.ts',
    ],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
  vuePrettierConfig,
)

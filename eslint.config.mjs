// @ts-check
import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// A folder of apps/mobile/src/ only uses the ones after it, so the rules of the shop never depend on a screen.
const LAYERS = ['parts', 'ui', 'state', 'api', 'device', 'domain'];

const layers = LAYERS.map((layer, i) => ({
  files: [`apps/mobile/src/${layer}/**`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: LAYERS.slice(0, i).map((above) => ({
          group: [`@/${above}`, `@/${above}/*`, `../${above}/*`],
          message: `src/${layer} cannot use src/${above}: see apps/mobile/README.md.`,
        })),
      },
    ],
  },
}));

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/.expo/**',
      '**/.expo-export-check/**',
      '**/coverage/**',
      '**/generated/**',
      '**/next-env.d.ts',
      '**/playwright-report/**',
      '**/test-results/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node } },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      eqeqeq: ['error', 'smart'],
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
    },
  },
  {
    // The documentation site: scripts for the browser, beside the ones that build it.
    files: ['docs/site/**/*.{js,mjs}'],
    languageOptions: { globals: { ...globals.browser, mermaid: 'readonly' } },
  },
  {
    files: ['apps/web/**/*.{ts,tsx}', 'apps/mobile/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
    settings: { next: { rootDir: 'apps/web' } },
  },
  {
    // NestJS injects constructor parameters by their runtime type, so these imports must stay values.
    files: ['apps/api/src/**/*.ts'],
    rules: { '@typescript-eslint/consistent-type-imports': 'off' },
  },
  {
    files: ['**/prisma/seed.ts', '**/scripts/**', 'examples/**'],
    rules: { 'no-console': 'off' },
  },
  {
    // Expo loads these with `require`.
    files: ['apps/mobile/plugins/*.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  ...layers.slice(1),
  prettier,
);

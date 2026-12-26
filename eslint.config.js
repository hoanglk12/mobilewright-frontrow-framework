import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      'apps/**',
      'dist/**',
      'test-results/**',
      'playwright-report/**',
      'mobilewright-report/**',
      'blob-report/**',
      'all-blob-reports/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.property.name='waitForTimeout']",
          message:
            'Do not use waitForTimeout(); rely on Mobilewright auto-waiting locators and retrying assertions.',
        },
        {
          selector: 'Literal[value=/^(xpath=|\\/\\/)/i]',
          message: 'Do not use XPath selectors; follow the locator hierarchy in AGENTS.md.',
        },
      ],
    },
  },
  eslintConfigPrettier,
);

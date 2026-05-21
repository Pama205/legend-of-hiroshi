import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  prettierConfig,
  {
    languageOptions: {
      parserOptions: {
        project: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // TypeScript strict
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/explicit-function-return-type': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],

      // No console.log in production code — use Logger
      'no-console': 'error',

      // Enforce naming conventions
      '@typescript-eslint/naming-convention': [
        'error',
        // Classes: PascalCase
        { selector: 'class', format: ['PascalCase'] },
        // Interfaces: PascalCase, no I prefix
        { selector: 'interface', format: ['PascalCase'], custom: { regex: '^(?!I[A-Z])', match: true } },
        // Type aliases: PascalCase
        { selector: 'typeAlias', format: ['PascalCase'] },
        // Enum members: SCREAMING_SNAKE_CASE
        { selector: 'enumMember', format: ['UPPER_CASE'] },
        // Variables/properties: camelCase or UPPER_CASE for constants
        { selector: 'variable', format: ['camelCase', 'UPPER_CASE', 'PascalCase'] },
      ],
    },
  },
  {
    // Ignore non-source files
    ignores: ['dist/**', 'node_modules/**', '*.config.*'],
  }
);

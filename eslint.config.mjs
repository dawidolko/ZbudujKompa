/* eslintConfig: eslint-config-next 16 ships a ready-made flat config, so the FlatCompat shim is not needed.
   A static export has no image optimizer - <img> with pre-built AVIF/WebP variants is a deliberate choice
   here. */
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const eslintConfig = [
  {
    ignores: [
      'out/**',
      '.next/**',
      'node_modules/**',
      'legacy/**',
      'next-env.d.ts',
      'public/support/**',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      '@next/next/no-img-element': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
];

export default eslintConfig;

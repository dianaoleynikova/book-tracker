import globals from 'globals';
export default [
  { ignores: ['dist/**', 'node_modules/**'] },
  {
    files: ['**/*.js'],
    languageOptions: { globals: globals.node },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^(req|res|next)$' }],
      eqeqeq: 'error',
      'no-unreachable': 'error',
    },
  },
];

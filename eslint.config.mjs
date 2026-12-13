import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'www/**/*', 'server.js']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];

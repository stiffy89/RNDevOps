// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // eslint-config-expo already enables eslint-plugin-react-hooks' recommended
    // rules, including the React Compiler ones (purity, refs, immutability,
    // set-state-in-effect, ...). Missing effect dependencies are only a warning
    // there; make them an error so they fail CI.
    rules: {
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/refs' : 'error'
    },
  },
]);

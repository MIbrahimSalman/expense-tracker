// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    rules: {
      // import/no-unresolved uses default settings (no overrides needed — all packages are now explicit deps)

      // react-native-reanimated shared values (.value = ...) are intentionally mutable.
      // The React Compiler rule incorrectly flags them.
      "react-hooks/immutability": "off",

      // setState in useEffect is flagged by React Compiler; pre-existing template issue.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
]);

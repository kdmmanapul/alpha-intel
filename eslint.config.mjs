import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "android/**",
    "ios/**",
    "capacitor-web/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // These existing effects intentionally synchronize local UI state with props/browser APIs.
      "react-hooks/set-state-in-effect": "off",
      // `const { secret: _hidden, ...safe } = row` is how secrets are stripped
      // before data reaches members; a leading underscore marks "unused on purpose".
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
]);

export default eslintConfig;

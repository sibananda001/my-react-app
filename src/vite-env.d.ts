/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_ADD_TO_CART_PATH?: string;
  readonly VITE_CHECKOUT_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

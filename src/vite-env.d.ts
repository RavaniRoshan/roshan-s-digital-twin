/// <reference types="vite/client" />

interface Window {
  /** Defined by the inline boot script in index.html; absent if that script is stripped. */
  __bootDone?: () => void;
}

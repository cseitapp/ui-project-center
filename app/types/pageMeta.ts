declare module "#app" {
  interface PageMeta {
    // Menu PATH that grants access to this page (see middleware/menu.ts).
    menuPath?: string;
  }
}

export {};

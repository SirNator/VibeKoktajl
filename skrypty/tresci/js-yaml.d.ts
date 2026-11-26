// Opis typów tylko dla tej części biblioteki, której używamy (paczka nie ma własnych typów).
declare module 'js-yaml' {
  const yaml: {
    load(zawartosc: string, opcje: { schema: unknown }): unknown;
    FAILSAFE_SCHEMA: unknown;
  };
  export default yaml;
}

'use client';

import { useSyncExternalStore } from 'react';

const bezZmian = () => () => {};

/** Fałsz, dopóki kod nie działa w przeglądarce. Do tego czasu formularzy nie wolno wysyłać. */
export const useGotowy = () => useSyncExternalStore(bezZmian, () => true, () => false);

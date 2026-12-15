"use client";

import { useSyncExternalStore } from "react";
import { todayStr } from "@/lib/dashboard/calculations";

const subscribeNoop = () => () => {};
const getServerToday = () => "";

export function useTodayStr(): string {
  return useSyncExternalStore(subscribeNoop, todayStr, getServerToday);
}

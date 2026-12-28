"use client";

import { useEffect } from "react";
import { clearBag } from "./bag";

/** Empties the bag once an order is paid. */
export function EmptyBag() {
  useEffect(() => clearBag(), []);
  return null;
}

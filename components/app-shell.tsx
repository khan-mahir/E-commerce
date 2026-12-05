// components/app-shell.tsx
"use client";
import { useEffect, useRef } from "react";
import { mount } from "./commerce";
import { data } from "../lib/data";
export default function AppShell() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (host.current) return mount(host.current, data);
  }, []);
  return (
    <div ref={host} className="site">
      <div className="wrap loading" role="status">
        Loading ShopMate…
        <div className="skeleton" aria-hidden="true" />
      </div>
    </div>
  );
}

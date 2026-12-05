"use client";

import { useEffect, useState } from "react";
import { UsersRound } from "lucide-react";
import { automatedAgentPattern, visitorIdPattern } from "@/lib/visitor-request";
import styles from "./VisitorCounter.module.css";

const formatCount = new Intl.NumberFormat("en-US");

// One read/write transaction serializes the first visit even across newly opened tabs.
function browserId(): Promise<string> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => finish("cookie"), 2000);
    let closed = false;
    function finish(id: string) {
      closed = true;
      window.clearTimeout(timer);
      resolve(id);
    }
    try {
      const open = indexedDB.open("portfolio-visitor", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("profile");
      open.onerror = open.onblocked = () => finish("cookie");
      open.onsuccess = () => {
        const db = open.result;
        if (closed) { db.close(); return; }
        try {
          const transaction = db.transaction("profile", "readwrite");
          const store = transaction.objectStore("profile");
          let id = "cookie";
          transaction.onabort = () => { db.close(); finish("cookie"); };
          transaction.oncomplete = () => { db.close(); finish(id); };
          const read = store.get("id");
          read.onsuccess = () => {
            if (typeof read.result === "string" && visitorIdPattern.test(read.result)) {
              id = read.result;
            } else if (typeof crypto.randomUUID === "function") {
              id = crypto.randomUUID();
              store.put(id, "id");
            }
          };
        } catch {
          db.close();
          finish("cookie");
        }
      };
    } catch {
      finish("cookie");
    }
  });
}

async function requestCount(signal: AbortSignal, id?: string) {
  const response = await fetch("/api/visitors", {
    method: id ? "POST" : "GET",
    headers: id ? { "X-Atlas-Visitor": id } : undefined,
    credentials: "same-origin",
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error("Visitor counter unavailable");
  const { count } = await response.json();
  if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid visitor count");
  return count as number;
}

export default function VisitorCounter() {
  const [count, setCount] = useState<number | "unavailable" | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    let started = false;
    function visible() {
      return document.visibilityState === "visible" && !(document as Document & { prerendering?: boolean }).prerendering;
    }
    async function load() {
      if (started || !visible()) return;
      started = true;
      const automated = navigator.webdriver || automatedAgentPattern.test(navigator.userAgent);
      const id = automated ? undefined : await browserId();
      if (controller.signal.aborted) return;
      if (!visible()) { started = false; return; }
      const signal = controller.signal;
      const timeout = window.setTimeout(() => controller.abort(), 10000);
      try {
        let next: number;
        try {
          next = await requestCount(signal, id);
        } catch (error) {
          if (!id || signal.aborted) throw error;
          next = await requestCount(signal);
        }
        if (!disposed) setCount(next);
      } catch {
        if (!disposed) setCount("unavailable");
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void load();
    document.addEventListener("visibilitychange", load);
    document.addEventListener("prerenderingchange", load);
    return () => {
      disposed = true;
      controller.abort();
      document.removeEventListener("visibilitychange", load);
      document.removeEventListener("prerenderingchange", load);
    };
  }, []);

  return (
    <span className={styles.counter} role="status" aria-live="polite" aria-atomic="true">
      <UsersRound size={14} strokeWidth={1.5} aria-hidden="true" />
      {typeof count === "number" ? (
        <span><strong>{formatCount.format(count)}</strong> {count === 1 ? "visitor" : "visitors"}</span>
      ) : (
        <span>{count === null ? "Loading visitor count…" : "Visitor count unavailable"}</span>
      )}
    </span>
  );
}

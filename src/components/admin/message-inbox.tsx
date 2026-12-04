"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { markMessageRead, removeMessage } from "@/lib/actions/admin";
import { formatWhen } from "@/lib/format";
import type { ContactMessage } from "@/lib/types";

export function MessageInbox({ messages }: { messages: ContactMessage[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  if (messages.length === 0) return <p className="text-sm text-cocoa">No messages yet.</p>;

  return (
    <div className="space-y-3">
      {messages.map((message) => (
        <article key={message.id} className={`rounded-3xl p-4 ring-1 ring-chocolate/10 ${message.read ? "bg-white" : "bg-blush/40"}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{message.name}</p>
              <p className="text-xs text-cocoa">{message.phone}{message.email ? ` · ${message.email}` : ""} · {formatWhen(message.createdAt)}</p>
            </div>
            <div className="flex gap-3 text-xs font-semibold">
              {!message.read ? (
                <button type="button" disabled={pending} onClick={() => startTransition(async () => { await markMessageRead(message.id); router.refresh(); })}>
                  Mark read
                </button>
              ) : null}
              <button type="button" disabled={pending} className="text-petal" onClick={() => startTransition(async () => { await removeMessage(message.id); router.refresh(); })}>
                Delete
              </button>
            </div>
          </div>
          <p className="mt-2 text-sm leading-6">{message.body}</p>
        </article>
      ))}
    </div>
  );
}

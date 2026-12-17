"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { createPost } from "@/app/actions";
import { Submit } from "@/components/forms";

export function PostBox({ communityId, canPost, signedIn }: { communityId: number; canPost: boolean; signedIn: boolean }) {
  const [state, action] = useActionState<{ ok: true } | { ok: false; error: string } | null, FormData>(createPost, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok) ref.current?.reset(); }, [state]);

  if (!signedIn) return <div className="px-5 py-4 border-b border-line flex flex-wrap items-center justify-between gap-3"><p className="text-muted">Log in to ask the group.</p><Link href="/login?next=/community" className="btn-dark min-h-[44px]">Log in</Link></div>;
  if (!canPost) return <p className="px-5 py-4 border-b border-line text-muted">Join this group to post.</p>;

  return (
    <form ref={ref} action={action} className="grid gap-2.5 px-5 py-4 border-b border-line">
      <input type="hidden" name="community_id" value={communityId} />
      <label htmlFor="ask" className="text-sm font-bold">Ask the group</label>
      <textarea id="ask" name="body" rows={2} required minLength={3} maxLength={2000} placeholder="e.g. Is ECE at NIT Calicut better than CSE at NIT Patna?" className="input py-3 resize-y" />
      <div className="flex justify-between items-center gap-2.5 flex-wrap">
        <span className="text-[13px] text-muted">{state && !state.ok ? state.error : "Be kind. No personal numbers or paid promotions."}</span>
        <Submit className="btn-dark min-h-[44px]">Post</Submit>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Share action for the closing section. Uses the phone's share sheet
 * (WhatsApp and friends) where available, and falls back to copying
 * the invitation link.
 */
export function ShareButton({ coupleNames }: { coupleNames: string }) {
  const [status, setStatus] = useState<string>("");

  async function handleShare() {
    const url = window.location.href;
    const shareData = {
      title: `${coupleNames} · Wedding Invitation`,
      text: `You are invited to celebrate with ${coupleNames}.`,
      url,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setStatus("");
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus("Invitation link copied.");
    } catch {
      // Guest dismissed the share sheet, or clipboard was unavailable.
      setStatus("");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button type="button" variant="secondary" onClick={handleShare}>
        Share this invitation
      </Button>
      <p role="status" aria-live="polite" className="min-h-5 text-sm text-ink">
        {status}
      </p>
    </div>
  );
}
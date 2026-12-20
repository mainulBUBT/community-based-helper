"use client";

import type { ReactNode } from "react";
import { SubmitPriceDialog } from "./SubmitPriceDialog";

// সার্ভার কম্পোনেন্ট থেকে render-prop ফাংশন পাঠানো যায় না, তাই বোতামের ভেতরের অংশ children হিসেবে নিই
export function SubmitPriceButton({ className, children }: { className: string; children: ReactNode }) {
  return (
    <SubmitPriceDialog
      trigger={(open) => (
        <button type="button" onClick={open} className={className}>
          {children}
        </button>
      )}
    />
  );
}

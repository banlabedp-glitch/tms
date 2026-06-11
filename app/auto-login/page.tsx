
"use client";

import { Suspense } from "react";
import AutoLoginInner from "./AutoLoginInner";

export default function Page() {
  return (
    <Suspense fallback={<div>Logging you in...</div>}>
      <AutoLoginInner />
    </Suspense>
  );
}

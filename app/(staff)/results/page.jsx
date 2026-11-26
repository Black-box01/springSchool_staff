"use client";

import { Suspense } from "react";
import Result from "../../../src/pages_components/Result.jsx";
import ScopeGate from "../../../src/components/ScopeGate.jsx";

// Teacher-safe result workflows — the class picker, student fetches, export
// and all-results review are limited to the teacher's assignment (see
// Result.jsx and AllResultsReview.jsx). Publishing stays in the admin portal;
// ScopeGate prunes pickers and writeGuard rejects out-of-scope uploads.
// Result reads ?class= deep links via useSearchParams, which must sit inside a
// Suspense boundary under the app router.
export default function Route() {
  return (
    <ScopeGate>
      <Suspense fallback={<div className="ap-loading"><div className="ap-spinner" /> Loading results…</div>}>
        <Result />
      </Suspense>
    </ScopeGate>
  );
}
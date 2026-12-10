import { Suspense, useState, type ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { hasPrivateAccess } from "@/lib/private-access"
import { LazyPrivateAccessDialog } from "@/components/site/private-access-dialog.lazy"

/**
 * Gate for a private client-demo page reached directly (shared link, reload,
 * new tab). Until unlocked it renders nothing behind an open password modal,
 * so the gated content stays unmounted. Cancelling goes back to /work.
 * Clicks from the Home/Work rows ask in place instead (EditorialRows), so
 * visitors usually arrive here already unlocked.
 *
 * Not real security: see src/lib/private-access.ts.
 */
export function PasswordGate({ children, caseStudyName }: { children: ReactNode; caseStudyName?: string }) {
  const [authed, setAuthed] = useState(hasPrivateAccess)
  const navigate = useNavigate()

  if (authed) return <>{children}</>

  return (
    <>
      <section aria-hidden="true" className="min-h-[70vh]" />
      <Suspense fallback={null}>
        <LazyPrivateAccessDialog
          open
          caseStudyName={caseStudyName}
          onUnlock={() => setAuthed(true)}
          onOpenChange={(open) => {
            if (!open) navigate("/work")
          }}
        />
      </Suspense>
    </>
  )
}

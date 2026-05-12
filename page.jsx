"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";

export default function ConsentPage() {
  const router = useRouter();
  const [dataRightsAccepted, setDataRightsAccepted] = useState(false);
  const [hipaaAuthorizationAccepted, setHipaaAuthorizationAccepted] = useState(false);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const canContinue = dataRightsAccepted && hipaaAuthorizationAccepted && !isSaving;

  useEffect(() => {
    let isMounted = true;

    async function redirectIfComplete() {
      const response = await fetch("/api/consents");

      if (!response.ok || !isMounted) {
        return;
      }

      const payload = await response.json();

      if (payload?.consent) {
        router.push("/intake");
      }
    }

    redirectIfComplete();

    return () => {
      isMounted = false;
    };
  }, [router]);

  async function saveConsent() {
    if (!dataRightsAccepted || !hipaaAuthorizationAccepted) {
      setError("Please agree to both consent items before continuing.");
      return;
    }

    setIsSaving(true);
    setError("");

    const response = await fetch("/api/consents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataRightsAccepted, hipaaAuthorizationAccepted }),
    });

    if (!response.ok) {
      setIsSaving(false);
      setError("Consent could not be saved. Please try again.");
      return;
    }

    router.push("/intake");
  }

  return (
    <main className="consent-shell">
      <SignedOut>
        <section className="consent-card">
          <p className="eyebrow">Secure access</p>
          <h1>Please sign in to continue</h1>
          <p className="consent-note">Consent is connected to your account so it can be stored securely.</p>
          <SignInButton mode="modal">
            <button className="primary-action consent-submit">Sign in</button>
          </SignInButton>
        </section>
      </SignedOut>

      <SignedIn>
        <section className="consent-card">
          <div className="consent-header">
            <div>
              <p className="eyebrow">Required consent</p>
              <h1>Review how Voithos360 may use your information</h1>
            </div>
          </div>

          <div className="consent-grid">
            <label className="consent-panel consent-choice">
              <span className="consent-choice-header">
                <input
                  type="checkbox"
                  checked={dataRightsAccepted}
                  onChange={(event) => setDataRightsAccepted(event.target.checked)}
                />
                <span>
                  <strong>General data rights and usage</strong>
                  <small>Required</small>
                </span>
              </span>
              <p>
                I allow Voithos360 to collect and use the information I enter, connect, upload, or approve so it can organize my care, prepare visit questions, estimate costs, send reminders, and share updates with people I choose.
              </p>
            </label>

            <label className="consent-panel consent-choice">
              <span className="consent-choice-header">
                <input
                  type="checkbox"
                  checked={hipaaAuthorizationAccepted}
                  onChange={(event) => setHipaaAuthorizationAccepted(event.target.checked)}
                />
                <span>
                  <strong>HIPAA authorization</strong>
                  <small>Required</small>
                </span>
              </span>
              <p>
                I authorize my health care providers, health plans, pharmacies, labs, and patient portals to share my health information with Voithos360 for care coordination and patient advocacy.
              </p>
            </label>
          </div>

          <p className="auth-error" role="alert">{error}</p>
          <button className="primary-action consent-submit" disabled={!canContinue} onClick={saveConsent}>
            {isSaving ? "Saving..." : "Continue to Voithos360"}
          </button>
          <p className="consent-note">Prototype language only. Production consent text should be reviewed by legal and compliance counsel.</p>
        </section>
      </SignedIn>
    </main>
  );
}

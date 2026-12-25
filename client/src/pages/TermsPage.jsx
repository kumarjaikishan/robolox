import { ArrowLeft, FileText, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const SECTIONS = [
  {
    title: '1. No Purchase or Subscription Required',
    body: 'Participation in any DropZone giveaway is completely free. No purchase, payment, donation, or YouTube channel subscription, like, or comment is required to enter or win.',
  },
  {
    title: '2. YouTube Disclaimer',
    body: 'These giveaways are independently operated by the Doz Playz channel owner and Webnex Labs. YouTube is not a sponsor, endorser, or administrator of any drop, and entrants release YouTube from any liability related to participation.',
  },
  {
    title: '3. How Winners Are Selected',
    body: 'Winners are determined strictly on a first-come, first-served basis by the server timestamp (to the second) when a valid code is received while the drop is unlocked and open, up to the configured slot limit.',
  },
  {
    title: '4. Fair Play & Eligibility',
    body: 'Each person may claim only one slot per drop. Automated bots, scripted submissions, duplicate accounts, or abusive attempts are disqualified and rate-limited. If you are under 18, please participate with a parent or guardian’s permission.',
  },
  {
    title: '5. Reward Delivery & Verification',
    body: 'The channel owner uses the contact method you provided (Discord ID, Email, or Contact Number) to deliver rewards after winners are announced. Invalid or unreachable contact details may result in forfeiting the slot.',
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="neu-btn inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to DropZone</span>
        </Link>
      </div>

      <section className="neu-card relative overflow-hidden rounded-xl p-5 sm:p-6">
        <div className="h-[2px] w-full bg-gradient-to-r from-rose-500 via-rose-500/45 to-transparent absolute top-0 left-0" />

        <div className="neu-divider-b flex items-start gap-3.5 pb-4">
          <div className="neu-icon-well flex h-11 w-11 shrink-0 items-center justify-center rounded-lg neu-text-no">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider neu-text-no">
              Official Contest Rules
            </span>
            <h1 className="font-display mt-0.5 text-xl font-bold tracking-tight neu-text-primary">
              Terms &amp; Conditions
            </h1>
            <p className="mt-1 text-xs neu-text-secondary">
              Last updated: December 2026 • DropZone by Webnex Labs
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3.5">
          {SECTIONS.map((sec) => (
            <div
              key={sec.title}
              className="neu-inset-sm rounded-lg p-4"
            >
              <h2 className="font-display text-sm font-bold neu-text-primary">
                {sec.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed neu-text-secondary">
                {sec.body}
              </p>
            </div>
          ))}

          <div className="neu-inset-amber flex items-start gap-2.5 rounded-lg p-3.5 text-xs font-medium neu-text-amber">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              By submitting a drop code on this platform, you agree to these Official Contest Rules.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

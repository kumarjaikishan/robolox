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
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-rose-500/40 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to DropZone</span>
        </Link>
      </div>

      <section className="relative overflow-hidden rounded-lg border border-zinc-800/90 bg-[#0d0d10]/90 p-5 sm:p-6">
        <div className="h-[2px] w-full bg-gradient-to-r from-rose-600 via-rose-500/60 to-transparent absolute top-0 left-0" />

        <div className="flex items-start gap-3 border-b border-zinc-800/80 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-rose-400">
              Official Contest Rules
            </span>
            <h1 className="font-display mt-0.5 text-xl font-bold tracking-tight text-zinc-100">
              Terms &amp; Conditions
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Last updated: December 2026 • DropZone by Webnex Labs
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {SECTIONS.map((sec) => (
            <div
              key={sec.title}
              className="rounded-md border border-zinc-800/80 bg-zinc-950/60 p-4"
            >
              <h2 className="font-display text-sm font-bold text-zinc-100">
                {sec.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                {sec.body}
              </p>
            </div>
          ))}

          <div className="flex items-start gap-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              By submitting a drop code on this platform, you agree to these Official Contest Rules.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

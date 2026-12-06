import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const SECTIONS = [
  {
    title: '1. Minimum Data Collection',
    body: 'We collect only the minimum information needed to identify and contact giveaway winners: your Name / Gamer Tag and at least one optional contact method of your choice (Discord ID, Email Address, or Contact Number). Phone numbers and emails are completely optional.',
  },
  {
    title: '2. Younger Audience Protection',
    body: 'Because many gaming viewers are young, we do not require a phone number. Viewers may use a Discord ID or a parent/guardian-supervised email instead. We never knowingly request sensitive personal documents or financial information.',
  },
  {
    title: '3. Public Display & Masking',
    body: 'On the public Live Registered Entries board, only your chosen display Name / Gamer Tag, serial number, timestamp, and masked contact info are shown. Full contact details are visible only to the channel owner for reward delivery.',
  },
  {
    title: '4. Local Browser Storage',
    body: 'Your profile details and theme preference are saved locally in your browser (localStorage) for convenience so you do not have to re-type them on every drop. You can edit or clear them anytime.',
  },
  {
    title: '5. No Selling or Third-Party Sharing',
    body: 'Your contact details are never sold, rented, or shared with third-party marketers. They are used solely for administering DropZone giveaways and delivering prizes.',
  },
];

export default function PrivacyPage() {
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-emerald-400">
              Data &amp; Viewer Safety
            </span>
            <h1 className="font-display mt-0.5 text-xl font-bold tracking-tight text-zinc-100">
              Privacy Policy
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

          <div className="flex items-start gap-2.5 rounded-md border border-zinc-800 bg-zinc-950/60 p-3.5 text-xs text-zinc-400">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>
              Want your entry removed from a past drop? Contact the channel owner on YouTube or Discord and your record will be deleted.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

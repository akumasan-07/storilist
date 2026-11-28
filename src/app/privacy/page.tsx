import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, Database, Mail, Trash2, Globe } from "lucide-react";
import Container from "@/components/Container";

export const metadata: Metadata = {
  title: "Privacy Policy | StoriList",
  description: "Information about data privacy, collection, and storage on StoriList.",
};

export default function PrivacyPage() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

  return (
    <div className="py-8 sm:py-16">
      <Container>
        {/* Back navigation */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="mx-auto max-w-3xl space-y-10">
          {/* Main heading */}
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
              Privacy Policy
            </h1>
            <p className="mt-2 text-xs font-medium text-subtle-foreground">
              Last updated: November 28, 2026
            </p>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
              StoriList is a personal media tracking app designed to respect your privacy.
              This policy explains what data we collect, how it is used, and how your information is protected.
            </p>
          </div>

          {/* Core Philosophy Notice */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-xs">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">No Ads, No Selling, No Tracking</h2>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  StoriList is a non-commercial, personal project. We do not display advertisements,
                  do not sell or rent personal information to third parties, and do not use third-party analytics trackers.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Data Collected */}
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Database className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-foreground">Data We Collect</h2>
            </div>
            <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
              <p>When you create an account and use StoriList, we collect only the information necessary to provide the service:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-foreground">Account Information:</strong> Your chosen username and email address.
                </li>
                <li>
                  <strong className="text-foreground">Authentication Credentials:</strong> Passwords are encrypted and hashed by Supabase Auth using industry-standard cryptographic algorithms. We never see, store, or have access to plain-text passwords.
                </li>
                <li>
                  <strong className="text-foreground">Personal Library Data:</strong> Titles you track, progress status (Planned, In Progress, Completed, Dropped), progress counters, personal ratings, and notes you choose to write.
                </li>
              </ul>
            </div>
          </div>

          {/* Section: Purpose & Use */}
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-foreground">How We Use Your Data</h2>
            </div>
            <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
              <p>Your data is used solely to operate StoriList:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Authenticating your login sessions and protecting your account.</li>
                <li>Maintaining and displaying your personal media library and tracking history across devices.</li>
                <li>Sending essential transactional emails (e.g. account verification or password reset links).</li>
              </ul>
            </div>
          </div>

          {/* Section: Hosting & Third Parties */}
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Globe className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-foreground">Hosting &amp; External Services</h2>
            </div>
            <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
              <p>
                <strong className="text-foreground">Infrastructure:</strong> StoriList is hosted on Vercel (application hosting) and Supabase (managed PostgreSQL database and authentication). Data is encrypted in transit via TLS and at rest.
              </p>
              <p>
                <strong className="text-foreground">Catalogue Providers:</strong> We fetch media metadata and cover images from The Movie Database (TMDB), MyAnimeList (MAL), and Open Library. All provider requests are executed strictly server-side by our backend application. <strong className="text-foreground">No user personal data</strong> (such as your username, email, IP address, or tracking activity) is ever transmitted to these external providers.
              </p>
            </div>
          </div>

          {/* Section: Data Retention & Deletion */}
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-foreground">Data Retention &amp; Deletion</h2>
            </div>
            <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
              <p>
                You retain complete control over your data. You may edit or remove any individual library entry at any time directly through the app interface.
              </p>
              <p>
                If you wish to permanently delete your account and all associated personal data from our database, you can submit a deletion request to the contact below. Verified account deletion requests are processed promptly, and all associated library entries and authentication records are permanently purged.
              </p>
            </div>
          </div>

          {/* Section: Contact */}
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-foreground">Contact &amp; Requests</h2>
            </div>
            <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
              <p>
                For questions regarding this Privacy Policy, data requests, or to request account deletion:
              </p>
              {contactEmail ? (
                <p>
                  You can reach the app administrator directly at:{" "}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {contactEmail}
                  </a>
                </p>
              ) : (
                <p className="text-muted-foreground italic">
                  Contact details are available from the app owner.
                </p>
              )}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

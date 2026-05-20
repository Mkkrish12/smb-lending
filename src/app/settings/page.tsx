export default function SettingsPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Settings
      </h1>
      <section className="mt-6 max-w-3xl rounded-2xl border border-[var(--brand-border)] bg-white p-6 shadow-sm">
        <h2 className="font-display text-5xl font-bold tracking-tight text-[var(--brand-primary)]">
          Manikandan Ponperumal
        </h2>
        <p className="mt-4 text-base text-[var(--brand-muted)]">
          Email:{" "}
          <a
            className="text-[var(--brand-primary)] underline underline-offset-2"
            href="mailto:manikandankrish12@gmail.com"
          >
            manikandankrish12@gmail.com
          </a>
        </p>
        <p className="mt-2 text-base text-[var(--brand-muted)]">
          Linkedin:{" "}
          <a
            className="text-[var(--brand-primary)] underline underline-offset-2"
            href="https://www.linkedin.com/in/manikandan-p-/"
            target="_blank"
            rel="noreferrer"
          >
            https://www.linkedin.com/in/manikandan-p-/
          </a>
        </p>
        <img
          src="/manikandan-linkedin.png"
          alt="LinkedIn profile screenshot for Manikandan Ponperumal"
          className="mt-5 w-full rounded-xl border border-[var(--brand-border)]"
        />
        <p className="mt-5 text-lg font-semibold text-[var(--brand-primary)]">
          Looking for internship from summer 2026
        </p>
      </section>
    </div>
  );
}


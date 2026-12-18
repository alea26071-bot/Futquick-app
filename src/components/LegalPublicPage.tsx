import type { ReactNode } from "react";
import { PRIVACY_EMAIL, type LegalDoc } from "@/lib/legal";

const LINK = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+[a-z])/gi;

function withLinks(text: string): ReactNode[] {
  return text.split(LINK).map((part, i) => {
    if (i % 2 === 0) return part;
    return <a key={i} href={part.includes("@") ? `mailto:${part}` : part}>{part}</a>;
  });
}

/** Página pública (sem login) para Termos e Privacidade. */
export function LegalPublicPage({ doc, updatedAt, note, footer }: { doc: LegalDoc; updatedAt?: string; note?: string; footer: ReactNode }) {
  return (
    <main className="legal-documents min-h-screen bg-background text-foreground">
      <article className="mx-auto w-full max-w-[70ch] px-5 py-10 sm:py-14">
        <header className="border-b border-border pb-5">
          <p className="text-sm font-semibold text-primary">Futquick</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-foreground">{doc.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {[doc.version && `Versão ${doc.version}`, updatedAt && `Última atualização: ${updatedAt}`].filter(Boolean).join(" · ")}
          </p>
          {note && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{note}</p>}
        </header>
        <div className="mt-6 space-y-7">
          {doc.sections.map((s) => (
            <section key={s.title}>
              <h2 className="mb-2 font-display text-lg font-bold text-primary">{s.title}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="mb-2.5 text-[15px] leading-relaxed text-foreground">{withLinks(p)}</p>
              ))}
            </section>
          ))}
        </div>
        <footer className="mt-10 border-t border-border pt-5 text-sm leading-relaxed text-muted-foreground">
          <nav className="flex flex-wrap gap-x-5 gap-y-2">{footer}</nav>
          <p className="mt-3">Contato de privacidade: <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a></p>
        </footer>
      </article>
    </main>
  );
}

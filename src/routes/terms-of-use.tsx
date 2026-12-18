import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPublicPage } from "@/components/LegalPublicPage";
import { TERMS_DOC, LEGAL_UPDATED_AT } from "@/lib/legal";

const TITLE = "Termos de Uso | Futquick";
const DESCRIPTION = "Regras de uso do Futquick para participar e organizar jogos esportivos presenciais.";

export const Route = createFileRoute("/terms-of-use")({
  head: () => ({ meta: [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: TermsOfUsePage,
});

function TermsOfUsePage() {
  return (
    <LegalPublicPage
      doc={TERMS_DOC}
      updatedAt={LEGAL_UPDATED_AT}
      footer={<>
        <Link to="/privacy-policy">Política de Privacidade</Link>
        <Link to="/delete-account">Exclusão de conta</Link>
        <Link to="/">Abrir o Futquick</Link>
      </>}
    />
  );
}

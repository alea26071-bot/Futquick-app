import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPublicPage } from "@/components/LegalPublicPage";
import { PRIVACY_DOC, LEGAL_UPDATED_AT } from "@/lib/legal";

const TITLE = "Política de Privacidade | Futquick";
const DESCRIPTION = "Como o Futquick coleta, usa, compartilha e guarda dados pessoais, e como pedir a exclusão da sua conta.";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({ meta: [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <LegalPublicPage
      doc={PRIVACY_DOC}
      updatedAt={LEGAL_UPDATED_AT}
      note="Esta página descreve o que o aplicativo Futquick faz hoje com dados pessoais. Os pontos que ainda dependem de definição dos responsáveis estão indicados no texto."
      footer={<>
        <Link to="/terms-of-use">Termos de Uso</Link>
        <Link to="/delete-account">Exclusão de conta</Link>
        <Link to="/">Abrir o Futquick</Link>
      </>}
    />
  );
}

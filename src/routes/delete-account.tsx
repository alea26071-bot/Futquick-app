import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPublicPage } from "@/components/LegalPublicPage";
import { PRIVACY_EMAIL, type LegalDoc } from "@/lib/legal";
import { DELETE_CONFIRMATION_WORD, DELETION_EFFECTS, DELETION_KEPT } from "@/lib/account-deletion";

const TITLE = "Exclusão de conta | Futquick";
const DESCRIPTION = "Como excluir definitivamente sua conta do Futquick e os dados associados, pelo app ou por solicitação.";

const DOC: LegalDoc = {
  title: "Exclusão de conta",
  version: "",
  sections: [
    { title: "Excluir pelo app", body: [
      `Entre no Futquick, abra seu Perfil, toque no menu (três pontos, no canto superior direito) e escolha "Excluir minha conta". Leia o aviso, toque em Continuar e digite ${DELETE_CONFIRMATION_WORD} para confirmar.`,
      "A exclusão é feita na hora, é permanente e não pode ser desfeita." ] },
    { title: "Se você não consegue entrar no app", body: [
      `Escreva para ${PRIVACY_EMAIL} com o assunto "Exclusão de conta Futquick", informando o telefone ou o e-mail usado na conta. Podemos pedir informações para confirmar que a conta é sua antes de excluir.`,
      "Pedidos por e-mail são atendidos manualmente pela administração; ainda não há um prazo fixo de atendimento definido." ] },
    { title: "O que é apagado", body: DELETION_EFFECTS.map((item) => `• ${item}`) },
    { title: "O que permanece", body: [
      DELETION_KEPT,
      "Registros técnicos e cópias de segurança mantidos pelos provedores de infraestrutura seguem as políticas e os prazos deles, que ainda não foram levantados pelos responsáveis." ] },
  ],
};

export const Route = createFileRoute("/delete-account")({
  head: () => ({ meta: [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: DeleteAccountPage,
});

function DeleteAccountPage() {
  return (
    <LegalPublicPage
      doc={DOC}
      footer={<>
        <a href={`mailto:${PRIVACY_EMAIL}?subject=${encodeURIComponent("Exclusão de conta Futquick")}`}>Pedir exclusão por e-mail</a>
        <Link to="/privacy-policy">Política de Privacidade</Link>
        <Link to="/terms-of-use">Termos de Uso</Link>
        <Link to="/">Abrir o Futquick</Link>
      </>}
    />
  );
}

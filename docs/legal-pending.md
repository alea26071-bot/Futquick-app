# Termos e Privacidade — pendências antes da versão final

Status: **RASCUNHO / EM REVISÃO**. Constantes e textos em `src/lib/legal.ts`.
Enquanto `LEGAL_PENDING` tiver algum `false`, o app publicado bloqueia "Concordar e concluir cadastro" (preview/dev liberado com aviso).

1. Preencher `[NOME COMPLETO DO RESPONSÁVEL 1]` e `[NOME COMPLETO DO RESPONSÁVEL 2]` (controladores conjuntos).
2. Preencher `[E-MAIL DE PRIVACIDADE A DEFINIR]`.
3. **CRÍTICO — adolescentes:** idade mínima agora é 13 anos (app e banco). Telefone, idade e localização exata ficaram privados; biografia de menores de 18 não aceita contatos. Falta definir bases legais e eventual participação do responsável legal para 13–17 anos.
4. Confirmar itens marcados "A CONFIRMAR": fornecedores e países, retenção pós-exclusão, prazo de resposta, analytics, localização em segundo plano, marketing, fluxo de exclusão de conta.
5. Revisão jurídica. Ao mudar texto relevante, aumentar `TERMS_VERSION`/`PRIVACY_VERSION`.

Registro: tabela `legal_acceptances` (versões + `accepted_at` do servidor, único por usuário/versões, sem IP). Um trigger impede marcar o cadastro como concluído sem aceite.

## Itens a auditar (revisão 2)
- Logs técnicos dos provedores (IP, aparelho) e suas políticas.
- Compartilhamentos e lista de fornecedores/países.
- Medidas de segurança efetivas (controle de acesso, privacidade das fotos) — descrever só após auditoria.
- Localização em tempo real nas conversas privadas: funcionamento e retenção.
- Analytics, anúncios (hoje desativados) e retenção de cada tipo de dado.
- Ao mudar TERMS_VERSION/PRIVACY_VERSION, criar migration atualizando `require_legal_acceptance` com o novo par.

## Atualização (nov/2026)
- Preenchidos: responsável principal Eugenio Gomes Teixeira Filho; coadministrador Pedro Augusto de Souza Duarte; e-mail futquick.oficial@gmail.com; operação por pessoas físicas, sem CNPJ.
- Continuam pendentes (bloqueiam conclusão no app publicado/APK): política para menores de 18 anos (`minorsPolicyConfirmed`) e revisão final dos textos (`legalTextsReviewed`): papéis LGPD/bases legais, retenção, fornecedores, prazo de exclusão, analytics, anúncios.

## Fonte única e versão 1.1 (dez/2026)
- `src/lib/legal.ts` é a única fonte dos textos: o cadastro (`LegalConsentStep`) e as páginas públicas `/privacy-policy` e `/terms-of-use` exibem `PRIVACY_DOC` e `TERMS_DOC`. Versões 1.1/1.1; a migration 0025 atualizou o par exigido por `require_legal_acceptance`. Aceites 1.0 foram preservados.
- Não existe tela de novo aceite para contas já concluídas: quem aceitou a 1.0 não é consultado de novo.
- Decisões que só os responsáveis podem tomar: papéis e bases legais LGPD; países e subcontratados dos fornecedores; prazos de retenção (inclusive pós-exclusão); prazo de resposta a pedidos; participação do responsável legal para 13–17 anos; exclusão de conta dentro do app; pedir ou não novo aceite às contas existentes.
- Capas de jogos: leitura por qualquer usuário autenticado é intencional (jogadores precisam ver as partidas).

## Exclusão de conta (dez/2026)
- No app: Perfil › menu › "Excluir minha conta" (duas etapas, digitar EXCLUIR). Servidor: `deleteMyAccount` usa só a sessão; `delete_account` (somente serviço) apaga dados e login numa transação; arquivos das pastas do usuário são removidos antes. A administração usa o mesmo caminho.
- Página pública para o Play Console: `/delete-account` (pedido por e-mail para quem não consegue entrar; sem prazo definido).
- Efeito sobre terceiros: jogos organizados pela conta são apagados com presenças e avaliações de quem participou. Fotos de chat enviadas por outras pessoas nesses jogos ficam sem referência no armazenamento privado.
- Textos 1.1 foram ajustados sem nova versão (nenhum aceite 1.1 existia). Decisão pendente: manter 1.1 ou publicar 1.2.

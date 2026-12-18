// Versões, status e TEXTOS dos documentos legais — ÚNICA fonte para o cadastro e para as
// páginas públicas /privacy-policy e /terms-of-use. Ao mudar texto relevante, aumente a versão
// e crie migration atualizando o par exigido por require_legal_acceptance.
export const TERMS_VERSION = "1.1";
export const PRIVACY_VERSION = "1.1";
/** Data da última alteração dos textos; exibida nas páginas públicas. */
export const LEGAL_UPDATED_AT = "17 de dezembro de 2026";

/**
 * PENDÊNCIAS QUE IMPEDEM A VERSÃO FINAL (ver docs/legal-pending.md).
 * Enquanto alguma estiver aberta os documentos aparecem como RASCUNHO e o botão
 * de conclusão fica bloqueado no app publicado. Preencha os dados reais e mude
 * para `true` somente após revisão dos responsáveis.
 */
export const LEGAL_PENDING = {
  responsibleNamesFilled: true, // confirmado pelos responsáveis
  privacyEmailFilled: true, // confirmado pelos responsáveis
  legalTextsReviewed: true, // revisão final dos textos (itens "A CONFIRMAR")
  minorsPolicyConfirmed: true, // política de menores + consentimento verificável do responsável legal
} as const;

// Operação atual por pessoas físicas, sem CNPJ informado.
export const RESPONSIBLE_1 = "Eugenio Gomes Teixeira Filho"; // responsável principal / representante administrativo
export const RESPONSIBLE_2 = "Pedro Augusto de Souza Duarte"; // coadministrador
export const PRIVACY_EMAIL = "futquick.oficial@gmail.com";
export const ACCOUNT_DELETION_URL = "https://futquick-app.lovable.app/delete-account";

/** Itens ainda pendentes, exibidos na etapa de aceite. */
export function legalPendingItems(p: { [K in keyof typeof LEGAL_PENDING]: boolean } = LEGAL_PENDING): string[] {
  const out: string[] = [];
  if (!p.responsibleNamesFilled) out.push("Nomes dos responsáveis");
  if (!p.privacyEmailFilled) out.push("E-mail de privacidade");
  if (!p.minorsPolicyConfirmed) out.push("Política para adolescentes de 13 a 17 anos (idade mínima 13): bases legais e eventual participação do responsável legal");
  if (!p.legalTextsReviewed) out.push("Revisão final dos textos (prazos de retenção, fornecedores, bases legais e demais itens marcados como A CONFIRMAR)");
  return out;
}

export function isLegalDraft(p: { [K in keyof typeof LEGAL_PENDING]: boolean } = LEGAL_PENDING): boolean {
  return Object.values(p).some((v) => !v);
}

/** Preview/dev permite testar com rascunho; o app publicado (e o app nativo, que carrega o site publicado) não. */
export function isLegalTestEnvironment(hostname: string, dev = false): boolean {
  if (dev) return true;
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname.startsWith("id-preview--") || hostname.includes("-preview--");
}

export function canFinishWithLegal(opts: {
  accepted: boolean; draft: boolean; testEnv: boolean;
}): boolean {
  if (!opts.accepted) return false;
  if (opts.draft && !opts.testEnv) return false;
  return true;
}

export type LegalSection = { title: string; body: string[] };
export type LegalDoc = { title: string; version: string; sections: LegalSection[] };

export const TERMS_DOC: LegalDoc = {
  title: "Termos de Uso",
  version: TERMS_VERSION,
  sections: [
    { title: "1. Sobre o Futquick", body: [
      `O Futquick é um aplicativo para encontrar, criar e organizar jogos esportivos presenciais (peladas e outras modalidades). É mantido, como pessoas físicas, por ${RESPONSIBLE_1} (responsável principal e representante administrativo) e ${RESPONSIBLE_2} (coadministrador).`,
      "Ao concluir o cadastro, você confirma que teve acesso a estes Termos e concorda com eles." ] },
    { title: "2. Cadastro e conta", body: [
      "Você deve informar dados verdadeiros (nome, idade, região e foto) e manter seu PIN ou login Google em sigilo. A conta é pessoal e intransferível.",
      "O Futquick é destinado a pessoas com 13 anos ou mais; o cadastro não é concluído com idade informada inferior a 13 anos. Esta versão do app não possui mecanismo de autorização do pai, mãe ou responsável legal para adolescentes de 13 a 17 anos; as proteções aplicadas a esse público estão descritas na Política de Privacidade." ] },
    { title: "3. Participar de jogos", body: [
      "Ao entrar ou solicitar vaga, você se compromete a comparecer ou sair da lista com antecedência, respeitar horário, local, valor combinado e as regras do organizador.",
      "Pagamentos combinados entre participantes e organizadores acontecem fora do Futquick; o app não processa nem garante pagamentos." ] },
    { title: "4. Organizar jogos", body: [
      "Quem organiza é responsável pelas informações do jogo (local, horário, vagas, preço e nível), por aprovar ou remover participantes, confirmar presença e atribuir notas de postura com honestidade.",
      "Organizadores podem criar jogos fixos dentro dos limites do app e devem cancelar com aviso quando o jogo não acontecer." ] },
    { title: "5. Conduta e respeito", body: [
      "Não são permitidos assédio, discriminação, ameaças, violência, linguagem ofensiva, golpes, spam, perfis falsos ou uso do app para fins ilegais.",
      "As avaliações de nível e postura devem refletir o que aconteceu no jogo, sem retaliação ou combinação de notas." ] },
    { title: "6. Conteúdo que você envia", body: [
      "Fotos, mensagens, localização compartilhada no chat e descrições são de sua responsabilidade. Não envie conteúdo de terceiros sem autorização nem conteúdo impróprio.",
      "Você permite que o Futquick exiba esse conteúdo aos demais usuários conforme o funcionamento do app (perfil, jogos e conversas)." ] },
    { title: "7. Segurança em encontros presenciais", body: [
      "Os jogos acontecem fora do app. Prefira locais conhecidos e públicos, avise alguém de confiança, respeite seus limites físicos e as regras do local.",
      "O Futquick não verifica identidade, antecedentes ou condições de saúde dos participantes nem a segurança dos locais." ] },
    { title: "8. Denúncias, bloqueios e moderação", body: [
      "Você pode denunciar jogos, perfis e mensagens e bloquear outros usuários. Denúncias são analisadas pela administração.",
      "Em caso de violação, podemos remover conteúdo, suspender ou encerrar contas, de forma proporcional e, quando possível, informando o motivo." ] },
    { title: "9. Encerramento da conta", body: [
      `Você pode excluir sua conta a qualquer momento no próprio app, em Perfil, no menu, opção "Excluir minha conta". A exclusão é permanente e apaga também os jogos que você organiza. Se não conseguir entrar no app, peça a exclusão pelo contato ${PRIVACY_EMAIL} (instruções em ${ACCOUNT_DELETION_URL}); para pedidos por e-mail ainda não há um prazo fixo de atendimento definido.` ] },
    { title: "10. Disponibilidade e responsabilidades", body: [
      "Trabalhamos para manter o app funcionando, mas ele pode passar por falhas, manutenções e mudanças. Notificações podem atrasar ou não chegar, dependendo do aparelho.",
      "O Futquick não se responsabiliza por condutas de usuários nem pelo que ocorre nos jogos, sem prejuízo dos direitos garantidos pelo Código de Defesa do Consumidor e demais leis. Nada nestes Termos afasta direitos que a lei garante a você." ] },
    { title: "11. Alterações e contato", body: [
      "Podemos atualizar estes Termos; mudanças relevantes serão informadas no app e poderá ser pedido novo aceite.",
      `Contato: ${PRIVACY_EMAIL}. Aplica-se a legislação brasileira.` ] },
  ],
};

export const PRIVACY_DOC: LegalDoc = {
  title: "Política de Privacidade",
  version: PRIVACY_VERSION,
  sections: [
    { title: "1. Quem é responsável", body: [
      `O Futquick é um aplicativo para encontrar, criar e organizar jogos esportivos presenciais. É operado por pessoas físicas, sem CNPJ: ${RESPONSIBLE_1} (responsável principal e representante administrativo) e ${RESPONSIBLE_2} (coadministrador).`,
      `Canal de privacidade e contato: ${PRIVACY_EMAIL}.`,
      "A definição formal do papel de cada responsável perante a LGPD (Lei 13.709/2018) e da base legal de cada tratamento ainda não foi concluída pelos responsáveis. Quando for, esta política será atualizada." ] },
    { title: "2. Dados que coletamos", body: [
      "Cadastro: nome, telefone (ou conta Google, com nome e e-mail), idade, estado, cidade, raio de interesse e foto de perfil. O PIN é usado apenas para login e não é exibido a ninguém.",
      "Perfil e social: nome de usuário, biografia, fotos de capa, termo regional preferido (Pelada, Baba, Rachão...), quem você segue e quem segue você.",
      "Jogos: jogos criados, solicitações, participações, presença confirmada pelo organizador, curtidas e avaliações de nível (estrelas) e de postura.",
      "Conversas: mensagens, fotos e localização que você decide enviar no chat do jogo ou em conversas privadas.",
      "Notificações: o identificador técnico do seu navegador ou aparelho necessário para entregar avisos, quando você permite notificações.",
      "Segurança: denúncias, bloqueios e o registro do seu aceite dos Termos e desta Política (versões e data/hora do servidor). Esse registro não inclui IP nem identificação do aparelho. Os provedores de infraestrutura podem gerar registros técnicos próprios (como endereço IP e tipo de aparelho), conforme as políticas deles." ] },
    { title: "3. Localização", body: [
      "Com a sua permissão, o app usa a localização do aparelho (aproximada ou precisa) enquanto está aberto, para mostrar jogos próximos na lista e no mapa, ajudar a escolher o local de um jogo e sugerir sua região no cadastro. Você pode usar o app sem conceder essa permissão, informando estado e cidade manualmente.",
      "As coordenadas da sua região são guardadas no perfil para calcular quais jogos ficam dentro do raio que você escolheu e para avisar sobre novos jogos próximos. Elas não são exibidas a outros usuários.",
      "Nas conversas privadas, você pode enviar sua localização ou compartilhá-la em tempo real por um período que você escolhe. Só os participantes daquela conversa a veem, você pode encerrar o compartilhamento antes, e ele deixa de ser exibido quando o período termina.",
      "O app não coleta localização em segundo plano (com o app fechado) e não pede essa permissão." ] },
    { title: "4. Fotos e câmera", body: [
      "As fotos são escolhidas por você no seletor do aparelho (perfil, capas, capa de jogos e chat). O app acessa apenas os arquivos que você seleciona.",
      "As fotos enviadas passam por uma verificação automática de conteúdo impróprio (ver seção 8) e ficam em armazenamento privado, exibidas dentro do app por links temporários." ] },
    { title: "5. Para que usamos os dados", body: [
      "Criar e manter sua conta; mostrar jogos e perfis; permitir entrar em jogos, organizá-los e conversar; calcular a reputação (nível e postura); enviar notificações; analisar denúncias, prevenir abusos e cumprir obrigações legais.",
      "O Futquick não envia comunicações de marketing hoje. Se isso mudar, esta política será atualizada antes." ] },
    { title: "6. O que outros usuários veem", body: [
      "Seu nome, nome de usuário, foto, cidade e estado, biografia, capas, estatísticas, reputação, seguidores e jogos aparecem para outros usuários do app.",
      "Telefone, idade e coordenadas de localização não são exibidos a outros usuários. Mensagens são vistas apenas pelos participantes da conversa. A administração do app pode acessar dados para analisar denúncias e moderar." ] },
    { title: "7. Notificações", body: [
      "Com a sua permissão, enviamos avisos sobre jogos próximos, mensagens, lembretes, avaliações pendentes e atividade de quem você segue, pelo navegador ou pelo aplicativo. Você pode desativar as notificações nas configurações do aparelho e algumas delas no próprio perfil." ] },
    { title: "8. Fornecedores e compartilhamento", body: [
      "O Futquick não vende seus dados. Para funcionar, o app utiliza os seguintes serviços de terceiros:",
      "• Lovable: hospedagem do app, banco de dados, autenticação e armazenamento de arquivos, além do serviço de inteligência artificial usado para verificar automaticamente as fotos enviadas (com um modelo do Google) e para gerar imagens de capa de jogos a partir de dados do jogo, como nome, modalidade e cidade (com um modelo da OpenAI).",
      "• Google: login com conta Google (opcional), mapas e busca de endereços (Google Maps), fontes de texto (Google Fonts) e entrega de notificações no aplicativo (Firebase Cloud Messaging).",
      "• Serviço de notificações do seu navegador (por exemplo, Google, Apple ou Mozilla), quando você ativa avisos pelo navegador.",
      "• IBGE: a lista de estados e cidades é carregada diretamente do serviço público do IBGE.",
      "Esses serviços recebem dados técnicos da conexão, como endereço IP, e os dados necessários para a função que executam. Os países onde cada fornecedor processa os dados e a lista de seus subcontratados ainda não foram levantados pelos responsáveis; o processamento pode ocorrer fora do Brasil.",
      "Se você autorizar um aplicativo ou assistente externo a se conectar à sua conta do Futquick, ele poderá consultar jogos e dados do seu perfil (sem o telefone) enquanto a autorização durar.",
      "Também podemos compartilhar dados quando exigido por lei ou por ordem de autoridade competente." ] },
    { title: "9. Anúncios", body: [
      "Esta versão do Futquick não exibe anúncios. O aplicativo Android inclui o componente de anúncios do Google (AdMob), que está desativado, e por isso declara a permissão de identificador de publicidade.",
      "Se anúncios forem ativados no futuro, esta política será atualizada antes e o app pedirá o seu consentimento quando a lei exigir." ] },
    { title: "10. Estatísticas de acesso, cookies e armazenamento local", body: [
      "O Futquick usa as estatísticas de acesso da Lovable. Elas não usam cookies, não guardam nada no seu aparelho, não mantêm endereços IP e não identificam você. A Lovable coleta esses dados para nós. A política de privacidade da Lovable (https://lovable.dev/privacy) explica como ela os trata.",
      "O que é registrado: páginas visitadas, de onde o visitante veio, país, navegador, sistema operacional e tipo de aparelho, tempo de permanência, velocidade de carregamento, erros e cliques em botões e links. Dados detalhados são mantidos por 90 dias e resumos diários por um ano.",
      "Registramos cliques e outras ações de todos os visitantes, exceto quando o navegador envia o sinal Global Privacy Control. Contamos estatísticas básicas de visita para todos os visitantes: páginas visitadas, tempo na página, velocidade e erros. Isso não usa cookies e não identifica você.",
      "Nosso provedor de hospedagem define um cookie estritamente necessário. Ele garante que todas as páginas carregadas venham da mesma versão do site. Não contém informações sobre você e expira em até 7 dias.",
      "O app guarda no seu aparelho a sessão de login, a preferência de tema (claro ou escuro) e, no aplicativo, o identificador de notificações." ] },
    { title: "11. Por quanto tempo guardamos", body: [
      "Conversas ligadas a jogos ficam disponíveis de 24 horas antes do início até 24 horas depois do término do jogo. Depois disso, mensagens e mídias dessas conversas são apagadas automaticamente.",
      "Os demais dados (perfil, fotos, histórico de jogos, avaliações, seguidores, denúncias e registro de aceite) são mantidos enquanto a conta existir e apagados quando você exclui a conta (ver seção 14). Denúncias feitas por outras pessoas sobre você permanecem para moderação, sem vínculo com a sua conta.",
      "Prazos específicos de guarda para contas ativas e os prazos de registros técnicos e cópias de segurança dos provedores de infraestrutura ainda não foram definidos ou levantados pelos responsáveis." ] },
    { title: "12. Segurança", body: [
      "O acesso aos dados é restrito por conta: telefone, idade e localização ficam disponíveis apenas para o titular e para a administração, as fotos ficam em armazenamento privado e as conversas só podem ser lidas pelos participantes.",
      "Nenhum sistema é totalmente imune a incidentes. Se ocorrer um incidente relevante com seus dados, comunicaremos conforme a LGPD." ] },
    { title: "13. Crianças e adolescentes", body: [
      "O Futquick é destinado a pessoas com 13 anos ou mais; o cadastro não é concluído com idade informada inferior a 13 anos. A idade é a informada pelo próprio usuário: o app não faz verificação documental de idade.",
      "Proteções em vigor: telefone, idade e localização exata não ficam visíveis para outros usuários; a biografia de menores de 18 anos não aceita telefone, e-mail, perfis de redes sociais ou endereço; e as conversas acontecem entre participantes do mesmo jogo.",
      "O app não possui, nesta versão, mecanismo de autorização ou consentimento do pai, mãe ou responsável legal para adolescentes de 13 a 17 anos. A forma de participação dos responsáveis e as bases legais desse tratamento ainda estão em definição.",
      `Se você é responsável por uma pessoa menor de idade e quer acessar, corrigir ou excluir os dados dela, escreva para ${PRIVACY_EMAIL}.` ] },
    { title: "14. Seus direitos e exclusão da conta", body: [
      "Você pode pedir confirmação e acesso aos seus dados, correção, anonimização, bloqueio ou eliminação de dados desnecessários, portabilidade, informação sobre compartilhamentos, revogação de consentimento e revisão de decisões automatizadas. Também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).",
      `Você pode excluir sua conta e os dados associados diretamente no app, em Perfil, no menu, opção "Excluir minha conta". A exclusão é imediata e permanente: apaga perfil, fotos, mensagens, avaliações, presenças, seguidores, notificações e o login, e exclui os jogos que você organiza.`,
      `Se não conseguir entrar no app, ou para exercer os demais direitos, escreva para ${PRIVACY_EMAIL} informando o telefone ou o e-mail da conta (instruções em ${ACCOUNT_DELETION_URL}). O prazo de resposta a pedidos por e-mail ainda não foi definido pelos responsáveis.`,
      "Você pode editar nome, foto, capas, biografia, região e raio a qualquer momento no seu perfil." ] },
    { title: "15. Atualizações", body: [
      "Esta política pode ser atualizada. A versão vigente aparece no topo; mudanças relevantes serão avisadas no app e poderá ser pedido novo aceite." ] },
  ],
};

// Política de Privacidade PÚBLICA (rota /privacy-policy, exigida pela Google Play).
// Baseada em PRIVACY_DOC (texto aceito no cadastro, versão 1.0, que permanece inalterado) e
// detalhada apenas com o que foi comprovado no código. Pontos que dependem de decisão dos
// responsáveis estão descritos como "ainda não definido" — ver docs/legal-pending.md.
import { PRIVACY_EMAIL, PRIVACY_VERSION, RESPONSIBLE_1, RESPONSIBLE_2, type LegalDoc } from "./legal";

export const PUBLIC_PRIVACY_UPDATED_AT = "17 de dezembro de 2026";

export const PUBLIC_PRIVACY_DOC: LegalDoc = {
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
      "Os demais dados (perfil, fotos, histórico de jogos, avaliações, seguidores, denúncias e registro de aceite) são mantidos enquanto a conta existir. Os prazos específicos de guarda de cada tipo de dado, inclusive após a exclusão da conta, ainda não foram definidos pelos responsáveis e serão informados nesta política." ] },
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
      `Para exercer seus direitos ou pedir a exclusão da sua conta e dos seus dados, escreva para ${PRIVACY_EMAIL} informando o telefone ou o e-mail da conta. Hoje a exclusão é feita pela administração a partir desse pedido; ainda não há um botão de exclusão dentro do app. O prazo de resposta ainda não foi definido pelos responsáveis.`,
      "Você pode editar nome, foto, capas, biografia, região e raio a qualquer momento no seu perfil." ] },
    { title: "15. Atualizações", body: [
      "Esta política pode ser atualizada. A data da última atualização aparece no topo desta página; mudanças relevantes serão avisadas no app." ] },
  ],
};

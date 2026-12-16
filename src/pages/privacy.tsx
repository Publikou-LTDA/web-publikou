import { Link } from "react-router"
import { ContactChannel, LegalPage, Responsible, Section } from "@/features/legal/legal-page"

export default function PrivacyPage() {
  return (
    <LegalPage title="Política de Privacidade" intro="Aqui explicamos quais dados pessoais o Publikou usa, para quê e quais são os seus direitos pela Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).">
      <Section title="1. Quem cuida dos seus dados">
        <p>
          Os dados são tratados <Responsible />, como controlador. Para falar sobre privacidade ou exercer os seus direitos, escreva <ContactChannel />.
        </p>
      </Section>
      <Section title="2. Quais dados usamos">
        <ul>
          <li>
            <strong>Da conta:</strong> nome, e-mail, telefone (opcional) e senha. A senha é guardada só em forma cifrada, que não permite recuperá-la.
          </li>
          <li>
            <strong>Da empresa:</strong> CNPJ informado por você e, a partir dele, razão social, nome fantasia, porte e município, obtidos de dados públicos da Receita Federal. No caso de MEI, a razão social pode conter o seu nome.
          </li>
          <li>
            <strong>De uso:</strong> o que a empresa vende, onde atende, os filtros escolhidos, as buscas feitas e as suas respostas às oportunidades (“me interessa” ou “não é pra mim”).
          </li>
          <li>
            <strong>Técnicos:</strong> datas de acesso e de sessão e o endereço IP, usado para limitar tentativas abusivas.
          </li>
        </ul>
      </Section>
      <Section title="3. Para que usamos">
        <ul>
          <li>Criar a sua conta, confirmar o e-mail, permitir o acesso e recuperar a senha (execução do contrato).</li>
          <li>Encontrar as contratações que combinam com a empresa e mostrá-las a você, inclusive por e-mail quando o seu plano tiver alertas (execução do contrato).</li>
          <li>Proteger o serviço contra abuso e entender, em números gerais, como o site é usado (legítimo interesse).</li>
          <li>Cumprir obrigações legais.</li>
        </ul>
        <p>Não vendemos os seus dados nem os usamos para publicidade de terceiros. A nota de compatibilidade é calculada automaticamente a partir dos interesses da empresa e só ordena a sua lista.</p>
      </Section>
      <Section title="4. Com quem compartilhamos">
        <p>Só com fornecedores que nos ajudam a operar o serviço, e apenas o necessário:</p>
        <ul>
          <li>
            <strong>Hospedagem e banco de dados</strong>, onde o site, o sistema e os dados ficam armazenados (a Vercel hospeda o site).
          </li>
          <li>
            <strong>Brevo</strong>, que envia os e-mails de confirmação, de senha e de oportunidades.
          </li>
          <li>
            <strong>BrasilAPI</strong>, que recebe o CNPJ para consultar os dados públicos da empresa.
          </li>
        </ul>
        <p>Alguns desses fornecedores podem tratar dados fora do Brasil. Também podemos compartilhar dados quando a lei ou uma ordem judicial exigir.</p>
      </Section>
      <Section title="5. Cookies e armazenamento no navegador">
        <p>Usamos só cookies necessários: eles mantêm você conectado por até 30 dias e guardam o seu primeiro nome para exibir no site. O navegador também guarda preferências de tela, como a última empresa aberta.</p>
        <p>As estatísticas de visita usam o Vercel Web Analytics, que não usa cookies. Do endereço das páginas, só os parâmetros de campanha (utm) são enviados.</p>
      </Section>
      <Section title="6. Por quanto tempo guardamos">
        <p>Guardamos os dados enquanto a sua conta existir. Quando você remove uma empresa, ela sai da sua conta e deixa de ser usada nas buscas, mas o registro é mantido com a data da remoção até o encerramento da conta ou o seu pedido de exclusão. Depois disso, só mantemos o que a lei exigir.</p>
      </Section>
      <Section title="7. Segurança">
        <p>A conexão com o site é criptografada, a senha não é guardada em texto legível e os dados de acesso à sessão não ficam disponíveis para scripts da página. Nenhum sistema é totalmente seguro; se houver um incidente com risco relevante para você, avisaremos como a lei determina.</p>
      </Section>
      <Section title="8. Seus direitos">
        <p>
          Você pode confirmar se tratamos os seus dados, acessá-los, corrigi-los, pedir a portabilidade, a exclusão ou informações sobre compartilhamento, e se opor a um uso. Nome, telefone e senha você muda direto no seu perfil. Para o restante, escreva <ContactChannel />. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </Section>
      <Section title="9. Mudanças">
        <p>
          Esta política pode mudar. Quando a mudança for relevante, avisaremos no site ou por e-mail. Veja também os <Link to="/termos">Termos de Uso</Link>.
        </p>
      </Section>
    </LegalPage>
  )
}

import { Link } from "react-router"
import { ContactChannel, LegalPage, Responsible, Section } from "@/features/legal/legal-page"

export default function TermsPage() {
  return (
    <LegalPage title="Termos de Uso" intro="Estas são as regras para usar o Publikou. Ao criar uma conta, você concorda com elas. Se não concordar, não crie a conta nem use o serviço.">
      <Section title="1. Quem oferece o serviço">
        <p>
          O Publikou é oferecido <Responsible />. Dúvidas sobre estes termos podem ser enviadas <ContactChannel />.
        </p>
      </Section>
      <Section title="2. O que o Publikou faz">
        <p>O Publikou lê as contratações públicas divulgadas no Portal Nacional de Contratações Públicas (PNCP), compara com o que a sua empresa vende e mostra as que combinam, com uma nota de compatibilidade e o motivo.</p>
        <p>O Publikou é um serviço de informação. Ele não representa o governo, o PNCP nem os órgãos compradores, e não participa de licitações por você:</p>
        <ul>
          <li>o envio da proposta é feito por você, no sistema indicado pelo órgão comprador;</li>
          <li>a nota de compatibilidade é uma estimativa e não garante que a empresa possa participar ou vá vencer;</li>
          <li>a decisão de participar, o preço e o cumprimento do contrato são responsabilidade da sua empresa.</li>
        </ul>
      </Section>
      <Section title="3. Confira sempre na fonte oficial">
        <p>As informações vêm de fontes públicas e podem chegar com atraso, incompletas ou com erro. Prazos, valores, itens e situação de uma contratação podem mudar depois que a lemos. Antes de enviar uma proposta, confira o edital no PNCP e no sistema do órgão: é ele que vale.</p>
      </Section>
      <Section title="4. Sua conta">
        <ul>
          <li>Você precisa ter capacidade legal para contratar e informar dados verdadeiros.</li>
          <li>Cadastre apenas empresas que você representa ou que autorizaram você a acompanhar oportunidades em nome delas.</li>
          <li>A senha é pessoal. Se suspeitar de uso indevido, troque-a: as outras sessões são encerradas.</li>
          <li>O serviço atende empresas enquadradas como MEI, ME ou EPP, conforme a consulta à Receita Federal.</li>
        </ul>
      </Section>
      <Section title="5. Uso permitido">
        <p>Não é permitido:</p>
        <ul>
          <li>tentar acessar contas ou dados de outras pessoas;</li>
          <li>sobrecarregar o serviço, contornar limites de uso ou coletar dados de forma automatizada sem autorização;</li>
          <li>usar o Publikou para fraudar ou combinar resultados de licitações, ou para qualquer fim ilegal.</li>
        </ul>
        <p>Podemos suspender contas que descumpram estas regras.</p>
      </Section>
      <Section title="6. Preço e limites">
        <p>O Publikou é gratuito no momento e tem limites de uso, como a quantidade de empresas por conta e de buscas por período. Se houver planos pagos no futuro, eles serão opcionais e nada será cobrado sem a sua contratação expressa.</p>
      </Section>
      <Section title="7. Disponibilidade e responsabilidade">
        <p>Trabalhamos para manter o serviço no ar, mas ele depende de terceiros, como o PNCP, e pode ficar indisponível ou mudar. Na medida permitida pela lei, não respondemos por oportunidades perdidas, propostas não enviadas ou decisões tomadas com base nas informações exibidas. Nada aqui afasta direitos que a lei garante a você.</p>
      </Section>
      <Section title="8. Conteúdo e marca">
        <p>Os dados das contratações são públicos. A marca, o design e o software do Publikou são protegidos por lei e não podem ser copiados sem autorização.</p>
      </Section>
      <Section title="9. Encerramento">
        <p>
          Você pode remover uma empresa a qualquer momento na página dela e pedir o encerramento da conta <ContactChannel />. O tratamento dos seus dados está na <Link to="/privacidade">Política de Privacidade</Link>.
        </p>
      </Section>
      <Section title="10. Mudanças e lei aplicável">
        <p>Estes termos podem mudar. Quando a mudança for relevante, avisaremos no site ou por e-mail antes de ela valer. Aplicam-se as leis do Brasil.</p>
      </Section>
    </LegalPage>
  )
}

import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../../config/site-config';
import { whatsappBaseUrl, whatsappConfig } from '../../config/whatsapp-config';
import { restoreFocus, useModal } from '../../hooks/a11y';
import { useStore } from '../../hooks/useStore';
import { Icon } from '../ui/Icon';

export const PRIVACY_HASH = '#privacidade';
const OPEN_EVENT = 'dji:open-privacy';

/** Abre a política sem mexer no hash (não fecha a tela do produto aberta por trás). */
export function openPrivacyPolicy() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/**
 * POLÍTICA DE PRIVACIDADE (LGPD — Lei 13.709/2018).
 * Descreve o que o site REALMENTE faz: sem servidor, sem cookies, sem rastreamento; dados digitados ficam
 * no aparelho do cliente e só saem quando ele mesmo abre o WhatsApp. Dados da empresa vêm de
 * siteConfig.privacy — itens [A DEFINIR] precisam ser preenchidos pela confeitaria (nunca inventar).
 * Não substitui revisão jurídica.
 */
export function PrivacyPolicy() {
  const [open, setOpen] = useState(() => location.hash === PRIVACY_HASH);
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const { clearSavedData } = useStore();
  const p = siteConfig.privacy;

  // abre por link (#privacidade) de qualquer lugar do site; o botão voltar do navegador fecha
  useEffect(() => {
    const sync = () => {
      const want = location.hash === PRIVACY_HASH;
      if (want && !open) returnTo.current = document.activeElement as HTMLElement | null;
      setOpen(want);
    };
    const openDirect = () => {
      returnTo.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener(OPEN_EVENT, openDirect);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener(OPEN_EVENT, openDirect);
    };
  }, [open]);

  const close = () => {
    if (location.hash === PRIVACY_HASH) history.replaceState(null, '', location.pathname + location.search);
    setOpen(false);
    restoreFocus(returnTo.current);
  };
  useModal(ref, open, close);
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div className="policy-wrap">
      <div className="drawer-scrim" onClick={close} aria-hidden="true" />
      <div ref={ref} className="policy" role="dialog" aria-modal="true" aria-labelledby="policy-title">
        <header className="policy__head">
          <h2 id="policy-title" className="policy__title">Política de Privacidade</h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={close} aria-label="Fechar política de privacidade">
            <Icon name="close" />
          </button>
        </header>

        <div className="policy__body">
          <p className="policy__lead">
            Resumo: este site <strong>não tem cadastro, cookies nem rastreamento</strong>. O que você digita para montar o orçamento fica
            só no seu aparelho e só chega até nós quando <strong>você</strong> abre o WhatsApp e decide enviar.
          </p>

          <h3>1. Quem cuida dos seus dados</h3>
          <p>
            {p.controllerName} ({siteConfig.brandName}), {p.controllerDocument}, {p.controllerAddress} — o <em>controlador</em> dos
            dados, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
          </p>
          <p>
            Encarregado: {p.dpoName}. Contato para assuntos de privacidade: {p.contactEmail} ou WhatsApp{' '}
            <a href={whatsappBaseUrl()} target="_blank" rel="noopener noreferrer">{whatsappConfig.displayPhone}</a>.
          </p>

          <h3>2. Quais dados e para quê</h3>
          <ul>
            <li>
              <strong>Itens e personalizações do orçamento</strong> (tamanho, sabores, mensagem no bolo, tema da festa e observações) — para
              calcular a estimativa e produzir o pedido.
            </li>
            <li>
              <strong>Dados do pedido que você escolher informar</strong> (nome, data e horário desejados, ocasião, retirada ou entrega,
              bairro) — para respondermos ao orçamento. Todos são opcionais.
            </li>
            <li>
              Pedimos só o necessário: não solicitamos CPF, endereço completo nem dados de pagamento no site.
            </li>
          </ul>
          <p>
            Base legal: execução de procedimentos preliminares e do contrato a seu pedido (art. 7º, V, da LGPD). Se você informar nome
            ou idade de uma criança para a decoração, esses dados são fornecidos por você, como responsável, e usados apenas para
            produzir o bolo, no melhor interesse da criança (art. 14).
          </p>

          <h3>3. Onde os dados ficam</h3>
          <p>
            No <strong>armazenamento local do seu navegador</strong>, só para você não perder o orçamento ao fechar a página. Não há servidor
            nosso recebendo esses dados. Eles são apagados automaticamente após <strong>{p.localRetentionDays} dias</strong> sem uso, ou
            na hora, pelo botão abaixo.
          </p>

          <h3>4. Quando há compartilhamento</h3>
          <p>
            Somente quando você toca em <strong>“Enviar orçamento pelo WhatsApp”</strong>: o texto do orçamento é aberto no WhatsApp, serviço
            da Meta, e você decide se envia. A partir daí, a conversa segue também a política de privacidade do WhatsApp e pode envolver
            transferência internacional de dados realizada por esse serviço.
          </p>
          <p>
            O site é hospedado no GitHub Pages (GitHub, Inc.), que pode registrar dados técnicos de acesso, como endereço IP, para
            segurança e funcionamento do serviço. Não usamos cookies, ferramentas de análise, publicidade nem pixels de rastreamento.
          </p>

          <h3>5. Por quanto tempo guardamos</h3>
          <p>{p.businessRetention}.</p>

          <h3>6. Fotos de bolos</h3>
          <p>
            As fotos e vídeos mostram encomendas reais, publicadas com autorização de quem encomendou. Se alguma imagem identificar
            você ou sua família e você quiser que seja removida, fale com a gente pelos canais acima.
          </p>

          <h3>7. Seus direitos</h3>
          <p>
            Você pode pedir, a qualquer momento: confirmação de que tratamos seus dados, acesso, correção, anonimização ou eliminação,
            informação sobre compartilhamento e revogação de consentimento (art. 18 da LGPD). Fale com a gente pelos canais da seção 1.
            Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
          </p>

          <h3>8. Alterações</h3>
          <p>Esta política pode ser atualizada; a versão vigente fica sempre nesta página. Vigência: {p.effectiveDate}.</p>
        </div>

        <footer className="policy__foot">
          <button
            type="button"
            className="btn btn--soft btn--block"
            onClick={() => {
              clearSavedData();
              close();
            }}
          >
            <Icon name="trash" size={18} /> Apagar meus dados deste aparelho
          </button>
          <p className="policy__note">Apaga o orçamento e os dados do pedido salvos neste navegador. Conversas já enviadas pelo WhatsApp não são afetadas.</p>
        </footer>
      </div>
    </div>
  );
}

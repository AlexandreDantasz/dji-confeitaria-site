/**
 * Seções institucionais. Conteúdos marcados como [A DEFINIR] são placeholders identificados —
 * substituir por informações reais da confeitaria (nunca inventar depoimentos ou dados institucionais).
 */
import { siteConfig } from '../../config/site-config';
import { whatsappBaseUrl, whatsappConfig } from '../../config/whatsapp-config';
import { useStore } from '../../hooks/useStore';
import { ProductService, assetUrl } from '../../services/product-service';
import { formatBRL } from '../../utils/format';
import { Icon } from '../ui/Icon';

export function Occasions() {
  const { setOpenProduct } = useStore();
  return (
    <section id="ocasioes" className="section occasions" aria-labelledby="occ-title">
      <div className="container">
        <header className="section__head">
          <p className="eyebrow">Ocasiões</p>
          <h2 id="occ-title" className="section__title">Para cada celebração, um sabor</h2>
        </header>
        <ul className="occasions__list">
          {ProductService.occasions().map((o) => {
            const items = ProductService.byOccasion(o.id).slice(0, 3);
            if (!items.length) return null;
            return (
              <li key={o.id} className="occasion">
                <h3 className="occasion__title">{o.label}</h3>
                <p className="occasion__desc">{o.description}</p>
                <ul className="occasion__items">
                  {items.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        className="occasion__item"
                        onClick={(e) => setOpenProduct({ product: p, origin: { container: null, image: null, returnFocus: e.currentTarget } })}
                      >
                        <img src={assetUrl(p.media.main)} alt="" width={48} height={48} loading="lazy" style={{ background: p.palette.bg }} />
                        <span>{p.name}</span>
                        <small>{formatBRL(p.basePrice)}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="sobre" className="section about" aria-labelledby="about-title">
      <div className="container about__grid">
        <div>
          <p className="eyebrow">Sobre</p>
          <h2 id="about-title" className="section__title section__title--xl">
            Cada bolo começa
            <br />
            <em>por uma conversa.</em>
          </h2>
        </div>
        <div className="about__text">
          <p className="placeholder-note">[A DEFINIR] História da confeitaria, quem faz, como trabalha. Substituir este texto pelo conteúdo real.</p>
          <ul className="values">
            <li>
              <Icon name="sparkle" />
              <div>
                <strong>Feito sob encomenda</strong>
                <span>Seu pedido é preparado para a sua data.</span>
              </div>
            </li>
            <li>
              <Icon name="edit" />
              <div>
                <strong>Do seu jeito</strong>
                <span>Tamanho, sabores, mensagem e decoração escolhidos por você.</span>
              </div>
            </li>
            <li>
              <Icon name="whatsapp" />
              <div>
                <strong>Atendimento próximo</strong>
                <span>Confirmamos cada detalhe pelo WhatsApp antes de produzir.</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  const list = siteConfig.testimonials;
  if (!list.length) return null; // sem depoimentos legítimos => seção oculta
  return (
    <section className="section testimonials" aria-labelledby="testi-title">
      <div className="container">
        <h2 id="testi-title" className="section__title">Quem já celebrou com a gente</h2>
        <ul className="testimonials__list">
          {list.map((t) => (
            <li key={t.name} className="testimonial">
              <blockquote>{t.text}</blockquote>
              <p>— {t.name}{t.source ? `, via ${t.source}` : ''}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const FAQ = [
  { q: 'Como faço meu pedido?', a: 'Escolha o produto, personalize, adicione ao carrinho e envie o orçamento pelo WhatsApp. O atendimento confirma disponibilidade, data e pagamento.' },
  { q: 'O valor do site é o valor final?', a: 'É uma estimativa calculada a partir das opções escolhidas. Personalizações sob consulta e taxa de entrega são confirmadas pelo atendimento.' },
  { q: 'Com quanta antecedência devo pedir?', a: `Recomendamos pelo menos ${siteConfig.minLeadDays} dias. A disponibilidade de cada data é confirmada no atendimento. [A DEFINIR prazo real]` },
  { q: 'Vocês entregam?', a: `${siteConfig.delivery.summary} A taxa depende da região.` },
  { q: 'Como funciona o pagamento?', a: 'O pagamento é combinado diretamente com o atendimento após a confirmação do pedido.' },
  { q: 'Onde vejo ingredientes e alergênicos?', a: 'Na página de cada produto, em “Ingredientes” e “Alergênicos”. Em caso de dúvida, fale com o atendimento antes de pedir.' },
];

export function Delivery() {
  return (
    <section id="duvidas" className="section faq" aria-labelledby="faq-title">
      <div className="container faq__grid">
        <div>
          <p className="eyebrow">Entrega e dúvidas</p>
          <h2 id="faq-title" className="section__title">Tudo claro antes do primeiro pedaço</h2>
          <div className="delivery-card">
            <Icon name="truck" size={28} />
            <p>{siteConfig.delivery.summary}</p>
            <a className="btn btn--whatsapp" href={whatsappBaseUrl()} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" size={20} /> Falar com o atendimento
            </a>
          </div>
        </div>
        <div className="faq__list">
          {FAQ.map((f) => (
            <details key={f.q} className="disclosure disclosure--faq">
              <summary>
                {f.q} <Icon name="chevron" size={18} />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
      <span className="sr-only">WhatsApp: {whatsappConfig.displayPhone}</span>
    </section>
  );
}

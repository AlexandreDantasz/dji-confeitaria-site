import { siteConfig } from '../../config/site-config';
import { whatsappBaseUrl, whatsappConfig } from '../../config/whatsapp-config';

export function Footer() {
  return (
    <footer id="app-footer" className="footer">
      <div className="container footer__inner">
        <div>
          <p className="footer__brand">{siteConfig.brandName}</p>
          <p className="footer__tagline">{siteConfig.tagline}</p>
          <p className="footer__note">Orçamentos via WhatsApp. Valores do site são estimativas e o pedido é confirmado pelo atendimento.</p>
        </div>
        <nav aria-label="Rodapé" className="footer__nav">
          <a href="#catalogo">Produtos</a>
          <a href="#ocasioes">Ocasiões</a>
          <a href="#sobre">Sobre</a>
          <a href="#duvidas">Dúvidas</a>
          <a href={whatsappBaseUrl()} target="_blank" rel="noopener noreferrer">WhatsApp {whatsappConfig.displayPhone}</a>
          <a href="#privacidade">Política de privacidade</a>
        </nav>
        <p className="footer__copy">© {new Date().getFullYear()} {siteConfig.brandName}</p>
      </div>
    </footer>
  );
}

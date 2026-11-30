import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../../config/site-config';
import { restoreFocus, useModal } from '../../hooks/a11y';
import { useStore } from '../../hooks/useStore';
import { Icon } from '../ui/Icon';
import { LOGO_MARK_SRC } from '../ui/curtain';
import { assetUrl } from '../../services/product-service';
import { whatsappBaseUrl } from '../../config/whatsapp-config';

const NAV = [
  { href: '#catalogo', label: 'Produtos' },
  { href: '#ocasioes', label: 'Ocasiões' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#duvidas', label: 'Dúvidas' },
];

export function Header() {
  const { count, setDrawerOpen, bump } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useModal(sheetRef, menuOpen, () => {
    setMenuOpen(false);
    restoreFocus(menuBtn.current);
  }, ['#app-main', '#app-footer']);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (menuOpen) sheetRef.current?.querySelector<HTMLElement>('a')?.focus();
  }, [menuOpen]);

  // seção atual marcada no menu (Nielsen #1): a que ocupa a faixa central da tela
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const els = NAV.map((n) => document.querySelector<HTMLElement>(n.href)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((e) => io.observe(e));
    const onTop = () => window.scrollY < 200 && setCurrent(null);
    window.addEventListener('scroll', onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onTop);
    };
  }, []);

  return (
    <header id="app-header" className={`header ${scrolled ? 'is-scrolled' : ''} ${menuOpen ? 'is-menu-open' : ''}`}>
      <div className="header__inner">
        <a href="#top" className="logo" aria-label={`${siteConfig.brandName} — início`}>
          <img className="logo__img" src={assetUrl(LOGO_MARK_SRC)} alt="" width={518} height={444} decoding="async" fetchPriority="high" />
        </a>

        <nav className="nav" aria-label="Principal">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="nav__link" aria-current={current === n.href ? 'location' : undefined}>
              {n.label}
            </a>
          ))}
        </nav>

        <div className="header__actions">
          <button
            type="button"
            className="icon-btn cart-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Abrir orçamento, ${count} ${count === 1 ? 'item' : 'itens'}`}
          >
            <Icon name="bag" />
            <span className="cart-btn__label" aria-hidden="true">Orçamento</span>
            {count > 0 && (
              <span key={bump} className="cart-btn__badge" aria-hidden="true">
                {count}
              </span>
            )}
          </button>
          <button
            ref={menuBtn}
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div ref={sheetRef} id="mobile-menu" className="menu-sheet" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="icon-btn menu-sheet__close" aria-label="Fechar menu" onClick={() => { setMenuOpen(false); restoreFocus(menuBtn.current); }}>
            <Icon name="close" />
          </button>
          <nav aria-label="Menu móvel">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="menu-sheet__link" onClick={() => setMenuOpen(false)}>
                {n.label}
              </a>
            ))}
          </nav>
          {/* na zona do polegar: o que o cliente veio fazer */}
          <div className="menu-sheet__actions">
            <button
              type="button"
              className="btn btn--primary btn--lg btn--block"
              onClick={() => {
                setMenuOpen(false);
                setDrawerOpen(true);
              }}
            >
              <Icon name="bag" size={20} /> Ver orçamento{count > 0 ? ` (${count})` : ''}
            </button>
            <a className="btn btn--whatsapp btn--lg btn--block" href={whatsappBaseUrl()} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" size={20} /> Falar no WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

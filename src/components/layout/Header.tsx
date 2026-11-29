import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../../config/site-config';
import { restoreFocus, useModal } from '../../hooks/a11y';
import { useStore } from '../../hooks/useStore';
import { Icon } from '../ui/Icon';
import { LOGO_MARK_SRC } from '../ui/curtain';
import { assetUrl } from '../../services/product-service';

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

  return (
    <header id="app-header" className={`header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header__inner">
        <a href="#top" className="logo" aria-label={`${siteConfig.brandName} — início`}>
          <img className="logo__img" src={assetUrl(LOGO_MARK_SRC)} alt="" width={520} height={448} decoding="async" fetchPriority="high" />
        </a>

        <nav className="nav" aria-label="Principal">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="nav__link">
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
        </div>
      )}
    </header>
  );
}

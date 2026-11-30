import { useCallback, useEffect, useRef, useState } from 'react';
import { CartDrawer } from './components/cart/CartDrawer';
import { HeroCarousel } from './components/carousel/HeroCarousel';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { ExpandedProductView } from './components/products/ExpandedProductView';
import { ProductGrid } from './components/products/ProductGrid';
import { About, Delivery, Occasions, Testimonials } from './components/sections/Sections';
import { Toaster } from './components/ui/Toaster';
import { PrivacyPolicy } from './components/legal/PrivacyPolicy';
import { useStore } from './hooks/useStore';
import { preloadCurtain } from './components/ui/curtain';
import { ProductService } from './services/product-service';

const HASH_PREFIX = '#produto/';

/**
 * Produto aberto é refletido no hash (#produto/slug):
 * - botão "voltar" do navegador/Android fecha a experiência (controle do usuário);
 * - links diretos funcionam em hospedagem estática, sem regras de servidor.
 */
function useProductHistory() {
  const { openProduct, setOpenProduct } = useStore();
  const [closing, setClosing] = useState(false);
  const openRef = useRef(openProduct);
  openRef.current = openProduct;

  // deep link inicial
  useEffect(() => {
    const slug = location.hash.startsWith(HASH_PREFIX) ? decodeURIComponent(location.hash.slice(HASH_PREFIX.length)) : null;
    const p = slug ? ProductService.bySlug(slug) : undefined;
    if (p) setOpenProduct({ product: p, origin: { container: null, image: null, returnFocus: null } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // sincroniza URL ao abrir/trocar produto
  useEffect(() => {
    if (!openProduct || openProduct.editLineId) return;
    const slug = openProduct.product.slug;
    const url = `${HASH_PREFIX}${encodeURIComponent(slug)}`;
    if (location.hash === url) return;
    if (history.state?.xp) history.replaceState({ xp: slug }, '', url);
    else history.pushState({ xp: slug }, '', url);
  }, [openProduct]);

  useEffect(() => {
    const onPop = () => {
      if (openRef.current) {
        setClosing(true);
        return;
      }
      // "avançar" do navegador ou link interno #produto/slug
      const slug = location.hash.startsWith(HASH_PREFIX) ? decodeURIComponent(location.hash.slice(HASH_PREFIX.length)) : null;
      const p = slug ? ProductService.bySlug(slug) : undefined;
      if (p) setOpenProduct({ product: p, origin: { container: null, image: null, returnFocus: null } });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const requestClose = useCallback(() => {
    if (closing) return;
    if (history.state?.xp) history.back(); // popstate => setClosing
    else {
      if (location.hash.startsWith(HASH_PREFIX)) history.replaceState(null, '', location.pathname + location.search);
      setClosing(true);
    }
  }, [closing]);

  const onClosed = useCallback(() => {
    setClosing(false);
    // navegação para outro produto durante a saída (ex.: "avançar" ou link #produto/...)
    const slug = location.hash.startsWith(HASH_PREFIX) ? decodeURIComponent(location.hash.slice(HASH_PREFIX.length)) : null;
    const next = slug ? ProductService.bySlug(slug) : undefined;
    setOpenProduct(next ? { product: next, origin: { container: null, image: null, returnFocus: null } } : null);
  }, [setOpenProduct]);

  return { openProduct, closing, requestClose, onClosed };
}

export default function App() {
  const { openProduct, closing, requestClose, onClosed } = useProductHistory();

  // logo da cortina de saída pronta antes do primeiro uso
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 800));
    idle(() => preloadCurtain());
  }, []);

  return (
    <>
      <a href="#catalogo" className="skip-link">Pular para o catálogo</a>
      <Header />
      <main id="app-main">
        <HeroCarousel />
        <ProductGrid />
        <Occasions />
        <About />
        <Testimonials />
        <Delivery />
      </main>
      <Footer />
      {openProduct && (
        <ExpandedProductView
          key={`${openProduct.product.id}-${openProduct.editLineId ?? ''}`}
          state={openProduct}
          closing={closing}
          onRequestClose={requestClose}
          onClosed={onClosed}
        />
      )}
      <CartDrawer />
      <PrivacyPolicy />
      <Toaster />
    </>
  );
}

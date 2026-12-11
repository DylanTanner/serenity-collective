import { useEffect, useMemo, useState } from 'react';
import { MaisonId, PRODUCTS, Product, ProductCategory } from './data/catalog';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CuratedCategories } from './components/CuratedCategories';
import { CollectionShowcase } from './components/CollectionShowcase';
import { MaleeshaEditorialBand } from './components/MaleeshaEditorialBand';
import { AtelierStory } from './components/AtelierStory';
import { ContactConcierge } from './components/ContactConcierge';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { LooklistDrawer } from './components/LooklistDrawer';

const STORAGE_KEY = 'serenity_looklist_v1';

export default function App() {
  const [activeMaison, setActiveMaison] = useState<MaisonId>('gayathri');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [selectedEdit, setSelectedEdit] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [looklistOpen, setLooklistOpen] = useState<boolean>(false);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage restrictions
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage restrictions
    }
  }, [savedIds]);

  const gayathriProducts = useMemo(
    () => PRODUCTS.filter((p) => p.maison === 'gayathri'),
    []
  );

  const maleeshaProducts = useMemo(
    () => PRODUCTS.filter((p) => p.maison === 'maleesha'),
    []
  );

  const savedProducts = useMemo(
    () => PRODUCTS.filter((p) => savedIds.includes(p.id)),
    [savedIds]
  );

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectMaison = (maison: MaisonId, shouldScroll = false) => {
    setActiveMaison(maison);
    if (maison === 'maleesha') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (shouldScroll) {
      setTimeout(() => scrollToId('gayathri-collection'), 40);
    }
  };

  const handleSelectCategory = (cat: ProductCategory) => {
    setActiveMaison('gayathri');
    setSelectedCategory(cat);
    setSelectedEdit('All');
    setTimeout(() => scrollToId('gayathri-collection'), 40);
  };

  return (
    <>
      <Header
        activeMaison={activeMaison}
        onSelectMaison={handleSelectMaison}
        looklistCount={savedIds.length}
        onOpenLooklist={() => setLooklistOpen(true)}
      />

      <main>
        <Hero
          activeMaison={activeMaison}
          onSelectMaison={handleSelectMaison}
          onExploreCollection={(m) => handleSelectMaison(m, true)}
        />

        {activeMaison === 'gayathri' ? (
          <>
            <CuratedCategories onSelectCategory={handleSelectCategory} />

            <CollectionShowcase
              products={gayathriProducts}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedEdit={selectedEdit}
              onEditChange={setSelectedEdit}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onSelectProduct={setActiveProduct}
            />

            <MaleeshaEditorialBand
              products={maleeshaProducts}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onSelectProduct={setActiveProduct}
              showBanner={true}
            />
          </>
        ) : (
          <MaleeshaEditorialBand
            products={maleeshaProducts}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onSelectProduct={setActiveProduct}
            showBanner={false}
          />
        )}

        <AtelierStory />

        <ContactConcierge savedPieceNames={savedProducts.map((p) => p.name)} />
      </main>

      <Footer
        onSelectMaison={handleSelectMaison}
        onSelectCategory={handleSelectCategory}
      />

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        isSaved={activeProduct ? savedIds.includes(activeProduct.id) : false}
        onToggleSave={handleToggleSave}
        onSelectProduct={setActiveProduct}
      />

      <LooklistDrawer
        open={looklistOpen}
        onClose={() => setLooklistOpen(false)}
        savedProducts={savedProducts}
        onRemove={(id) => setSavedIds((prev) => prev.filter((item) => item !== id))}
        onClearAll={() => setSavedIds([])}
        onInspectProduct={setActiveProduct}
      />
    </>
  );
}

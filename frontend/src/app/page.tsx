'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

// Componentes de Layout e Visuais
import Header from '@/components/header';
import Footer from '@/components/footer';
import BannerBackground from '@/components/visual/banner-background';
import Features from '@/components/visual/features';
import Link from 'next/link';

// Componentes de Conteúdo
import SearchBar from '@/components/search-bar';
import NotificationSlider from '@/components/sliders/notification-slider';
import { BookSlider } from '@/components/sliders/book-slider';

// Serviços e Tipagens
import { BookService } from '@/services/book-service';
import {
  SearchBookCommand,
  GetPopularBooksCommand,
} from '@/commands/book-command';
import { Livro } from '@/types/livros';

export default function Home() {
  const [recentBooks, setRecentBooks] = useState<Livro[]>([]);
  const [mostBorrowed, setMostBorrowed] = useState<Livro[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      const service = new BookService();

      const commandRecent = new SearchBookCommand(
        service,
        '',
        (dados: Livro[]) => {
          setRecentBooks(dados);
        }
      );

      const commandPopular = new GetPopularBooksCommand(
        service,
        (dados: Livro[]) => {
          setMostBorrowed(dados);
        }
      );

      try {
        await Promise.all([commandRecent.execute(), commandPopular.execute()]);
      } catch (error) {
        console.error('Erro ao carregar dados da Home:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  return (
    <div className="relative min-h-screen font-sans transition-colors duration-300">
      <BannerBackground />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />

        <main className="grow flex flex-col gap-2 md:gap-4">
          {/* HERO SECTION */}
          <section className="mx-auto mt-12 flex w-full max-w-4xl flex-col items-center justify-center gap-3 rounded-3xl border border-white/60 bg-white/40 px-5 py-8 text-center shadow-2xl shadow-slate-900/10 backdrop-blur-md transition-colors duration-300 dark:border-slate-500/30 dark:bg-slate-900/60 dark:shadow-black/40 sm:px-8 md:mt-16 md:gap-4 md:px-12 md:py-10">
            <Image
              src="/img/ep-3d.png"
              alt="Logo e-Papirus"
              width={240}
              height={240}
              className="mx-auto -mb-2 h-48 w-48 drop-shadow-2xl animate-in fade-in zoom-in duration-700 md:h-60 md:w-60"
            />

            <div className="space-y-2 md:space-y-3">
              <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100 transition-colors">
                <Link href="/">
                  <span className="text-denin dark:text-vivid-sky">e</span>-Papirus
                </Link>
              </h1>
              <p className="md:text-xl text-gray-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed transition-colors">
                Explore milhares de livros, artigos e conteúdos acadêmicos em um
                só lugar.
              </p>
            </div>

            <div className="w-full sm:w-5/6 md:w-3/4">
              <SearchBar variant="default" />
            </div>

            <Features />
          </section>

          <section className="px-4">
            <NotificationSlider />
          </section>

          {/* VITRINES DE LIVROS */}
          <div className="flex flex-col gap-6 pb-24 px-4 md:gap-8 md:px-8 lg:px-16">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-6 opacity-40">
                <div className="w-12 h-12 border-4 border-denin dark:border-[#02cbfe] border-t-transparent rounded-full animate-spin" />
                <p className="text-xl font-semibold text-denin dark:text-[#02cbfe]">
                  Organizando estante...
                </p>
              </div>
            ) : (
              <>
                <BookSlider
                  livros={recentBooks}
                  titulo="✨ Novas Aquisições"
                  subtitulo="Os títulos mais recentes adicionados ao nosso catálogo este mês."
                />

                <BookSlider
                  livros={mostBorrowed}
                  titulo="🔥 Mais Lidos"
                  subtitulo="As obras mais procuradas e lidas pela nossa comunidade acadêmica."
                />
              </>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

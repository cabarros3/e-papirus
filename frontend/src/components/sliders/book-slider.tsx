'use client';

import * as React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../ui/carousel';
import BooksCard from '../cards/books-card';
import { Livro } from '@/types/livros';

interface BookSliderProps {
  livros: Livro[];
  titulo: string;
  subtitulo: string;
}

export function BookSlider({ livros, titulo, subtitulo }: BookSliderProps) {
  if (!livros || livros.length === 0) {
    return (
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-2 rounded-2xl border border-white/60 bg-white/50 px-6 py-8 text-center shadow-sm backdrop-blur-md dark:border-slate-500/30 dark:bg-slate-900/60 dark:shadow-black/20">
        <h3 className="text-lg font-bold text-denin transition-colors dark:text-[#02cbfe]">
          {titulo}
        </h3>
        <span className="text-gray-600 dark:text-slate-300">
          Nenhum livro encontrado nesta categoria.
        </span>
      </section>
    );
  }

  return (
    <section className="flex flex-col justify-center py-8">
      <div className="mx-auto mb-8 flex w-fit max-w-full flex-col items-center justify-center gap-2 rounded-2xl border border-white/60 bg-white/50 px-6 py-4 text-center shadow-sm backdrop-blur-md transition-colors dark:border-slate-500/30 dark:bg-slate-900/60 dark:shadow-black/20">
        <h3 className="text-3xl font-bold text-denin transition-colors dark:text-[#02cbfe] md:text-4xl">
          {titulo}
        </h3>
        <p className="max-w-2xl px-4 text-gray-700 transition-colors dark:text-slate-300">
          {subtitulo}
        </p>
      </div>

      <Carousel
        opts={{ align: 'start', loop: true }}
        className="w-full max-w-6xl mx-auto px-10"
      >
        <CarouselContent className="-ml-4 pb-4">
          {livros.map((livro) => (
            <CarouselItem
              key={livro.id_livro}
              className="pl-4 basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
            >
              <div className="p-1 h-full">
                <BooksCard livro={livro} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden md:flex -left-4" />
        <CarouselNext className="hidden md:flex -right-4" />
      </Carousel>
    </section>
  );
}

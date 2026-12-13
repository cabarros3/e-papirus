'use client';

import Header from '@/components/header';
import Footer from '@/components/footer';
import BannerBackground from '@/components/visual/banner-background';
import {
  Github,
  GraduationCap,
  Code2,
  Users,
  Rocket,
  ExternalLink,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function SobrePage() {
  const desenvolvedores = [
    {
      nome: 'Camilla Barros',
      função: 'Full Stack Developer',
      github: 'https://github.com/cabarros3',
      foto: 'https://avatars.githubusercontent.com/u/72764345?v=4',
    },
    {
      nome: 'Dayvson',
      função: 'Frontend Developer',
      github: 'https://github.com/Devs097518',
      foto: 'https://avatars.githubusercontent.com/u/86844423?v=4',
    },
    {
      nome: 'Luhan Felipe',
      função: 'Frontend Developer',
      github: 'https://github.com/luhanfelipe',
      foto: 'https://avatars.githubusercontent.com/u/216249946?v=4',
    },
    {
      nome: 'Alan Santos',
      função: 'Full Stack Developer',
      github: 'https://github.com/alan-santosBS',
      foto: 'https://avatars.githubusercontent.com/u/218152504?v=4',
    },
    {
      nome: 'Yuri Celeste',
      função: 'Frontend Developer',
      github: 'https://github.com/YuriCeleste',
      foto: 'https://avatars.githubusercontent.com/u/218382865?v=4',
    },
    {
      nome: 'Luisa',
      função: 'Frontend Developer',
      github: 'https://github.com/luisavmf0',
      foto: 'https://avatars.githubusercontent.com/u/222525409?v=4',
    },
    {
      nome: 'João Vitor',
      função: 'Frontend Developer',
      github: 'https://github.com/vitorcorreiia',
      foto: 'https://avatars.githubusercontent.com/u/210762782?v=4',
    },
  ];

  return (
    <div className="relative isolate min-h-screen flex flex-col font-sans transition-colors">
      <BannerBackground />
      <Header />

      <main className="relative z-10 grow flex flex-col items-center">
        {/* HERO SECTION - CONTEXTO ACADÊMICO */}
        <section className="mx-auto mt-12 w-full max-w-4xl rounded-3xl border border-white/60 bg-white/40 px-6 py-10 text-center shadow-2xl shadow-slate-900/10 backdrop-blur-md transition-colors dark:border-slate-500/30 dark:bg-slate-900/60 dark:shadow-black/40 md:mt-16 md:px-10 md:py-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-denin/10 dark:bg-[#02cbfe]/10 text-denin dark:text-[#02cbfe] text-sm font-bold mb-6 animate-in fade-in slide-in-from-top-4 duration-700">
            <GraduationCap size={18} />
            IFPE Campus Igarassu
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-slate-100 mb-6 tracking-tight">
            Sobre o Projeto <span className="text-denin dark:text-[#02cbfe]">e-Papirus</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed mb-8">
            Este sistema foi desenvolvido como requisito avaliativo para a
            disciplina de
            <strong> Desenvolvimento Web 1</strong>. O objetivo é aplicar
            conceitos de arquitetura cliente-servidor, manipulação de APIs REST
            com PHP e construção de interfaces modernas com Next.js e Tailwind
            CSS.
          </p>
        </section>

        {/* SEÇÃO DESENVOLVEDORES */}
        <section className="w-full max-w-6xl px-6 py-16">
          <div className="flex items-center gap-4 mb-10">
            <div className="p-3 bg-denin dark:bg-[#02cbfe] rounded-xl text-white dark:text-slate-900 shadow-lg shadow-denin/20 dark:shadow-[#02cbfe]/10">
              <Users size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">
              Equipe de Desenvolvimento
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {desenvolvedores.map((dev, index) => (
              <div
                key={index}
                className="group rounded-2xl border border-white/60 bg-white/50 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-xl dark:border-slate-500/30 dark:bg-slate-900/60 dark:hover:shadow-black/20"
              >
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden ring-2 ring-denin/10 dark:ring-[#02cbfe]/20 group-hover:ring-denin dark:group-hover:ring-[#02cbfe] transition-all">
                    <img
                      src={dev.foto}
                      alt={dev.nome}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-slate-100">{dev.nome}</h3>
                    <p className="text-sm text-gray-500 dark:text-slate-400">{dev.função}</p>
                  </div>
                </div>
                <Link
                  href={dev.github}
                  target="_blank"
                  className="mt-6 flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-medium hover:bg-gray-900 dark:hover:bg-[#02cbfe] hover:text-white dark:hover:text-slate-900 transition-colors"
                >
                  <Github size={18} /> GitHub Profile
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* SEÇÃO GITHUB & PROJETO */}
        <section className="w-full max-w-6xl px-6 py-16 mb-20">
          <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/40 p-8 shadow-2xl shadow-slate-900/10 backdrop-blur-md transition-colors dark:border-slate-500/30 dark:bg-slate-900/60 dark:shadow-black/40 md:p-12">
            {/* Elemento visual decorativo de fundo */}
            <div className="pointer-events-none absolute right-0 top-0 p-10 text-slate-900 opacity-5 dark:text-white dark:opacity-10">
              <Code2 size={200} />
            </div>

            <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1 text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-3 text-denin dark:text-[#02cbfe] mb-4">
                  <Rocket size={24} />
                  <span className="font-bold tracking-widest uppercase text-sm">
                    Open Source
                  </span>
                </div>
                <h2 className="mb-6 text-3xl font-bold text-gray-900 dark:text-slate-100 md:text-4xl">
                  Acompanhe o desenvolvimento no GitHub
                </h2>
                <p className="mb-8 max-w-xl text-lg text-gray-600 dark:text-slate-300">
                  O projeto utiliza metodologias ágeis e controle de versão
                  rigoroso. Você pode conferir o backlog, issues e o progresso
                  das sprints através do nosso GitHub Project oficial.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link
                    href="https://github.com/cabarros3/e-papirus"
                    target="_blank"
                    className="flex items-center gap-2 px-8 py-4 bg-denin dark:bg-[#02cbfe] text-white dark:text-slate-900 rounded-full font-bold hover:bg-blue-700 dark:hover:bg-[#02cbfe]/90 transition-all shadow-lg shadow-denin/30 dark:shadow-[#02cbfe]/10"
                  >
                    <Github size={20} /> Repositório do Código
                  </Link>
                  <Link
                    href="https://github.com/users/cabarros3/projects/3"
                    target="_blank"
                    className="flex items-center gap-2 rounded-full border border-gray-200 bg-white/60 px-8 py-4 font-bold text-gray-800 transition-all hover:bg-gray-900 hover:text-white dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:bg-slate-200 dark:hover:text-gray-900"
                  >
                    GitHub Project <ExternalLink size={18} />
                  </Link>
                </div>
              </div>

              <div className="flex-1 w-full max-w-md">
                <div className="rounded-2xl border border-gray-200 bg-white/60 p-6 backdrop-blur-sm dark:border-slate-600 dark:bg-slate-800/60">
                  <h4 className="mb-4 flex items-center gap-2 font-bold text-gray-900 dark:text-slate-100">
                    <Code2 size={18} className="text-denin dark:text-[#02cbfe]" /> Tech Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Next.js 15',
                      'TypeScript',
                      'Tailwind CSS',
                      'PHP 8',
                      'MySQL',
                      'Lucide React',
                      'Shadcn/UI',
                    ].map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-gray-200 bg-white/60 px-3 py-1 text-xs text-gray-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

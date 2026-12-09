'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search, ChevronDown } from 'lucide-react';

// Adicionamos uma prop 'variant' para controlar o tamanho
interface SearchBarProps {
  variant?: 'default' | 'large';
}

export default function SearchBar({ variant = 'default' }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [filtro, setFiltro] = useState('Todos os campos');
  const router = useRouter();
  const pathname = usePathname();

  // Definição dinâmica de classes baseada na variante
  const isLarge = variant === 'large';

  const textSizeClass = isLarge ? 'text-lg md:text-xl' : 'text-sm';
  const paddingClass = isLarge ? 'py-5' : 'py-3.5';
  const iconSize = isLarge ? 20 : 14;
  const searchIconSize = isLarge ? 28 : 22;

  const handleSearch = () => {
    if (!query.trim()) return;

    const params = new URLSearchParams();
    params.set('q', query);
    params.set('type', filtro);

    if (pathname.includes('/dashboard/user/consultar-acervo')) {
      router.push(`${pathname}?${params.toString()}`);
    } else {
      router.push(`/resultados?${params.toString()}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className={`flex w-full items-center ${isLarge ? 'gap-4' : 'gap-3'}`}>
      {/* Container Unificado da Barra */}
      <div className="flex flex-1 items-center bg-white dark:bg-transparent border border-gray-200 dark:border-slate-700 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-denin/10 dark:focus-within:ring-[#02cbfe]/20 focus-within:border-denin dark:focus-within:border-[#02cbfe] transition-all shadow-sm">
        {/* Seletor de Categoria/Filtro */}
        <div className="relative flex items-center shrink-0 border-r border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-transparent hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-colors">
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className={`appearance-none bg-transparent pl-6 pr-12 ${paddingClass} ${textSizeClass} font-bold text-denin dark:text-slate-100 cursor-pointer outline-none`}
          >
            <option className="dark:bg-slate-800 dark:text-slate-100">
              Todos os campos
            </option>
            <option className="dark:bg-slate-800 dark:text-slate-100">
              Título
            </option>
            <option className="dark:bg-slate-800 dark:text-slate-100">
              Autor
            </option>
            <option className="dark:bg-slate-800 dark:text-slate-100">
              Editora
            </option>
            <option className="dark:bg-slate-800 dark:text-slate-100">
              Assunto
            </option>
          </select>
          <ChevronDown
            size={iconSize}
            className="absolute right-5 text-denin dark:text-slate-100 pointer-events-none"
          />
        </div>

        {/* Input de Texto */}
        <input
          type="text"
          placeholder="Busque por título, autor ou editora..."
          className={`w-full px-6 ${paddingClass} ${textSizeClass} text-gray-700 dark:text-slate-100 outline-none placeholder:text-gray-400 dark:placeholder:text-slate-400 font-medium bg-transparent`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>

      {/* Botão de Busca */}
      <button
        onClick={handleSearch}
        className={`flex items-center justify-center ${isLarge ? 'p-5' : 'p-4'} bg-white dark:bg-transparent border border-gray-200 dark:border-slate-700 rounded-2xl text-denin dark:text-slate-100 hover:bg-denin dark:hover:bg-[#02cbfe] hover:text-white dark:hover:text-slate-900 hover:border-denin dark:hover:border-[#02cbfe] transition-all group shadow-sm`}
      >
        <Search
          size={searchIconSize}
          className="group-hover:scale-110 transition-transform"
        />
      </button>
    </div>
  );
}

// 'use client';

// import { useState } from 'react';
// import { useRouter, usePathname } from 'next/navigation';
// import { Search, ChevronDown } from 'lucide-react';

// export default function SearchBar() {
//   const [query, setQuery] = useState('');
//   const [filtro, setFiltro] = useState('Todos os campos');
//   const router = useRouter();
//   const pathname = usePathname();

//   const handleSearch = () => {
//     if (!query.trim()) return;

//     const params = new URLSearchParams();
//     params.set('q', query);
//     params.set('type', filtro);

//     // Se o usuário já estiver na página de consulta do dashboard,
//     // apenas atualizamos a URL da mesma página ou enviamos os dados
//     if (pathname.includes('/dashboard/user/consultar-acervo')) {
//       router.push(`${pathname}?${params.toString()}`);
//     } else {
//       // Caso contrário, manda para a página de resultados pública
//       router.push(`/resultados?${params.toString()}`);
//     }
//   };

//   const handleKeyDown = (e: React.KeyboardEvent) => {
//     if (e.key === 'Enter') handleSearch();
//   };

//   return (
//     <div className="flex w-full items-center gap-3">
//       {/* Container Unificado da Barra */}
//       <div className="flex flex-1 items-center bg-white border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-denin/10 focus-within:border-denin transition-all">
//         {/* Seletor de Categoria/Filtro */}
//         <div className="relative flex items-center shrink-0 border-r border-gray-100 bg-gray-50/50">
//           <select
//             value={filtro}
//             onChange={(e) => setFiltro(e.target.value)}
//             className="appearance-none bg-transparent pl-5 pr-10 py-3.5 text-sm font-bold text-denin cursor-pointer outline-none"
//           >
//             <option>Todos os campos</option>
//             <option>Título</option>
//             <option>Autor</option>
//             <option>Editora</option>
//             <option>Assunto</option>
//           </select>
//           <ChevronDown
//             size={14}
//             className="absolute right-4 text-denin pointer-events-none"
//           />
//         </div>

//         {/* Input de Texto */}
//         <input
//           type="text"
//           placeholder="Busque por título, autor ou editora..."
//           className="w-full px-5 py-3.5 text-sm text-gray-700 outline-none placeholder:text-gray-400 font-medium"
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           onKeyDown={handleKeyDown}
//         />
//       </div>

//       {/* Botão de Busca */}
//       <button
//         onClick={handleSearch}
//         className="flex items-center justify-center p-4 bg-white border border-gray-200 rounded-xl text-denin hover:bg-denin hover:text-white hover:border-denin transition-all group shadow-sm"
//       >
//         <Search
//           size={22}
//           className="group-hover:scale-110 transition-transform"
//         />
//       </button>
//     </div>
//   );
// }

// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { Search, ChevronDown } from 'lucide-react';

// export default function SearchBar() {
//   const [query, setQuery] = useState('');
//   const [filtro, setFiltro] = useState('Todos os campos');
//   const router = useRouter();

//   const handleSearch = () => {
//     if (!query.trim()) return;
//     // Adicionamos o parâmetro de filtro na URL também
//     router.push(`/resultados?q=${encodeURIComponent(query)}&type=${filtro}`);
//   };

//   const handleKeyDown = (e: React.KeyboardEvent) => {
//     if (e.key === 'Enter') handleSearch();
//   };

//   return (
//     <div className="flex w-full items-center gap-3">
//       {/* Container Unificado da Barra */}
//       <div className="flex flex-1 items-center bg-white border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-denin/10 focus-within:border-denin transition-all">
//         {/* Seletor de Categoria/Filtro */}
//         <div className="relative flex items-center shrink-0 border-r border-gray-100 bg-gray-50/50">
//           <select
//             value={filtro}
//             onChange={(e) => setFiltro(e.target.value)}
//             className="appearance-none bg-transparent pl-5 pr-10 py-3.5 text-sm font-bold text-denin cursor-pointer outline-none"
//           >
//             <option>Todos os campos</option>
//             <option>Título</option>
//             <option>Autor</option>
//             <option>Editora</option>
//             <option>Assunto</option>
//           </select>
//           <ChevronDown
//             size={14}
//             className="absolute right-4 text-denin pointer-events-none"
//           />
//         </div>

//         {/* Input de Texto */}
//         <input
//           type="text"
//           placeholder="Busque por título, autor ou editora..."
//           className="w-full px-5 py-3.5 text-sm text-gray-700 outline-none placeholder:text-gray-400 font-medium"
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           onKeyDown={handleKeyDown}
//         />
//       </div>

//       {/* Botão de Busca Ícone (Estilo do print) */}
//       <button
//         onClick={handleSearch}
//         className="flex items-center justify-center p-4 bg-white border border-gray-200 rounded-xl text-denin hover:bg-denin hover:text-white hover:border-denin transition-all group"
//       >
//         <Search
//           size={22}
//           className="group-hover:scale-110 transition-transform"
//         />
//       </button>
//     </div>
//   );
// }

// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation"; // Importante: use 'next/navigation' no App Router

// export default function SearchBar() {
//   const [query, setQuery] = useState("");
//   const router = useRouter();

//   const handleSearch = () => {
//     if (!query.trim()) return;

//     // Apenas redireciona. A lógica de busca fica na página de destino.
//     router.push(`/resultados?q=${encodeURIComponent(query)}`);
//   };

//   const handleKeyDown = (e: React.KeyboardEvent) => {
//     if (e.key === "Enter") handleSearch();
//   };

//   return (
//     <div className="flex w-full gap-2">
//       <input
//         type="text"
//         placeholder="Busque por título, autor ou editora..."
//         className="flex-1 p-3 rounded-lg border border-gray-300 text-black"
//         value={query}
//         onChange={(e) => setQuery(e.target.value)}
//         onKeyDown={handleKeyDown}
//       />
//       <button
//         onClick={handleSearch}
//         className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700"
//       >
//         Buscar
//       </button>
//     </div>
//   );
// }

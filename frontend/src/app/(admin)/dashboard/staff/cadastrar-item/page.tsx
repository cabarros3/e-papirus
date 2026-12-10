'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { BookService } from '@/services/book-service';
import { AuthorService } from '@/services/author-service';
import { SubjectService } from '@/services/subject-service';
import {
  CadastroLivroDTO,
  TipoAutorLivro,
  TipoItemLivro,
} from '@/types/livros';
import { Autor } from '@/types/autores';
import { Assunto } from '@/types/assuntos';
import { toast } from 'sonner';
import {
  Save,
  Image as ImageIcon,
  FileText,
  Calendar,
  Building,
  User,
  Tag,
  Loader2,
  ArrowLeft,
  Search,
  BookOpen,
  NotebookPen,
  Building2,
  MapPin,
} from 'lucide-react';
import Link from 'next/link';

const TIPOS_ITEM: { value: TipoItemLivro; label: string }[] = [
  { value: 'livro', label: 'Livro' },
  { value: 'dvd', label: 'DVD' },
  { value: 'artigo', label: 'Artigo' },
  { value: 'tcc', label: 'TCC' },
  { value: 'outro', label: 'Outro' },
];

const PAPEIS_AUTOR: { value: TipoAutorLivro; label: string }[] = [
  { value: 'aut', label: 'Autor' },
  { value: 'ctb', label: 'Colaborador' },
  { value: 'trl', label: 'Tradutor' },
  { value: 'ill', label: 'Ilustrador' },
  { value: 'edt', label: 'Editor' },
  { value: 'cre', label: 'Criador' },
  { value: 'com', label: 'Compilador' },
  { value: 'oth', label: 'Outro' },
];

function validarIsbn(isbn: string): boolean {
  const normalizado = isbn.replace(/[\s-]/g, '').toUpperCase();

  if (/^\d{9}[\dX]$/.test(normalizado)) {
    const soma = [...normalizado].reduce(
      (total, digito, indice) =>
        total + (10 - indice) * (digito === 'X' ? 10 : Number(digito)),
      0
    );
    return soma % 11 === 0;
  }

  if (/^\d{13}$/.test(normalizado)) {
    const soma = [...normalizado].reduce(
      (total, digito, indice) =>
        total + Number(digito) * (indice % 2 === 0 ? 1 : 3),
      0
    );
    return soma % 10 === 0;
  }

  return false;
}

export default function CadastrarItem() {
  const [autores, setAutores] = useState<Autor[]>([]);
  const [assuntos, setAssuntos] = useState<Assunto[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [erroIsbn, setErroIsbn] = useState(false);

  // Estados para Busca/Auto-complete
  const [buscaAutor, setBuscaAutor] = useState('');
  const [autorSelecionado, setAutorSelecionado] = useState<Autor | null>(null);
  const [buscaAssunto, setBuscaAssunto] = useState('');
  const [assuntoSelecionado, setAssuntoSelecionado] = useState<Assunto | null>(
    null
  );

  const bookService = useMemo(() => new BookService(), []);
  const authorService = useMemo(() => new AuthorService(), []);
  const subjectService = useMemo(() => new SubjectService(), []);

  useEffect(() => {
    const loadSelects = async () => {
      try {
        const [resA, resS] = await Promise.all([
          authorService.getAllAuthors(),
          subjectService.getAllSubjects(),
        ]);
        setAutores(resA);
        setAssuntos(resS);
      } catch (err) {
        toast.error('Erro ao carregar listas auxiliares.');
      } finally {
        setLoadingData(false);
      }
    };
    loadSelects();
  }, [authorService, subjectService]);

  // Filtragem para Auto-complete
  const autoresFiltrados = autores.filter(
    (a) =>
      a.nome_autor.toLowerCase().includes(buscaAutor.toLowerCase()) &&
      buscaAutor !== '' &&
      !autorSelecionado
  );

  const assuntosFiltrados = assuntos.filter(
    (s) =>
      s.nome_assunto.toLowerCase().includes(buscaAssunto.toLowerCase()) &&
      buscaAssunto !== '' &&
      !assuntoSelecionado
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!autorSelecionado || !assuntoSelecionado) {
      toast.error('Por favor, selecione um autor e um assunto da lista.');
      return;
    }

    const formData = new FormData(e.currentTarget);
    const isbn = String(formData.get('isbn') ?? '').trim();
    const tipoItem = TIPOS_ITEM.find(
      ({ value }) => value === formData.get('tipo_item')
    )?.value;
    const tipoAutor = PAPEIS_AUTOR.find(
      ({ value }) => value === formData.get('tipo_autor')
    )?.value;

    if (isbn && !validarIsbn(isbn)) {
      setErroIsbn(true);
      toast.error('Informe um ISBN-10 ou ISBN-13 válido.');
      return;
    }

    setErroIsbn(false);
    if (!tipoItem || !tipoAutor) {
      toast.error('Selecione um tipo de item e o papel do autor.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: CadastroLivroDTO = {
        titulo: String(formData.get('titulo')),
        id_assunto: assuntoSelecionado.id_assunto,
        editora: String(formData.get('editora')),
        ano_publicacao: Number(formData.get('ano_publicacao')),
        autores: [
          {
            id_autor: autorSelecionado.id_autor,
            tipo_autor: tipoAutor,
            eh_autor_principal: true,
          },
        ],
        isbn: isbn || null,
        tipo_item: tipoItem,
        serie_colecao:
          String(formData.get('serie_colecao') ?? '').trim() || null,
        edicao: String(formData.get('edicao') ?? '').trim() || null,
        volume: String(formData.get('volume') ?? '').trim() || null,
        classificacao:
          String(formData.get('classificacao') ?? '').trim() || null,
        numero_cutter:
          String(formData.get('numero_cutter') ?? '').trim() || null,
        cidade_publicacao: String(formData.get('cidade_publicacao')),
        nota_resumo: String(formData.get('nota_resumo')),
        descricao_fisica: String(formData.get('descricao_fisica')),
        capa: String(formData.get('capa')),
      };

      await bookService.createBook(payload);
      toast.success('Livro cadastrado com sucesso!');

      // Reset total
      (e.target as HTMLFormElement).reset();
      setAutorSelecionado(null);
      setAssuntoSelecionado(null);
      setBuscaAutor('');
      setBuscaAssunto('');
      setErroIsbn(false);
    } catch (err) {
      toast.error('Erro ao realizar o cadastro.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full px-8 space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/staff"
          className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-all"
        >
          <ArrowLeft size={20} className="text-gray-500 dark:text-slate-300" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
            Cadastrar Novo Item
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">
            Adicione uma nova obra bibliográfica ao sistema.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-gray-200 dark:border-[#02cbfe]/30 shadow-sm space-y-10"
      >
        {/* Seção 1: Identificação e Busca Dinâmica */}
        <div className="space-y-6">
          <h2 className="text-[10px] dark:text-base font-black text-gray-400 dark:text-slate-100 uppercase tracking-widest flex items-center gap-2">
            <FileText size={14} /> Identificação da Obra
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-1 lg:col-span-2">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100">
                Título da Obra
              </label>
              <input
                name="titulo"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
                placeholder="Ex: O Pequeno Príncipe"
              />
            </div>

            {/* Auto-complete Autor */}
            <div className="space-y-1 relative">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100 flex items-center gap-1">
                <User size={14} /> Autor Principal
              </label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-400"
                  size={16}
                />
                <input
                  value={
                    autorSelecionado ? autorSelecionado.nome_autor : buscaAutor
                  }
                  onChange={(e) => setBuscaAutor(e.target.value)}
                  onFocus={() => setAutorSelecionado(null)}
                  placeholder="Buscar autor..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
                />
              </div>
              {autoresFiltrados.length > 0 && (
                <div className="absolute z-10 w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-600 rounded-xl mt-1 shadow-xl max-h-48 overflow-y-auto">
                  {autoresFiltrados.map((a) => (
                    <div
                      key={a.id_autor}
                      onClick={() => {
                        setAutorSelecionado(a);
                        setBuscaAutor(a.nome_autor);
                      }}
                      className="p-3 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer text-sm text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-700 last:border-0"
                    >
                      {a.nome_autor}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Auto-complete Assunto */}
            <div className="space-y-1 relative">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100 flex items-center gap-1">
                <Tag size={14} /> Assunto / Categoria
              </label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-400"
                  size={16}
                />
                <input
                  value={
                    assuntoSelecionado
                      ? assuntoSelecionado.nome_assunto
                      : buscaAssunto
                  }
                  onChange={(e) => setBuscaAssunto(e.target.value)}
                  onFocus={() => setAssuntoSelecionado(null)}
                  placeholder="Buscar assunto..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
                />
              </div>
              {assuntosFiltrados.length > 0 && (
                <div className="absolute z-10 w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-600 rounded-xl mt-1 shadow-xl max-h-48 overflow-y-auto">
                  {assuntosFiltrados.map((s) => (
                    <div
                      key={s.id_assunto}
                      onClick={() => {
                        setAssuntoSelecionado(s);
                        setBuscaAssunto(s.nome_assunto);
                      }}
                      className="p-3 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer text-sm text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-700 last:border-0"
                    >
                      {s.nome_assunto}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="tipo_autor"
                className="text-xs font-bold text-gray-600 dark:text-slate-100"
              >
                Papel do autor principal
              </label>
              <select
                id="tipo_autor"
                name="tipo_autor"
                defaultValue="aut"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
              >
                {PAPEIS_AUTOR.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-6 border-t border-gray-50 dark:border-slate-700">
          <h2 className="text-[10px] dark:text-base font-black text-gray-400 dark:text-slate-100 uppercase tracking-widest flex items-center gap-2">
            <BookOpen size={14} /> Catalogação Avançada
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-1">
              <label
                htmlFor="tipo_item"
                className="text-xs font-bold text-gray-600 dark:text-slate-100"
              >
                Tipo de item
              </label>
              <select
                id="tipo_item"
                name="tipo_item"
                defaultValue="livro"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
              >
                {TIPOS_ITEM.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label
                htmlFor="isbn"
                className="text-xs font-bold text-gray-600 dark:text-slate-100"
              >
                ISBN
              </label>
              <input
                id="isbn"
                name="isbn"
                type="text"
                inputMode="numeric"
                maxLength={17}
                aria-invalid={erroIsbn}
                aria-describedby={erroIsbn ? 'isbn-error' : undefined}
                onChange={() => erroIsbn && setErroIsbn(false)}
                className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none ${
                  erroIsbn
                    ? 'border-red-500 dark:border-red-400'
                    : 'border-gray-200 dark:border-slate-300'
                }`}
                placeholder="978-85-00000-00-0"
              />
              {erroIsbn && (
                <p
                  id="isbn-error"
                  className="text-xs text-red-600 dark:text-red-400"
                >
                  Informe um ISBN-10 ou ISBN-13 válido.
                </p>
              )}
            </div>
            <div className="space-y-1">
              <label
                htmlFor="serie_colecao"
                className="text-xs font-bold text-gray-600 dark:text-slate-100"
              >
                Série / Coleção
              </label>
              <input
                id="serie_colecao"
                name="serie_colecao"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="edicao"
                className="text-xs font-bold text-gray-600 dark:text-slate-100"
              >
                Edição
              </label>
              <input
                id="edicao"
                name="edicao"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="volume"
                className="text-xs font-bold text-gray-600 dark:text-slate-100"
              >
                Volume
              </label>
              <input
                id="volume"
                name="volume"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="classificacao"
                className="text-xs font-bold text-gray-600 dark:text-slate-100"
              >
                Classificação
              </label>
              <input
                id="classificacao"
                name="classificacao"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
                placeholder="CDD ou CDU"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="numero_cutter"
                className="text-xs font-bold text-gray-600 dark:text-slate-100"
              >
                Número Cutter
              </label>
              <input
                id="numero_cutter"
                name="numero_cutter"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Seção 2: Publicação e Descrição Física */}
        <div className="space-y-6 pt-6 border-t border-gray-50 dark:border-slate-700">
          <h2 className="text-[10px] dark:text-base font-black text-gray-400 dark:text-slate-100 uppercase tracking-widest flex items-center gap-2">
            <Building size={14} /> Dados Técnicos
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100 flex flex-row gap-2">
                <Building2 size={14} />
                Editora
              </label>
              <input
                name="editora"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
                placeholder="Ex: Companhia das Letras"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100 flex flex-row gap-2">
                <MapPin size={14} />
                Cidade
              </label>
              <input
                name="cidade_publicacao"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
                placeholder="Ex: São Paulo"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100 flex items-center gap-1">
                <Calendar size={14} /> Ano
              </label>
              <input
                name="ano_publicacao"
                type="number"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
                placeholder="2024"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100 flex items-center gap-1">
                <NotebookPen size={14} /> Descrição Física
              </label>
              <input
                name="descricao_fisica"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none"
                placeholder="Ex: 256p. 21cm."
              />
            </div>
          </div>
        </div>

        {/* Seção 3: Mídia */}
        <div className="space-y-6 pt-6 border-t border-gray-50 dark:border-slate-700">
          <h2 className="text-[10px] dark:text-base font-black text-gray-400 dark:text-slate-100 uppercase tracking-widest flex items-center gap-2">
            <ImageIcon size={14} /> Mídia e Resumo
          </h2>
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100">
                URL da Capa
              </label>
              <input
                name="capa"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none resize-none"
                placeholder="https://link-da-imagem.com/capa.jpg"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600 dark:text-slate-100">
                Resumo / Sinopse
              </label>
              <textarea
                name="nota_resumo"
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-300 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none resize-none"
                placeholder="Descreva brevemente a obra..."
              ></textarea>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || loadingData}
            className="w-full max-w-xs bg-denin dark:bg-[#02cbfe] text-white dark:text-slate-900 py-5 rounded-3xl font-bold flex items-center justify-center gap-3 hover:bg-blue-800 dark:hover:bg-[#02cbfe]/90 transition-all shadow-xl shadow-denin/20 active:scale-[0.98]"
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                <Save size={20} /> Salvar Obra
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

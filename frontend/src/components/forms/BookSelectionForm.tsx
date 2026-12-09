'use client';
import { ShoppingBag } from 'lucide-react';
import { useState, useMemo } from 'react';
import { BookService } from '@/services/book-service';
import { LivroComExemplares } from '@/services/exemplar-service';
import { Livro } from '@/types/livros';

interface BookSelectionFormProps {
  livrosComExemplares: LivroComExemplares[];
  onAdicionar: (exemplar: any, detalhes: Livro) => void;
  podeAdicionar: boolean;
  datas: { emprestimo: string; prevista: string };
  onDatasChange: (d: { emprestimo: string; prevista: string }) => void;
  onLivroVisualizado: (d: Livro | null) => void;
}

export function BookSelectionForm({
  livrosComExemplares,
  onAdicionar,
  podeAdicionar,
  datas,
  onDatasChange,
  onLivroVisualizado,
}: BookSelectionFormProps) {
  const [livroId, setLivroId] = useState('');
  const [exemplarId, setExemplarId] = useState('');
  const [detalhes, setDetalhes] = useState<Livro | null>(null);

  const bookService = new BookService();

  const exemplaresDisp = useMemo(() => {
    if (!livroId) return [];
    const livro = livrosComExemplares.find(
      (l) => l.id_livro === parseInt(livroId)
    );
    return livro
      ? livro.exemplares.filter((ex) => ex.disponibilidade === 'disponivel')
      : [];
  }, [livroId, livrosComExemplares]);

  const handleLivroChange = async (id: string) => {
    setLivroId(id);
    setExemplarId('');

    if (id) {
      try {
        const res = await bookService.getAllBooks();
        const d = res.find((b) => b.id_livro === parseInt(id)) || null;
        setDetalhes(d);
        onLivroVisualizado(d);
      } catch (error) {
        console.error('Erro ao buscar detalhes:', error);
      }
    } else {
      setDetalhes(null);
      onLivroVisualizado(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Seleção de Livro */}
      <div className="space-y-1">
        <label className="text-xs font-bold text-gray-600 dark:text-slate-300">Livro</label>
        <select
          value={livroId}
          onChange={(e) => handleLivroChange(e.target.value)}
          className="w-full p-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] transition-all text-sm"
        >
          <option value="" className="dark:bg-slate-800">Selecione o Livro...</option>
          {livrosComExemplares.map((l) => (
            <option key={l.id_livro} value={l.id_livro} className="dark:bg-slate-800">
              {l.titulo}
            </option>
          ))}
        </select>
      </div>

      {/* Exemplar e Botão - CORRIGIDO */}
      <div className="flex flex-wrap sm:flex-nowrap gap-2 items-end">
        <div className="flex-1 min-w-[200px] space-y-1">
          <label className="text-[10px] font-bold text-gray-400 dark:text-slate-400 uppercase">
            Exemplar
          </label>
          <select
            value={exemplarId}
            onChange={(e) => setExemplarId(e.target.value)}
            disabled={!livroId}
            className="w-full p-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 outline-none disabled:bg-gray-50 dark:disabled:bg-slate-700 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] transition-all text-sm"
          >
            <option value="" className="dark:bg-slate-800">Selecione o exemplar...</option>
            {exemplaresDisp.map((ex) => (
              <option key={ex.id_exemplar} value={ex.id_exemplar} className="dark:bg-slate-800">
                #{ex.numero_exemplar} - {ex.localizacao}
              </option>
            ))}
          </select>
        </div>

        {/* <ShoppingBag size={16} /> Cesta ({itens.length}/3) */}

        <button
          type="button"
          onClick={() => {
            const ex = exemplaresDisp.find(
              (e) => e.id_exemplar === parseInt(exemplarId)
            );
            if (ex && detalhes) onAdicionar(ex, detalhes);
          }}
          disabled={!podeAdicionar || !exemplarId}
          className="w-full sm:w-14 h-[46px] bg-denin dark:bg-[#02cbfe] text-white dark:text-slate-900 rounded-xl disabled:opacity-30 hover:bg-blue-800 dark:hover:bg-[#02cbfe]/90 transition-all flex items-center justify-center shrink-0 shadow-lg shadow-denin/10 active:scale-95"
          title="Adicionar à cesta"
        >
          
          <ShoppingBag size={24} />
          <span className="sm:hidden ml-2 font-bold text-sm">Adicionar</span>
        </button>
      </div>

      {/* Datas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-gray-100 dark:border-slate-700 pt-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 dark:text-slate-400 uppercase">
            Empréstimo
          </label>
          <input
            type="date"
            value={datas.emprestimo}
            readOnly
            className="w-full p-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-xs text-gray-500 dark:text-slate-400"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 dark:text-slate-400 uppercase">
            Devolução
          </label>
          <input
            type="date"
            value={datas.prevista}
            onChange={(e) =>
              onDatasChange({ ...datas, prevista: e.target.value })
            }
            className="w-full p-3 rounded-xl border border-gray-200 dark:border-slate-600 text-xs text-gray-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] bg-white dark:bg-slate-800"
          />
        </div>
      </div>
    </div>
  );
}

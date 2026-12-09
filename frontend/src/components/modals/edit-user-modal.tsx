'use client';

import React, { useState } from 'react';
import {
  X,
  Save,
  Loader2,
  User as UserIcon,
  Mail,
  Phone,
  Fingerprint,
  IdCard,
  Filter,
  Briefcase,
} from 'lucide-react';
import {
  Pessoa,
  TipoPessoa,
  CargoFuncionario,
  CadastroPessoaDTO,
} from '@/types/pessoas';
import { pessoaService } from '@/services/pessoa-service';
import { toast } from 'sonner';

interface ModalEditarUsuarioProps {
  usuario: Pessoa;
  onClose: () => void;
  onSuccess: () => void;
}

export function ModalEditarUsuario({
  usuario,
  onClose,
  onSuccess,
}: ModalEditarUsuarioProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tipoSelecionado, setTipoSelecionado] = useState<TipoPessoa>(
    usuario.tipo
  );
  const [telefone, setTelefone] = useState(usuario.telefone || '');
  const isTelefoneIncompleto = telefone.replace(/\D/g, '').length > 0 && telefone.replace(/\D/g, '').length < 11;


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);

    // Omitimos a senha na atualização, conforme seu update.php sugere
    const dadosAtualizados: Partial<CadastroPessoaDTO> = {
      nome: String(formData.get('nome')),
      email: String(formData.get('email')),
      cpf: String(formData.get('cpf')),
      matricula: String(formData.get('matricula')),
      telefone: String(formData.get('telefone')) || null,
      tipo: tipoSelecionado,
      cargo:
        tipoSelecionado === 'funcionario'
          ? (formData.get('cargo') as CargoFuncionario)
          : null,
    };

    try {
      await pessoaService.atualizar(usuario.id_pessoa, dadosAtualizados);
      toast.success('Usuário atualizado com sucesso!');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao atualizar dados.');
    } finally {
      setIsSubmitting(false);
    }
  };

    const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let value = e.target.value;
      value = value.replace(/\D/g, "");
      value = value.substring(0, 11);
  
      value = value.replace(/^(\d{2})(\d)/g, "($1) $2");
      value = value.replace(/(\d)(\d{4})$/, "$1-$2");
  
      setTelefone(value);
    };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-8 py-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50/50 dark:bg-slate-800/70">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 uppercase">
              Editar Usuário
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">
              ID: #{usuario.id_pessoa}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-full transition-colors text-gray-400 dark:text-slate-400"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <UserIcon size={12} /> Nome Completo
              </label>
              <input
                name="nome"
                defaultValue={usuario.nome}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none font-bold text-gray-700 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Mail size={12} /> Email
              </label>
              <input
                name="email"
                type="email"
                defaultValue={usuario.email}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none font-bold text-gray-700 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Phone size={12} /> Telefone
              </label>
              <input
                name="telefone"
                type="tel"
                placeholder="(00) 00000-0000"
                onChange={handleTelefoneChange}
                value={telefone}
                maxLength={15}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none font-bold text-gray-700 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Fingerprint size={12} /> CPF
              </label>
              <input
                name="cpf"
                defaultValue={usuario.cpf}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none font-bold text-gray-700 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <IdCard size={12} /> Matrícula
              </label>
              <input
                name="matricula"
                defaultValue={usuario.matricula}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none font-bold text-gray-700 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Filter size={12} /> Tipo
              </label>
              <select
                name="tipo"
                value={tipoSelecionado}
                onChange={(e) =>
                  setTipoSelecionado(e.target.value as TipoPessoa)
                }
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none font-bold text-gray-700 dark:text-slate-100 bg-white dark:bg-slate-800"
              >
                <option value="aluno" className="dark:bg-slate-800">
                  Aluno
                </option>
                <option value="professor" className="dark:bg-slate-800">
                  Professor
                </option>
                <option value="funcionario" className="dark:bg-slate-800">
                  Funcionário
                </option>
              </select>
            </div>

            {tipoSelecionado === 'funcionario' && (
              <div className="space-y-1 animate-in slide-in-from-top-2">
                <label className="text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Briefcase size={12} /> Cargo
                </label>
                <select
                  name="cargo"
                  defaultValue={usuario.cargo || 'bibliotecario'}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 focus:ring-2 focus:ring-denin dark:focus:ring-[#02cbfe] dark:focus:border-[#02cbfe] outline-none font-bold text-gray-700 dark:text-slate-100 bg-white dark:bg-slate-800"
                >
                  <option
                    value="bibliotecario"
                    className="dark:bg-slate-800"
                  >
                    Bibliotecário
                  </option>
                  <option value="auxiliar" className="dark:bg-slate-800">
                    Auxiliar
                  </option>
                  <option value="estagiario" className="dark:bg-slate-800">
                    Estagiário
                  </option>
                </select>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-4 rounded-2xl font-bold text-gray-500 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isTelefoneIncompleto}
              className={`flex-[2] bg-[#0056b3] dark:bg-[#02cbfe] text-white dark:text-slate-900 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-200/50 dark:shadow-[#02cbfe]/10
                ${(isSubmitting || isTelefoneIncompleto) ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#004494] dark:hover:bg-[#02cbfe]/90 active:scale-[0.98]'}`}
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <Save size={20} /> Salvar Alterações
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { pessoaService } from '@/services/pessoa-service';
import { Pessoa } from '@/types/pessoas';
import { toast } from 'sonner';
import {
  User,
  Mail,
  Phone,
  IdCard,
  ShieldCheck,
  Save,
  Loader2,
  AlertCircle,
  Fingerprint,
  Lock,
  KeyRound,
} from 'lucide-react';
import { ModalAlterarSenha } from '@/components/modals/change-password-modal';

export default function PerfilUsuario() {
  const router = useRouter();
  const [user, setUser] = useState<Pessoa | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [telefone, setTelefone] = useState('');

  


useEffect(() => {
  let ativo = true;

  async function carregarPerfil() {
    try {
      const saved = sessionStorage.getItem('bib_user');
      const token = sessionStorage.getItem('bib_token');

      if (!saved || !token) {
        router.replace('/login');
        return;
      }

      const usuario = JSON.parse(saved);

      if (!usuario.id_usuario) {
        throw new Error(
          'O ID do usuário não foi encontrado na sessão. Faça login novamente.'
        );
      }

      const dadosCompletos = await pessoaService.buscarDadosCompletos(
        usuario.id_usuario
      );

      if (!ativo) return;

      setUser({
        ...usuario,
        ...dadosCompletos,
      });

      setTelefone(dadosCompletos.telefone ?? '');
    } catch (err) {
      if (!ativo) return;

      console.error('Erro ao carregar perfil:', err);

      toast.error(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os dados do perfil.'
      );
    } finally {
      if (ativo) {
        setLoading(false);
      }
    }
  }

  carregarPerfil();

  return () => {
    ativo = false;
  };
}, [router]);


  // 2. Salvar alterações de dados pessoais
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const payload = {
      nome: String(formData.get('nome')),
      email: String(formData.get('email')),
      telefone: String(formData.get('telefone')),
    };

    try {
      await pessoaService.atualizar(user.id_pessoa, payload);

      // Merge: Mantém campos fixos (matricula, tipo) e atualiza os editados
      const usuarioAtualizado = { ...user, ...payload };

      setUser(usuarioAtualizado);
      sessionStorage.setItem('bib_user', JSON.stringify(usuarioAtualizado));

      // Evento para atualizar o Header instantaneamente
      window.dispatchEvent(new Event('storage'));

      toast.success('Perfil atualizado com sucesso!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar alterações.');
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

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-denin dark:text-[#02cbfe]" size={40} />
        <p className="text-gray-500 dark:text-slate-400 font-medium animate-pulse uppercase text-[10px] tracking-widest">
          Sincronizando com o servidor...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* CABEÇALHO */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 dark:border-slate-700 pb-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-slate-100 tracking-tight leading-none">
            Meu Perfil
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 font-medium mt-2">
            Gerencie suas informações e segurança de acesso.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-gray-100 dark:bg-slate-800 px-4 py-2 rounded-2xl">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-black text-gray-600 dark:text-slate-300 uppercase tracking-widest">
            Sessão Ativa: {user?.tipo}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* COLUNA ESQUERDA: FORMULÁRIO */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="bg-white dark:bg-slate-900 p-8 md:p-10 rounded-[2.5rem] border border-gray-200 dark:border-slate-700 shadow-sm space-y-10"
          >
            <section className="space-y-6">
              <h2 className="text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <User size={14} className="text-denin dark:text-[#02cbfe]" /> Dados Cadastrais
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-gray-600 dark:text-slate-300 ml-1">
                    Nome Completo
                  </label>
                  <div className="relative group">
                    <User
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 dark:text-slate-500 group-focus-within:text-denin dark:group-focus-within:text-[#02cbfe] transition-colors"
                      size={18}
                    />
                    <input
                      name="nome"
                      defaultValue={user?.nome}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 dark:border-slate-700 focus:ring-4 focus:ring-denin/5 dark:focus:ring-[#02cbfe]/20 focus:border-denin dark:focus:border-[#02cbfe] outline-none transition-all font-semibold text-gray-700 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 bg-gray-50/30 dark:bg-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600 dark:text-slate-300 ml-1">
                    E-mail
                  </label>
                  <div className="relative group">
                    <Mail
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 dark:text-slate-500 group-focus-within:text-denin dark:group-focus-within:text-[#02cbfe] transition-colors"
                      size={18}
                    />
                    <input
                      name="email"
                      type="email"
                      defaultValue={user?.email}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 dark:border-slate-700 focus:ring-4 focus:ring-denin/5 dark:focus:ring-[#02cbfe]/20 focus:border-denin dark:focus:border-[#02cbfe] outline-none transition-all font-semibold text-gray-700 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 bg-gray-50/30 dark:bg-slate-800"
                    />
                  </div>
                </div>

                
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-600 dark:text-slate-300 ml-1">
                  Telefone
                </label>

                <div className="relative group">
                  <Phone
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 dark:text-slate-500 group-focus-within:text-denin dark:group-focus-within:text-[#02cbfe] transition-colors"
                    size={18}
                  />

                  <input
                    type="tel"
                    name="telefone"
                    value={telefone}
                    onChange={handleTelefoneChange}
                    maxLength={15}
                    placeholder="(00) 00000-0000"
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 dark:border-slate-700 focus:ring-4 focus:ring-denin/5 dark:focus:ring-[#02cbfe]/20 focus:border-denin dark:focus:border-[#02cbfe] outline-none transition-all font-semibold text-gray-700 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 bg-gray-50/30 dark:bg-slate-800"
                  />
                </div>
              </div>

              </div>
            </section>

            <div className="pt-6 border-t border-gray-50 dark:border-slate-700 flex items-center justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full md:w-auto bg-denin dark:bg-[#02cbfe] text-white dark:text-slate-900 px-10 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-blue-800 dark:hover:bg-[#02cbfe]/90 transition-all shadow-xl shadow-blue-200 dark:shadow-[#02cbfe]/10 active:scale-[0.98] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Save size={20} />
                )}
                Salvar Alterações
              </button>
            </div>
          </form>

          {/* SEÇÃO DE SENHA (ABAIXO DO FORM) */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex gap-4 items-center">
              <div className="w-14 h-14 bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-300 rounded-2xl flex items-center justify-center shrink-0 border border-amber-100 dark:border-amber-500/20">
                <KeyRound size={28} />
              </div>
              <div>
                <h3 className="font-black text-gray-800 dark:text-slate-100 uppercase text-xs tracking-widest">
                  Segurança de Acesso
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                  Deseja atualizar sua senha de login?
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowPasswordModal(true)}
              className="w-full md:w-auto px-8 py-4 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-gray-200 dark:border-slate-700"
            >
              <Lock size={16} /> Alterar Senha
            </button>
          </div>
        </div>

        {/* COLUNA DIREITA: INFOS FIXAS */}
        <div className="space-y-6">
          <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-denin/20 rounded-full blur-3xl group-hover:bg-denin/40 transition-all duration-700" />

            <h2 className="text-[10px] font-black text-gray-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-8 relative z-10">
              <Fingerprint size={14} className="text-denin dark:text-[#02cbfe]" /> Identificação
              Institucional
            </h2>

            <div className="space-y-6 relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-widest">
                  Matrícula
                </p>
                <div className="flex items-center gap-3">
                  <IdCard size={20} className="text-denin dark:text-[#02cbfe]" />
                  <p className="text-xl font-mono font-bold tracking-tighter">
                    {user?.matricula}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-widest">
                  CPF
                </p>
                <div className="flex items-center gap-3">
                  <ShieldCheck size={20} className="text-denin dark:text-[#02cbfe]" />
                  <p className="text-xl font-mono font-bold tracking-tighter">
                    {user?.cpf}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-blue-50/50 dark:bg-[#02cbfe]/5 border border-blue-100 dark:border-[#02cbfe]/20 rounded-[2rem] flex gap-4">
            <AlertCircle className="text-denin dark:text-[#02cbfe] shrink-0" size={20} />
            <p className="text-[11px] text-blue-700 dark:text-slate-300 leading-relaxed font-medium">
              Por segurança, os campos de <b>CPF</b> e <b>Matrícula</b> são
              validados pela administração e não podem ser alterados
              diretamente.
            </p>
          </div>
        </div>
      </div>

      {/* MODAL DE SENHA */}
      {showPasswordModal && user && (
        <ModalAlterarSenha
          id_pessoa={user.id_pessoa}
          onClose={() => setShowPasswordModal(false)}
        />
      )}
    </div>
  );
}

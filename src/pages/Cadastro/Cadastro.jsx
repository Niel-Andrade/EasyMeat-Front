// ==========================================================
// EASY MEAT — Cadastro
// ==========================================================
// Modificações aplicadas:
//  - 3.1 Logo minimalista
//  - 3.2 CPF primeiro no formulário de vendedor (validação completa)
//  - 3.3 Campo CEP com preenchimento automático (ViaCEP)
//  - 3.6 "Confirmar senha" em largura igual aos demais campos
// ==========================================================

import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useForm } from '../../hooks/useForm.js';
import { validarCadastro } from '../../utils/validators.js';
import { formatarCPF, formatarCEP, formatarTelefone } from '../../utils/formatters.js';
import { consultarCEP } from '../../services/cepService.js';
import { ESTADOS_BR } from '../../utils/constants.js';
import Input from '../../components/Input/Input.jsx';
import AuthLado from '../../components/AuthLado/AuthLado.jsx';
import Select from '../../components/Select/Select.jsx';
import Button from '../../components/Button/Button.jsx';
import Logo from '../../components/Logo/Logo.jsx';
import './Cadastro.css';

export default function Cadastro() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { valores, erros, enviando, setCampo, submeter } = useForm(
    {
      nome: '',
      cpf: '',
      email: '',
      senha: '',
      confirmarSenha: '',
      telefone: '',
      cep: '',
      cidade: '',
      estado: '',
      tipoUsuario: searchParams.get('tipo') === 'VENDEDOR' ? 'VENDEDOR' : 'COMPRADOR',
    },
    validarCadastro
  );

  const [erroGeral, setErroGeral] = useState(null);
  const [mensagemCep, setMensagemCep] = useState(null);
  const [buscandoCep, setBuscandoCep] = useState(false);

  const handleChange = (campo, valor) => {
    setCampo(campo, valor);
    // limpa erro do campo e mensagens auxiliares
    if (erros[campo]) setCampo(campo, valor);
  };

  const buscarCep = async (cep) => {
    const digits = String(cep || '').replace(/\D/g, '');
    if (digits.length !== 8) return;
    setBuscandoCep(true);
    setMensagemCep(null);
    const res = await consultarCEP(digits);
    setBuscandoCep(false);
    if (res.valido) {
      setCampo('cidade', res.cidade);
      setCampo('estado', res.estado);
      setMensagemCep({ tipo: 'sucesso', texto: 'Cidade e estado preenchidos pelo CEP.' });
    } else {
      setMensagemCep({ tipo: 'erro', texto: res.mensagem || 'CEP inválido.' });
    }
  };

  const handleCepChange = (valor) => {
    const cepFormatado = formatarCEP(valor);
    handleChange('cep', cepFormatado);
    setMensagemCep(null);
    if (cepFormatado.replace(/\D/g, '').length === 8) {
      buscarCep(cepFormatado);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErroGeral(null);

    const ehVendedor = valores.tipoUsuario === 'VENDEDOR';

    await submeter(async (dados) => {
      const { confirmarSenha, ...rest } = dados;
      // Normaliza CPF e CEP antes de enviar
      if (rest.cpf) rest.cpf = String(rest.cpf).replace(/\D/g, '');
      if (rest.cep) rest.cep = String(rest.cep).replace(/\D/g, '');
      if (rest.telefone) rest.telefone = String(rest.telefone).replace(/\D/g, '');
      if (!ehVendedor) delete rest.cpf;
      const usuario = await register(rest);
      if (usuario?.tipoUsuario === 'VENDEDOR') {
        navigate('/dashboard', { replace: true });
      } else if (usuario?.tipoUsuario === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/anuncios', { replace: true });
      }
    });


  };

  const ehVendedor = valores.tipoUsuario === 'VENDEDOR';

  return (
    <main className="auth-page">
      <AuthLado />
      <div className="auth-page__container">
        <div className="auth-page__cabecalho">
          {/* 3.1 — Logo minimalista */}
          <Link to="/" className="auth-page__logo">
            <Logo size="md" />
          </Link>
          <h1 className="auth-page__titulo">Criar sua conta</h1>
          <p className="auth-page__subtitulo">
            Cadastro gratuito em menos de 1 minuto.
          </p>
        </div>

        {/* Escolha inicial */}
        <div className="auth-page__selecao-tipo">
          <button
            type="button"
            className={`auth-page__tipo ${valores.tipoUsuario === 'COMPRADOR' ? 'auth-page__tipo--active' : ''}`}
            onClick={() => setCampo('tipoUsuario', 'COMPRADOR')}
          >
            <span className="auth-page__tipo-icone" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></span>
            <strong>Quero comprar</strong>
            <small>Pesquisar e contatar fornecedores</small>
          </button>
          <button
            type="button"
            className={`auth-page__tipo ${valores.tipoUsuario === 'VENDEDOR' ? 'auth-page__tipo--active' : ''}`}
            onClick={() => setCampo('tipoUsuario', 'VENDEDOR')}
          >
            <span className="auth-page__tipo-icone" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16l-1.5 4h-13L4 7Z" /><path d="M5.5 11v9h13v-9M9.5 20v-5h5v5" /></svg></span>
            <strong>Quero vender</strong>
            <small>Anunciar e vender meus produtos</small>
          </button>
        </div>

        <form className="auth-page__form" onSubmit={handleSubmit} noValidate>
          {(erroGeral || erros._form) && (
            <div className="auth-page__erro-geral" role="alert">
              {erroGeral || erros._form}
            </div>
          )}

          <Input
            label="Nome completo"
            name="nome"
            value={valores.nome}
            onChange={(e) => handleChange('nome', e.target.value)}
            erro={erros.nome}
            placeholder="Ex.: João Silva"
            obrigatorio
            autoComplete="name"
          />

          {/* 3.2 — CPF primeiro quando é vendedor */}
          {ehVendedor && (
            <Input
              label="CPF *"
              name="cpf"
              value={valores.cpf}
              onChange={(e) => handleChange('cpf', formatarCPF(e.target.value))}
              erro={erros.cpf}
              placeholder="000.000.000-00"
              obrigatorio
              maxLength={14}
              autoComplete="off"
              dica="Obrigatório para identificação do vendedor."
            />
          )}

          <Input
            label="E-mail"
            type="email"
            name="email"
            value={valores.email}
            onChange={(e) => handleChange('email', e.target.value)}
            erro={erros.email}
            placeholder="seu@email.com"
            obrigatorio
            autoComplete="email"
          />

          <Input
            label={ehVendedor ? 'Celular (WhatsApp)' : 'Telefone'}
            type="tel"
            name="telefone"
            value={valores.telefone}
            onChange={(e) => handleChange('telefone', formatarTelefone(e.target.value))}
            erro={erros.telefone}
            placeholder="(89) 99999-9999"
            obrigatorio
            maxLength={15}
            autoComplete="tel"
            dica={ehVendedor ? 'Use o número do seu WhatsApp: é por ele que o comprador vai falar com você.' : undefined}
          />

          {/* 3.6 — Senhas em larguras iguais, em linha própria */}
          <div className="auth-page__grid-2">
            <Input
              label="Senha"
              type="password"
              name="senha"
              value={valores.senha}
              onChange={(e) => handleChange('senha', e.target.value)}
              erro={erros.senha}
              placeholder="6+ caracteres"
              obrigatorio
              autoComplete="new-password"
            />
            <Input
              label="Confirmar senha"
              type="password"
              name="confirmarSenha"
              value={valores.confirmarSenha}
              onChange={(e) => handleChange('confirmarSenha', e.target.value)}
              erro={erros.confirmarSenha}
              placeholder="Repita a senha"
              obrigatorio
              autoComplete="new-password"
            />
          </div>

          {/* 3.3 — CEP com preenchimento automático */}
          <div className="auth-page__cep">
            <Input
              label="CEP"
              name="cep"
              value={valores.cep}
              onChange={(e) => handleCepChange(e.target.value)}
              erro={erros.cep}
              placeholder="00000-000"
              maxLength={9}
              autoComplete="postal-code"
              dica={buscandoCep ? 'Buscando CEP...' : mensagemCep?.texto || 'Preencha para auto-completar cidade e estado.'}
            />
          </div>

          <div className="auth-page__grid-2">
            <Input
              label="Cidade"
              name="cidade"
              value={valores.cidade}
              onChange={(e) => handleChange('cidade', e.target.value)}
              erro={erros.cidade}
              placeholder="Sua cidade"
              obrigatorio
              autoComplete="address-level2"
            />
            <Select
              label="Estado"
              name="estado"
              value={valores.estado}
              onChange={(e) => handleChange('estado', e.target.value)}
              erro={erros.estado}
              opcoes={ESTADOS_BR}
              obrigatorio
            />
          </div>

          {(erroGeral || erros._form) && (
            <div className="auth-page__erro-geral" role="alert">
              {erroGeral || erros._form}
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth loading={enviando}>
            Criar conta
          </Button>
        </form>

        <div className="auth-page__rodape">
          Já tem conta?{' '}
          <Link to="/login" className="auth-page__link">
            Entrar
          </Link>
        </div>
      </div>
    </main>
  );
}

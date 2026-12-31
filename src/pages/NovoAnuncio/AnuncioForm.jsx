import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button.jsx";
import Input from "../../components/Input/Input.jsx";
import Select from "../../components/Select/Select.jsx";
import Loading from "../../components/Loading/Loading.jsx";
import ErrorState from "../../components/ErrorState/ErrorState.jsx";
import * as anuncioService from "../../services/anuncioService.js";
import { CATEGORIAS, ESTADOS_BR, UNIDADES_ANUNCIO } from "../../utils/constants.js";
import { validarAnuncio, validarImagem } from "../../utils/validators.js";
import { useAuth } from "../../hooks/useAuth.js";
import { formatarMoeda, formatarQuantidade, siglaUnidade } from "../../utils/formatters.js";
import "./AnuncioForm.css";

const formInicial = {
  titulo: "",
  descricao: "",
  categoria: "",
  tipoCarne: "",
  preco: "",
  quantidade: "",
  unidade: "KG",
  cidade: "",
  estado: "",
  imagens: [],
  destaque: false,
};

/**
 * Formulário compartilhado de criação e edição de anúncio.
 *
 * Props (conforme importadores):
 *  - modo: "criar" | "editar"
 *  - id:   string|number (somente quando modo === "editar")
 */
export default function AnuncioForm({ modo = "criar", id }) {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const ehEdicao = modo === "editar";

  const [dados, setDados] = useState(formInicial);
  const [previews, setPreviews] = useState([]);
  const [imagensRemovidas, setImagensRemovidas] = useState([]);
  const [carregando, setCarregando] = useState(ehEdicao);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(null);
  const [validacao, setValidacao] = useState({});
  const [semPermissao, setSemPermissao] = useState(false);

  useEffect(() => {
    if (!ehEdicao && usuario) {
      setDados((d) => ({
        ...d,
        cidade: d.cidade || usuario.cidade || "",
        estado: d.estado || usuario.estado || "",
      }));
    }
  }, [ehEdicao, usuario]);

  useEffect(() => {
    let mounted = true;
    if (ehEdicao && id) {
      anuncioService
        .buscarAnuncio(id)
        .then((res) => {
          if (!mounted) return;
          const a = res?.anuncio || res || {};
          const donoId = a.vendedorId ?? a.vendedor?.id;
          if (usuario && donoId != null && String(donoId) !== String(usuario.id)
              && usuario.tipoUsuario !== "ADMIN") {
            setSemPermissao(true);
            return;
          }
          setDados({
            titulo: a.titulo || "",
            descricao: a.descricao || "",
            categoria: a.categoria || "",
            tipoCarne: a.tipoCarne || "",
            preco: a.preco ?? "",
            quantidade: a.quantidade ?? "",
            unidade: a.unidade || "KG",
            cidade: a.cidade || "",
            estado: a.estado || "",
            imagens: Array.isArray(a.imagens)
              ? a.imagens.map((i) => (typeof i === "string" ? i : i.url))
              : [],
            destaque: !!a.destaque,
          });
          setPreviews(
            (a.imagens || []).map((i) => ({
              url: typeof i === "string" ? i : i.url,
              existing: true,
            }))
          );
        })
        .catch((err) => {
          if (!mounted) return;
          setErro(err?.message || "Falha ao carregar anúncio");
        })
        .finally(() => mounted && setCarregando(false));
    }
    return () => {
      mounted = false;
    };
  }, [ehEdicao, id, usuario]);

  function handleChange(e) {
    const { name, value, type, checked, files } = e.target;
    if (name === "imagens" && files) {
      const selecionados = Array.from(files);
      const vagas = 8 - (dados.imagens?.length || 0);
      const validos = selecionados.filter((arquivo) => validarImagem(arquivo).valido);
      const arquivos = validos.slice(0, vagas);
      if (validos.length !== selecionados.length) {
        setErro("Alguma imagem foi recusada. Use JPG, PNG ou WEBP de até 5MB.");
      } else if (selecionados.length > vagas) {
        setErro("O anúncio aceita no máximo 8 imagens.");
      } else {
        setErro(null);
      }
      const novosPreviews = arquivos.map((f) => ({
        arquivo: f,
        url: URL.createObjectURL(f),
        existing: false,
      }));
      setPreviews((p) => [...p, ...novosPreviews]);
      setDados((d) => ({ ...d, imagens: [...(d.imagens || []), ...arquivos] }));
      e.target.value = "";
      return;
    }
    setValidacao((v) => ({ ...v, [name]: undefined }));
    setDados((d) => ({
      ...d,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function removerImagem(idx) {
    setPreviews((p) => {
      const alvo = p[idx];
      if (alvo && !alvo.existing && alvo.url) URL.revokeObjectURL(alvo.url);
      return p.filter((_, i) => i !== idx);
    });
    setDados((d) => {
      const item = d.imagens?.[idx];
      if (item && typeof item === "string") {
        setImagensRemovidas((r) => [...r, item]);
      }
      return { ...d, imagens: (d.imagens || []).filter((_, i) => i !== idx) };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro(null);
    setSucesso(null);

    const resultado = validarAnuncio({
      titulo: dados.titulo,
      descricao: dados.descricao,
      categoria: dados.categoria,
      tipoCarne: dados.tipoCarne,
      preco: dados.preco,
      quantidade: dados.quantidade,
      cidade: dados.cidade,
      estado: dados.estado,
    });
    if (!resultado.valido) {
      setValidacao(resultado.erros);
      setErro("Confira os campos marcados em vermelho e tente de novo.");
      return;
    }
    setValidacao({});

    const formData = new FormData();
    Object.entries(dados).forEach(([k, v]) => {
      if (k === "imagens") return;
      formData.append(k, v);
    });
    (dados.imagens || []).forEach((img) => {
      if (img instanceof File) formData.append("imagens", img);
    });
    if (ehEdicao) {
      imagensRemovidas.forEach((url) => formData.append("imagensRemovidas", url));
    }

    try {
      setSalvando(true);
      let resposta;
      if (ehEdicao) {
        resposta = await anuncioService.atualizarAnuncio(id, formData);
      } else {
        resposta = await anuncioService.criarAnuncio(formData);
      }
      setSucesso(ehEdicao ? "Anúncio atualizado com sucesso" : "Anúncio publicado com sucesso");
      // 6.1 — Após criar, redirecionar para a tela de produtos
      // (e após editar, voltar para Meus Anúncios)
      setTimeout(() => {
        if (ehEdicao) {
          navigate("/meus-anuncios");
        } else {
          navigate("/anuncios");
        }
      }, 700);
    } catch (err) {
      setErro(err?.message || "Não foi possível salvar o anúncio");
      setSalvando(false);
    }
  }

  const unidadeSigla = siglaUnidade(dados.unidade) || "kg";

  if (carregando) return <Loading mensagem="Carregando dados do anúncio..." />;
  if (semPermissao) {
    return (
      <ErrorState
        titulo="Este anúncio não é seu"
        mensagem="Você só pode editar os anúncios da sua conta."
        onRetry={() => navigate("/meus-anuncios")}
        textoBotao="Ver meus anúncios"
      />
    );
  }
  if (erro && ehEdicao && !dados.titulo)
    return <ErrorState titulo="Erro ao carregar" mensagem={erro} onRetry={() => navigate(0)} />;

  return (
    <form className="anuncio-form" onSubmit={handleSubmit} noValidate>
      <h2 className="anuncio-form__titulo">
        {ehEdicao ? "Editar anúncio" : "Novo anúncio"}
      </h2>

      {erro && <div className="anuncio-form__alerta anuncio-form__alerta--erro">{erro}</div>}
      {sucesso && (
        <div className="anuncio-form__alerta anuncio-form__alerta--sucesso">{sucesso}</div>
      )}

      <div className="anuncio-form__secao">
        <Input
          label="Título *"
          name="titulo"
          value={dados.titulo}
          onChange={handleChange}
          placeholder="Ex.: Picanha Angus resfriada"
          erro={validacao.titulo}
          maxLength={100}
          required
        />

        <div className="anuncio-form__grupo">
          <Select
            label="Categoria *"
            name="categoria"
            value={dados.categoria}
            onChange={handleChange}
            erro={validacao.categoria}
            required
            opcoes={CATEGORIAS.map((c) => ({ value: c.value, label: c.label }))}
          />
        </div>

        <Input
          label="Tipo de carne *"
          name="tipoCarne"
          value={dados.tipoCarne}
          onChange={handleChange}
          placeholder="Ex.: Picanha, Costela, Acém..."
          erro={validacao.tipoCarne}
          maxLength={60}
          required
        />
      </div>

      <div className="anuncio-form__campo">
        <label htmlFor="descricao" className="anuncio-form__label">
          Descrição *
        </label>
        <textarea
          id="descricao"
          name="descricao"
          value={dados.descricao}
          onChange={handleChange}
          placeholder="Descreva procedência, corte, peso aproximado, conservação..."
          rows={5}
          maxLength={1000}
          className={validacao.descricao ? "input--erro" : ""}
        />
        <small>{dados.descricao.length}/1000 caracteres</small>
        {validacao.descricao && (
          <span className="anuncio-form__erro">{validacao.descricao}</span>
        )}
      </div>

      <div className="anuncio-form__linha">
        <Input
          label={`Preço por ${unidadeSigla} (R$) *`}
          name="preco"
          type="number"
          step="0.01"
          min="0"
          value={dados.preco}
          onChange={handleChange}
          placeholder="0,00"
          erro={validacao.preco}
          required
        />
        <span className="anuncio-form__sugestao">
          {dados.preco ? `Formatado: ${formatarMoeda(dados.preco)}/${unidadeSigla}` : "—"}
        </span>
      </div>

      <div className="anuncio-form__linha">
        <Input
          label="Quantidade disponível *"
          name="quantidade"
          type="number"
          min="0"
          step="0.01"
          value={dados.quantidade}
          onChange={handleChange}
          erro={validacao.quantidade}
          required
        />
        <Select
          label="Unidade"
          name="unidade"
          value={dados.unidade}
          onChange={handleChange}
          opcoes={UNIDADES_ANUNCIO.map((u) => ({ value: u.value, label: u.label }))}
        />
        <span className="anuncio-form__sugestao">
          {dados.quantidade
            ? `${formatarQuantidade(dados.quantidade)} ${unidadeSigla} disponíveis`
            : "—"}
        </span>
      </div>

      <div className="anuncio-form__linha">
        <Input
          label="Cidade *"
          name="cidade"
          value={dados.cidade}
          onChange={handleChange}
          erro={validacao.cidade}
          required
        />
        <Select
          label="Estado (UF) *"
          name="estado"
          value={dados.estado}
          onChange={handleChange}
          erro={validacao.estado}
          required
          opcoes={ESTADOS_BR.map((uf) => ({ value: uf.value, label: uf.label }))}
        />
      </div>

      <div className="anuncio-form__campo">
        <label className="anuncio-form__label">Imagens do anúncio</label>
        <input
          type="file"
          name="imagens"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleChange}
          disabled={(dados.imagens?.length || 0) >= 8}
        />
        <small>Máximo 8 imagens. JPG, PNG ou WEBP até 5MB cada. A primeira foto é a capa do anúncio.</small>
        {previews.length > 0 && (
          <div className="anuncio-form__previews">
            {previews.map((p, i) => (
              <div key={i} className="anuncio-form__preview-item">
                <img src={p.url} alt={`Imagem ${i + 1}`} />
                <button type="button" onClick={() => removerImagem(i)} aria-label="Remover">
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="anuncio-form__campo anuncio-form__checkbox">
        <label>
          <input
            type="checkbox"
            name="destaque"
            checked={dados.destaque}
            onChange={handleChange}
          />
          <span>Marcar como destaque (requer plano Premium ativo)</span>
        </label>
      </div>

      {erro && <div className="anuncio-form__alerta anuncio-form__alerta--erro" role="alert">{erro}</div>}
      {sucesso && (
        <div className="anuncio-form__alerta anuncio-form__alerta--sucesso">{sucesso}</div>
      )}

      <div className="anuncio-form__acoes">
        <Button type="button" variant="secondary" onClick={() => {
          if (!window.confirm("Descartar o que você preencheu neste anúncio?")) return;
          if (window.history.length > 1) navigate(-1);
          else navigate("/meus-anuncios");
        }} disabled={salvando}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando
            ? "Salvando..."
            : ehEdicao
            ? "Salvar alterações"
            : "Publicar anúncio"}
        </Button>
      </div>
    </form>
  );
}

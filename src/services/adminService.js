import { apiGet, apiPut, apiDelete } from './api.js';

function listaDe(data, chave) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.[chave])) return data[chave];
  return [];
}

export async function listarUsuariosAdmin() {
  const resposta = await apiGet('/admin/usuarios');
  if (!resposta.ok) {
    throw new Error(resposta.data?.message || 'Erro ao carregar usuários.');
  }
  return listaDe(resposta.data, 'usuarios');
}

export async function alterarStatusUsuarioAdmin(id, status) {
  const resposta = await apiPut(`/admin/usuarios/${id}/status`, { status });
  if (!resposta.ok) {
    throw new Error(resposta.data?.message || 'Erro ao alterar o usuário.');
  }
  return resposta.data;
}

export async function listarAnunciosAdmin() {
  const resposta = await apiGet('/admin/anuncios');
  if (!resposta.ok) {
    throw new Error(resposta.data?.message || 'Erro ao carregar anúncios.');
  }
  return listaDe(resposta.data, 'anuncios');
}

export async function removerAnuncioAdmin(id) {
  const resposta = await apiDelete(`/admin/anuncios/${id}`);
  if (!resposta.ok) {
    throw new Error(resposta.data?.message || 'Erro ao remover o anúncio.');
  }
  return resposta.data;
}

export async function alternarDestaqueAdmin(id, destaque) {
  const resposta = await apiPut(`/anuncios/${id}/destaque`, { destaque });
  if (!resposta.ok) {
    throw new Error(resposta.data?.message || 'Erro ao alterar o destaque.');
  }
  return resposta.data;
}

export async function listarBannersAdmin() {
  const resposta = await apiGet('/admin/banners');
  if (!resposta.ok) {
    throw new Error(resposta.data?.message || 'Erro ao carregar banners.');
  }
  return listaDe(resposta.data, 'banners');
}

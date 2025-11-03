import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import styles from '../styles/painel.module.css';

export default function PainelPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [pedidosFiltrados, setPedidosFiltrados] = useState([]);
  const [filtroNome, setFiltroNome] = useState('');
  const [ordenacao, setOrdenacao] = useState('recente');

  const [novoPedido, setNovoPedido] = useState({
    nome_cliente: '',
    produto: '',
    quantidade: 1,
    estado_pagamento: 'Pendente',
    estado_pedido: 'Em preparação',
    funcionario: 'Rafaela Faria',
  });

  const [editando, setEditando] = useState(null);
  const [pedidoEditado, setPedidoEditado] = useState({});
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  useEffect(() => {
    buscarPedidos();
  }, []);

  useEffect(() => {
    filtrarPedidos();
  }, [pedidos, filtroNome, ordenacao]);

  async function buscarPedidos() {
    const { data, error } = await supabase
      .from('pedidos')
      .select('*')
      .order('data_criacao', { ascending: false });
    if (error) console.error(error);
    else setPedidos(data);
  }

  function filtrarPedidos() {
    let lista = [...pedidos];

    if (filtroNome.trim() !== '') {
      lista = lista.filter(p =>
        p.nome_cliente.toLowerCase().includes(filtroNome.toLowerCase())
      );
    }

    lista.sort((a, b) => {
      const dataA = new Date(a.data_criacao);
      const dataB = new Date(b.data_criacao);
      return ordenacao === 'recente' ? dataB - dataA : dataA - dataB;
    });

    setPedidosFiltrados(lista);
  }

  async function adicionarPedido(e) {
    e.preventDefault();
    const novoPedidoComData = { ...novoPedido, data_criacao: new Date().toISOString() };
    const { error } = await supabase.from('pedidos').insert([novoPedidoComData]);
    if (error) alert(error.message);
    else {
      setNovoPedido({
        nome_cliente: '',
        produto: '',
        quantidade: 1,
        estado_pagamento: 'Pendente',
        estado_pedido: 'Em preparação',
        funcionario: 'Rafaela Faria',
      });
      setMostrarFormulario(false);
      buscarPedidos();
    }
  }

  async function guardarEdicao(id) {
    const { error } = await supabase.from('pedidos').update(pedidoEditado).eq('id', id);
    if (error) alert(error.message);
    else {
      setEditando(null);
      buscarPedidos();
    }
  }

  async function eliminarPedido(id) {
    if (!confirm('⚠️ Tens a certeza que queres eliminar este pedido?')) return;
    const { error } = await supabase.from('pedidos').delete().eq('id', id);
    if (error) alert(error.message);
    else buscarPedidos();
  }

  function iniciarEdicao(pedido) {
    setEditando(pedido.id);
    setPedidoEditado(pedido);
  }

  function renderizarEstado(estado) {
    switch (estado) {
      case 'Em preparação':
        return <span>🟡 {estado}</span>;
      case 'Enviado':
        return <span>🔵 {estado}</span>;
      case 'Concluído':
        return <span>🟢 {estado}</span>;
      default:
        return estado;
    }
  }

  return (
    <div className={styles.container}>
      {/* Cabeçalho */}
      <div className={styles.header}>
        <img src="/logo.png" alt="Logo Aurea" className={styles.logo} />
        <h1 className={styles.title}>Pedidos Aurea</h1>
      </div>

      {/* Filtros */}
      <div className={styles.filtros}>
        <input
          type="text"
          placeholder="Filtrar por nome do cliente..."
          value={filtroNome}
          onChange={e => setFiltroNome(e.target.value)}
          className={styles.inputFiltro}
        />
        <select
          className={styles.selectFiltro}
          value={ordenacao}
          onChange={e => setOrdenacao(e.target.value)}
        >
          <option value="recente">Mais recente</option>
          <option value="antigo">Mais antigo</option>
        </select>
      </div>

      {/* Botão para mostrar/ocultar formulário */}
      <button
        className={styles.button}
        type="button"
        onClick={() => setMostrarFormulario(!mostrarFormulario)}
        style={{ marginBottom: '20px' }}
      >
        {mostrarFormulario ? 'Cancelar' : 'Adicionar Pedido'}
      </button>

      {/* Formulário */}
      {mostrarFormulario && (
        <form className={styles.form} onSubmit={adicionarPedido}>
          <div className={styles.formGroup}>
            <label>Nome do Cliente</label>
            <input
              className={styles.input}
              value={novoPedido.nome_cliente}
              onChange={e => setNovoPedido({ ...novoPedido, nome_cliente: e.target.value })}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Produto</label>
            <input
              className={styles.input}
              value={novoPedido.produto}
              onChange={e => setNovoPedido({ ...novoPedido, produto: e.target.value })}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Quantidade</label>
            <input
              className={styles.input}
              type="number"
              value={novoPedido.quantidade}
              onChange={e => setNovoPedido({ ...novoPedido, quantidade: parseInt(e.target.value) })}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Pagamento</label>
            <select
              className={styles.select}
              value={novoPedido.estado_pagamento}
              onChange={e => setNovoPedido({ ...novoPedido, estado_pagamento: e.target.value })}
            >
              <option>Pendente</option>
              <option>Pago</option>
              <option>Cancelado</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Estado do Pedido</label>
            <select
              className={styles.select}
              value={novoPedido.estado_pedido}
              onChange={e => setNovoPedido({ ...novoPedido, estado_pedido: e.target.value })}
            >
              <option>Em preparação</option>
              <option>Enviado</option>
              <option>Concluído</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Funcionário</label>
            <select
              className={styles.select}
              value={novoPedido.funcionario}
              onChange={e => setNovoPedido({ ...novoPedido, funcionario: e.target.value })}
            >
              <option>Rafaela Faria</option>
              <option>Gabriela Faria</option>
            </select>
          </div>

          <button className={styles.button} type="submit">
            Guardar Novo Pedido
          </button>
        </form>
      )}

      {/* Tabela */}
      <table className={styles.table}>
        <thead className={styles.tableHeadRow}>
          <tr>
            <th className={styles.tableHeadCell}>ID</th>
            <th className={styles.tableHeadCell}>Cliente</th>
            <th className={styles.tableHeadCell}>Produto</th>
            <th className={styles.tableHeadCell}>Quantidade</th>
            <th className={styles.tableHeadCell}>Pagamento</th>
            <th className={styles.tableHeadCell}>Estado</th>
            <th className={styles.tableHeadCell}>Funcionário</th>
            <th className={styles.tableHeadCell}>Data</th>
            <th className={styles.tableHeadCell}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {pedidosFiltrados.map(p => (
            <tr key={p.id} className={styles.tableRow}>
              <td className={styles.tableCell} data-label="ID">{p.id}</td>

              {editando === p.id ? (
                <>
                  <td className={styles.tableCell} data-label="Cliente">
                    <input
                      className={styles.input}
                      value={pedidoEditado.nome_cliente}
                      onChange={e => setPedidoEditado({ ...pedidoEditado, nome_cliente: e.target.value })}
                    />
                  </td>
                  <td className={styles.tableCell} data-label="Produto">
                    <input
                      className={styles.input}
                      value={pedidoEditado.produto}
                      onChange={e => setPedidoEditado({ ...pedidoEditado, produto: e.target.value })}
                    />
                  </td>
                  <td className={styles.tableCell} data-label="Quantidade">
                    <input
                      className={styles.input}
                      type="number"
                      value={pedidoEditado.quantidade}
                      onChange={e => setPedidoEditado({ ...pedidoEditado, quantidade: parseInt(e.target.value) })}
                    />
                  </td>
                  <td className={styles.tableCell} data-label="Pagamento">
                    <select
                      className={styles.select}
                      value={pedidoEditado.estado_pagamento}
                      onChange={e => setPedidoEditado({ ...pedidoEditado, estado_pagamento: e.target.value })}
                    >
                      <option>Pendente</option>
                      <option>Pago</option>
                      <option>Cancelado</option>
                    </select>
                  </td>
                  <td className={styles.tableCell} data-label="Estado">
                    <select
                      className={styles.select}
                      value={pedidoEditado.estado_pedido}
                      onChange={e => setPedidoEditado({ ...pedidoEditado, estado_pedido: e.target.value })}
                    >
                      <option>Em preparação</option>
                      <option>Enviado</option>
                      <option>Concluído</option>
                    </select>
                  </td>
                  <td className={styles.tableCell} data-label="Funcionário">
                    <select
                      className={styles.select}
                      value={pedidoEditado.funcionario}
                      onChange={e => setPedidoEditado({ ...pedidoEditado, funcionario: e.target.value })}
                    >
                      <option>Rafaela Faria</option>
                      <option>Gabriela Faria</option>
                    </select>
                  </td>
                  <td className={styles.tableCell} data-label="Data">
                    {new Date(pedidoEditado.data_criacao).toLocaleString()}
                  </td>
                  <td className={styles.tableCell} data-label="Ações">
                    <button className={styles.edit} onClick={() => guardarEdicao(p.id)}>Guardar</button>
                    <button className={styles.delete} onClick={() => setEditando(null)}>Cancelar</button>
                  </td>
                </>
              ) : (
                <>
                  <td className={styles.tableCell} data-label="Cliente">{p.nome_cliente}</td>
                  <td className={styles.tableCell} data-label="Produto">{p.produto}</td>
                  <td className={styles.tableCell} data-label="Quantidade">{p.quantidade}</td>
                  <td className={styles.tableCell} data-label="Pagamento">{p.estado_pagamento}</td>
                  <td className={styles.tableCell} data-label="Estado">
                    {renderizarEstado(p.estado_pedido)}
                  </td>
                  <td className={styles.tableCell} data-label="Funcionário">{p.funcionario}</td>
                  <td className={styles.tableCell} data-label="Data">{new Date(p.data_criacao).toLocaleString()}</td>
                  <td className={styles.tableCell} data-label="Ações">
                    <button className={styles.edit} onClick={() => iniciarEdicao(p)}>Editar</button>
                    <button className={styles.delete} onClick={() => eliminarPedido(p.id)}>Eliminar Pedido</button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

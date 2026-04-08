import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [startups, setStartups] = useState([]);
  const [startupSelecionada, setStartupSelecionada] = useState(null); // Para o Modal
  const [nome, setNome] = useState('');
  const [especialidade, setEspecialidade] = useState('');
  const [anoAbertura, setAnoAbertura] = useState('');

  // Busca dados do backend
  useEffect(() => {
    fetch('http://localhost:3000/startups')
      .then(res => res.json())
      .then(dados => setStartups(dados))
      .catch(err => console.error("Erro ao carregar:", err));
  }, []);

  // Função para cadastrar (Requisito 4.1)
  const cadastrarStartup = (e) => {
    e.preventDefault();
    const nova = { nome, especialidade, anoAbertura };

    fetch('http://localhost:3000/startups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nova)
    })
    .then(res => res.json())
    .then(dadoSalvo => {
      setStartups([...startups, dadoSalvo]);
      setNome(''); setEspecialidade(''); setAnoAbertura('');
    });
  };

  // Função para deletar com Confirmação (Requisito 4.4)
  const deletarStartup = (e, id) => {
    e.stopPropagation(); // Impede de abrir o modal ao clicar no excluir
    if(window.confirm("Tem certeza que deseja excluir esta semente?")) {
      fetch(`http://localhost:3000/startups/${id}`, { method: 'DELETE' })
        .then(() => setStartups(startups.filter(s => s.id !== id)));
    }
  };

  // Função para editar (Módulo 9 / Requisito 4.4)
  const editarStartup = (e, s) => {
    e.stopPropagation(); // Impede de abrir o modal ao clicar no editar
    const novoNome = window.prompt("Novo nome:", s.nome);
    const novaEsp = window.prompt("Nova especialidade:", s.especialidade);
    const novoAno = window.prompt("Novo ano:", s.anoAbertura);

    if (!novoNome || !novaEsp || !novoAno) return;

    fetch(`http://localhost:3000/startups/${s.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: novoNome, especialidade: novaEsp, anoAbertura: novoAno })
    })
      .then(res => res.json())
      .then(dadoAtualizado => {
        setStartups(startups.map(item => item.id === s.id ? dadoAtualizado : item));
      });
  };

  return (
    <div className="container">
      <h1>AgroTech Connect</h1>
      
      <form onSubmit={cadastrarStartup} className="agro-form">
        <input type="text" placeholder="Nome da Startup" value={nome} onChange={e => setNome(e.target.value)} required />
        <input type="number" placeholder="Ano de Abertura" value={anoAbertura} onChange={e => setAnoAbertura(e.target.value)} required min="1900" max="2026" />
        <input type="text" placeholder="Especialidade" value={especialidade} onChange={e => setEspecialidade(e.target.value)} required />
        <button type="submit">Plantar Startup</button>
      </form>

      <div className="card-grid">
        {startups.map(s => (
          /* Clique no card abre o Modal (Requisito 4.3) */
          <div key={s.id} className="card" onClick={() => setStartupSelecionada(s)}>
            <h3>{s.nome}</h3>
            <p className="badge">{s.especialidade}</p>
            <p><strong>Desde:</strong> {s.anoAbertura}</p>
            <div className="card-actions">
              <button className="btn-edit" onClick={(e) => editarStartup(e, s)}>Editar</button>
              <button className="btn-delete" onClick={(e) => deletarStartup(e, s.id)}>Excluir</button>
            </div>
          </div>
        ))}
      </div>

      {/* Estrutura do Modal (Requisito 4.3) */}
      {startupSelecionada && (
        <div className="modal-overlay" onClick={() => setStartupSelecionada(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-button" onClick={() => setStartupSelecionada(null)}>&times;</button>
            <h2>{startupSelecionada.nome}</h2>
            <hr />
            <p><strong>Especialidade:</strong> {startupSelecionada.especialidade}</p>
            <p><strong>Ano de Fundação:</strong> {startupSelecionada.anoAbertura}</p>
            <p>Status: Ativa no Sistema Agro</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
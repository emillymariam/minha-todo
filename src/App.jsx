
import { useState, useEffect } from 'react'

const URL = 'https://parseapi.back4app.com/parse/classes/Tarefa'

const HEADERS = {
  'X-Parse-Application-Id': import.meta.env.VITE_APP_ID,
  'X-Parse-REST-API-Key': import.meta.env.VITE_REST_KEY,
  'Content-Type': 'application/json',
}

function App() {
  const [tarefas, setTarefas] = useState([])
  const [novaTarefa, setNovaTarefa] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  // GET: buscar tarefas no Back4App
  async function buscarTarefas() {
    try {
      setCarregando(true)
      setErro('')

      if (!HEADERS['X-Parse-Application-Id'] ||
          !HEADERS['X-Parse-REST-API-Key']) {
        throw new Error('Verifique as variáveis de ambiente do projeto.')
      }

      const resposta = await fetch(URL, {
        method: 'GET',
        headers: HEADERS,
      })

      if (!resposta.ok) {
        throw new Error('Não foi possível carregar as tarefas.')
      }

      const dados = await resposta.json()
      setTarefas(dados.results || [])

    } catch (error) {
      setErro(error.message)
    } finally {
      setCarregando(false)
    }
  }

  // POST: cadastrar uma nova tarefa
  async function adicionarTarefa(event) {
    event.preventDefault()

    const titulo = novaTarefa.trim()

    if (!titulo) {
      setErro('Digite uma tarefa antes de adicionar.')
      return
    }

    try {
      setErro('')

      const resposta = await fetch(URL, {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({
          titulo: titulo,
        }),
      })

      if (!resposta.ok) {
        throw new Error('Não foi possível adicionar a tarefa.')
      }

      const dados = await resposta.json()

      setTarefas((listaAtual) => [
        ...listaAtual,
        {
          objectId: dados.objectId,
          titulo: titulo,
        },
      ])

      setNovaTarefa('')

    } catch (error) {
      setErro(error.message)
    }
  }

  // DELETE: excluir uma tarefa
  async function excluirTarefa(objectId) {
    try {
      setErro('')

      const resposta = await fetch(`${URL}/${objectId}`, {
        method: 'DELETE',
        headers: HEADERS,
      })

      if (!resposta.ok) {
        throw new Error('Não foi possível excluir a tarefa.')
      }

      setTarefas((listaAtual) =>
        listaAtual.filter((tarefa) => tarefa.objectId !== objectId)
      )

    } catch (error) {
      setErro(error.message)
    }
  }

  // Carregar tarefas quando abrir a aplicação
    useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    buscarTarefas()
  }, [])

  return (
    <main style={styles.pagina}>
      <section style={styles.container}>

        <header style={styles.cabecalho}>
          <h1 style={styles.titulo}>Minha Lista de Tarefas</h1>
          <p style={styles.subtitulo}>
            Organize suas atividades e não esqueça seus compromissos.
          </p>
        </header>

        <form onSubmit={adicionarTarefa} style={styles.formulario}>
          <input
            type="text"
            placeholder="Digite uma nova tarefa..."
            value={novaTarefa}
            onChange={(event) => setNovaTarefa(event.target.value)}
            style={styles.input}
          />

          <button type="submit" style={styles.botaoAdicionar}>
            Adicionar
          </button>
        </form>

        {erro && (
          <p style={styles.erro}>
            {erro}
          </p>
        )}

        <section style={styles.listaContainer}>
          <div style={styles.listaCabecalho}>
            <h2 style={styles.subtituloLista}>Minhas tarefas</h2>

            <span style={styles.contador}>
              {tarefas.length} {tarefas.length === 1 ? 'tarefa' : 'tarefas'}
            </span>
          </div>

          {carregando ? (
            <p style={styles.mensagem}>
              Carregando tarefas...
            </p>
          ) : tarefas.length === 0 ? (
            <p style={styles.mensagem}>
              Nenhuma tarefa cadastrada. Adicione sua primeira tarefa!
            </p>
          ) : (
            <ul style={styles.lista}>
              {tarefas.map((tarefa) => (
                <li key={tarefa.objectId} style={styles.item}>
                  <span style={styles.textoTarefa}>
                    {tarefa.titulo}
                  </span>

                  <button
                    type="button"
                    onClick={() => excluirTarefa(tarefa.objectId)}
                    style={styles.botaoExcluir}
                    aria-label={`Excluir ${tarefa.titulo}`}
                  >
                    Excluir
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

      </section>
    </main>
  )
}

const styles = {
  pagina: {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    padding: '60px 20px',
    fontFamily: 'Arial, sans-serif',
    boxSizing: 'border-box',
  },

  container: {
    maxWidth: '650px',
    margin: '0 auto',
    backgroundColor: '#ffffff',
    padding: '35px',
    borderRadius: '12px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
  },

  cabecalho: {
    marginBottom: '30px',
  },

  titulo: {
    fontSize: '28px',
    color: '#222222',
    margin: '0 0 10px',
  },

  subtitulo: {
    color: '#666666',
    fontSize: '15px',
    lineHeight: '1.5',
  },

  formulario: {
    display: 'flex',
    gap: '10px',
    marginBottom: '25px',
  },

  input: {
    flex: 1,
    minWidth: 0,
    padding: '13px',
    border: '1px solid #dddddd',
    borderRadius: '7px',
    fontSize: '15px',
  },

  botaoAdicionar: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '7px',
    padding: '13px 18px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },

  erro: {
    color: '#dc2626',
    backgroundColor: '#fee2e2',
    padding: '12px',
    borderRadius: '7px',
    fontSize: '14px',
  },

  listaContainer: {
    marginTop: '25px',
  },

  listaCabecalho: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #eeeeee',
    paddingBottom: '12px',
  },

  subtituloLista: {
    fontSize: '19px',
    color: '#333333',
    margin: 0,
  },

  contador: {
    fontSize: '13px',
    color: '#666666',
  },

  mensagem: {
    color: '#777777',
    textAlign: 'center',
    padding: '25px 10px',
    fontSize: '14px',
  },

  lista: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },

  item: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    padding: '15px 0',
    borderBottom: '1px solid #eeeeee',
  },

  textoTarefa: {
    color: '#333333',
    fontSize: '15px',
    overflowWrap: 'anywhere',
  },

  botaoExcluir: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: '6px',
    padding: '9px 13px',
    cursor: 'pointer',
    fontWeight: 'bold',
    flexShrink: 0,
  },
}

export default App

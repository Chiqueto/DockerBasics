import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  // Carregar tarefas ao iniciar
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await fetch(`${API_URL}/api/todos`);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Erro ao carregar tarefas:', error);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    
    if (!task.trim()) {
      alert('Por favor, digite uma tarefa!');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch(`${API_URL}/api/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ task }),
      });

      if (response.ok) {
        setTask('');
        loadTasks(); // Recarregar lista
        alert('Tarefa adicionada com sucesso!');
      } else {
        alert('Erro ao adicionar tarefa');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro de conexão');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Todo App - Exemplo Docker</h1>
        
        <form onSubmit={addTask} className="task-form">
          <input
            type="text"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Digite uma nova tarefa..."
            disabled={loading}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Adicionando...' : 'Adicionar'}
          </button>
        </form>

        <div className="tasks-container">
          <h2>📋 Minhas Tarefas ({tasks.length})</h2>
          
          {tasks.length === 0 ? (
            <p className="no-tasks">Nenhuma tarefa encontrada. Adicione uma!</p>
          ) : (
            <ul className="tasks-list">
              {tasks.map((taskItem, index) => (
                <li key={taskItem.id || index} className="task-item">
                  <span>{taskItem.task}</span>
                  <small>{new Date(taskItem.timestamp).toLocaleString('pt-BR')}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
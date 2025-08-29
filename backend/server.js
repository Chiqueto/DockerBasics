const express = require('express');
const cors = require('cors');
const { InfluxDB, Point } = require('@influxdata/influxdb-client');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Configuração InfluxDB
const influxDB = new InfluxDB({
  url: process.env.INFLUX_URL || 'http://localhost:8086',
  token: process.env.INFLUX_TOKEN || 'my-super-secret-auth-token'
});

const org = process.env.INFLUX_ORG || 'todoorg';
const bucket = process.env.INFLUX_BUCKET || 'todos';
const writeApi = influxDB.getWriteApi(org, bucket);
const queryApi = influxDB.getQueryApi(org);

// Rota para adicionar tarefa
app.post('/api/todos', async (req, res) => {
  try {
    const { task } = req.body;
    
    if (!task) {
      return res.status(400).json({ error: 'Tarefa é obrigatória' });
    }

    // Criar ponto para InfluxDB
    const point = new Point('todo')
      .tag('status', 'active')
      .stringField('task', task)
      .timestamp(new Date());

    writeApi.writePoint(point);
    await writeApi.flush();

    res.json({ success: true, message: 'Tarefa adicionada!' });
  } catch (error) {
    console.error('Erro ao adicionar tarefa:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Rota para listar tarefas
app.get('/api/todos', async (req, res) => {
  try {
    const query = `
      from(bucket: "${bucket}")
        |> range(start: -24h)
        |> filter(fn: (r) => r["_measurement"] == "todo")
        |> filter(fn: (r) => r["_field"] == "task")
        |> sort(columns: ["_time"], desc: true)
    `;

    const tasks = [];
    
    await new Promise((resolve, reject) => {
      queryApi.queryRows(query, {
        next(row, tableMeta) {
          const o = tableMeta.toObject(row);
          tasks.push({
            id: o._time,
            task: o._value,
            timestamp: o._time
          });
        },
        error: reject,
        complete: resolve,
      });
    });

    res.json(tasks);
  } catch (error) {
    console.error('Erro ao buscar tarefas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
import dotenv from 'dotenv';
import { prisma } from './config/prisma.js';
import { createApp } from './app.js';

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('FATAL: Variável de ambiente JWT_SECRET não definida no backend. Verifique o arquivo .env.');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 3001;

async function connectDatabaseWithRetry(maxRetries = 5, delay = 2000): Promise<void> {
  for (let i = 1; i <= maxRetries; i++) {
    try {
      await prisma.$connect();
      console.log('Conectado ao PostgreSQL com sucesso via Prisma');
      return;
    } catch (error: any) {
      console.warn(`Tentativa ${i}/${maxRetries} de conexão com o banco falhou: ${error.message}`);
      if (i === maxRetries) {
        console.error('FATAL: Não foi possível conectar ao banco de dados após múltiplas tentativas:', error.message);
        process.exit(1);
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

const app = createApp();

connectDatabaseWithRetry().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
});

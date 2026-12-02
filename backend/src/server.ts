
import { app } from "./app";
import { prisma } from "./config/database";
import { env } from "./config/env";

async function startServer(): Promise<void> {
  try {
    await prisma.$connect();
    console.log("Conexão com o banco de dados estabelecida.");

    app.listen(env.PORT, "0.0.0.0", () => {
      console.log(`API executando na porta ${env.PORT}`);
      console.log(`Acesso local: http://localhost:${env.PORT}`);
      console.log("API disponível para conexões na rede local.");
    });

  } catch (error) {
    console.error("Não foi possível iniciar a aplicação:", error);
    process.exit(1);
  }
}

void startServer();
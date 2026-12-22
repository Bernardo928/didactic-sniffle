import { chromium, type Browser, type Page } from 'playwright';
import { createServer } from 'vite';

/** Tela de celular em pé, em px CSS. */
export const PHONE = { width: 412, height: 915 };

export interface GamePage {
  page: Page;
  errors: string[];
}

export interface GameServer {
  open(params: Record<string, string | number>): Promise<GamePage>;
  close(): Promise<void>;
}

/** Sobe o jogo em modo de desenvolvimento, numa porta livre, e abre um Chromium. */
export async function startGame(): Promise<GameServer> {
  const server = await createServer({ server: { port: 0 }, logLevel: 'error' });
  await server.listen();
  const url = server.resolvedUrls!.local[0]!;
  let browser: Browser;
  try {
    browser = await chromium.launch();
  } catch (error) {
    await server.close();
    throw new Error('O Chromium não abriu. Rode "npx playwright install chromium" e tente de novo.', { cause: error });
  }

  return {
    async open(params) {
      const page = await browser.newPage({ viewport: PHONE, deviceScaleFactor: 2 });
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (entry) => {
        if (entry.type() === 'error') errors.push(entry.text());
      });
      const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));
      await page.goto(`${url}?${query}`);
      await page.waitForFunction(() => (window.__game?.stats.frames ?? 0) >= 3, null, { timeout: 60_000 });
      return { page, errors };
    },
    async close() {
      await browser.close();
      await server.close();
    },
  };
}

import { Container, getContainer } from "@cloudflare/containers";

export class Gotenberg extends Container {
	defaultPort = 3000;
	sleepAfter = "5m";
	enableInternet = false;
	pingEndpoint = "/health";

	private started = false;

	async fetch(request: Request): Promise<Response> {
		await this.ctx.blockConcurrencyWhile(async () => {
			if (!this.started) {
				await this.startAndWaitForPorts();
				this.started = true;
			}
		});
		return super.fetch(request);
	}
}

declare global {
	interface Env {
		API_KEY: string;
	}
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const auth = request.headers.get("Authorization");
		if (!auth || auth !== `Bearer ${env.API_KEY}`) {
			return new Response("Unauthorized", { status: 401 });
		}
		return getContainer(env.PDF_PROVIDER).fetch(request);
	},
};

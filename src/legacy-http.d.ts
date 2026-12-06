declare module 'superagent' {
  export interface Response {
    body: unknown;
  }

  export interface Request extends Promise<Response> {
    set(field: string, value: string): this;
    use(plugin: (request: Request) => void): this;
  }

  interface SuperAgent {
    del(url: string): Request;
    get(url: string): Request;
    post(url: string, body?: unknown): Request;
    put(url: string, body?: unknown): Request;
  }

  const superagent: SuperAgent;
  export default superagent;
}

declare module 'superagent-promise' {
  const superagentPromise: <T>(
    superagent: T,
    promise: PromiseConstructor
  ) => T;

  export default superagentPromise;
}
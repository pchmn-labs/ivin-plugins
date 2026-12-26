// ivin gives plugins no Node types: these are the parts this plugin uses.
declare const process: { readonly env: Record<string, string | undefined> }

declare module "node:child_process" {
  interface Output {
    on(event: "data", listener: (chunk: { toString(): string }) => void): void
  }
  export interface ChildProcess {
    readonly stdout: Output
    readonly stderr: Output
    on(event: "error", listener: (error: Error) => void): void
    on(event: "exit", listener: (code: number | null) => void): void
    kill(signal: "SIGTERM"): boolean
  }
  export function spawn(
    program: string,
    args: ReadonlyArray<string>,
    options: { readonly cwd: string; readonly env: Record<string, string | undefined> },
  ): ChildProcess
}

declare module "node:crypto" {
  export function randomBytes(size: number): { toString(encoding: "hex"): string }
}

declare module "node:fs/promises" {
  export function mkdir(path: string, options: { readonly recursive: true }): Promise<unknown>
  export function readFile(path: string, encoding: "utf8"): Promise<string>
  export function rm(path: string, options: { readonly recursive: true; readonly force: true }): Promise<void>
  export function writeFile(path: string, text: string): Promise<void>
}

declare module "node:path" {
  export function join(...parts: ReadonlyArray<string>): string
}

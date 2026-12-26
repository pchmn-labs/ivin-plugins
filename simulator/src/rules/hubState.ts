export type HubState =
  | { readonly state: "installing" }
  | { readonly state: "starting" }
  | { readonly state: "ready"; readonly url: string }
  | { readonly state: "failed"; readonly message: string }

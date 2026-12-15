export const controlAudience = "praxis-control" as const;
export const controlCapability = "code.control_resources.read" as const;
export const controlInfrastructureReadCapability = "code.infrastructure.read" as const;
export const controlRepositoryReadCapability = "code.repositories.read" as const;
export const controlRepositoryConnectionManageCapability = "code.repository_connections.manage" as const;
export const controlRepositoryBindingManageCapability = "code.repository_bindings.manage" as const;
export const controlEnvironmentReadCapability = "code.environments.read" as const;
export const controlEnvironmentBlueprintManageCapability = "code.environment_blueprints.manage" as const;
export const controlEnvironmentManageCapability = "code.environments.manage" as const;
export const controlSessionReadCapability = "code.sessions.read" as const;
export const controlToolPolicyReadCapability = "code.tool_policy.read" as const;
export const controlToolPolicyManageCapability = "code.tool_policy.manage" as const;

export type SupportedLocale = "en-US" | "zh-CN" | "ja-JP";

export interface BrokerRequest {
  audience: typeof controlAudience;
  path: string;
  init?: RequestInit;
}

export interface PraxisControlHost {
  choices?: Partial<Record<"members" | "models" | "gitSecrets" | "gitGrants", import("./choice").ChoiceSource>>;
  locale: string;
  hasCapability(capability: string): boolean;
  request(input: BrokerRequest): Promise<Response>;
  provisionSecretGrant?(input: {
    name: string;
    kind: "provider_api_key" | "bearer_token" | "generic_credential";
    secretValue: string;
    purpose: "native_model_provider" | "git_repository";
    connectionKey: string;
    connectionRevision?: string;
    routeKey?: string;
    routeRevision?: string;
    expiresInSeconds?: number;
  }): Promise<{ secretId: string; grantId: string }>;
}

export interface MountedPraxisControlModule { unmount(): void }

export function assertHost(value: PraxisControlHost): void {
  if (!value || typeof value.locale !== "string" || typeof value.hasCapability !== "function" || typeof value.request !== "function") {
    throw new TypeError("Praxis Control host contract is invalid");
  }
}

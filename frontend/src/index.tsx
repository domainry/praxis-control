import {provideChoices} from "./choices";
import React from "react";
import { createRoot } from "react-dom/client";
import { ControlResourcesPage } from "./ControlResourcesPage";
import { InfrastructureStatusPage } from "./InfrastructureStatusPage";
import { EnvironmentManagementPage } from "./EnvironmentManagementPage";
import { RepositoryManagementPage } from "./RepositoryManagementPage";
import { SessionLocatorPage } from "./SessionLocatorPage";
import { ToolPolicyPage } from "./ToolPolicyPage";
import { assertHost, controlCapability, controlEnvironmentReadCapability, controlInfrastructureReadCapability, controlRepositoryReadCapability, controlSessionReadCapability, type MountedPraxisControlModule, type PraxisControlHost } from "./contracts";
import styles from "./styles.css?inline";

const styleMarker = "praxis-control-module-v0.5.29";
let mountCount = 0;
type Mount = (container: HTMLElement, host: PraxisControlHost) => MountedPraxisControlModule;
type SourceModuleRegistration = { provideChoices: typeof provideChoices; moduleKey: string; ownerService: string; version: string; exports: Record<string, Mount> };
declare global { interface Window { __PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__?: { register(value: SourceModuleRegistration): void } } }

export function mountPraxisControlResourcesModule(container: HTMLElement, host: PraxisControlHost): MountedPraxisControlModule {
  return mountPage(container, host, controlCapability, <ControlResourcesPage host={host} />);
}

export function mountPraxisControlToolPolicyModule(container: HTMLElement, host: PraxisControlHost): MountedPraxisControlModule {
  return mountPage(container, host, "code.tool_policy.read", <ToolPolicyPage host={host} />);
}

export function mountPraxisControlRepositoriesModule(container: HTMLElement, host: PraxisControlHost): MountedPraxisControlModule {
  return mountPage(container, host, controlRepositoryReadCapability, <RepositoryManagementPage host={host} />);
}

export function mountPraxisControlInfrastructureModule(container: HTMLElement, host: PraxisControlHost): MountedPraxisControlModule {
  return mountPage(container, host, controlInfrastructureReadCapability, <InfrastructureStatusPage host={host} />);
}

export function mountPraxisControlEnvironmentsModule(container: HTMLElement, host: PraxisControlHost): MountedPraxisControlModule {
  return mountPage(container, host, controlEnvironmentReadCapability, <EnvironmentManagementPage host={host} />);
}

export function mountPraxisControlSessionsModule(container: HTMLElement, host: PraxisControlHost): MountedPraxisControlModule {
  return mountPage(container, host, controlSessionReadCapability, <SessionLocatorPage host={host} />);
}

function mountPage(container: HTMLElement, host: PraxisControlHost, capability: string, page: React.ReactNode): MountedPraxisControlModule {
  if (!(container instanceof HTMLElement)) throw new TypeError("Praxis Control mount container is invalid");
  assertHost(host);
  if (!host.hasCapability(capability)) throw new TypeError("Praxis Control capability is missing");
  ensureStyles(); mountCount += 1;
  const root = createRoot(container); root.render(page);
  let mounted = true;
  return { unmount() { if (!mounted) return; mounted = false; root.unmount(); mountCount -= 1; if (mountCount === 0) document.querySelector(`style[data-praxis-module="${styleMarker}"]`)?.remove(); } };
}

function ensureStyles() { if (document.querySelector(`style[data-praxis-module="${styleMarker}"]`)) return; const element = document.createElement("style"); element.dataset.praxisModule = styleMarker; element.textContent = styles; document.head.append(element); }
window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__?.register({ provideChoices, moduleKey: "praxis-control", ownerService: "praxis-control", version: "0.5.29", exports: { mountPraxisControlResourcesModule, mountPraxisControlRepositoriesModule, mountPraxisControlInfrastructureModule, mountPraxisControlEnvironmentsModule, mountPraxisControlSessionsModule, mountPraxisControlToolPolicyModule } });
export type { MountedPraxisControlModule, PraxisControlHost } from "./contracts";

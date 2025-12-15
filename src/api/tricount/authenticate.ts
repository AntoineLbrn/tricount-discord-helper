import { appInstallationId, publicKey, sessionRegistryurl, tricountApiUrl } from "../../consts.js";
import { headers } from "./headers.js";

export const authenticate = async (): Promise<AuthenticationMapped> => {
    const body: AuthenticationPayload = {
        app_installation_uuid: appInstallationId,
        client_public_key: publicKey,
        device_description: "Android"
    };

    const response = await fetch(tricountApiUrl + sessionRegistryurl, {
        method: "POST",
        headers,
        body: JSON.stringify(body)
    });

    return response.json().then(response => mapAuthenticationResponse(response)) as Promise<AuthenticationMapped>;
}

export type AuthenticationMapped = {
  Id?: { id: number };
  Token: { id: number; created: string; updated: string; token: string };
  EncryptionKey?: { uuid: string; encryption_key: string };
  UserPerson: {
    id: number;
    created: string;
    updated: string;
    status: string;
    sub_status: string;
    public_uuid: string;
    display_name: string;
    public_nick_name: string;
    language: string;
    region: string;
    session_timeout: number;
    daily_limit_without_confirmation_login: any;
    avatar: any;
    relations: any[];
    alias: any[];
    tax_resident: any[];
    notification_filters: any[];
    user_onboarding: any;
    address_main: any;
    address_postal: any;
    address_shipping: any;
    freeze_user: any;
    debt_collection: any;
    recovery_requirements: any[];
    deny_reason: any;
    first_name: string;
    middle_name: string;
    last_name: string;
    legal_name: string;
    date_of_birth: any;
    place_of_birth: any;
    country_of_banking_license: string;
    country_of_banking_license_preferred: any;
    country_of_birth: any;
    nationality: string;
    all_nationality: any[];
    gender: string;
    verification_status: string;
    version_terms_of_service: string;
    customer: any;
    customer_limit: any;
    billing_contract: any[];
    pack_membership: any;
    premium_trial: any;
    fulfillments: any[];
  };
  RegistryOverview?: { registry: any[] };
  RegistryArchivedOverview?: { registry: any[] };
  TokenDevice?: { id: number; created: string; updated: string; token: string };
  ServerPublicKey?: { server_public_key: string };
  DevicePhone?: { id: number; created: string; updated: string; description: string; phone_number: any; os: string; status: string };
};

export function mapAuthenticationResponse(response: any): AuthenticationMapped {
  return response.Response.reduce((acc: any, item: any) => {
    const key = Object.keys(item)[0] as keyof AuthenticationMapped;
    acc[key] = item[key as keyof typeof item];
    return acc;
  }, {} as AuthenticationMapped);
}

export interface AuthenticationPayload {
    app_installation_uuid: string;
    device_description: string;
    client_public_key: string;
}

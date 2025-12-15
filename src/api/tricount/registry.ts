import { tricountApiUrl } from "../../consts.js";
import { headers } from "./headers.js";

export const registry = async (userId: number, tricountKey: string, token: string): Promise<RegistryResponse> => {
    const response = await fetch(tricountApiUrl + `v1/user/${userId}/registry?public_identifier_token=${tricountKey}`, {
        method: "GET",
        headers: { ...headers, "X-Bunq-Client-Authentication": token },
    });

    return response.json() as Promise<RegistryResponse>;
}

export interface RegistryResponse {
    Response: Registry[];
}

interface Registry {
    Registry: {
        id: number;
        created: string;
        updated: string;
        uuid: string;
        currency: string;
        emoji: string;
        title: string;
        description: string;
        category: string;
        status: string;
        membership_uuid_active: string | null;
        memberships: RegistryMembershipNonUser[];
        last_activity_timestamp: string;
        public_identifier_token: string;
        all_registry_entry: RegistryEntry[];
        all_registry_gallery_attachment: any[];
        setting: any | null;
    }
}

export interface RegistryEntry {
    RegistryEntry: {
        id: number;
        created: string;
        updated: string;
        uuid: string;
        status: string;
        amount: Amount;
        amount_local: any;
        exchange_rate: string;
        description: string;
        type: string;
        type_transaction: string;
        membership_owned: RegistryMembershipNonUser;
        allocations: Allocation[];
        attachment: any[];
        category: string;
        category_custom: string | null;
        date: string;
    }
}

export interface RegistryMembershipNonUser {
    RegistryMembershipNonUser: {
        id: number;
        created: string;
        updated: string;
        uuid: string;
        alias: { display_name: string; pointer: any };
        status: string;
        setting: {
            auto_add_card_transaction: string;
            time_auto_add_card_transaction_end: any;
            time_auto_add_card_transaction_start: any;
            card_ids: any[];
            card_labels: any[];
        },
        auto_add_card_transaction: string;
        remover: null;
    }
}


export interface Amount {
    currency: string;
    value: string;
}

export interface Allocation {
    amount: Amount;
    amount_local: Amount;
    membership: RegistryMembershipNonUser;
    type: string;
    share_ratio: number;
}
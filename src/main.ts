import dayjs from "dayjs";
import { Client, GatewayIntentBits, type SendableChannels } from "discord.js";
import { Allocation, Amount, registry, RegistryEntry, RegistryMembershipNonUser, RegistryResponse } from "./api/tricount/registry.js";
import { CHANNEL_ID, DISCORD_TOKEN, tricountInstanceKey } from "./consts.js";
import { authenticate } from "./api/tricount/authenticate.js";
import { appTricountUser } from "./appTricountUser.js";
import { sendDiscordEmebedBalances } from "./views/discordEmbedBalances.js";
import { sendDiscordEmbedMonthReview } from "./views/discordEmbedMonthReview.js";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const withDiscordChannelAndTricountRegistry = async (
  callback: (channel: SendableChannels, registryResult: RegistryResponse) => Promise<void>
) => {
  client.once("clientReady", async () => {
    console.log(`Connecté en tant que ${client.user?.tag}`);
    try {
      const channel = (await client.channels.fetch(CHANNEL_ID)) as SendableChannels;
      if (channel) {
        authenticate().then(result => {
          try {
            console.log("Authentication successful:", result.Token);
            registry(result.UserPerson?.id, tricountInstanceKey, result.Token.token).then(registryResult => {
              callback(channel, registryResult).then(() => {
                client.destroy();
              });
            });
          } catch (e) {
            console.error("Erreur lors du parsing de la réponse d'authentification:", e);
            client.destroy();

          }
        }
        );
      }
    } catch (err) {
      console.error("Erreur lors de l’envoi du message :", err);
      client.destroy();

    }
  });
  client.login(DISCORD_TOKEN);
}

function balanceJob() {
  withDiscordChannelAndTricountRegistry(async (channel, registryResult) => {
    const users = getUsersFromRegistry(registryResult.Response[0].Registry.memberships);
    computeBalancesForTimeframe(users, registryResult, null, null);
    sendDiscordEmebedBalances(channel, users);
  });
}

function monthReviewJob() {
  withDiscordChannelAndTricountRegistry(async (channel, registryResult) => {
    const users = getUsersFromRegistry(registryResult.Response[0].Registry.memberships);
    const usersOfThisMonth = JSON.parse(JSON.stringify(users));
    const usersOfPreviousMonth = JSON.parse(JSON.stringify(users));

    computeBalancesForTimeframe(usersOfThisMonth, registryResult, dayjs().subtract(1, 'month'), null);
    computeBalancesForTimeframe(usersOfPreviousMonth, registryResult, dayjs().subtract(1, 'month'), dayjs().subtract(2, 'month'));
    sendDiscordEmbedMonthReview(channel, usersOfThisMonth, usersOfPreviousMonth);
  });
}


// Parse les arguments de la ligne de commande (ex: --job=weekly)
function getJobArg(): string | null {
  const arg = process.argv.find(a => a.startsWith('--job='));
  return arg ? arg.split('=')[1] : null;
}

const job = getJobArg();

if (job === 'balances') {
  balanceJob();
} else if (job === 'monthReview') {
  monthReviewJob();
} else {
  console.log(`job ${job} not found`)
}

const getUsersFromRegistry = (memberships: RegistryMembershipNonUser[]): appTricountUser[] => {
  return memberships.map(member => ({
    uuid: member.RegistryMembershipNonUser.uuid,
    display_name: member.RegistryMembershipNonUser.alias.display_name,
    balance: 0,
    totalPayment: 0,
    totalReceived: 0
  }));
}

function getOwnerUser(users: appTricountUser[], entry: RegistryEntry): appTricountUser {
  const user = users.find(user => user.uuid === entry.RegistryEntry.membership_owned.RegistryMembershipNonUser.uuid);
  if (!user) {
    throw new Error("Owner user not found in users array.");
  }
  return user;
}

function getAllocationUser(users: appTricountUser[], allocation: Allocation): appTricountUser {
  const user = users.find(user => user.uuid === allocation.membership.RegistryMembershipNonUser.uuid);
  if (!user) {
    throw new Error("Owner user not found in users array.");
  }
  return user;
}

function getAmountAsNumber(amount: Amount) {
  return Math.round(Number(amount.value) * 100);
}

const computeBalancesForTimeframe = (users: any, registryResult: RegistryResponse, start: dayjs.Dayjs | null, end: dayjs.Dayjs | null) => {
  for (const entry of registryResult.Response[0].Registry.all_registry_entry) {

    if (entry.RegistryEntry.amount.value === "0" || entry.RegistryEntry.amount.value === "0.00") {
      continue;
    }
    if ((start != null && dayjs(entry.RegistryEntry.date) < start) || (end != null && dayjs(entry.RegistryEntry.date) > end)) {
      continue;
    }
    getOwnerUser(users, entry).totalPayment -= getAmountAsNumber(entry.RegistryEntry.amount);
    entry.RegistryEntry.allocations.forEach(allocation => {
      if (allocation.amount.value === "0" || allocation.amount.value === "0.00") {
        return;
      }

      getAllocationUser(users, allocation).totalReceived -= getAmountAsNumber(allocation.amount);
    });
  }

}

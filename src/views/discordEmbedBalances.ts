import {
  EmbedBuilder,
  type SendableChannels
} from "discord.js";
import type { appTricountUser } from "../appTricountUser.js";

export const sendDiscordEmebedBalances = async (
  channel: SendableChannels,
  users: appTricountUser[]
): Promise<void> => {
  const usersSortedByBalanceDesc = [...users].sort(
    (a, b) => (a.totalPayment-a.totalReceived) - (b.totalPayment-b.totalReceived)
  );

  let description = "🍻 *Salut les jeunes, qu'est-ce que je vous sers ? Une petite création ?*\n\n";
  // let description = "*Trop du rhum dans mon mojito ? Que me chantes-tu là ?*\n\n";
  description += "Ces joyeux lurons paieront leur tournée !\n\n";
  for (const user of usersSortedByBalanceDesc.slice(0, 3)) {
    const balance = user.totalPayment - user.totalReceived;
    const balanceEuro = (balance / 100).toFixed(2);

    const emoji =
      balance > 0 ? "🟢" :
      balance < 0 ? "🔴" :
      "⚪";

    const sign = balance > 0 ? "+" : "";

    description +=
      `${emoji} **${user.display_name}** : **${sign}${balanceEuro} €**\n`;
  }

  usersSortedByBalanceDesc.reverse();

  description += "\n\nEt ceux-là boiront à l'oeil !\n\n";
  for (const user of usersSortedByBalanceDesc.slice(0, 3)) {
    const balance = user.totalPayment - user.totalReceived;
    const balanceEuro = (balance / 100).toFixed(2);

    const emoji =
      balance > 0 ? "🟢" :
      balance < 0 ? "🔴" :
      "⚪";

    const sign = balance > 0 ? "+" : "";

    description +=
      `${emoji} **${user.display_name}** : **${sign}${balanceEuro} €**\n`;
  }

  const embed = new EmbedBuilder()
    .setTitle("🍻 Revue de la semaine")
    .setDescription(description)
    .setColor(0x5865f2) // Bleu Discord
    .setTimestamp();

  await channel.send({ embeds: [embed] });
};

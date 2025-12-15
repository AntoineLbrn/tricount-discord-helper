import {
  EmbedBuilder,
  type SendableChannels
} from "discord.js";
import type { appTricountUser } from "../appTricountUser.js";

export const sendDiscordEmbedMonthReview = async (
  channel: SendableChannels,
  users: appTricountUser[],
  usersOfPreviousMonth: appTricountUser[]
): Promise<void> => {
  const usersSortedByPaymentDesc = [...users].sort(
    (a, b) => b.totalReceived - a.totalReceived
  );

  let description = "*PV ? C'est un nom qu'on ne prononce plus ici mon garçon...*\n\n";

  const awards = ["🥇", "🥈", "🥉"];
  usersSortedByPaymentDesc.slice(0, 3).forEach((user, i) => {
    const paymentEuro = (user.totalReceived / 100).toFixed(2);
    description += `${awards[i] || "🍺"} **${user.display_name}** a bu pour **${paymentEuro} €**.\n`;
  });

  const totalCurrentMonth = users.reduce((sum, user) => sum + user.totalReceived, 0); 
  const totalOfPreviousMonth = usersOfPreviousMonth.reduce((sum, user) => sum + user.totalReceived, 0);
  const differenceOfAmount = totalCurrentMonth - totalOfPreviousMonth;

  description += "\n\n*Merci les jeunes, ça part dans ma caisse de retraite...*\n";
  description += `**Total des 30 derniers jours : ${totalCurrentMonth/100}€.**\n\n`;
  description += `Vous avez fait ${Math.abs(differenceOfAmount/100)}€ de ${differenceOfAmount > 0 ? 'plus' : 'moins'} que le mois dernier !\n`;

  const embed = new EmbedBuilder()
    .setTitle("🍻 Revue du mois - Awards des alcooliques")
    .setDescription(description)
    .setColor(0xF1C40F) // Or
    .setTimestamp();

  await channel.send({ embeds: [embed] });
};
